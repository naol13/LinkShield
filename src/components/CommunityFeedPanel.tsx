import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Flag,
  MessageSquareWarning,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { CATEGORY_LABELS, Lang, UI_TEXT } from '../i18n/translations.ts';
import { ScamCategory } from '../scanner/types.ts';
import {
  CommunityFeedItem,
  deleteCommunityReport,
  fetchCommunityReports,
  getOrCreateReporterId,
  toggleCommunityConfirmation,
} from '../services/communityApi.ts';

interface CommunityFeedPanelProps {
  lang: Lang;
  refreshTick: number;
  onInspectUrl: (url: string) => void;
  onOpenReportModal: () => void;
  onToast: (message: string) => void;
  onCountChange?: (count: number) => void;
}

const FILTER_CATEGORIES: ('all' | ScamCategory)[] = [
  'all',
  'telegram_hijack',
  'bank_impersonation',
  'fake_prize',
  'otp_scam',
  'job_fraud',
  'malware',
  'other',
];

function formatRelativeTime(ms: number): string {
  const diffMin = Math.max(1, Math.round((Date.now() - ms) / 60000));
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

export function CommunityFeedPanel({
  lang,
  refreshTick,
  onInspectUrl,
  onOpenReportModal,
  onToast,
  onCountChange,
}: CommunityFeedPanelProps) {
  const t = UI_TEXT[lang];
  const myId = getOrCreateReporterId();
  const [category, setCategory] = useState<'all' | ScamCategory>('all');
  const [reports, setReports] = useState<CommunityFeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    try {
      const data = await fetchCommunityReports({ category: 'all' });
      setReports(data);
      setFeedError(null);
      onCountChange?.(data.length);
    } catch {
      setFeedError('Could not load community reports right now. Local scanning still works offline.');
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    setLoading(true);
    void loadFeed();
  }, [loadFeed, refreshTick]);

  const handleToggleConfirm = async (report: CommunityFeedItem) => {
    setBusyId(report.id);
    try {
      const updated = await toggleCommunityConfirmation(report.id);
      setReports((prev) =>
        prev.map((item) =>
          item.id === report.id
            ? {
                ...item,
                confirmationsCount: updated.confirmationsCount,
                confirmedByMe: updated.confirmedByMe,
              }
            : item
        )
      );
      onToast(updated.confirmedByMe ? 'Sighting confirmed.' : 'Confirmation removed.');
    } catch {
      onToast('Could not update confirmation.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (reportId: string) => {
    setBusyId(reportId);
    try {
      await deleteCommunityReport(reportId);
      setReports((prev) => {
        const next = prev.filter((item) => item.id !== reportId);
        onCountChange?.(next.length);
        return next;
      });
      onToast('Removed your report.');
    } catch {
      onToast('Could not remove report.');
    } finally {
      setBusyId(null);
    }
  };

  const visibleReports =
    category === 'all' ? reports : reports.filter((r) => r.category === category);

  return (
    <div className="space-y-3 px-4 pb-4 pt-3">
      {/* Free Built-in Community Feed Action Card */}
      <div className="rounded-2xl border border-white/10 bg-[#081523] p-3">
        <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#9AB5C6]">
          <span>
            {lang === 'am'
              ? 'ነጻ የማህበረሰብ ሪፖርት — ምዝገባ አያስፈልግም'
              : 'Free built-in feed — no subscription or login needed'}
          </span>
          <span className="font-mono text-[#7CECE3] tabular-nums">{reports.length}</span>
        </div>

        <button
          type="button"
          onClick={onOpenReportModal}
          className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#0EA58A] to-[#22D3C5] text-[11px] font-bold text-[#021216] hover:brightness-110"
        >
          <Flag className="h-3.5 w-3.5" />
          <span>{t.reportScam}</span>
        </button>
      </div>

      {/* Category filters */}
      <div className="custom-scroll flex gap-1.5 overflow-x-auto pb-1">
        {FILTER_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`h-7 shrink-0 rounded-lg border px-2.5 text-[10px] font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'border-[#22D3C5]/50 bg-[#22D3C5]/20 text-white'
                  : 'border-white/10 bg-[#081523] text-[#8AA7B8] hover:text-white'
              }`}
            >
              {CATEGORY_LABELS[cat][lang]}
            </button>
          );
        })}
      </div>

      {/* Feed list */}
      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-[#081523] px-4 py-8 text-center text-[11px] text-[#8AA7B8]">
          Loading community warnings...
        </div>
      ) : feedError ? (
        <div className="rounded-2xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-[10.5px] leading-relaxed text-[#FDE68A]">
          <div className="flex items-center gap-1.5 font-semibold">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
            <span>Community feed unavailable</span>
          </div>
          <p className="mt-1 text-[#FCD34D]/90">{feedError}</p>
        </div>
      ) : visibleReports.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#081523] px-4 py-8 text-center">
          <MessageSquareWarning className="h-7 w-7 text-[#4D7388]" />
          <p className="mt-2 text-xs font-semibold text-white">{t.noReports}</p>
          <p className="mt-1 text-[10.5px] text-[#7D9BAF]">
            {lang === 'am'
              ? 'የመጀመሪያውን አጠራጣሪ ሊንክ በማጋራት ሌሎችን ይጠብቁ።'
              : 'Be the first to share a suspicious link to protect others.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {visibleReports.map((report) => {
            const isOwn = report.reporterUid === myId;
            const isConfirmed = Boolean(report.confirmedByMe);
            const isTelegram = report.category === 'telegram_hijack';
            const riskColor =
              report.riskScore >= 50
                ? '#EF4444'
                : report.riskScore >= 25
                  ? '#F59E0B'
                  : '#22C55E';

            return (
              <div
                key={report.id}
                className="inspo-glass-row rounded-2xl border border-white/8 p-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div
                      className={`text-[10px] font-semibold ${
                        isTelegram ? 'text-[#FCA5A5]' : 'text-[#5EEAD4]'
                      }`}
                    >
                      {CATEGORY_LABELS[report.category]?.[lang] || report.category}
                    </div>
                    <button
                      type="button"
                      onClick={() => onInspectUrl(report.url)}
                      className="mt-0.5 block w-full truncate text-left font-mono text-[11px] font-medium text-white hover:text-[#7CECE3]"
                    >
                      {report.hostname}
                    </button>
                  </div>
                  <span
                    className="shrink-0 font-mono text-[10.5px] font-bold tabular-nums"
                    style={{ color: riskColor }}
                  >
                    {report.riskScore}/100
                  </span>
                </div>

                {report.note && (
                  <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#B2CAD6]">
                    {report.note}
                  </p>
                )}

                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/6 pt-2 text-[10px] text-[#7D9BAF]">
                  <span className="truncate">
                    {report.reporterName} · {formatRelativeTime(report.createdAtMs)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === report.id}
                      onClick={() => handleToggleConfirm(report)}
                      className={`flex h-7 items-center gap-1 rounded-lg border px-2 text-[10px] font-semibold transition-colors ${
                        isConfirmed
                          ? 'border-[#22C55E]/40 bg-[#22C55E]/15 text-[#86EFAC]'
                          : 'border-white/12 bg-[#0D2539] text-[#CBE4EC] hover:border-[#22D3C5]/40'
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      <span className="tabular-nums">
                        {isConfirmed ? t.confirmed : t.confirmSighting} ({report.confirmationsCount})
                      </span>
                    </button>
                    {isOwn && (
                      <button
                        type="button"
                        disabled={busyId === report.id}
                        onClick={() => handleDelete(report.id)}
                        aria-label="Delete my report"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#7D9BAF] hover:bg-[#EF4444]/15 hover:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
