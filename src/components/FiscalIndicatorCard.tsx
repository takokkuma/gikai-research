import type { FiscalIndicator } from '../types/municipality';

const STATUS_STYLE = {
  good: {
    label: '良好',
    className: 'bg-[var(--color-asagi-light)] text-[#0c5c55] border-[#a7d7d0]',
  },
  watch: {
    label: '要注目',
    className: 'bg-[var(--color-kohaku-light)] text-[#8f4408] border-[#e7c99b]',
  },
  alert: {
    label: '要注意',
    className: 'bg-[var(--color-akacha-light)] text-[#842e2c] border-[#e4bcbc]',
  },
} as const;

interface FiscalIndicatorCardProps {
  indicator: FiscalIndicator;
}

export function FiscalIndicatorCard({ indicator }: FiscalIndicatorCardProps) {
  const st = STATUS_STYLE[indicator.status];
  return (
    <article className="paper-card p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-base font-bold text-[var(--color-ink)] m-0">{indicator.name}</h3>
        <span
          className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full border ${st.className}`}
        >
          {st.label}
        </span>
      </div>

      <div className="flex items-baseline gap-2.5 flex-wrap">
        <span className="text-3xl font-bold text-[var(--color-ai)] tabular-nums font-sans">
          {indicator.value}
          <span className="text-base font-medium ml-0.5">{indicator.unit}</span>
        </span>
        <span className="text-xs text-[var(--color-ink-muted)] tabular-nums">
          {indicator.benchmark_label}
          {indicator.prefecture_avg !== null ? `：${indicator.prefecture_avg}${indicator.unit}` : ''}
        </span>
      </div>

      <div className="rounded-lg bg-[var(--color-paper-muted)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--color-ink)]">
        <span className="block text-[11px] font-bold tracking-wider text-[var(--color-ai)] mb-0.5">
          家計に例えると
        </span>
        {indicator.household_analogy}
      </div>

      <p className="text-xs text-[var(--color-ink-secondary)] leading-relaxed m-0 mt-auto">
        {indicator.plain_explanation}
      </p>
    </article>
  );
}
