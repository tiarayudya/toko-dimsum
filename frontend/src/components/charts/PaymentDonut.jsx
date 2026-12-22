import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatRupiah } from '../../lib/format.js';

export default function PaymentDonut({
  cashCount = 0,
  cashTotal = 0,
  qrisCount = 0,
  qrisTotal = 0,
}) {
  const totalTx = cashCount + qrisCount;
  const totalAmt = cashTotal + qrisTotal;
  const cashPct = totalAmt > 0 ? Math.round((cashTotal / totalAmt) * 100) : 0;
  const qrisPct = totalAmt > 0 ? 100 - cashPct : 0;

  const chartData =
    totalTx > 0
      ? [
          { name: 'Cash', value: cashTotal || 1, color: '#1B5FA8' },
          { name: 'Transfer/QRIS', value: qrisTotal || 1, color: '#C8863A' },
        ]
      : [{ name: 'Belum ada transaksi', value: 1, color: '#EFE7DF' }];

  return (
    <div className="bg-white rounded-card border border-border p-5">
      <h3 className="text-base font-bold text-ink mb-4">Metode bayar</h3>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative w-40 h-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                innerRadius={48}
                outerRadius={72}
                paddingAngle={2}
                stroke="none"
              >
                {chartData.map((entry, idx) => (
                  <Cell key={idx} fill={entry.color} />
                ))}
              </Pie>
              {totalTx > 0 && (
                <Tooltip
                  formatter={(v) => formatRupiah(v)}
                  contentStyle={{
                    borderRadius: '12px',
                    borderColor: '#F0E2D3',
                    fontSize: '12px',
                  }}
                />
              )}
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xl font-bold text-ink">{totalTx}</span>
            <span className="text-[11px] text-muted">transaksi</span>
          </div>
        </div>

        <div className="space-y-3 text-sm flex-1 w-full">
          <div className="flex items-start gap-2.5">
            <span className="w-3 h-3 rounded bg-chart-blue mt-1 shrink-0" />
            <div>
              <p className="font-bold text-ink">Cash {cashPct}%</p>
              <p className="text-xs text-muted">{formatRupiah(cashTotal)}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="w-3 h-3 rounded bg-chart-gold mt-1 shrink-0" />
            <div>
              <p className="font-bold text-ink">Transfer/QRIS</p>
              <p className="text-xs text-muted">
                {qrisPct}% · {formatRupiah(qrisTotal)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
