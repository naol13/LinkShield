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
  ExternalLink,
  Flag,
  Globe,
  Home,
  Info,
  Lock,
  QrCode,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { SECURITY_TIPS } from '../../data/securityTips.ts';
import { Lang, TELEGRAM_RECOVERY_STEPS, UI_TEXT } from '../../i18n/translations.ts';
import { formatReadableDate } from '../../scanner/urlAnalyzer.ts';
import {
  CommunityReport,
  RiskLevel,
  ScanHistoryRecord,
  ScanResult,
  ThreatIntelResult,
} from '../../scanner/types.ts';
import { CommunityFeedPanel } from '../CommunityFeedPanel.tsx';
import { QrScannerPanel } from '../QrScannerPanel.tsx';
import {
  CheckLinksRibbonHeader,
  DashboardWaveGrid,
  LinkShieldLogo,
  RichEarthHorizon,
} from './AuroraArt.tsx';
import { RiskArcGauge } from './RiskArcGauge.tsx';

export type PhoneRoute = 'home' | 'qr' | 'community' | 'result' | 'history' | 'tips';

interface PhonePreviewProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  route: PhoneRoute;
  onRouteChange: (route: PhoneRoute) => void;
  urlInput: string;
  onUrlInputChange: (val: string) => void;
  validationError: string | null;
  sharedNotice: string | null;
  onClearSharedNotice: () => void;
  extractedLinks: string[];
  onPickExtractedLink: (url: string) => void;
  onPaste: () => void;
  onScan: () => void;
  onInspectUrl: (url: string, sourceLabel?: string) => void;
  activeResult: ScanResult | null;
  threatIntel: ThreatIntelResult | null;
  communityMatches: CommunityReport[];
  communityCount: number;
  onCommunityCountChange: (count: number) => void;
  interceptMode: boolean;
  onCancelIntercept: () => void;
  onConfirmOpenSafely: () => void;
  onOpenReportModal: () => void;
  communityRefreshTick: number;
  history: ScanHistoryRecord[];
  onOpenRecord: (record: ScanHistoryRecord) => void;
  onDeleteRecord: (id: number) => void;
  onClearHistory: () => void;
  onToast: (message: string) => void;
  elevated?: boolean;
}

const RISK_META: Record<
  RiskLevel,
  {
    color: string;
    softBg: string;
    border: string;
    label: Record<Lang, string>;
    Icon: typeof ShieldCheck;
  }
> = {
  Low: {
    color: '#22C55E',
    softBg: 'rgba(34, 197, 94, 0.16)',
    border: 'rgba(34, 197, 94, 0.35)',
    label: { en: 'Low Risk', am: 'ዝቅተኛ ስጋት' },
    Icon: ShieldCheck,
  },
  Medium: {
    color: '#F59E0B',
    softBg: 'rgba(245, 158, 11, 0.16)',
    border: 'rgba(245, 158, 11, 0.35)',
    label: { en: 'Medium Risk', am: 'መካከለኛ ስጋት' },
    Icon: AlertTriangle,
  },
  High: {
    color: '#EF4444',
    softBg: 'rgba(239, 68, 68, 0.16)',
    border: 'rgba(239, 68, 68, 0.35)',
    label: { en: 'High Risk', am: 'ከፍተኛ ስጋት' },
    Icon: ShieldAlert,
  },
};

