import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ClipboardPaste,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { Lang, UI_TEXT } from '../../i18n/translations.ts';
import {
  CommunityReport,
  RiskLevel,
  ScanResult,
  ThreatIntelResult,
} from '../../scanner/types.ts';
import {
  CheckLinksRibbonHeader,
  LinkShieldLogo,
  RichEarthHorizon,
  WelcomeAuroraArt,
} from './AuroraArt.tsx';

function PhoneStatusBar({ transparent = true }: { transparent?: boolean }) {
  return (
    <div
      className={`relative z-10 flex items-center justify-between px-6 pb-1 pt-3 text-[11px] font-semibold text-white/95 ${
        transparent ? '' : 'bg-[#043638]'
      }`}
    >
      <span className="tabular-nums">9:41</span>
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
  );
}

/**
 * Left inspiration phone: Welcome / Hybrid Link Shield hero card
 */
export function WelcomePhone({
  lang,
  onGetStarted,
}: {
  lang: Lang;
  onGetStarted: () => void;
}) {
  return (
    <div className="inspo-phone-shell-inactive relative mx-auto h-[610px] w-full max-w-[300px] overflow-hidden rounded-[38px] bg-[#020A16]">
      <div className="inspo-welcome-bg relative flex h-full flex-col">
        <PhoneStatusBar />
        <WelcomeAuroraArt />

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <div
              className="absolute inset-0 rounded-full bg-[#22D3C5]/20 blur-xl"
              aria-hidden="true"
            />
            <div className="relative flex h-[74px] w-[74px] items-center justify-center rounded-2xl border border-white/20 bg-[#051B24]/75 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-sm">
              <LinkShieldLogo className="h-12 w-12" />
            </div>
          </div>

          <h2 className="mt-7 font-display text-[22px] font-bold leading-[1.2] tracking-tight text-white">
            {lang === 'am'
              ? 'ሊንክሺልድ የማጭበርበር እና የቴሌግራም መከላከያ'
              : 'LinkShield Phishing & Telegram Shield'}
          </h2>
          <p className="mt-3 max-w-[230px] text-[11.5px] leading-relaxed text-[#C9E5EC]">
            {lang === 'am'
              ? 'ሊንኮችን እና የQR ኮዶችን ከመክፈትዎ በፊት ይመርምሩ። 10 የአካባቢ እና የቴሌግራም ጠለፋ መከላከያ ህጎች።'
              : 'Inspect links, forwarded Telegram messages, and QR codes before they open—with hybrid threat intelligence.'}
          </p>
        </div>

        <div className="relative z-10 flex flex-col items-center pb-9">
          <button
            type="button"
            onClick={onGetStarted}
            aria-label="Open LinkShield scanner"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#04111E] text-white shadow-[0_0_0_1px_rgba(255,255,255,0.28),0_12px_28px_rgba(0,0,0,0.65)] transition-transform hover:scale-105 hover:bg-[#0A2238] active:scale-95"
          >
            <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

const RISK_STYLE: Record<
  RiskLevel,
  { color: string; bg: string; label: Record<Lang, string>; Icon: typeof ShieldCheck }
> = {
  Low: {
    color: '#22C55E',
    bg: 'rgba(34, 197, 94, 0.16)',
    label: { en: 'Low Risk', am: 'ዝቅተኛ ስጋት' },
    Icon: ShieldCheck,
  },
  Medium: {
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.18)',
    label: { en: 'Warning · Medium', am: 'ማስጠንቀቂያ · መካከለኛ' },
    Icon: AlertTriangle,
  },
  High: {
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.18)',
    label: { en: 'Warning · High Risk', am: 'ማስጠንቀቂያ · ከፍተኛ' },
    Icon: ShieldAlert,
  },
};

interface CheckLinksPhoneProps {
  lang: Lang;
  urlInput: string;
  onUrlInputChange: (val: string) => void;
  validationError: string | null;
  sharedNotice: string | null;
  onPaste: () => void;
  onScan: () => void;
  onFocusHome: () => void;
  activeResult: ScanResult | null;
  threatIntel: ThreatIntelResult | null;
  communityMatches: CommunityReport[];
}

/**
 * Right inspiration phone: "Check Links" synced with v2.0 Telegram & Threat Intel results.
 */
