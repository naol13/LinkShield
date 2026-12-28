import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { DETECTION_RULES } from '../scanner/urlAnalyzer.ts';

export function RulesReference() {
  const coreCount = DETECTION_RULES.filter((r) => r.group === 'core').length;
  const telegramCount = DETECTION_RULES.filter((r) => r.group === 'telegram').length;

  return (
    <section id="detection-rules" className="scroll-mt-20 border-t border-white/8 py-16 lg:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#56D4CC]">LinkShield v2.0 Scoring Model</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            Transparent Heuristic &amp; Telegram Hijack Rules
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#9AB5C6]">
            Both the web preview and the Kotlin Android analyzer evaluate {coreCount} core SRS rules plus {telegramCount} dedicated Telegram account-takeover rules using{' '}
            <span className="font-mono text-[#D8F3F1]">R = min(100, sum of weights)</span>, layered with optional Google Safe Browsing and community reports.
          </p>
        </div>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#8AB8C9]/15 bg-[#071524]">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/8 text-xs font-semibold text-[#89A7B9]">
                <th className="px-5 py-3.5">Indicator</th>
                <th className="px-5 py-3.5">Layer</th>
                <th className="px-5 py-3.5">Detection Behavior</th>
                <th className="px-5 py-3.5">User Explanation</th>
                <th className="px-5 py-3.5 text-right">Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6 text-sm">
              {DETECTION_RULES.map((rule) => (
                <tr key={rule.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="px-5 py-4 align-top font-medium text-white whitespace-nowrap">
                    {rule.title}
                  </td>
                  <td className="px-5 py-4 align-top whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${
                        rule.group === 'telegram' ? 'text-[#FCA5A5]' : 'text-[#5EEAD4]'
                      }`}
                    >
                      {rule.group === 'telegram' ? 'Telegram' : 'Core SRS'}
                    </span>
                  </td>
                  <td className="px-5 py-4 align-top text-xs leading-relaxed text-[#9AB5C6]">
                    {rule.detectionBehavior}
                  </td>
                  <td className="px-5 py-4 align-top text-xs leading-relaxed text-[#B9D0DC]">
                    {rule.explanation}
                  </td>
                  <td className="px-5 py-4 text-right align-top font-mono text-xs font-semibold text-[#56D4CC] tabular-nums whitespace-nowrap">
                    +{rule.weight}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            {
              range: '0 – 24',
              label: 'Low Risk',
              color: '#22C55E',
              Icon: ShieldCheck,
              desc: 'Few or no configured suspicious indicators were detected. Never treated as a guarantee of safety.',
            },
            {
              range: '25 – 49',
              label: 'Medium Risk',
              color: '#F59E0B',
              Icon: AlertTriangle,
              desc: 'Some suspicious indicators were detected. Confirm the domain and sender before opening the link.',
            },
            {
              range: '50 – 100',
              label: 'High Risk',
              color: '#EF4444',
              Icon: ShieldAlert,
              desc: 'Multiple or higher-weight indicators (such as a tg://login QR) were detected. Do not share login codes or OTPs.',
            },
          ].map(({ range, label, color, Icon, desc }) => (
            <div
              key={label}
              className="rounded-2xl border border-[#8AB8C9]/14 bg-[#071524] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" style={{ color }} />
                  <span className="font-display text-sm font-semibold" style={{ color }}>
                    {label}
                  </span>
                </div>
                <span className="font-mono text-xs text-[#9AB5C6] tabular-nums">{range}</span>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#9AB5C6]">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