export function PhonePreview({
  lang,
  onLangChange,
  route,
  onRouteChange,
  urlInput,
  onUrlInputChange,
  validationError,
  sharedNotice,
  onClearSharedNotice,
  extractedLinks,
  onPickExtractedLink,
  onPaste,
  onScan,
  onInspectUrl,
  activeResult,
  threatIntel,
  communityMatches,
  communityCount,
  onCommunityCountChange,
  interceptMode,
  onCancelIntercept,
  onConfirmOpenSafely,
  onOpenReportModal,
  communityRefreshTick,
  history,
  onOpenRecord,
  onDeleteRecord,
  onClearHistory,
  onToast,
  elevated = true,
}: PhonePreviewProps) {
  const t = UI_TEXT[lang];
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
  const [expandedTipId, setExpandedTipId] = useState<string>(SECURITY_TIPS[0].id);

  const highCount = history.filter((r) => r.riskLevel === 'High').length;
  const mediumCount = history.filter((r) => r.riskLevel === 'Medium').length;
  const lowCount = history.filter((r) => r.riskLevel === 'Low').length;
  const totalScans = history.length;

  const pct = (count: number) =>
    totalScans === 0 ? '0%' : `${Math.round((count / totalScans) * 100)}%`;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayScans = history.filter(
    (r) => new Date(r.scanDate).getTime() >= todayStart.getTime()
  ).length;

  const activeRiskMeta = activeResult ? RISK_META[activeResult.riskLevel] : RISK_META.Low;

  const intelTone =
    threatIntel?.status === 'flagged'
      ? { color: '#EF4444', bg: 'rgba(239,68,68,0.14)', border: 'rgba(239,68,68,0.38)', label: 'Threat Listed' }
      : threatIntel?.status === 'clean'
        ? { color: '#22C55E', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.3)', label: 'No Matches' }
        : threatIntel?.status === 'loading'
          ? { color: '#67E8F9', bg: 'rgba(34,211,238,0.12)', border: 'rgba(34,211,238,0.28)', label: 'Checking...' }
          : { color: '#F59E0B', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.28)', label: threatIntel?.status === 'unconfigured' ? 'Key Needed' : threatIntel?.status === 'unsupported_scheme' ? 'Deep Link' : 'Offline' };

  return (
    <div className="mx-auto w-full max-w-[356px]">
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
        <div className="custom-scroll relative h-[620px] overflow-y-auto bg-[#020A14] pb-[74px]">
          {/* ==================== HOME DASHBOARD ==================== */}
          {route === 'home' && (
            <div className="relative flex min-h-full flex-col">
              <div className="inspo-top-glow relative overflow-hidden px-4 pb-4 pt-2.5">
                {/* Brand Row + EN / አማ switch */}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#031F24]/70 shadow-md">
                      <LinkShieldLogo className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="text-[10px] font-medium text-[#CCFBF1]/90">{t.brandSubtitle}</div>
                      <div className="font-display text-[15px] font-bold leading-tight text-white">
                        LinkShield
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onLangChange(lang === 'en' ? 'am' : 'en')}
                    aria-label="Toggle language"
                    className="flex h-8 shrink-0 items-center gap-1 rounded-xl border border-white/20 bg-[#031F24]/70 px-2.5 text-[10.5px] font-semibold text-white hover:bg-[#063840]"
                  >
                    <Globe className="h-3 w-3 text-[#7CECE3]" />
                    <span>{lang === 'en' ? 'EN | አማ' : 'አማ | EN'}</span>
                  </button>
                </div>

                {/* Protection Banner */}
                <div className="relative z-10 mt-3 flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-2 text-[11px] font-medium text-[#ECFDF5] backdrop-blur-md">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-[#99F6E4]" />
                  <span className="truncate">{t.offlineBanner}</span>
                </div>

                {/* Concentric Wave + Glowing Gauge */}
                <div className="relative mt-2 pt-2">
                  <DashboardWaveGrid />
                  <div className="relative z-10">
                    <RiskArcGauge
                      value={totalScans === 0 ? 75 : Math.min(100, Math.max(20, (totalScans / Math.max(10, totalScans)) * 100))}
                      maxValue={100}
                      displayValue={String(totalScans)}
                      caption={t.totalScanned}
                      size="home"
                    />
                  </div>
                </div>

                {/* Three Frosted Risk Cards */}
                <div className="relative z-10 mt-3 grid grid-cols-3 gap-2">
                  {[
                    { label: t.high, count: highCount, color: '#EF4444' },
                    { label: t.medium, count: mediumCount, color: '#F59E0B' },
                    { label: t.low, count: lowCount, color: '#22C55E' },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onRouteChange('history')}
                      className="inspo-glass-tile flex flex-col rounded-2xl border border-[#8CE7F5]/25 px-2.5 py-2.5 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98]"
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="truncate text-[11px] font-semibold text-white">{item.label}</span>
                        <span
                          className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#031B26]/70"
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
                          {item.count}
                        </span>
                        <span className="font-mono text-[10px] font-semibold text-[#7CECE3] tabular-nums">
                          {pct(item.count)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick URL or Telegram Message Input */}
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
                        placeholder={t.inputPlaceholder}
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
                      {t.scanBtn}
                    </button>
                  </div>

                  {/* Multi-link picker for forwarded Telegram messages */}
                  {extractedLinks.length > 1 && (
                    <div className="mt-2.5 space-y-1 border-t border-white/8 pt-2">
                      <div className="text-[10px] font-semibold text-[#7CECE3]">
                        {extractedLinks.length} links detected — tap to inspect:
                      </div>
                      {extractedLinks.map((lnk) => (
                        <button
                          key={lnk}
                          type="button"
                          onClick={() => onPickExtractedLink(lnk)}
                          className="block w-full truncate rounded-lg border border-white/10 bg-[#041220] px-2.5 py-1.5 text-left font-mono text-[10px] text-[#E6F8FA] hover:border-[#22D3C5]/50"
                        >
                          {lnk}
                        </button>
                      ))}
                    </div>
                  )}

                  {validationError && (
                    <p role="alert" className="mt-1.5 text-[10.5px] text-[#FCA5A5]">
                      {validationError}
                    </p>
                  )}
                </div>
              </div>

              {/* Scan Summary */}
              <div className="px-4 pb-3 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[14px] font-bold text-white">{t.summaryTitle}</h3>
                  <button
                    type="button"
                    onClick={() => onRouteChange('history')}
                    className="text-[11px] font-medium text-[#8BB6C7] hover:text-white"
                  >
                    {t.seeAll}
                  </button>
                </div>

                <div className="mt-2.5 space-y-2">
                  <button
                    type="button"
                    onClick={() => onRouteChange('history')}
                    className="inspo-glass-row flex min-h-[50px] w-full items-center justify-between rounded-2xl border border-white/8 px-3 py-2 text-left transition-colors hover:border-[#22D3C5]/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/8 text-[#D8F3F7]">
                        <Calendar className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">{t.scannedToday}</div>
                        <div className="text-[10px] text-[#7D9BAF]">Private on-device storage</div>
                      </div>
                    </div>
                    <span className="font-display text-xs font-bold text-[#38BDF8] tabular-nums">
                      {todayScans}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRouteChange('community')}
                    className="inspo-glass-row flex min-h-[50px] w-full items-center justify-between rounded-2xl border border-white/8 px-3 py-2 text-left transition-colors hover:border-[#22D3C5]/30"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/8 text-[#5EEAD4]">
                        <Users className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-white">{t.communityAlerts}</div>
                        <div className="text-[10px] text-[#7D9BAF]">Shared scam warnings</div>
                      </div>
                    </div>
                    <span className="font-display text-xs font-bold text-[#5EEAD4] tabular-nums">
                      {communityCount}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== QR CODE SCANNER ==================== */}
          {route === 'qr' && (
            <div className="flex min-h-full flex-col">
              <div className="inspo-top-glow px-4 pb-4 pt-3">
                <h2 className="font-display text-lg font-bold text-white">{t.qrTitle}</h2>
                <p className="text-[11px] text-[#C5E4EC]">{t.qrSubtitle}</p>
              </div>
              <QrScannerPanel
                lang={lang}
                onDecodedLink={(payload, sourceLabel) => onInspectUrl(payload, sourceLabel)}
              />
            </div>
          )}

          {/* ==================== COMMUNITY SCAM FEED ==================== */}
          {route === 'community' && (
            <div className="flex min-h-full flex-col">
              <div className="inspo-top-glow px-4 pb-4 pt-3">
                <h2 className="font-display text-lg font-bold text-white">{t.communityTitle}</h2>
                <p className="text-[11px] text-[#C5E4EC]">{t.communitySubtitle}</p>
              </div>
              <CommunityFeedPanel
                lang={lang}
                refreshTick={communityRefreshTick}
                onInspectUrl={(url) => onInspectUrl(url, 'Community Feed')}
                onOpenReportModal={onOpenReportModal}
                onToast={onToast}
                onCountChange={onCommunityCountChange}
              />
            </div>
          )}

          {/* ==================== THREE-LAYER SCAN RESULT ==================== */}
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
                  <h2 className="font-display text-sm font-semibold text-white">
                    {interceptMode ? 'Link Intercepted' : t.scanResults}
                  </h2>
                  <div className="w-9" aria-hidden="true" />
                </div>

                <div className="relative z-10 mt-3 flex justify-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#99F6E4]/45 bg-[#0A4A4F]/70 shadow-[0_0_24px_rgba(45,212,191,0.5)]">
                    <Zap className="h-5 w-5 fill-[#99F6E4] text-[#99F6E4]" />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 px-4 pb-4">
                <RichEarthHorizon riskColor={activeRiskMeta.color} />

                {/* Dedicated Telegram Account Hijack Alert Banner */}
                {activeResult.isTelegramThreat && (
                  <div className="rounded-2xl border border-[#EF4444]/50 bg-[#EF4444]/16 p-3">
                    <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-[#FECACA]">
                      <ShieldAlert className="h-4 w-4 shrink-0 text-[#EF4444]" />
                      <span>{t.telegramAlertTitle}</span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#FEE2E2]">
                      {t.telegramAlertBody}
                    </p>
                  </div>
                )}

                {/* Score Card */}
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
                      {activeRiskMeta.label[lang]}
                    </span>
                  </div>
                  <p className="mt-1 text-center text-[10.5px] text-[#A5C1CF]">
                    {activeResult.classificationMeaning}
                  </p>
                </div>

                {/* Layer 1: Google Safe Browsing */}
                <div
                  className="rounded-2xl border p-3"
                  style={{ backgroundColor: intelTone.bg, borderColor: intelTone.border }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-white">{t.threatIntelLayer}</span>
                    <span
                      className="text-[10.5px] font-bold"
                      style={{ color: intelTone.color }}
                    >
                      {intelTone.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-relaxed text-[#C9DFE8]">
                    {threatIntel?.message || 'Threat-intel lookup runs through the server proxy when configured.'}
                  </p>
                </div>

                {/* Layer 2: Community Reports Match */}
                <div
                  className={`rounded-2xl border p-3 ${
                    communityMatches.length > 0
                      ? 'border-[#F59E0B]/40 bg-[#F59E0B]/12'
                      : 'border-white/10 bg-[#081523]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-white">{t.communityLayer}</span>
                    <span
                      className={`text-[10.5px] font-bold tabular-nums ${
                        communityMatches.length > 0 ? 'text-[#FCD34D]' : 'text-[#8AA7B8]'
                      }`}
                    >
                      {communityMatches.length}{' '}
                      {communityMatches.length === 1 ? 'Match' : 'Matches'}
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] text-[#9EB8C8]">
                    {communityMatches.length > 0
                      ? `Warning: other users reported ${activeResult.hostname} as suspicious.`
                      : `No active community scam reports for ${activeResult.hostname}.`}
                  </p>
                </div>

                {/* URL Breakdown */}
                <div className="rounded-2xl border border-white/10 bg-[#081523] p-3 space-y-2">
                  <div>
                    <div className="text-[10px] font-medium text-[#7C9CB0]">Submitted URL</div>
                    <p className="mt-0.5 break-all font-mono text-[10.5px] text-white">
                      {activeResult.url}
                    </p>
                  </div>
                  <div className="border-t border-white/8 pt-2 text-[10.5px] text-[#84A3B6]">
                    Host: <span className="font-mono text-white">{activeResult.hostname}</span>
                  </div>
                </div>

                {/* Layer 3: Detected Rules */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-white">
                    {t.heuristicsLayer} ({activeResult.detectedIndicators.length})
                  </div>
                  {activeResult.detectedIndicators.length === 0 ? (
                    <div className="rounded-2xl border border-[#22C55E]/25 bg-[#22C55E]/10 p-3 text-[10.5px] leading-relaxed text-[#DCFCE7]">
                      None of the 10 local &amp; Telegram indicators matched. A Low result is never a guarantee of safety.
                    </div>
                  ) : (
                    activeResult.detectedIndicators.map((ind) => (
                      <div
                        key={ind.id}
                        className="rounded-2xl border border-white/10 bg-[#081523] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11.5px] font-semibold text-white">{ind.title}</span>
                          <span className="font-mono text-[10.5px] font-semibold text-[#FBBF24] tabular-nums">
                            +{ind.weight}
                          </span>
                        </div>
                        <p className="mt-0.5 font-mono text-[10px] text-[#7CECE3]">
                          {ind.matchedDetail}
                        </p>
                        <p className="mt-1 text-[10px] leading-relaxed text-[#9BB6C6]">
                          {ind.explanation}
                        </p>
                      </div>
                    ))
                  )}
                </div>

                {/* Recommendation */}
                <div className="rounded-2xl border border-white/10 bg-[#06121E] p-3 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                    <Info className="h-3.5 w-3.5 text-[#22D3C5]" />
                    <span>Recommended Action</span>
                  </div>
                  <p className="text-[10.5px] leading-relaxed text-[#B2CAD6]">
                    {activeResult.recommendation}
                  </p>
                  <p className="border-t border-white/6 pt-1.5 text-[9.5px] text-[#7C9CB0]">
                    {activeResult.disclaimer}
                  </p>
                </div>

                {/* Intercept & Reporting Actions */}
                <div className="space-y-2 pt-1">
                  <button
                    type="button"
                    onClick={onOpenReportModal}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0EA58A] to-[#22D3C5] text-xs font-bold text-[#021216] hover:brightness-110"
                  >
                    <Flag className="h-3.5 w-3.5" />
                    <span>{t.reportScam}</span>
                  </button>

                  {interceptMode ? (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onCancelIntercept}
                        className="h-10 rounded-xl bg-[#22C55E] px-2 text-[11px] font-bold text-[#03170B]"
                      >
                        {t.staySafe}
                      </button>
                      <button
                        type="button"
                        onClick={onConfirmOpenSafely}
                        className="flex h-10 items-center justify-center gap-1 rounded-xl border border-white/15 bg-[#10263B] px-2 text-[11px] font-semibold text-[#CBE4EC]"
                      >
                        <ExternalLink className="h-3 w-3" />
                        <span>{t.openSafely}</span>
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRouteChange('home')}
                      className="h-10 w-full rounded-xl border border-[#8CE7F5]/20 bg-[#0E2B3D] text-xs font-semibold text-white hover:bg-[#143B52]"
                    >
                      Back to Dashboard
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== HISTORY SCREEN ==================== */}
          {route === 'history' && (
            <div className="flex min-h-full flex-col">
              <div className="inspo-top-glow px-4 pb-4 pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-bold text-white">{t.historyTitle}</h2>
                    <p className="text-[11px] text-[#C5E4EC]">
                      {t.historySubtitle} · {history.length}
                    </p>
                  </div>
                  {history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="flex h-8 items-center gap-1 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/15 px-2.5 text-[11px] font-semibold text-[#FCA5A5] hover:bg-[#EF4444]/25"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>{t.clear}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 px-4 pt-3">
                {history.length === 0 ? (
                  <div className="mt-10 flex flex-col items-center rounded-2xl border border-white/10 bg-[#081523] px-5 py-10 text-center">
                    <Clock className="h-8 w-8 text-[#4D7388]" />
                    <p className="mt-3 text-sm font-semibold text-white">{t.noHistory}</p>
                    <p className="mt-1 text-xs text-[#7D9BAF]">
                      Completed scans stay private on your device and never sync to the community feed.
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
                                {record.isTelegramThreat && (
                                  <span className="text-[#FCA5A5]">· Telegram</span>
                                )}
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

          {/* ==================== TIPS & TELEGRAM RECOVERY ==================== */}
          {route === 'tips' && (
            <div className="flex min-h-full flex-col">
              <div className="inspo-top-glow px-4 pb-4 pt-3">
                <h2 className="font-display text-lg font-bold text-white">{t.tipsTitle}</h2>
                <p className="text-[11px] text-[#C5E4EC]">{t.tipsSubtitle}</p>
              </div>

              <div className="space-y-3 px-4 pt-3 pb-4">
                {/* Emergency Telegram Recovery Checklist */}
                <div className="rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/12 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#FECACA]">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-[#EF4444]" />
                    <span>{t.recoveryTitle}</span>
                  </div>
                  <ol className="mt-2.5 space-y-2">
                    {TELEGRAM_RECOVERY_STEPS[lang].map((step, idx) => (
                      <li key={step.title} className="flex items-start gap-2 text-[10.5px]">
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#EF4444]/30 font-mono text-[9.5px] font-bold text-white">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="font-semibold text-white">{step.title}</div>
                          <div className="mt-0.5 leading-relaxed text-[#FECACA]/90">{step.detail}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Expandable Tips */}
                <div className="space-y-2">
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
                          className="flex min-h-[50px] w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left"
                        >
                          <div className="min-w-0">
                            <div
                              className={`text-[10px] font-medium ${
                                tip.highlight ? 'text-[#FCA5A5]' : 'text-[#5EEAD4]'
                              }`}
                            >
                              {tip.category[lang]}
                            </div>
                            <div className="text-xs font-semibold text-white">
                              {tip.title[lang]}
                            </div>
                          </div>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 shrink-0 text-[#7D9BAF]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 shrink-0 text-[#7D9BAF]" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="border-t border-white/6 px-3.5 pb-3 pt-2.5">
                            <p className="text-[11px] leading-relaxed text-[#B6CED9]">
                              {tip.summary[lang]}
                            </p>
                            <ul className="mt-2 space-y-1">
                              {tip.points[lang].map((point) => (
                                <li
                                  key={point}
                                  className="flex items-start gap-2 text-[10.5px] leading-relaxed text-[#95B2C2]"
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
            </div>
          )}
        </div>

        {/* 5-Tab Bottom Navigation Dock */}
        <nav
          aria-label="LinkShield Navigation"
          className="absolute bottom-0 left-0 right-0 z-20 grid grid-cols-5 border-t border-white/10 bg-[#040E1A]/95 px-1 pb-2 pt-1.5 backdrop-blur-md"
        >
          {[
            { id: 'home' as PhoneRoute, label: t.navHome, Icon: Home },
            { id: 'qr' as PhoneRoute, label: t.navQr, Icon: QrCode },
            { id: 'community' as PhoneRoute, label: t.navCommunity, Icon: Users },
            { id: 'history' as PhoneRoute, label: t.navHistory, Icon: Clock },
            { id: 'tips' as PhoneRoute, label: t.navTips, Icon: BookOpen },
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
                  className="h-[18px] w-[18px]"
                  style={{ color: active ? '#22D3C5' : undefined }}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                <span className="mt-0.5 truncate text-[9.5px] font-medium">{label}</span>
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
