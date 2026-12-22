import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { formatRupiah } from '../../lib/format.js';

export default function SalesBarChart({ data = [], rangeLabel = '', totalSales = 0 }) {
  const avg =
    data.length > 0
      ? data.reduce((sum, d) => sum + d.total, 0) / data.length
      : 0;

  return (
    <div className="bg-white rounded-card border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="text-base font-bold text-ink">Penjualan</h3>
        <span className="text-xs text-muted">
          {rangeLabel} · {formatRupiah(totalSales)}
        </span>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 14, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#DFC7AE"
            />
            <XAxis
              dataKey="dayLabel"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#2B1D16', fontSize: 12, fontWeight: 600 }}
            />
            <Tooltip
              formatter={(value) => [formatRupiah(value), 'Penjualan']}
              contentStyle={{
                borderRadius: '12px',
                borderColor: '#F0E2D3',
                fontSize: '12px',
              }}
            />
            {avg > 0 && (
              <ReferenceLine
                y={avg}
                stroke="#6B5A50"
                strokeWidth={1.5}
                strokeDasharray="5 4"
                strokeOpacity={0.7}
              />
            )}
            <Bar dataKey="total" radius={[2, 2, 0, 0]} maxBarSize={46}>
              {data.map((entry, idx) => (
                <Cell
                  key={idx}
                  fill={entry.total >= avg ? '#249150' : '#EE9626'}
                />
              ))}
            </Bar>
            <Line
              type="linear"
              dataKey="total"
              stroke="#B8321B"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#B8321B', stroke: '#FFFFFF', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#B8321B', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
