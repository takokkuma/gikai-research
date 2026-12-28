import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_PALETTE } from '../constants/taxonomy';
import type { BreakdownItem, FiscalTrendPoint } from '../types/municipality';

interface BreakdownChartProps {
  items: BreakdownItem[];
  unitLabel?: string;
}

export function BreakdownBarChart({ items, unitLabel = '億円' }: BreakdownChartProps) {
  const chartHeight = Math.max(250, items.length * 32);
  return (
    <div className="space-y-3">
      <div className="w-full" style={{ height: `${chartHeight}px` }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={items}
            layout="vertical"
            margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2dfd7" horizontal={false} />
            <XAxis
              type="number"
              tickFormatter={(v: number) => `${v}${unitLabel}`}
              tick={{ fontSize: 11, fill: '#627084' }}
              axisLine={{ stroke: '#c9c4b8' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="label"
              interval={0}
              width={116}
              tick={{ fontSize: 11.5, fill: '#1a2332' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #c9c4b8',
                borderRadius: '8px',
                fontSize: '13px',
              }}
              formatter={(value, _name, item) => {
                const payload = item?.payload as BreakdownItem | undefined;
                return [
                  `${Number(value).toFixed(1)}${unitLabel} (${payload?.share_pct?.toFixed(1) ?? '—'}%)`,
                  '金額・構成比',
                ];
              }}
            />
            <Bar dataKey="amount_oku" radius={[0, 4, 4, 0]} maxBarSize={26}>
              {items.map((entry, idx) => (
                <Cell key={entry.label} fill={CHART_PALETTE[idx % CHART_PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-1.5 text-xs text-[var(--color-ink-secondary)] border-t border-[var(--color-line)] pt-3">
        {items.map((item, idx) => (
          <li key={item.label} className="flex items-start justify-between gap-3">
            <span className="flex items-start gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-sm mt-1 shrink-0"
                style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <strong className="text-[var(--color-ink)] font-medium">{item.label}</strong>
                {item.note ? <span className="text-[var(--color-ink-muted)]"> — {item.note}</span> : null}
              </span>
            </span>
            <span className="tabular-nums whitespace-nowrap text-[var(--color-ink)] font-medium">
              {item.amount_oku.toFixed(1)}億円 ({item.share_pct.toFixed(1)}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface FiscalTrendChartsProps {
  trends: FiscalTrendPoint[];
}

export function FiscalTrendCharts({ trends }: FiscalTrendChartsProps) {
  const hasFundOrDebt = trends.some(
    (t) => t.fund_balance_oku !== null || t.debt_balance_oku !== null,
  );

  return (
    <div className={`grid grid-cols-1 ${hasFundOrDebt ? 'lg:grid-cols-2' : ''} gap-6`}>
      <div className="paper-card p-5">
        <h3 className="text-base font-bold text-[var(--color-ink)] mb-1">
          一般会計の歳入・歳出推移
        </h3>
        <p className="text-xs text-[var(--color-ink-muted)] mb-4">
          単位：億円（各年度決算額）
        </p>
        <div className="w-full h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trends} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2dfd7" vertical={false} />
              <XAxis
                dataKey="fiscal_year"
                tick={{ fontSize: 12, fill: '#425066' }}
                axisLine={{ stroke: '#c9c4b8' }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v: number) => `${v}`}
                tick={{ fontSize: 11, fill: '#627084' }}
                axisLine={false}
                tickLine={false}
                width={44}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #c9c4b8',
                  borderRadius: '8px',
                  fontSize: '13px',
                }}
                formatter={(value, name) => [
                  value !== null && value !== undefined ? `${Number(value).toFixed(1)}億円` : '—',
                  String(name),
                ]}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="revenue_oku" name="歳入" fill="#1b3a5c" radius={[3, 3, 0, 0]} maxBarSize={24} />
              <Bar dataKey="expenditure_oku" name="歳出" fill="#0f766e" radius={[3, 3, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {hasFundOrDebt && (
        <div className="paper-card p-5">
          <h3 className="text-base font-bold text-[var(--color-ink)] mb-1">
            貯金（基金）と借金（市債）残高の推移
          </h3>
          <p className="text-xs text-[var(--color-ink-muted)] mb-4">
            単位：億円（一般会計・年度末残高）
          </p>
          <div className="w-full h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dfd7" vertical={false} />
                <XAxis
                  dataKey="fiscal_year"
                  tick={{ fontSize: 12, fill: '#425066' }}
                  axisLine={{ stroke: '#c9c4b8' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v: number) => `${v}`}
                  tick={{ fontSize: 11, fill: '#627084' }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #c9c4b8',
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                  formatter={(value, name) => [
                    value !== null && value !== undefined ? `${Number(value).toFixed(1)}億円` : '—',
                    String(name),
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="debt_balance_oku"
                  name="市債残高（借金）"
                  stroke="#9f3a38"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  connectNulls
                />
                <Line
                  type="monotone"
                  dataKey="fund_balance_oku"
                  name="基金残高（貯金）"
                  stroke="#0f766e"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
