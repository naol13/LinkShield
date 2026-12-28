import { useMemo, useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { runAllSrsTests, SrsTestCase } from '../data/srsTestCases.ts';

interface VerificationRunnerProps {
  onLoadIntoPhone: (url: string) => void;
}

type CategoryFilter = 'All' | SrsTestCase['category'];

const FILTERS: CategoryFilter[] = ['All', 'Invalid Input', 'Security', 'Functional'];

export function VerificationRunner({ onLoadIntoPhone }: VerificationRunnerProps) {
  const [filter, setFilter] = useState<CategoryFilter>('All');
  const [runCount, setRunCount] = useState(1);

  const results = useMemo(() => {
    void runCount;
    return runAllSrsTests();
  }, [runCount]);

  const passedCount = results.filter((r) => r.passed).length;
  const failedCount = results.length - passedCount;

  const visible = useMemo(() => {
    if (filter === 'All') return results;
    return results.filter((r) => r.test.category === filter);
  }, [filter, results]);

  return (
    <section id="verification" className="scroll-mt-20 border-t border-white/8 py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#5EEAD4]">SRS Automated Verification</p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Link Validation &amp; Security Test Suite
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#9AB5C6]">
              Executes every SRS functional, malformed-link, and security test case live against the offline URL engine—including backslash authority spoofing, multiple <span className="font-mono text-[#D5F3F5]">@</span> hosts, SQL strings, and IPv6 validation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRunCount((c) => c + 1)}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#22D3C5] px-5 text-sm font-semibold text-[#021216] transition-colors hover:bg-[#5EEAD4] whitespace-nowrap"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Re-run All Tests</span>
          </button>
        </div>

        {/* Summary & Filters */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
            <span className="font-semibold text-[#22C55E]">{passedCount} Passed</span>
            <span className="text-[#567487]" aria-hidden="true">·</span>
            <span className={failedCount === 0 ? 'text-[#89A7B9]' : 'font-semibold text-[#EF4444]'}>
              {failedCount} Failed
            </span>
            <span className="text-[#567487]" aria-hidden="true">·</span>
            <span className="text-[#9AB5C6]">{results.length} Total Checks</span>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#071524] p-1">
            {FILTERS.map((item) => {
              const active = filter === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={`h-8 rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#123247] text-white'
                      : 'text-[#8BA8BA] hover:bg-white/5 hover:text-[#D5EAF1]'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Table */}
        <div className="mt-4 overflow-x-auto rounded-2xl border border-[#8AB8C9]/15 bg-[#071524]">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/8 text-xs font-semibold text-[#89A7B9]">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Scenario</th>
                <th className="px-4 py-3">Result</th>
                <th className="px-4 py-3">Engine Output</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 text-xs">
              {visible.map(({ test, passed, actualSummary }) => (
                <tr key={test.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5 align-top font-mono font-medium text-[#7CECE3] whitespace-nowrap">
                    {test.id}
                  </td>
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-medium text-white">{test.scenario}</div>
                    <div className="mt-0.5 max-w-[290px] truncate font-mono text-[11px] text-[#6E8EA1]">
                      {test.input.trim() ? test.input : '(empty whitespace)'}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 font-semibold ${
                        passed ? 'text-[#22C55E]' : 'text-[#EF4444]'
                      }`}
                    >
                      {passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5" />
                      )}
                      <span>{passed ? 'Pass' : 'Fail'}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top text-[11px] leading-relaxed text-[#A8C4D2]">
                    {actualSummary}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                    {test.kind === 'analyze' && test.input.length < 200 && (
                      <button
                        type="button"
                        onClick={() => onLoadIntoPhone(test.input)}
                        className="rounded-lg border border-white/12 bg-[#0D2539] px-2.5 py-1 text-[11px] font-medium text-[#D5ECF2] transition-colors hover:border-[#22D3C5]/40 hover:text-white"
                      >
                        Load
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
