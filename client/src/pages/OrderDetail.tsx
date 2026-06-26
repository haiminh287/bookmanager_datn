import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { ReviewModal } from '../components/ReviewModal';
import { orderApi, paymentApi } from '../api/shop';
import { Order, OrderStatus } from '../types';
import { formatVND } from '../utils/format';
import { ORDER_STATUS, STATUS_FLOW, PAYMENT_LABEL } from '../utils/orderStatus';
import { getErrorMessage } from '../utils/error';
import { useSocket } from '../context/SocketContext';

export const OrderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const socket = useSocket();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState<{ bookId: string; title: string } | null>(null);

  const load = () => {
    if (!id) return;
    return orderApi
      .get(id)
      .then(setOrder)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Real-time: cap nhat ngay khi trang thai don thay doi
  useEffect(() => {
    if (!socket || !id) return;
    const onUpdate = (updated: Order) => {
      if (updated._id !== id) return;
      setOrder(updated);
      toast(`Trạng thái đơn: ${ORDER_STATUS[updated.status]?.label || updated.status}`, {
        icon: '🔔',
      });
    };
    socket.on('order:update', onUpdate);
    return () => {
      socket.off('order:update', onUpdate);
    };
  }, [socket, id]);

  const cancel = async () => {
    if (!order || !confirm('Bạn chắc chắn muốn hủy đơn này?')) return;
    try {
      const updated = await orderApi.cancel(order._id, 'Người dùng hủy');
      setOrder(updated);
      toast.success('Đã hủy đơn hàng');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const payNow = async () => {
    if (!order) return;
    try {
      const pay = await paymentApi.create(order._id);
      window.location.href = pay.payUrl;
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading)
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="grid h-64 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
      </div>
    );

  if (!order)
    return (
      <div className="min-h-screen">
        <Navbar />
        <p className="py-20 text-center text-slate-400">Không tìm thấy đơn hàng.</p>
      </div>
    );

  const st = ORDER_STATUS[order.status as OrderStatus];
  const isCancelled = order.status === 'cancelled';
  const canCancel = ['pending', 'confirmed'].includes(order.status);
  const canPay = order.paymentMethod !== 'cod' && order.paymentStatus === 'unpaid' && !isCancelled;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-5 py-8">
        <button onClick={() => navigate('/orders')} className="mb-4 text-sm text-slate-500 hover:text-brand-600">
          ← Danh sách đơn hàng
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-slate-900">Đơn #{order.code}</h1>
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${st.color}`}>
            {st.label}
          </span>
        </div>

        {/* Timeline trang thai */}
        {!isCancelled ? (
          <div className="mt-5 flex items-center rounded-2xl border border-slate-200 bg-white p-5">
            {STATUS_FLOW.map((s, i) => {
              const done = ORDER_STATUS[order.status as OrderStatus].step >= i;
              return (
                <div key={s} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center">
                    <span
                      className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${
                        done ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className={`mt-1 text-xs ${done ? 'text-brand-700' : 'text-slate-400'}`}>
                      {ORDER_STATUS[s].label}
                    </span>
                  </div>
                  {i < STATUS_FLOW.length - 1 && (
                    <div
                      className={`mx-1 h-0.5 flex-1 ${
                        ORDER_STATUS[order.status as OrderStatus].step > i
                          ? 'bg-brand-600'
                          : 'bg-slate-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            Đơn hàng đã hủy. {order.cancelReason && `Lý do: ${order.cancelReason}`}
          </div>
        )}

        {/* Banner nhac danh gia khi don da giao */}
        {order.status === 'delivered' && order.items.some((it) => !it.reviewed) && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <span className="text-2xl">⭐</span>
            <div>
              <p className="text-sm font-semibold text-amber-800">Đơn đã giao thành công!</p>
              <p className="text-sm text-amber-700">
                Hãy đánh giá sản phẩm bên dưới để chia sẻ cảm nhận của bạn.
              </p>
            </div>
          </div>
        )}

        {/* Thong tin giao hang */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-2 font-semibold text-slate-900">Địa chỉ nhận hàng</h2>
          <p className="text-sm text-slate-700">
            {order.shipping?.name} · {order.shipping?.phone}
          </p>
          <p className="text-sm text-slate-500">{order.shipping?.address}</p>
          {order.shipping?.note && (
            <p className="mt-1 text-sm text-slate-400">Ghi chú: {order.shipping.note}</p>
          )}
        </section>

        {/* San pham */}
        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-3 font-semibold text-slate-900">Sản phẩm</h2>
          <div className="space-y-3">
            {order.items.map((it) => (
              <div key={it.book} className="flex gap-3">
                <img src={it.image} alt="" className="h-16 w-12 rounded object-cover" />
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-slate-800">{it.title}</p>
                  <p className="text-xs text-slate-400">
                    {formatVND(it.price)} x {it.quantity}
                  </p>
                  {order.status === 'delivered' &&
                    (it.reviewed ? (
                      <span className="mt-1.5 inline-block text-xs font-medium text-green-600">
                        ✓ Đã đánh giá
                      </span>
                    ) : (
                      <button
                        onClick={() => setReviewing({ bookId: it.book, title: it.title })}
                        className="mt-1.5 rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-amber-600"
                      >
                        ★ Đánh giá ngay
                      </button>
                    ))}
                </div>
                <span className="text-sm font-semibold text-slate-700">
                  {formatVND(it.price * it.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
            <Row label="Tạm tính" value={formatVND(order.subtotal)} />
            {order.discount > 0 && (
              <Row label={`Giảm giá ${order.couponCode || ''}`} value={'-' + formatVND(order.discount)} green />
            )}
            <Row label="Phí vận chuyển" value={order.shippingFee === 0 ? 'Miễn phí' : formatVND(order.shippingFee)} />
            <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold">
              <span>Tổng cộng</span>
              <span className="text-red-600">{formatVND(order.total)}</span>
            </div>
          </div>

          <p className="mt-3 text-xs text-slate-400">
            Thanh toán: {PAYMENT_LABEL[order.paymentMethod]} ·{' '}
            <span className={order.paymentStatus === 'paid' ? 'text-green-600' : 'text-amber-600'}>
              {order.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chưa thanh toán'}
            </span>
          </p>
        </section>

        {/* Hanh dong */}
        {(canCancel || canPay) && (
          <div className="mt-5 flex gap-3">
            {canPay && (
              <button
                onClick={payNow}
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Thanh toán ngay
              </button>
            )}
            {canCancel && (
              <button
                onClick={cancel}
                className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Hủy đơn hàng
              </button>
            )}
          </div>
        )}
      </main>

      {reviewing && (
        <ReviewModal
          orderId={order._id}
          bookId={reviewing.bookId}
          title={reviewing.title}
          onClose={() => setReviewing(null)}
          onDone={() => {
            setReviewing(null);
            load();
          }}
        />
      )}
    </div>
  );
};

const Row = ({ label, value, green }: { label: string; value: string; green?: boolean }) => (
  <div className="flex justify-between">
    <span className="text-slate-500">{label}</span>
    <span className={green ? 'font-medium text-green-600' : 'font-medium text-slate-700'}>{value}</span>
  </div>
);
