import { useEffect, useState } from 'react';
import { Flag, X } from 'lucide-react';
import { CATEGORY_LABELS, Lang, UI_TEXT } from '../i18n/translations.ts';
import { analyzeUrl } from '../scanner/urlAnalyzer.ts';
import { sanitizeUrlForSharing } from '../scanner/urlValidator.ts';
import { ScamCategory, ScanResult } from '../scanner/types.ts';
import { getSavedReporterName, submitCommunityReport } from '../services/communityApi.ts';

interface ReportScamModalProps {
  open: boolean;
  lang: Lang;
  initialScan: ScanResult | null;
  onClose: () => void;
  onSubmitted: () => void;
  onToast: (message: string) => void;
}

const REPORT_CATEGORIES: ScamCategory[] = [
  'telegram_hijack',
  'bank_impersonation',
  'fake_prize',
  'otp_scam',
  'job_fraud',
  'malware',
  'other',
];

export function ReportScamModal({
  open,
  lang,
  initialScan,
  onClose,
  onSubmitted,
  onToast,
}: ReportScamModalProps) {
  const t = UI_TEXT[lang];
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ScamCategory>('telegram_hijack');
  const [reporterName, setReporterName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setNote('');
    setReporterName(getSavedReporterName());
    if (initialScan) {
      setUrl(sanitizeUrlForSharing(initialScan.normalizedUrl));
      setCategory(initialScan.isTelegramThreat ? 'telegram_hijack' : 'other');
    } else {
      setUrl('');
      setCategory('telegram_hijack');
    }
  }, [open, initialScan]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const checked = analyzeUrl(url);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }

    setSubmitting(true);
    try {
      await submitCommunityReport({
        url: checked.result.normalizedUrl,
        category,
        note,
        riskScore: checked.result.riskScore,
        reporterName,
      });
      onToast('Community scam report published!');
      onSubmitted();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not publish report.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={t.reportScam}
    >
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-[#081726] p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-[#22D3C5]" />
            <h3 className="font-display text-base font-bold text-white">{t.reportScam}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[#8AA7B8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1.5 text-xs leading-relaxed text-[#9AB5C6]">
          Embedded usernames/passwords are stripped automatically before sharing. Your personal scan history stays strictly private on your device.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label htmlFor="report-url" className="block text-[11px] font-semibold text-[#CBE4EC]">
              Suspicious Link
            </label>
            <input
              id="report-url"
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://te1egram-verify.example/login"
              className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#030B14] px-3 font-mono text-xs text-white placeholder-[#5C7C90] focus:border-[#22D3C5] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="report-cat" className="block text-[11px] font-semibold text-[#CBE4EC]">
                Scam Category
              </label>
              <select
                id="report-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ScamCategory)}
                className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#030B14] px-3 text-xs text-white focus:border-[#22D3C5] focus:outline-none"
              >
                {REPORT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat][lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="report-name" className="block text-[11px] font-semibold text-[#CBE4EC]">
                Your Handle (optional)
              </label>
              <input
                id="report-name"
                type="text"
                maxLength={40}
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                placeholder="Community Member"
                className="mt-1 h-10 w-full rounded-xl border border-white/12 bg-[#030B14] px-3 text-xs text-white placeholder-[#5C7C90] focus:border-[#22D3C5] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px]">
              <label htmlFor="report-note" className="font-semibold text-[#CBE4EC]">
                Short Warning Note (optional)
              </label>
              <span className="font-mono text-[#6E8EA1] tabular-nums">{note.length}/280</span>
            </div>
            <textarea
              id="report-note"
              rows={3}
              maxLength={280}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Spread in Telegram group claiming free Premium vote..."
              className="mt-1 w-full resize-none rounded-xl border border-white/12 bg-[#030B14] p-3 text-xs text-white placeholder-[#5C7C90] focus:border-[#22D3C5] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-[11px] text-[#FCA5A5]">
              {error}
            </p>
          )}

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="h-10 flex-1 rounded-xl border border-white/15 bg-[#122A41] text-xs font-semibold text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="h-10 flex-1 rounded-xl bg-gradient-to-r from-[#0EA58A] to-[#22D3C5] text-xs font-bold text-[#021216] disabled:opacity-50"
            >
              {submitting ? 'Publishing...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
