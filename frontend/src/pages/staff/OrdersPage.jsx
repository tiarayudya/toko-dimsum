import { useCallback, useState } from 'react';
import { Check, AlertTriangle } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Chip from '../../components/ui/Chip.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Toast from '../../components/ui/Toast.jsx';
import PaymentModal from '../../features/payments/PaymentModal.jsx';
import SuccessReceiptModal from '../../features/payments/SuccessReceiptModal.jsx';
import {
  completeStaffOrder,
  confirmStaffOrder,
  getStaffOrders,
} from '../../features/staff-orders/staffOrdersApi.js';
import { getMockDb } from '../../lib/mockDb.js';
import { useAuth } from '../../hooks/useAuth.js';
import { usePolling } from '../../hooks/usePolling.js';
import { ORDER_STATUS } from '../../lib/constants.js';
import {
  formatJam,
  formatPickupLabel,
  formatRupiah,
  formatTanggal,
  getWibParts,
} from '../../lib/format.js';

export default function OrdersPage() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [data, setData] = useState(() => getStaffOrders('ALL'));
  const [detailOrder, setDetailOrder] = useState(null);
  const [payingOrder, setPayingOrder] = useState(null);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const refresh = useCallback(() => {
    setData(getStaffOrders(statusFilter));
  }, [statusFilter]);

  usePolling(refresh, 10000);

  const handleFilterChange = (next) => {
    setStatusFilter(next);
    setData(getStaffOrders(next));
  };

  const handleConfirm = (order) => {
    try {
      confirmStaffOrder(order.id, user);
      refresh();
      showToast(`Pesanan ${order.code} dikonfirmasi. Status pelanggan diperbarui.`);
    } catch (err) {
      showToast(err.message || 'Gagal mengonfirmasi pesanan', 'error');
    }
  };

  const buildChatWaUrl = (order) => {
    const statusLink = `${window.location.origin}/pesanan/${order.publicToken}`;
    const msg = `Halo ${order.customerName}, mengenai pesanan ${order.code} di Istana Frozen Food & Dimsum. Detail pesanan: ${statusLink}`;
    return `https://wa.me/${order.customerPhone}?text=${encodeURIComponent(msg)}`;
  };

  const checkOrderStockEnough = (order) => {
    if (!order) return true;
    const db = getMockDb();
    const needByProduct = {};
    for (const it of order.items) {
      needByProduct[it.productId] = (needByProduct[it.productId] || 0) + it.qtyBase;
    }
    return Object.entries(needByProduct).every(([pid, need]) => {
      const p = (db.products || []).find((prod) => prod.id === Number(pid));
      return p && p.stockBase >= need;
    });
  };

  const handleCompletePayment = ({ paymentMethod, paidAmount }) => {
    try {
      const updated = completeStaffOrder(
        payingOrder.id,
        { paymentMethod, paidAmount },
        user
      );
      setPayingOrder(null);
      setCompletedOrder(updated);
      refresh();
    } catch (err) {
      showToast(err.message || 'Gagal menyelesaikan pembayaran', 'error');
    }
  };

  const statusBadge = (status) => {
    if (status === ORDER_STATUS.MENUNGGU) return <Badge tone="baru">Baru</Badge>;
    if (status === ORDER_STATUS.DIPROSES)
      return <Badge tone="menipis">Diproses</Badge>;
    return <Badge tone="aman">Selesai</Badge>;
  };

  const filters = [
    { key: 'ALL', label: 'Semua' },
    { key: ORDER_STATUS.MENUNGGU, label: `Baru (${data.counts.MENUNGGU})` },
    { key: ORDER_STATUS.DIPROSES, label: `Diproses (${data.counts.DIPROSES})` },
    { key: ORDER_STATUS.SELESAI, label: `Selesai (${data.counts.SELESAI})` },
  ];

  return (
    <div className="space-y-5">
      <Toast toast={toast} />

      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-ink">Pesanan Masuk</h1>
        <p className="text-sm text-muted mt-1">{formatTanggal(new Date())}</p>
      </div>

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <Chip
            key={f.key}
            active={statusFilter === f.key}
            onClick={() => handleFilterChange(f.key)}
          >
            {f.label}
          </Chip>
        ))}
      </div>

      {/* Grid Kartu Pesanan */}
      {data.orders.length === 0 ? (
        <Card className="text-center py-12 text-muted text-sm">
          Belum ada pesanan pada kategori ini.
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.orders.map((order) => (
            <Card key={order.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-ink">
                      {order.customerName}
                    </h3>
                    <p className="text-xs text-muted">{order.customerPhone}</p>
                  </div>
                  {statusBadge(order.status)}
                </div>

                <div className="text-sm text-ink space-y-0.5">
                  {order.items.map((it, idx) => (
                    <p key={idx}>
                      {it.nameSnapshot} x{it.qty}
                    </p>
                  ))}
                  <p className="text-xs text-muted pt-1">
                    Catatan: {order.note ? order.note : '-'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-bold text-primary">
                    Ambil{' '}
                    {(() => {
                      const p = getWibParts(order.pickupAt);
                      return `${String(p.hour).padStart(2, '0')}.${String(
                        p.minute
                      ).padStart(2, '0')}`;
                    })()}
                  </span>
                  <span className="font-bold text-ink">
                    {formatRupiah(order.total)}
                  </span>
                </div>

                {order.status === ORDER_STATUS.MENUNGGU && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailOrder(order)}
                    >
                      Detail
                    </Button>
                    <Button size="sm" onClick={() => handleConfirm(order)}>
                      Konfirmasi
                    </Button>
                  </div>
                )}

                {order.status === ORDER_STATUS.DIPROSES && (
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailOrder(order)}
                    >
                      Detail
                    </Button>
                    <Button size="sm" onClick={() => setPayingOrder(order)}>
                      Selesaikan
                    </Button>
                  </div>
                )}

                {order.status === ORDER_STATUS.SELESAI && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setDetailOrder(order)}
                  >
                    Lihat detail
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal Detail Pesanan (sesuai halaman detail pesanan pelanggan.png) */}
      <Modal
        open={Boolean(detailOrder)}
        onClose={() => setDetailOrder(null)}
        title={
          detailOrder ? (
            <span className="inline-flex items-center gap-2.5">
              <span>Detail Pesanan</span>
              {statusBadge(detailOrder.status)}
            </span>
          ) : (
            'Detail Pesanan'
          )
        }
        maxWidth="max-w-[480px]"
      >
        {detailOrder && (() => {
          const createdParts = getWibParts(detailOrder.createdAt);
          const createdTime = formatJam(
            `${String(createdParts.hour).padStart(2, '0')}:${String(
              createdParts.minute
            ).padStart(2, '0')}`
          );
          const stockEnough =
            detailOrder.status !== ORDER_STATUS.MENUNGGU ||
            checkOrderStockEnough(detailOrder);

          return (
            <div className="space-y-4 text-sm">
              {/* Pelanggan & Chat WA */}
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-base font-bold text-ink">
                    {detailOrder.customerName}
                  </p>
                  <p className="text-xs text-muted">{detailOrder.customerPhone}</p>
                </div>
                {detailOrder.customerPhone && (
                  <a
                    href={buildChatWaUrl(detailOrder)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-btn border border-primary text-primary font-bold text-xs min-h-[38px] px-4 hover:bg-primary/5 transition shrink-0"
                  >
                    Chat WA
                  </a>
                )}
              </div>

              {/* Jam ambil & Pesanan masuk */}
              <div className="rounded-[16px] bg-cream px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-muted">Jam ambil</p>
                  <p className="text-sm font-bold text-primary mt-0.5">
                    {formatPickupLabel(detailOrder.pickupAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">Pesanan masuk</p>
                  <p className="text-sm font-bold text-ink mt-0.5">{createdTime}</p>
                </div>
              </div>

              {/* Daftar Item */}
              <div className="divide-y divide-border">
                <div className="space-y-2 pb-3">
                  {detailOrder.items.map((it, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span className="text-ink">
                        {it.nameSnapshot} x{it.qty}
                      </span>
                      <span className="font-medium text-ink">
                        {formatRupiah(it.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between items-center pt-3 font-bold text-base">
                  <span className="text-ink">Total</span>
                  <span className="text-ink">{formatRupiah(detailOrder.total)}</span>
                </div>
              </div>

              {/* Catatan pelanggan */}
              {detailOrder.note && (
                <div className="rounded-[14px] bg-status-menipis-bg px-4 py-3">
                  <p className="text-xs font-medium text-status-menipis-text">
                    Catatan pelanggan
                  </p>
                  <p className="text-sm text-ink mt-0.5">{detailOrder.note}</p>
                </div>
              )}

              {/* Status kecukupan stok */}
              {detailOrder.status === ORDER_STATUS.MENUNGGU && (
                <div
                  className={`flex items-center gap-2 text-xs font-medium ${
                    stockEnough ? 'text-status-aman-text' : 'text-status-habis-text'
                  }`}
                >
                  {stockEnough ? (
                    <>
                      <Check className="w-4 h-4 shrink-0" />
                      <span>Stok cukup untuk semua item</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>Stok beberapa item tidak mencukupi</span>
                    </>
                  )}
                </div>
              )}

              <Button className="w-full" onClick={() => setDetailOrder(null)}>
                Tutup
              </Button>
            </div>
          );
        })()}
      </Modal>

      {/* Modal Pembayaran */}
      <PaymentModal
        open={Boolean(payingOrder)}
        onClose={() => setPayingOrder(null)}
        subtitle={
          payingOrder
            ? `${payingOrder.customerName} · Pesanan ${payingOrder.code}`
            : ''
        }
        totalAmount={payingOrder?.total || 0}
        orderCode={payingOrder?.code}
        onConfirmPayment={handleCompletePayment}
      />

      {/* Modal Pesanan Selesai */}
      <SuccessReceiptModal
        open={Boolean(completedOrder)}
        onClose={() => setCompletedOrder(null)}
        title="Pesanan selesai"
        closeLabel="Selesai"
        order={completedOrder}
      />
    </div>
  );
}
