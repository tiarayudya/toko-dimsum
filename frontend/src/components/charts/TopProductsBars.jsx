export default function TopProductsBars({ products = [] }) {
  const maxQty = products.length > 0 ? Math.max(...products.map((p) => p.qty), 1) : 1;

  return (
    <div className="bg-white rounded-card border border-border p-5">
      <h3 className="text-base font-bold text-ink mb-4">Produk terlaris</h3>

      {products.length === 0 ? (
        <p className="text-sm text-muted py-4">Belum ada penjualan pada periode ini.</p>
      ) : (
        <div className="space-y-3.5">
          {products.map((item, idx) => {
            const pct = Math.max(8, Math.round((item.qty / maxQty) * 100));
            const isTop = idx < 2;
            return (
              <div key={item.name} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-ink">{item.name}</span>
                  <span className="font-bold text-ink">{item.qty}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-cream overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      isTop ? 'bg-primary' : 'bg-accent'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
