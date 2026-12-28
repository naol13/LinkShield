import { useCallback, useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Download, ShieldAlert, Share2 } from 'lucide-react';
import { PhonePreview, PhoneRoute } from './components/phone/PhonePreview.tsx';
import { CheckLinksPhone, WelcomePhone } from './components/phone/ShowcasePhones.tsx';
import { ReportScamModal } from './components/ReportScamModal.tsx';
import { RulesReference } from './components/RulesReference.tsx';
import { SourceExplorer } from './components/SourceExplorer.tsx';
import { VerificationRunner } from './components/VerificationRunner.tsx';
import { SAMPLE_SHARED_MESSAGES, SAMPLE_URLS } from './data/sampleUrls.ts';
import { downloadKotlinProjectZip, KOTLIN_PROJECT_FILES } from './export/kotlinProject.ts';
import { fetchCommunityReports, lookupHostCommunityReports } from './services/communityApi.ts';
import { Lang } from './i18n/translations.ts';
import {
  CommunityReport,
  ScanHistoryRecord,
  ScanResult,
  ThreatIntelResult,
} from './scanner/types.ts';
import { analyzeUrl } from './scanner/urlAnalyzer.ts';
import { extractAllCandidateUrls } from './scanner/urlExtractor.ts';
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
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'am' ? 'am' : 'en';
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
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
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
      if (opts?.focusResultScreen) {
        setRoute('result');
      }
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

  const handleScan = (focusResultScreen = false) => {
    const trimmed = urlInput.trim();
    // If user pasted a whole multi-link message directly into input, extract them first
    if (trimmed.includes(' ')) {
      const links = extractAllCandidateUrls(trimmed);
      if (links.length > 0) {
        setExtractedLinks(links);
        setUrlInput(links[0]);
        executeScan(links[0], {
          focusResultScreen,
          notice:
            links.length > 1
              ? `Found ${links.length} links in message. Inspecting first link — tap others below.`
              : 'Extracted link from message.',
        });
        return;
      }
    }
    setExtractedLinks([]);
    executeScan(urlInput, { focusResultScreen });
  };

  const handleLoadSampleUrl = (sampleUrl: string) => {
    setExtractedLinks([]);
    setInterceptMode(false);
    setUrlInput(sampleUrl);
    setValidationError(null);
    setSharedNotice('Sample loaded for review — tap Scan Link.');
    const outcome = analyzeUrl(sampleUrl);
    if (outcome.ok) {
      setActiveResult(outcome.result);
      void runLiveEnrichment(outcome.result);
    } else {
      setActiveResult(null);
      setThreatIntel(null);
      setCommunityMatches([]);
      setValidationError(outcome.error);
    }
  };

  const handleSimulateShare = (messageText: string, sourceLabel: string) => {
    const links = extractAllCandidateUrls(messageText);
    setExtractedLinks(links);
    setInterceptMode(false);
    setRoute('home');
    if (links.length > 0) {
      setUrlInput(links[0]);
      setValidationError(null);
      setSharedNotice(
        links.length > 1
          ? `Extracted ${links.length} links from ${sourceLabel}. Pick each link below.`
          : `Extracted from ${sourceLabel}. Review before scanning.`
      );
    } else {
      setUrlInput('');
      setSharedNotice(null);
      setValidationError(`No HTTP, HTTPS, or tg:// link found in ${sourceLabel.toLowerCase()}.`);
    }
  };

  const handleSimulateIntercept = () => {
    const target = 'tg://login?token=demo_intercept_hijack';
    setExtractedLinks([]);
    setUrlInput(target);
    executeScan(target, {
      focusResultScreen: true,
      intercept: true,
      notice: 'Intercepted before Telegram could open it.',
    });
    const el = document.getElementById('preview');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    const updated = deleteScanRecord(id);
    setHistory(updated);
    showToast('Scan record removed from local history.');
  };

  const handleClearHistory = () => {
    const updated = clearAllScanHistory();
    setHistory(updated);
    showToast('Local scan history cleared.');
  };

  const handleDownloadZip = async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      await downloadKotlinProjectZip();
      showToast('Downloaded LinkShield-Kotlin-Compose.zip');
    } catch {
      showToast('Could not generate the ZIP archive. Try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const focusCheckInput = () => {
    const el =
      document.getElementById('triptych-url-input') ||
      document.getElementById('phone-url-input');
    if (el) {
      el.focus();
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="studio-backdrop min-h-screen text-[#F2FBFC]">
      {/* Strict Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#020810]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          <a
            href="#preview"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            LinkShield
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#9AB5C6] md:flex">
            <a href="#preview" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Preview
            </a>
            <a href="#verification" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Tests
            </a>
            <a href="#kotlin-source" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Kotlin Source
            </a>
            <a href="#detection-rules" className="transition-colors hover:text-white whitespace-nowrap shrink-0">
              Detection Rules
            </a>
          </nav>

          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={isExporting}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#22D3C5] px-3.5 text-xs font-semibold text-[#021216] transition-colors hover:bg-[#5EEAD4] disabled:opacity-60 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isExporting ? 'Exporting...' : 'Download ZIP'}</span>
          </button>
        </div>
      </header>

      {/* Main Three-Screen Interactive Showcase */}
      <main id="preview" className="scroll-mt-20 pb-14 pt-8 lg:pt-10">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium text-[#5EEAD4]">
              LinkShield v2.0 · Safe Browsing · Telegram Hijack Shield · EN / አማ
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Stop phishing links &amp; Telegram account takeovers before they open
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9DBBC9]">
              Combines 10 local &amp; Telegram rules, QR code inspection, optional Google Safe Browsing checks, and a community scam feed—private scan history stays on your device.
            </p>
          </div>

          <div className="mt-10 grid items-center justify-items-center gap-7 lg:grid-cols-[1fr_1.16fr_1fr] lg:gap-6">
            <div className="hidden w-full transition-transform duration-300 lg:block lg:-rotate-[4deg] lg:translate-y-4 lg:hover:rotate-0 lg:hover:translate-y-2">
              <WelcomePhone lang={lang} onGetStarted={focusCheckInput} />
            </div>

            <div className="z-10 w-full">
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
                onScan={() => handleScan(true)}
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
            </div>

            <div className="hidden w-full transition-transform duration-300 lg:block lg:rotate-[4deg] lg:translate-y-4 lg:hover:rotate-0 lg:hover:translate-y-2">
              <CheckLinksPhone
                lang={lang}
                urlInput={urlInput}
                onUrlInputChange={(val) => {
                  setUrlInput(val);
                  if (validationError) setValidationError(null);
                }}
                validationError={validationError}
                sharedNotice={sharedNotice}
                onPaste={handlePaste}
                onScan={() => handleScan(false)}
                onFocusHome={() => setRoute('home')}
                activeResult={activeResult}
                threatIntel={threatIntel}
                communityMatches={communityMatches}
              />
            </div>
          </div>

          {/* Companion Testing Bar */}
          <div className="mt-12 grid gap-6 rounded-3xl border border-white/10 bg-[#061322]/90 p-6 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-white">
                  Try sample links
                </h2>
                <span className="text-xs text-[#7393A6]">
                  {KOTLIN_PROJECT_FILES.length} Android files · API 23+ · Kotlin 2.2.10
                </span>
              </div>

              <div className="mt-3.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {SAMPLE_URLS.map((sample) => {
                  const color =
                    sample.expectedRisk === 'High'
                      ? '#EF4444'
                      : sample.expectedRisk === 'Medium'
                        ? '#F59E0B'
                        : sample.expectedRisk === 'Low'
                          ? '#22C55E'
                          : '#98B2C4';

                  return (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => handleLoadSampleUrl(sample.url)}
                      className="flex flex-col rounded-xl border border-white/10 bg-[#091C2E] px-3 py-2.5 text-left transition-colors hover:border-[#22D3C5]/45 hover:bg-[#0D2840]"
                    >
                      <span className="text-xs font-semibold text-white">{sample.label}</span>
                      <span className="mt-0.5 text-[11px] font-medium" style={{ color }}>
                        {sample.expectedRisk}
                        {sample.group === 'telegram' ? ' · TG' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/8 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
              <div className="flex items-center gap-2">
                <Share2 className="h-4 w-4 text-[#5EEAD4]" />
                <h2 className="font-display text-base font-semibold text-white">
                  Test Telegram shares &amp; intercept
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#8AA7B8]">
                Extracts multiple links from forwarded group messages or simulates tapping a hijack deep link.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLE_SHARED_MESSAGES.map((msg) => (
                  <button
                    key={msg.source}
                    type="button"
                    onClick={() => handleSimulateShare(msg.text, msg.source)}
                    className="h-9 rounded-lg border border-white/15 bg-[#0A1F33] px-3 text-xs font-medium text-[#D2EAF0] transition-colors hover:border-[#22D3C5]/45 hover:text-white whitespace-nowrap"
                  >
                    {msg.source}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleSimulateIntercept}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/15 px-3 text-xs font-semibold text-[#FECACA] transition-colors hover:bg-[#EF4444]/25 whitespace-nowrap"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Simulate Tapped Link</span>
                </button>
              </div>

              <div className="mt-4 flex items-center gap-4 text-xs">
                <a
                  href="#kotlin-source"
                  className="inline-flex items-center gap-1 font-semibold text-[#5EEAD4] hover:text-white"
                >
                  <span>Browse Kotlin Source</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="#detection-rules"
                  className="font-medium text-[#98B7C7] hover:text-white"
                >
                  Detection Rules
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <VerificationRunner
        onLoadIntoPhone={(url) => {
          handleLoadSampleUrl(url);
          const el = document.getElementById('preview');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
      />
      <SourceExplorer onDownloadZip={handleDownloadZip} isExporting={isExporting} />
      <RulesReference />

      <footer className="border-t border-white/8 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-6 text-xs text-[#6D8B9F] sm:flex-row sm:items-center">
          <span>LinkShield v2.0 · Hybrid phishing &amp; Telegram hijack protection</span>
          <span>Package com.linkshield.app · Min SDK 23 · Kotlin 2.2.10 · EN / አማ</span>
        </div>
      </footer>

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
