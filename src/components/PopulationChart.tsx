import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PopulationPoint } from '../types/municipality';

interface PopulationChartProps {
  data: PopulationPoint[];
}

export function PopulationChart({ data }: PopulationChartProps) {
  const hasAging = data.some((d) => d.aging_rate !== null);
  const pops = data.map((d) => d.population);
  const minPop = Math.floor((Math.min(...pops) * 0.96) / 1000) * 1000;
  const maxPop = Math.ceil((Math.max(...pops) * 1.02) / 1000) * 1000;

  return (
    <div className="w-full h-72 sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 10, right: 16, left: 6, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2dfd7" vertical={false} />
          <XAxis
            dataKey="year"
            interval={0}
            tick={{ fontSize: 11, fill: '#425066' }}
            axisLine={{ stroke: '#c9c4b8' }}
            tickLine={false}
          />
          <YAxis
            yAxisId="pop"
            domain={[minPop, maxPop]}
            tickFormatter={(v: number) => `${(v / 10000).toFixed(1)}万`}
            tick={{ fontSize: 12, fill: '#425066' }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          {hasAging && (
            <YAxis
              yAxisId="rate"
              orientation="right"
              domain={[0, 35]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fontSize: 12, fill: '#0f766e' }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
          )}
          <Tooltip
            contentStyle={{
              backgroundColor: '#ffffff',
              border: '1px solid #c9c4b8',
              borderRadius: '8px',
              fontSize: '13px',
            }}
            formatter={(value, name) => {
              if (value === null || value === undefined) return ['—', String(name)];
              if (name === '総人口') return [`${Number(value).toLocaleString()}人`, name];
              if (name === '高齢化率') return [`${Number(value).toFixed(1)}%`, name];
              return [String(value), String(name)];
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Bar
            yAxisId="pop"
            dataKey="population"
            name="総人口"
            fill="#1b3a5c"
            radius={[4, 4, 0, 0]}
            maxBarSize={44}
          />
          {hasAging && (
            <Line
              yAxisId="rate"
              type="monotone"
              dataKey="aging_rate"
              name="高齢化率"
              stroke="#0f766e"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#0f766e' }}
              connectNulls
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
