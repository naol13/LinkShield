import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Clock,
  Home,
  Info,
  Lock,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { SECURITY_TIPS } from '../../data/securityTips.ts';
import { formatReadableDate } from '../../scanner/urlAnalyzer.ts';
import { RiskLevel, ScanHistoryRecord, ScanResult } from '../../scanner/types.ts';
import {
  CheckLinksRibbonHeader,
  DashboardWaveGrid,
  LinkShieldLogo,
  RichEarthHorizon,
} from './AuroraArt.tsx';
import { RiskArcGauge } from './RiskArcGauge.tsx';

export type PhoneRoute = 'home' | 'result' | 'history' | 'tips';

interface PhonePreviewProps {
  route: PhoneRoute;
  onRouteChange: (route: PhoneRoute) => void;
  urlInput: string;
  onUrlInputChange: (val: string) => void;
  validationError: string | null;
  sharedNotice: string | null;
  onClearSharedNotice: () => void;
  onPaste: () => void;
  onScan: () => void;
  activeResult: ScanResult | null;
  history: ScanHistoryRecord[];
  onOpenRecord: (record: ScanHistoryRecord) => void;
  onDeleteRecord: (id: number) => void;
  onClearHistory: () => void;
  elevated?: boolean;
}

const RISK_META: Record<
  RiskLevel,
  {
    color: string;
    softBg: string;
    border: string;
    label: string;
    Icon: typeof ShieldCheck;
  }
> = {
  Low: {
    color: '#22C55E',
    softBg: 'rgba(34, 197, 94, 0.16)',
    border: 'rgba(34, 197, 94, 0.35)',
    label: 'Low Risk',
    Icon: ShieldCheck,
  },
  Medium: {
    color: '#F59E0B',
    softBg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.35)',
    label: 'Medium Risk',
    Icon: AlertTriangle,
  },
  High: {
    color: '#EF4444',
    softBg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.35)',
    label: 'High Risk',
    Icon: ShieldAlert,
  },
};