export function CheckLinksPhone({
  lang,
  urlInput,
  onUrlInputChange,
  validationError,
  sharedNotice,
  onPaste,
  onScan,
  onFocusHome,
  activeResult,
  threatIntel,
  communityMatches,
}: CheckLinksPhoneProps) {
  const t = UI_TEXT[lang];
  const riskMeta = activeResult ? RISK_STYLE[activeResult.riskLevel] : null;
  const RiskIcon = riskMeta ? riskMeta.Icon : ShieldCheck;

  return (
    <div className="inspo-phone-shell-inactive relative mx-auto h-[610px] w-full max-w-[300px] overflow-hidden rounded-[38px] bg-[#020A16]">
      <div className="relative flex h-full flex-col bg-gradient-to-b from-[#043D3A] via-[#04192A] to-[#020C19]">
        <div className="relative overflow-hidden pb-2">
          <CheckLinksRibbonHeader />
          <PhoneStatusBar />

          <div className="relative z-10 mt-1 flex items-center justify-between px-4">
            <button
              type="button"
              onClick={onFocusHome}
              aria-label="Back to dashboard"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="font-display text-sm font-semibold text-white">{t.checkLinks}</span>
            <div className="w-8" aria-hidden="true" />
          </div>

          <div className="relative z-10 mt-3 flex justify-center">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#99F6E4]/45 bg-[#0A4A4F]/60 shadow-[0_0_28px_rgba(45,212,191,0.55),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-md">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-[#2DD4BF] to-[#0D9488] text-white shadow-inner">
                <Zap className="h-4 w-4 fill-white" />
              </div>
            </div>
          </div>
        </div>

        <div className="custom-scroll relative z-10 flex-1 overflow-y-auto px-4 pb-5 pt-2">
          <label
            htmlFor="triptych-url-input"
            className="block font-display text-[13px] font-semibold text-white"
          >
            {lang === 'am' ? 'ሊንክ እዚህ ይመርምሩ' : 'Scan Link Here'}
          </label>

          <div className="relative mt-2 flex items-center gap-1.5">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94BDC9]"
                aria-hidden="true"
              />
              <input
                id="triptych-url-input"
                type="text"
                value={urlInput}
                onChange={(e) => onUrlInputChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onScan();
                }}
                placeholder="https:// or tg://login"
                autoComplete="off"
                spellCheck={false}
                className="h-9 w-full rounded-xl border border-white/15 bg-white/10 pl-8 pr-7 font-mono text-[11px] text-white placeholder-[#9AC0CB] backdrop-blur-sm focus:border-[#22D3C5] focus:outline-none"
              />
              {urlInput && (
                <button
                  type="button"
                  onClick={() => onUrlInputChange('')}
                  aria-label="Clear URL"
                  className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#B2D5DF] hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onPaste}
              title="Paste from clipboard"
              aria-label="Paste from clipboard"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <ClipboardPaste className="h-3.5 w-3.5" />
            </button>
          </div>

          {validationError && (
            <p className="mt-1.5 text-[10px] leading-snug text-[#FCA5A5]">{validationError}</p>
          )}
          {!validationError && sharedNotice && (
            <p className="mt-1.5 text-[10px] leading-snug text-[#99F6E4]">{sharedNotice}</p>
          )}

          <div className="mt-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-display text-[13px] font-semibold text-white">
                {t.scanResults}
              </span>
              {activeResult && (
                <span className="font-mono text-[11px] font-semibold text-[#67E8F9] tabular-nums">
                  {activeResult.riskScore}/100
                </span>
              )}
            </div>

            <div className="rounded-2xl border border-[#8CE7F5]/16 bg-[#071626]/90 p-2.5 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.85)]">
              <RichEarthHorizon riskColor={riskMeta ? riskMeta.color : '#22D3EE'} />

              <div className="mt-3 flex items-center gap-2.5 px-1">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: riskMeta ? riskMeta.bg : 'rgba(34,211,197,0.16)' }}
                >
                  <RiskIcon
                    className="h-4 w-4"
                    style={{ color: riskMeta ? riskMeta.color : '#22D3C5' }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className="text-xs font-bold"
                    style={{ color: riskMeta ? riskMeta.color : '#F2FBFC' }}
                  >
                    {riskMeta ? riskMeta.label[lang] : 'Ready to Inspect'}
                  </div>
                  <div className="truncate font-mono text-[10px] text-[#9BC1CE]">
                    {activeResult ? activeResult.hostname : 'Paste a URL or tg:// link'}
                  </div>
                </div>
              </div>

              {activeResult?.isTelegramThreat && (
                <div className="mt-2 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/15 px-2.5 py-1.5 text-[10px] font-semibold text-[#FECACA]">
                  Telegram hijack risk detected
                </div>
              )}

              {activeResult && (
                <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/8 bg-[#030F1B] px-2.5 py-1.5 text-[9.5px] text-[#9BC1CE]">
                  <span>
                    Safe Browsing:{' '}
                    <strong className="text-white">
                      {threatIntel?.status === 'flagged'
                        ? 'Flagged'
                        : threatIntel?.status === 'clean'
                          ? 'Clean'
                          : threatIntel?.status === 'unconfigured'
                            ? 'Unconfigured'
                            : threatIntel?.status === 'loading'
                              ? 'Checking...'
                              : 'Offline'}
                    </strong>
                  </span>
                  <span className="tabular-nums">
                    Feed: <strong className="text-white">{communityMatches.length}</strong>
                  </span>
                </div>
              )}

              <ul className="mt-2.5 space-y-1.5 px-1 text-[10.5px] leading-snug text-[#B8D2DE]">
                {activeResult ? (
                  activeResult.detectedIndicators.length > 0 ? (
                    activeResult.detectedIndicators.slice(0, 4).map((ind) => (
                      <li key={ind.id} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full"
                          style={{ backgroundColor: riskMeta?.color }}
                        />
                        <span>
                          {ind.title} <span className="font-mono text-[#7CECE3]">(+{ind.weight})</span>
                        </span>
                      </li>
                    ))
                  ) : (
                    <>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22C55E]" />
                        <span>No configured warning signs matched.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#67E8F9]" />
                        <span>Heuristic result is not a safety guarantee.</span>
                      </li>
                    </>
                  )
                ) : (
                  <>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22D3C5]" />
                      <span>7 SRS rules + 3 Telegram hijack rules</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22D3C5]" />
                      <span>Optional Google Safe Browsing proxy</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#22D3C5]" />
                      <span>Never auto-opens submitted links</span>
                    </li>
                  </>
                )}
              </ul>

              <button
                type="button"
                onClick={onScan}
                className="mt-3.5 h-10 w-full rounded-xl border border-[#8CE7F5]/25 bg-gradient-to-r from-[#134E5E]/90 to-[#0E7490]/90 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                {t.scanLinkBtn}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
