import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { PhonePreview, PhoneRoute } from './components/phone/PhonePreview.tsx';
import { ReportScamModal } from './components/ReportScamModal.tsx';
import { Lang } from './i18n/translations.ts';
import {
  CommunityReport,
  ScanHistoryRecord,
  ScanResult,
  ThreatIntelResult,
} from './scanner/types.ts';
import { analyzeUrl } from './scanner/urlAnalyzer.ts';
import { extractAllCandidateUrls } from './scanner/urlExtractor.ts';
import { fetchCommunityReports, lookupHostCommunityReports } from './services/communityApi.ts';
import {
  clearAllScanHistory,
  deleteScanRecord,
  loadScanHistory,
  saveScanRecord,
} from './storage/historyStore.ts';

const LANG_KEY = 'linkshield_lang';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'am' ? 'am' : 'en';
    } catch {
      return 'en';
    }
  });
  const [route, setRoute] = useState<PhoneRoute>('home');
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sharedNotice, setSharedNotice] = useState<string | null>(null);
  const [extractedLinks, setExtractedLinks] = useState<string[]>([]);
  const [activeResult, setActiveResult] = useState<ScanResult | null>(null);
  const [threatIntel, setThreatIntel] = useState<ThreatIntelResult | null>(null);
  const [communityMatches, setCommunityMatches] = useState<CommunityReport[]>([]);
  const [communityCount, setCommunityCount] = useState<number>(0);
  const [interceptMode, setInterceptMode] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [communityRefreshTick, setCommunityRefreshTick] = useState(0);
  const [history, setHistory] = useState<ScanHistoryRecord[]>(() => loadScanHistory());
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    void fetchCommunityReports()
      .then((list) => setCommunityCount(list.length))
      .catch(() => {});
  }, [communityRefreshTick]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2800);
  }, []);

  const runLiveEnrichment = useCallback(async (result: ScanResult) => {
    setCommunityMatches([]);
    if (result.scheme === 'tg') {
      setThreatIntel({
        status: 'unsupported_scheme',
        provider: 'Google Safe Browsing',
        matches: [],
        message: 'Safe Browsing checks HTTP/HTTPS URLs. Telegram deep links are inspected locally.',
      });
    } else {
      setThreatIntel({
        status: 'loading',
        provider: 'Google Safe Browsing',
        matches: [],
        message: 'Checking Safe Browsing threat lists via server proxy...',
      });
      try {
        const res = await fetch('/api/threat-check', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: result.normalizedUrl }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ThreatIntelResult;
        setThreatIntel(data);
      } catch {
        setThreatIntel({
          status: 'offline',
          provider: 'Google Safe Browsing',
          matches: [],
          message: 'Threat-intel proxy unreachable right now. Local & Telegram rules remain active.',
        });
      }
    }

    const matches = await lookupHostCommunityReports(result.hostname);
    setCommunityMatches(matches);
  }, []);

  const executeScan = useCallback(
    (raw: string, opts?: { focusResultScreen?: boolean; intercept?: boolean; notice?: string }) => {
      const outcome = analyzeUrl(raw);
      if (!outcome.ok) {
        setValidationError(outcome.error);
        return false;
      }
      setValidationError(null);
      setSharedNotice(opts?.notice ?? null);
      setInterceptMode(Boolean(opts?.intercept));
      const updatedHistory = saveScanRecord(outcome.result);
      setHistory(updatedHistory);
      setActiveResult(outcome.result);
      void runLiveEnrichment(outcome.result);
      if (opts?.focusResultScreen) setRoute('result');
      return true;
    },
    [runLiveEnrichment]
  );

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setValidationError('Your clipboard is empty. Copy a link or Telegram message first.');
        return;
      }
      const links = extractAllCandidateUrls(text);
      setExtractedLinks(links);
      if (links.length > 1) {
        setUrlInput(links[0]);
        setValidationError(null);
        setSharedNotice(`${links.length} links extracted from clipboard. Review each link below.`);
      } else if (links.length === 1) {
        setUrlInput(links[0]);
        setValidationError(null);
        setSharedNotice('Link extracted from clipboard. Review and press Scan.');
      } else {
        setUrlInput(text.trim());
        setValidationError(null);
        setSharedNotice(null);
      }
    } catch {
      setValidationError('Clipboard access was blocked. Paste directly into the URL field.');
    }
  };

  const handleScan = () => {
    const trimmed = urlInput.trim();
    if (trimmed.includes(' ')) {
      const links = extractAllCandidateUrls(trimmed);
      if (links.length > 0) {
        setExtractedLinks(links);
        setUrlInput(links[0]);
        executeScan(links[0], {
          focusResultScreen: true,
          notice:
            links.length > 1
              ? `Found ${links.length} links in message. Inspecting first link — tap others below.`
              : 'Extracted link from message.',
        });
        return;
      }
    }
    setExtractedLinks([]);
    executeScan(urlInput, { focusResultScreen: true });
  };

  const handleInspectUrl = (url: string, sourceLabel?: string) => {
    setExtractedLinks([]);
    setUrlInput(url);
    executeScan(url, {
      focusResultScreen: true,
      intercept: sourceLabel === 'QR Image' || sourceLabel === 'QR Camera' || sourceLabel === 'Sample QR',
      notice: sourceLabel ? `Loaded from ${sourceLabel} — inspected before opening.` : undefined,
    });
  };

  const handleOpenRecord = (record: ScanHistoryRecord) => {
    setInterceptMode(false);
    setActiveResult(record);
    void runLiveEnrichment(record);
    setRoute('result');
  };

  const handleDeleteRecord = (id: number) => {
    setHistory(deleteScanRecord(id));
    showToast('Scan record removed from local history.');
  };

  const handleClearHistory = () => {
    setHistory(clearAllScanHistory());
    showToast('Local scan history cleared.');
  };

  const handleDownloadZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const res = await fetch('/api/export-android');
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'LinkShield-Kotlin-Compose.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Downloaded pure Kotlin + Compose Android project.');
    } catch {
      showToast('Could not download Android ZIP. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="studio-backdrop relative flex min-h-dvh flex-col items-center justify-center px-3 py-5 text-[#F2FBFC]">
      <PhonePreview
        lang={lang}
        onLangChange={setLang}
        route={route}
        onRouteChange={setRoute}
        urlInput={urlInput}
        onUrlInputChange={(val) => {
          setUrlInput(val);
          if (validationError) setValidationError(null);
        }}
        validationError={validationError}
        sharedNotice={sharedNotice}
        onClearSharedNotice={() => setSharedNotice(null)}
        extractedLinks={extractedLinks}
        onPickExtractedLink={(url) => {
          setUrlInput(url);
          executeScan(url, { focusResultScreen: true });
        }}
        onPaste={handlePaste}
        onScan={handleScan}
        onInspectUrl={handleInspectUrl}
        activeResult={activeResult}
        threatIntel={threatIntel}
        communityMatches={communityMatches}
        communityCount={communityCount}
        onCommunityCountChange={setCommunityCount}
        interceptMode={interceptMode}
        onCancelIntercept={() => {
          setInterceptMode(false);
          setRoute('home');
          showToast('Canceled — stayed safe.');
        }}
        onConfirmOpenSafely={() => {
          setInterceptMode(false);
          showToast('Preview mode: external navigation blocked for safety.');
        }}
        onOpenReportModal={() => setReportModalOpen(true)}
        communityRefreshTick={communityRefreshTick}
        history={history}
        onOpenRecord={handleOpenRecord}
        onDeleteRecord={handleDeleteRecord}
        onClearHistory={handleClearHistory}
        onToast={showToast}
        elevated
      />

      <button
        type="button"
        onClick={handleDownloadZip}
        disabled={isExporting}
        className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-[#081A2B]/90 px-3.5 text-xs font-medium text-[#CBE4EC] transition-colors hover:border-[#22D3C5]/45 hover:text-white disabled:opacity-60"
      >
        <Download className="h-3.5 w-3.5 text-[#5EEAD4]" />
        <span>{isExporting ? 'Preparing Kotlin ZIP...' : 'Export Kotlin + Compose ZIP'}</span>
      </button>

      <ReportScamModal
        open={reportModalOpen}
        lang={lang}
        initialScan={activeResult}
        onClose={() => setReportModalOpen(false)}
        onSubmitted={() => {
          setCommunityRefreshTick((tick) => tick + 1);
          if (activeResult) {
            void lookupHostCommunityReports(activeResult.hostname).then(setCommunityMatches);
          }
          setRoute('community');
        }}
        onToast={showToast}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[#22D3C5]/35 bg-[#061C29] px-4 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#22D3C5]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