export function PhonePreview({
  route,
  onRouteChange,
  urlInput,
  onUrlInputChange,
  validationError,
  sharedNotice,
  onClearSharedNotice,
  onPaste,
  onScan,
  activeResult,
  history,
  onOpenRecord,
  onDeleteRecord,
  onClearHistory,
  elevated = true,
}: PhonePreviewProps) {
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [expandedTipId, setExpandedTipId] = useState<string>(SECURITY_TIPS[0].id);

  const highCount = history.filter((r) => r.riskLevel === 'High').length;
  const mediumCount = history.filter((r) => r.riskLevel === 'Medium').length;
  const lowCount = history.filter((r) => r.riskLevel === 'Low').length;
  const totalScans = history.length;

  const pct = (count: number) =>
    totalScans === 0 ? '0%' : `${Math.round((count / totalScans) * 100)}%`;

  // Compute genuine local summary breakdowns (Today vs All Time)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayScans = history.filter((r) => new Date(r.scanDate).getTime() >= todayStart.getTime()).length;

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekScans = history.filter((r) => new Date(r.scanDate).getTime() >= weekAgo).length;

  const activeRiskMeta = activeResult ? RISK_META[activeResult.riskLevel] : RISK_META.Low;

  return (
    <div className="mx-auto w-full max-w-[348px]">
      <div
        className={`relative overflow-hidden rounded-[40px] bg-[#020A14] ${
          elevated ? 'inspo-phone-shell' : 'inspo-phone-shell-inactive'
        }`}
      >
        {/* Minimal status bar matching inspiration */}
        <div className="relative z-20 flex items-center justify-between bg-gradient-to-b from-[#076659]/90 to-[#065252]/70 px-6 pb-1 pt-3 text-[11px] font-semibold text-white">
          <span className="tabular-nums">9:41</span>
          <div className="h-3.5 w-16 rounded-full bg-black/45" aria-hidden="true" />
          <div className="flex items-center gap-1.5 text-[10px] text-white/90">
            <svg width="14" height="10" viewBox="0 0 14 10" fill="none" aria-hidden="true">
              <rect x="0.5" y="6" width="2" height="3.5" rx="0.6" fill="currentColor" />
              <rect x="4" y="4.2" width="2" height="5.3" rx="0.6" fill="currentColor" />
              <rect x="7.5" y="2.2" width="2" height="7.3" rx="0.6" fill="currentColor" />
              <rect x="11" y="0.5" width="2" height="9" rx="0.6" fill="currentColor" fillOpacity="0.45" />
            </svg>
            <svg width="18" height="10" viewBox="0 0 18 10" fill="none" aria-hidden="true">
              <rect x="0.5" y="0.8" width="14.5" height="8.4" rx="2" stroke="currentColor" strokeOpacity="0.7" />
              <rect x="2" y="2.3" width="11.5" height="5.4" rx="1" fill="currentColor" />
              <rect x="16" y="3.2" width="1.5" height="3.6" rx="0.5" fill="currentColor" fillOpacity="0.7" />
            </svg>
          </div>
        </div>

        {/* Scrollable Screen Container */}
        <div className="custom-scroll relative h-[610px] overflow-y-auto bg-[#020A14] pb-[72px]">
          {/* ==================== HOME DASHBOARD (CENTER INSPIRATION SCREEN) ==================== */}
          {route === 'home' && (
            <div className="relative flex min-h-full flex-col">
              <div className="inspo-top-glow relative overflow-hidden px-4 pb-4 pt-2.5">
                {/* Brand Row */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#031F24]/70 shadow-md">
                      <LinkShieldLogo className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-[#CCFBF1]/90">Offline Protection</div>
                      <div className="font-display text-[15px] font-bold leading-tight text-white">
                        LinkShield
                      </div>
                    </div>
                  </div>
                </div>

                {/* Translucent protection banner matching inspiration pill */}
                <div className="relative z-10 mt-3 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-[11px] font-medium text-[#ECFDF5] backdrop-blur-md">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#99F6E4]" />
                  <span>Offline Heuristic Scanner Active</span>
                </div>

                {/* Radial concentric wave halo behind thick white glowing ring */}
                <div className="relative mt-2 pt-2">
                  <DashboardWaveGrid />
                  <div className="relative z-10">
                    <RiskArcGauge
                      value={totalScans === 0 ? 75 : Math.min(100, Math.max(20, (totalScans / Math.max(10, totalScans)) * 100))}
                      maxValue={100}
                      displayValue={String(totalScans)}
                      caption="Total Links Scanned"
                      size="home"
                    />
                  </div>
                </div>

                {/* Three Frosted Cyan-Teal Glass Cards matching inspiration */}
                <div className="relative z-10 mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: 'High', count: highCount, color: '#EF4444' },
                    { label: 'Medium', count: mediumCount, color: '#F59E0B' },
                    { label: 'Low', count: lowCount, color: '#22C55E' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onRouteChange('history')}
                      className="inspo-glass-tile flex flex-col rounded-2xl border border-[#8CE7F5]/25 px-2.5 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-white">{item.label}</span>
                        <span
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-[#031B26]/70"
                          aria-hidden="true"
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                        </span>
                      </div>
                      <div className="mt-4 flex items-baseline justify-between gap-1">
                        <span className="text-[11px] font-semibold text-[#EAFBFF] tabular-nums">
                          {item.count} {item.count === 1 ? 'Link' : 'Links'}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#7CECE3] tabular-nums">
                          {pct(item.count)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick URL Input inside Home (for mobile & direct entry) */}
              <div className="px-4 pt-3">
                <div className="rounded-2xl border border-white/12 bg-[#081523]/95 p-3">
                  {sharedNotice && (
                    <div className="mb-2 flex items-start justify-between gap-2 rounded-xl border border-[#22D3C5]/30 bg-[#22D3C5]/10 px-2.5 py-1.5 text-[10.5px] text-[#B8F5F0]">
                      <span>{sharedNotice}</span>
                      <button
                        type="button"
                        onClick={onClearSharedNotice}
                        aria-label="Dismiss notice"
                        className="shrink-0 text-[#99F6E4] hover:text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-1.5">
                    <div className="relative flex-1">
                      <Search
                        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6F95A8]"
                        aria-hidden="true"
                      />
                      <input
                        id="phone-url-input"
                        type="text"
                        value={urlInput}
                        onChange={(e) => onUrlInputChange(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') onScan();
                        }}
                        placeholder="Paste URL to scan..."
                        autoComplete="off"
                        spellCheck={false}
                        className="h-9 w-full rounded-xl border border-white/10 bg-[#030B14] pl-8 pr-2.5 font-mono text-[11px] text-white placeholder-[#5C7C90] focus:border-[#22D3C5] focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={onPaste}
                      aria-label="Paste URL"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#0E2438] text-[#CFEAF0] hover:bg-[#153450]"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onScan}
                      className="h-9 shrink-0 rounded-xl bg-gradient-to-r from-[#0EA58A] to-[#22D3C5] px-3 text-[11px] font-bold text-[#021216] hover:brightness-110 active:scale-[0.98]"
                    >
                      Scan
                    </button>
                  </div>

                  {validationError && (
                    <p role="alert" className="mt-1.5 text-[10.5px] text-[#FCA5A5]">
                      {validationError}
                    </p>
                  )}
                </div>
              </div>

              {/* Statistical Summary section directly matching center inspiration screen */}
              <div className="px-4 pb-3 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[14px] font-bold text-white">Scan Summary</h3>
                  <button
                    type="button"
                    onClick={() => onRouteChange('history')}
                    className="text-[11px] font-medium text-[#8BB6C7] hover:text-white"
                  >
                    See all
                  </button>
                </div>

                <div className="mt-2.5 space-y-2">
                  {[
                    { label: 'Scanned Today', sub: 'Local device storage', value: todayScans },
                    { label: 'Last 7 Days', sub: 'Offline SQLite history', value: weekScans },
                    { label: 'Total Saved Scans', sub: 'All completed checks', value: totalScans },
                  ].map((row) => (
                    <button
                      key={row.label}
                      type="button"
                      onClick={() => onRouteChange('history')}
                      className="inspo-glass-row flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-white/8 px-3 py-2 text-left transition-colors hover:border-[#22D3C5]/30"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/8 text-[#D8F3F7]">
                          <Calendar className="h-3.5 w-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">{row.label}</div>
                          <div className="text-[10px] text-[#7D9BAF]">{row.sub}</div>
                        </div>
                      </div>
                      <span className="font-display text-xs font-bold text-[#38BDF8] tabular-nums">
                        {row.value} {row.value === 1 ? 'Link' : 'Links'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================== FULL RESULT SCREEN ==================== */}
          {route === 'result' && activeResult && (
            <div className="flex min-h-full flex-col bg-gradient-to-b from-[#043D3A] via-[#041524] to-[#020A14]">
              <div className="relative overflow-hidden px-4 pb-3 pt-2">
                <CheckLinksRibbonHeader />
                <div className="relative z-10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onRouteChange('home')}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                    aria-label="Back to Home"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <h2 className="font-display text-sm font-semibold text-white">Scan Results</h2>
                  <div className="w-9" aria-hidden="true" />
                </div>

                <div className="relative z-10 mt-3 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#99F6E4]/45 bg-[#0A4A4F]/70 shadow-[0_0_24px_rgba(45,212,191,0.5)]">
                    <Zap className="h-5 w-5 fill-[#99F6E4] text-[#99F6E4]" />
                  </div>
                </div>
              </div>

              <div className="space-y-3 px-4 pb-4">
                <RichEarthHorizon riskColor={activeRiskMeta.color} />

                <div
                  className="rounded-2xl border bg-[#071626]/95 p-3.5"
                  style={{ borderColor: activeRiskMeta.border }}
                >
                  <RiskArcGauge
                    value={activeResult.riskScore}
                    maxValue={100}
                    displayValue={String(activeResult.riskScore)}
                    caption="Heuristic score (0–100)"
                    accentColor={activeRiskMeta.color}
                    size="result"
                  />
                  <div className="mt-2 flex items-center justify-center gap-1.5">
                    <activeRiskMeta.Icon className="h-4 w-4" style={{ color: activeRiskMeta.color }} />
                    <span
                      className="font-display text-sm font-bold"
                      style={{ color: activeRiskMeta.color }}
                    >
                      {activeRiskMeta.label}
                    </span>
                  </div>
                  <p className="mt-1 text-center text-[11px] text-[#A5C1CF]">
                    {activeResult.classificationMeaning}
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#081523] p-3 space-y-2">
                  <div>
                    <div className="text-[10px] font-medium text-[#7C9CB0]">Submitted URL</div>
                    <p className="mt-0.5 break-all font-mono text-[10.5px] text-white">
                      {activeResult.url}
                    </p>
                  </div>
                  {activeResult.normalizedUrl !== activeResult.url && (
                    <div className="border-t border-white/8 pt-2">
                      <div className="text-[10px] font-medium text-[#7C9CB0]">Normalized URL</div>
                      <p className="mt-0.5 break-all font-mono text-[10.5px] text-[#7CECE3]">
                        {activeResult.normalizedUrl}
                      </p>
                    </div>
                  )}
                  <div className="border-t border-white/8 pt-2 text-[10.5px] text-[#84A3B6]">
                    Host: <span className="font-mono text-white">{activeResult.hostname}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-white">
                    Detected Indicators ({activeResult.detectedIndicators.length})
                  </div>
                  {activeResult.detectedIndicators.length === 0 ? (
                    <div className="rounded-2xl border border-[#22C55E]/25 bg-[#22C55E]/10 p-3 text-[11px] leading-relaxed text-[#DCFCE7]">
                      None of the seven configured suspicious indicators were detected. A Low result is never a guarantee of safety.
                    </div>
                  ) : (
                    activeResult.detectedIndicators.map((ind) => (
                      <div
                        key={ind.id}
                        className="rounded-2xl border border-white/10 bg-[#081523] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-white">{ind.title}</span>
                          <span className="font-mono text-[10.5px] font-semibold text-[#FBBF24] tabular-nums">
                            +{ind.weight}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[10.5px] text-[#7CECE3]">
                          {ind.matchedDetail}
                        </p>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-[#9BB6C6]">
                          {ind.explanation}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#06121E] p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                    <Info className="h-3.5 w-3.5 text-[#22D3C5]" />
                    <span>Recommended Action</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#B2CAD6]">
                    {activeResult.recommendation}
                  </p>
                  <p className="border-t border-white/6 pt-1.5 text-[10px] text-[#7C9CB0]">
                    {activeResult.disclaimer} LinkShield never automatically opens URLs.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onRouteChange('home')}
                  className="h-10 w-full rounded-xl border border-[#8CE7F5]/20 bg-[#0E2B3D] text-xs font-semibold text-white hover:bg-[#143B52]"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          )}

          {/* ==================== HISTORY SCREEN ==================== */}
          {route === 'history' && (
            <div className="flex min-h-full flex-col">
              <div className="inspo-top-glow px-4 pb-4 pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">Scan History</h2>
                    <p className="text-[11px] text-[#C5E4EC]">
                      Local SQLite records · {history.length} saved
                    </p>
                  </div>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="flex h-8 items-center gap-1 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/15 px-2.5 text-[11px] font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/25"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 px-4 pt-3">
                {history.length === 0 ? (
                  <div className="mt-10 flex flex-col items-center rounded-2xl border border-white/10 bg-[#081523] px-5 py-10 text-center">
                    <Clock className="h-8 w-8 text-[#4D7388]" />
                    <p className="mt-3 text-sm font-semibold text-white">No scan history available.</p>
                    <p className="mt-1 text-xs text-[#7D9BAF]">
                      Completed scans are saved locally so you can inspect them offline anytime.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {history.map((record) => {
                      const meta = RISK_META[record.riskLevel];
                      const Icon = meta.Icon;
                      return (
                        <div
                          key={record.id}
                          className="inspo-glass-row flex items-center gap-2 rounded-2xl border border-white/8 p-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => onOpenRecord(record)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          >
                            <div
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                              style={{ backgroundColor: meta.softBg }}
                            >
                              <Icon className="h-4 w-4" style={{ color: meta.color }} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-mono text-[11px] text-white">
                                {record.url}
                              </div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px]">
                                <span style={{ color: meta.color }} className="font-semibold">
                                  {record.riskLevel}
                                </span>
                                <span className="text-[#6E8EA1]">·</span>
                                <span className="font-mono text-[#7CECE3] tabular-nums">
                                  {record.riskScore}/100
                                </span>
                              </div>
                              <div className="text-[10px] text-[#668497]">
                                {formatReadableDate(record.scanDate)}
                              </div>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(record.id)}
                            aria-label={`Delete ${record.hostname}`}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#7090A3] hover:bg-[#EF4444]/15 hover:text-[#FCA5A5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== SECURITY TIPS SCREEN ==================== */}
          {route === 'tips' && (
            <div className="flex min-h-full flex-col">
              <div className="inspo-top-glow px-4 pb-4 pt-3">
                <h2 className="font-display text-lg font-bold text-white">Security Tips</h2>
                <p className="text-[11px] text-[#C5E4EC]">
                  Offline phishing awareness &amp; safe browsing
                </p>
              </div>

              <div className="space-y-2 px-4 pt-3">
                {SECURITY_TIPS.map((tip) => {
                  const isOpen = expandedTipId === tip.id;
                  return (
                    <div
                      key={tip.id}
                      className="inspo-glass-row overflow-hidden rounded-2xl border border-white/8"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedTipId(isOpen ? '' : tip.id)}
                        className="flex min-h-[52px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
                      >
                        <div className="min-w-0">
                          <div className="text-[10px] font-medium text-[#5EEAD4]">{tip.category}</div>
                          <div className="text-xs font-semibold text-white">{tip.title}</div>
                        </div>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[#7D9BAF]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-[#7D9BAF]" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="border-t border-white/6 px-3.5 pb-3 pt-2.5">
                          <p className="text-[11px] leading-relaxed text-[#B6CED9]">{tip.summary}</p>
                          <ul className="mt-2 space-y-1">
                            {tip.points.map((point) => (
                              <li
                                key={point}
                                className="flex items-start gap-2 text-[11px] leading-relaxed text-[#95B2C2]"
                              >
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D3C5]" />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Navigation Bar echoing dark frosted bottom dock */}
        <nav
          aria-label="LinkShield Navigation"
          className="absolute bottom-0 left-0 right-0 z-20 grid grid-cols-3 border-t border-white/10 bg-[#040E1A]/95 px-2 pb-2 pt-1.5 backdrop-blur-md"
        >
          {[
            { id: 'home' as PhoneRoute, label: 'Home', Icon: Home },
            { id: 'history' as PhoneRoute, label: 'History', Icon: Clock },
            { id: 'tips' as PhoneRoute, label: 'Tips', Icon: BookOpen },
          ].map(({ id, label, Icon }) => {
            const active = route === id || (route === 'result' && id === 'home');
            return (
              <button
                key={id}
                type="button"
                onClick={() => onRouteChange(id)}
                className={`flex min-h-[46px] flex-col items-center justify-center rounded-xl transition-colors ${
                  active ? 'text-white' : 'text-[#6A889B] hover:text-[#B8D2DE]'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon
                  className="h-5 w-5"
                  style={{ color: active ? '#22D3C5' : undefined }}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                <span className="mt-0.5 text-[10px] font-medium">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Delete Single Confirmation */}
        {pendingDeleteId !== null && (
          <div className="absolute inset-0 z-30 flex items-end justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div className="w-full rounded-3xl border border-white/15 bg-[#091A2B] p-4">
              <h3 className="font-display text-sm font-semibold text-white">Delete scan record?</h3>
              <p className="mt-1 text-xs text-[#9BB6C6]">
                This removes the entry from local device storage.
              </p>
              <div className="mt-3.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPendingDeleteId(null)}
                  className="h-10 flex-1 rounded-xl border border-white/15 bg-[#122A41] text-xs font-semibold text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDeleteRecord(pendingDeleteId);
                    setPendingDeleteId(null);
                  }}
                  className="h-10 flex-1 rounded-xl bg-[#EF4444] text-xs font-semibold text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Clear All Confirmation */}
        {confirmClearAll && (
          <div className="absolute inset-0 z-30 flex items-end justify-center bg-black/70 p-4 backdrop-blur-xs">
            <div className="w-full rounded-3xl border border-white/15 bg-[#091A2B] p-4">
              <h3 className="font-display text-sm font-semibold text-white">Clear all history?</h3>
              <p className="mt-1 text-xs text-[#9BB6C6]">
                All {history.length} saved scan records will be removed permanently.
              </p>
              <div className="mt-3.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="h-10 flex-1 rounded-xl border border-white/15 bg-[#122A41] text-xs font-semibold text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClearAll(false);
                  }}
                  className="h-10 flex-1 rounded-xl bg-[#EF4444] text-xs font-semibold text-white"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
