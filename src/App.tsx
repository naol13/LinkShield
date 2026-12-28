import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Download, Share2 } from 'lucide-react';
import { PhonePreview, PhoneRoute } from './components/phone/PhonePreview.tsx';
import { CheckLinksPhone, WelcomePhone } from './components/phone/ShowcasePhones.tsx';
import { RulesReference } from './components/RulesReference.tsx';
import { SourceExplorer } from './components/SourceExplorer.tsx';
import { VerificationRunner } from './components/VerificationRunner.tsx';
import { SAMPLE_SHARED_MESSAGES, SAMPLE_URLS } from './data/sampleUrls.ts';
import { downloadKotlinProjectZip, KOTLIN_PROJECT_FILES } from './export/kotlinProject.ts';
import { ScanHistoryRecord, ScanResult } from './scanner/types.ts';
import { analyzeUrl } from './scanner/urlAnalyzer.ts';
import { extractCandidateUrl } from './scanner/urlExtractor.ts';
import {
  clearAllScanHistory,
  deleteScanRecord,
  loadScanHistory,
  saveScanRecord,
} from './storage/historyStore.ts';

export default function App() {
  const [route, setRoute] = useState<PhoneRoute>('home');
  const [urlInput, setUrlInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sharedNotice, setSharedNotice] = useState<string | null>(null);
  const [activeResult, setActiveResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryRecord[]>(() => loadScanHistory());
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 2600);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setValidationError('Your clipboard is empty. Copy a link or type one above.');
        return;
      }
      const extracted = extractCandidateUrl(text);
      if (extracted) {
        setUrlInput(extracted);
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
    const outcome = analyzeUrl(urlInput);
    if (!outcome.ok) {
      setValidationError(outcome.error);
      return;
    }
    setValidationError(null);
    setSharedNotice(null);
    const updatedHistory = saveScanRecord(outcome.result);
    setHistory(updatedHistory);
    setActiveResult(outcome.result);
    if (focusResultScreen) {
      setRoute('result');
    }
  };

  const handleLoadSampleUrl = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    setValidationError(null);
    setSharedNotice('Sample loaded for review — tap Scan Link.');
    const outcome = analyzeUrl(sampleUrl);
    if (outcome.ok) {
      setActiveResult(outcome.result);
    } else {
      setActiveResult(null);
      setValidationError(outcome.error);
    }
  };

  const handleSimulateShare = (messageText: string, sourceLabel: string) => {
    const extracted = extractCandidateUrl(messageText);
    setRoute('home');
    if (extracted) {
      setUrlInput(extracted);
      setValidationError(null);
      setSharedNotice(`Extracted from ${sourceLabel}. Review before scanning.`);
    } else {
      setUrlInput('');
      setSharedNotice(null);
      setValidationError(`No HTTP or HTTPS link found in shared ${sourceLabel.toLowerCase()}.`);
    }
  };

  const handleOpenRecord = (record: ScanHistoryRecord) => {
    setActiveResult(record);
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
      {/* Strict Three-Zone Top Bar Contract */}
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

      {/* Main Three-Screen Showcase Stage echoing the uploaded inspiration */}
      <main id="preview" className="scroll-mt-20 pb-14 pt-8 lg:pt-10">
        <div className="mx-auto max-w-6xl px-6">
          {/* Compact centered hero heading above the 3 glowing phones */}
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium text-[#5EEAD4]">
              Kotlin + Jetpack Compose · SQLite · Offline-First
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Suspicious URL screening designed for everyday Android use
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#9DBBC9]">
              All three screens are live and synchronized locally—no internet access, accounts, or invasive permissions.
            </p>
          </div>

          {/* Interactive Triptych: Desktop shows 3 glowing phones; mobile shows single primary phone */}
          <div className="mt-10 grid items-center justify-items-center gap-7 lg:grid-cols-[1fr_1.16fr_1fr] lg:gap-6">
            {/* Left Phone: Welcome (desktop & tablet) */}
            <div className="hidden w-full transition-transform duration-300 lg:block lg:-rotate-[4deg] lg:translate-y-4 lg:hover:rotate-0 lg:hover:translate-y-2">
              <WelcomePhone onGetStarted={focusCheckInput} />
            </div>

            {/* Center Phone: Full Interactive Dashboard / History / Tips / Result */}
            <div className="z-10 w-full">
              <PhonePreview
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
                onPaste={handlePaste}
                onScan={() => handleScan(true)}
                activeResult={activeResult}
                history={history}
                onOpenRecord={handleOpenRecord}
                onDeleteRecord={handleDeleteRecord}
                onClearHistory={handleClearHistory}
                elevated
              />
            </div>

            {/* Right Phone: Check Links + Dramatic Earth Horizon Result (desktop & tablet) */}
            <div className="hidden w-full transition-transform duration-300 lg:block lg:rotate-[4deg] lg:translate-y-4 lg:hover:rotate-0 lg:hover:translate-y-2">
              <CheckLinksPhone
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
              />
            </div>
          </div>

          {/* Clean Companion Testing Bar underneath the showcase */}
          <div className="mt-12 grid gap-6 rounded-3xl border border-white/10 bg-[#061322]/90 p-6 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-base font-semibold text-white">
                  Try sample links
                </h2>
                <span className="text-xs text-[#7393A6]">
                  {KOTLIN_PROJECT_FILES.length} Android files · 0 permissions · API 23+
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
                  Test Android shared text
                </h2>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-[#8AA7B8]">
                Extracts a candidate link from <span className="font-mono text-[#D5F3F5]">ACTION_SEND</span> messages for manual review.
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {SAMPLE_SHARED_MESSAGES.map((msg) => (
                  <button
                    key={msg.source}
                    type="button"
                    onClick={() => handleSimulateShare(msg.text, msg.source)}
                    className="h-9 rounded-lg border border-white/15 bg-[#0A1F33] px-3 text-xs font-medium text-[#D2EAF0] transition-colors hover:border-[#22D3C5]/45 hover:text-white whitespace-nowrap"
                  >
                    Share: {msg.source}
                  </button>
                ))}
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
          <span>LinkShield v1.0 · Offline heuristic URL screening</span>
          <span>Package com.linkshield.app · Min SDK 23 · SQLite linkshield.db</span>
        </div>
      </footer>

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
