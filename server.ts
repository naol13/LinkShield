import 'dotenv/config';
import express, { Request, Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const CACHE_TTL_MS = 5 * 60 * 1000;
const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 30;
const REPORTS_DIR = path.resolve(__dirname, 'data');
const REPORTS_FILE = path.join(REPORTS_DIR, 'community-reports.json');
const MAX_STORED_REPORTS = 500;

const VALID_CATEGORIES = new Set([
  'telegram_hijack',
  'bank_impersonation',
  'fake_prize',
  'otp_scam',
  'job_fraud',
  'malware',
  'other',
]);

interface StoredReport {
  id: string;
  url: string;
  hostname: string;
  category: string;
  note: string;
  riskScore: number;
  reporterUid: string;
  reporterName: string;
  status: 'active' | 'resolved';
  createdAtMs: number;
  confirmedBy: string[];
}

interface ThreatMatch {
  threatType: string;
  platformType: string;
  threatEntryType: string;
}

interface CacheEntry {
  expiresAt: number;
  payload: Record<string, unknown>;
}

const threatCache = new Map<string, CacheEntry>();
const rateMap = new Map<string, { count: number; resetAt: number }>();

function loadReports(): StoredReport[] {
  try {
    if (!fs.existsSync(REPORTS_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(REPORTS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as { reports?: StoredReport[] };
    return Array.isArray(parsed.reports) ? parsed.reports : [];
  } catch {
    return [];
  }
}

function saveReports(reports: StoredReport[]): void {
  fs.mkdirSync(REPORTS_DIR, { recursive: true });
  const trimmed = reports.slice(0, MAX_STORED_REPORTS);
  const tmpFile = `${REPORTS_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify({ reports: trimmed }, null, 2), 'utf8');
  fs.renameSync(tmpFile, REPORTS_FILE);
}

function sanitizeReportUrl(raw: string): { url: string; hostname: string } | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length < 8 || trimmed.length > 2048 || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return null;
  }
  if (/^tg:\/\//i.test(trimmed)) {
    const after = trimmed.slice(5);
    const qIdx = after.search(/[?#]/);
    const action = (qIdx === -1 ? after : after.slice(0, qIdx)).toLowerCase().replace(/\/+$/, '');
    const rest = qIdx === -1 ? '' : after.slice(qIdx);
    if (!action || !/^[a-z0-9._-]+$/i.test(action)) {
      return null;
    }
    return { url: `tg://${action}${rest}`, hostname: `tg://${action}` };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    parsed.username = '';
    parsed.password = '';
    return {
      url: parsed.toString(),
      hostname: parsed.hostname.toLowerCase().slice(0, 253),
    };
  } catch {
    return null;
  }
}

function isValidReporterId(id: string): boolean {
  return /^[a-zA-Z0-9_-]{8,80}$/.test(id);
}

function toPublicReport(report: StoredReport, reporterId: string) {
  return {
    id: report.id,
    url: report.url,
    hostname: report.hostname,
    category: report.category,
    note: report.note,
    riskScore: report.riskScore,
    confirmationsCount: report.confirmedBy.length,
    confirmedByMe: reporterId ? report.confirmedBy.includes(reporterId) : false,
    reporterUid: report.reporterUid,
    reporterName: report.reporterName,
    status: report.status,
    createdAtMs: report.createdAtMs,
  };
}

function sanitizeUrlForLookup(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048 || /[\u0000-\u001F\u007F]/.test(trimmed)) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    // Never forward embedded credentials to external APIs
    parsed.username = '';
    parsed.password = '';
    return parsed.toString();
  } catch {
    return null;
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || entry.resetAt <= now) {
    rateMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return true;
  }
  entry.count += 1;
  return false;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      threatIntelConfigured: Boolean(process.env.SAFE_BROWSING_API_KEY?.trim()),
    });
  });

  app.post('/api/threat-check', async (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        status: 'rate_limited',
        provider: 'google_safe_browsing',
        matches: [],
        message: 'Too many threat-intel requests. Showing offline analysis instead.',
      });
      return;
    }

    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({
        status: 'invalid',
        provider: 'google_safe_browsing',
        matches: [],
        message: 'Missing URL parameter.',
      });
      return;
    }

    if (/^tg:\/\//i.test(rawUrl)) {
      res.json({
        status: 'unsupported_scheme',
        provider: 'google_safe_browsing',
        matches: [],
        message: 'Telegram deep links are analyzed by local Telegram hijack rules.',
      });
      return;
    }

    const safeUrl = sanitizeUrlForLookup(rawUrl);
    if (!safeUrl) {
      res.status(400).json({
        status: 'invalid',
        provider: 'google_safe_browsing',
        matches: [],
        message: 'Only valid HTTP or HTTPS URLs can be checked with threat intelligence.',
      });
      return;
    }

    const apiKey = process.env.SAFE_BROWSING_API_KEY?.trim();
    if (!apiKey) {
      res.json({
        status: 'unconfigured',
        provider: 'google_safe_browsing',
        matches: [],
        message:
          'Add SAFE_BROWSING_API_KEY in server secrets to enable live Google Safe Browsing lookups.',
      });
      return;
    }

    const cached = threatCache.get(safeUrl);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ ...cached.payload, cached: true });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const endpoint = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${encodeURIComponent(
        apiKey
      )}`;
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          client: {
            clientId: 'linkshield-android-studio',
            clientVersion: '2.0.0',
          },
          threatInfo: {
            threatTypes: [
              'MALWARE',
              'SOCIAL_ENGINEERING',
              'UNWANTED_SOFTWARE',
              'POTENTIALLY_HARMFUL_APPLICATION',
            ],
            platformTypes: ['ANY_PLATFORM'],
            threatEntryTypes: ['URL'],
            threatEntries: [{ url: safeUrl }],
          },
        }),
      });

      if (!upstream.ok) {
        res.status(502).json({
          status: 'error',
          provider: 'google_safe_browsing',
          matches: [],
          message: 'Threat-intelligence service returned an error. Offline checks remain active.',
        });
        return;
      }

      const data = (await upstream.json()) as { matches?: ThreatMatch[] };
      const matches = Array.isArray(data.matches) ? data.matches : [];
      const payload = {
        status: matches.length > 0 ? 'flagged' : 'clean',
        provider: 'google_safe_browsing',
        matches: matches.map((m) => ({
          threatType: m.threatType,
          platformType: m.platformType,
        })),
        checkedAt: new Date().toISOString(),
        message:
          matches.length > 0
            ? 'Google Safe Browsing flagged this URL as a known threat.'
            : 'No known threats found in Google Safe Browsing (always stay cautious).',
      };

      threatCache.set(safeUrl, { expiresAt: Date.now() + CACHE_TTL_MS, payload });
      res.json(payload);
    } catch {
      res.status(504).json({
        status: 'offline',
        provider: 'google_safe_browsing',
        matches: [],
        message: 'Could not reach threat-intelligence service. Showing offline rules only.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.get('/api/community-reports', (req: Request, res: Response) => {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : 'all';
    const hostname = typeof req.query.hostname === 'string' ? req.query.hostname.trim().toLowerCase() : '';
    const rawReporterId = typeof req.query.reporterId === 'string' ? req.query.reporterId.trim() : '';
    const reporterId = isValidReporterId(rawReporterId) ? rawReporterId : '';

    const list = loadReports()
      .filter((r) => r.status === 'active')
      .filter((r) => (category && category !== 'all' ? r.category === category : true))
      .filter((r) => (hostname ? r.hostname.toLowerCase() === hostname : true))
      .sort((a, b) => b.createdAtMs - a.createdAtMs)
      .slice(0, 60)
      .map((r) => toPublicReport(r, reporterId));

    res.json({ reports: list });
  });

  app.post('/api/community-reports', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment and try again.' });
      return;
    }

    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    const sanitized = sanitizeReportUrl(rawUrl);
    if (!sanitized) {
      res.status(400).json({ error: 'Only valid HTTP, HTTPS, or tg:// links can be reported.' });
      return;
    }

    const category = typeof req.body?.category === 'string' ? req.body.category.trim() : 'other';
    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Invalid scam category.' });
      return;
    }

    const reporterId = typeof req.body?.reporterId === 'string' ? req.body.reporterId.trim() : '';
    if (!isValidReporterId(reporterId)) {
      res.status(400).json({ error: 'Invalid reporter identifier.' });
      return;
    }

    const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 280) : '';
    const rawScore = Number(req.body?.riskScore);
    const riskScore = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
    const rawName = typeof req.body?.reporterName === 'string' ? req.body.reporterName.trim() : '';
    const reporterName = (rawName || 'Community Member').slice(0, 40);

    const record: StoredReport = {
      id: `rep_${crypto.randomBytes(8).toString('hex')}`,
      url: sanitized.url,
      hostname: sanitized.hostname,
      category,
      note,
      riskScore,
      reporterUid: reporterId,
      reporterName,
      status: 'active',
      createdAtMs: Date.now(),
      confirmedBy: [],
    };

    const reports = loadReports();
    reports.unshift(record);
    saveReports(reports);

    res.status(201).json({ report: toPublicReport(record, reporterId) });
  });

  app.post('/api/community-reports/:id/confirm', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }

    const reportId = String(req.params.id || '').trim();
    const reporterId = typeof req.body?.reporterId === 'string' ? req.body.reporterId.trim() : '';
    if (!reportId || !isValidReporterId(reporterId)) {
      res.status(400).json({ error: 'Invalid confirmation request.' });
      return;
    }

    const reports = loadReports();
    const target = reports.find((r) => r.id === reportId && r.status === 'active');
    if (!target) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    const idx = target.confirmedBy.indexOf(reporterId);
    let confirmedByMe: boolean;
    if (idx >= 0) {
      target.confirmedBy.splice(idx, 1);
      confirmedByMe = false;
    } else {
      target.confirmedBy.push(reporterId);
      confirmedByMe = true;
    }
    saveReports(reports);

    res.json({
      confirmationsCount: target.confirmedBy.length,
      confirmedByMe,
    });
  });

  app.delete('/api/community-reports/:id', (req: Request, res: Response) => {
    const reportId = String(req.params.id || '').trim();
    const reporterId = String(req.header('x-reporter-id') || req.query.reporterId || '').trim();
    if (!reportId || !isValidReporterId(reporterId)) {
      res.status(400).json({ error: 'Invalid delete request.' });
      return;
    }

    const reports = loadReports();
    const idx = reports.findIndex((r) => r.id === reportId);
    if (idx === -1) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }
    if (reports[idx].reporterUid !== reporterId) {
      res.status(403).json({ error: 'You can only delete your own reports.' });
      return;
    }

    reports.splice(idx, 1);
    saveReports(reports);
    res.json({ ok: true });
  });

  app.get('/api/export-android', async (_req: Request, res: Response) => {
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('LinkShield-Android');
      if (!rootFolder) {
        res.status(500).json({ error: 'Could not initialize ZIP archive.' });
        return;
      }

      const rootFiles = ['settings.gradle.kts', 'build.gradle.kts', 'gradle.properties', 'README.md'];
      for (const fileName of rootFiles) {
        const fullPath = path.join(__dirname, fileName);
        if (fs.existsSync(fullPath)) {
          rootFolder.file(fileName, fs.readFileSync(fullPath));
        }
      }

      const addDirRecursive = (absDir: string, relDir: string) => {
        if (!fs.existsSync(absDir)) return;
        for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
          const absEntry = path.join(absDir, entry.name);
          const relEntry = path.posix.join(relDir, entry.name);
          if (entry.isDirectory()) {
            if (entry.name === 'build' || entry.name === '.gradle') continue;
            addDirRecursive(absEntry, relEntry);
          } else {
            rootFolder.file(relEntry, fs.readFileSync(absEntry));
          }
        }
      };
      addDirRecursive(path.join(__dirname, 'app'), 'app');

      const buffer = await zip.generateAsync({ type: 'nodebuffer' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="LinkShield-Kotlin-Compose.zip"');
      res.send(buffer);
    } catch {
      res.status(500).json({ error: 'Could not bundle the Android project.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LinkShield server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
