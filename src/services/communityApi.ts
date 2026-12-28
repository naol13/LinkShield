import { CommunityReport, ScamCategory } from '../scanner/types.ts';

const REPORTER_ID_KEY = 'linkshield_reporter_id';
const REPORTER_NAME_KEY = 'linkshield_reporter_name';

export interface CommunityFeedItem extends CommunityReport {
  confirmedByMe?: boolean;
}

export function getOrCreateReporterId(): string {
  try {
    const existing = localStorage.getItem(REPORTER_ID_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,80}$/.test(existing)) {
      return existing;
    }
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `ls_${crypto.randomUUID().replace(/-/g, '').slice(0, 24)}`
        : `ls_${Math.random().toString(36).slice(2, 14)}${Date.now().toString(36)}`;
    localStorage.setItem(REPORTER_ID_KEY, generated);
    return generated;
  } catch {
    return `ls_${Date.now().toString(36)}_temp`;
  }
}

export function getSavedReporterName(): string {
  try {
    return localStorage.getItem(REPORTER_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function saveReporterName(name: string): void {
  try {
    localStorage.setItem(REPORTER_NAME_KEY, name.trim().slice(0, 40));
  } catch {
    // ignore storage errors
  }
}

export async function fetchCommunityReports(opts?: {
  category?: 'all' | ScamCategory;
  hostname?: string;
}): Promise<CommunityFeedItem[]> {
  const params = new URLSearchParams();
  params.set('reporterId', getOrCreateReporterId());
  if (opts?.category && opts.category !== 'all') {
    params.set('category', opts.category);
  }
  if (opts?.hostname) {
    params.set('hostname', opts.hostname.toLowerCase());
  }

  const res = await fetch(`/api/community-reports?${params.toString()}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = (await res.json()) as { reports?: CommunityFeedItem[] };
  return Array.isArray(data.reports) ? data.reports : [];
}

export async function lookupHostCommunityReports(hostname: string): Promise<CommunityFeedItem[]> {
  if (!hostname) return [];
  try {
    return await fetchCommunityReports({ hostname });
  } catch {
    return [];
  }
}

export async function submitCommunityReport(params: {
  url: string;
  category: ScamCategory;
  note: string;
  riskScore: number;
  reporterName?: string;
}): Promise<CommunityFeedItem> {
  const reporterId = getOrCreateReporterId();
  const displayName = (params.reporterName || getSavedReporterName() || 'Community Member')
    .trim()
    .slice(0, 40);
  if (displayName && displayName !== 'Community Member') {
    saveReporterName(displayName);
  }

  const res = await fetch('/api/community-reports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: params.url,
      category: params.category,
      note: params.note.trim().slice(0, 280),
      riskScore: Math.max(0, Math.min(100, Math.round(params.riskScore))),
      reporterId,
      reporterName: displayName,
    }),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not publish report.');
  }

  const data = (await res.json()) as { report: CommunityFeedItem };
  return data.report;
}

export async function toggleCommunityConfirmation(reportId: string): Promise<{
  confirmationsCount: number;
  confirmedByMe: boolean;
}> {
  const reporterId = getOrCreateReporterId();
  const res = await fetch(`/api/community-reports/${encodeURIComponent(reportId)}/confirm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reporterId }),
  });
  if (!res.ok) {
    throw new Error('Could not update confirmation.');
  }
  return (await res.json()) as { confirmationsCount: number; confirmedByMe: boolean };
}

export async function deleteCommunityReport(reportId: string): Promise<void> {
  const reporterId = getOrCreateReporterId();
  const res = await fetch(`/api/community-reports/${encodeURIComponent(reportId)}`, {
    method: 'DELETE',
    headers: { 'x-reporter-id': reporterId },
  });
  if (!res.ok) {
    throw new Error('Could not remove report.');
  }
}
