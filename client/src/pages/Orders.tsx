import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { orderApi } from '../api/shop';
import { Order, OrderStatus } from '../types';
import { formatVND } from '../utils/format';
import { ORDER_STATUS } from '../utils/orderStatus';
import { getErrorMessage } from '../utils/error';
import { useSocket } from '../context/SocketContext';

const TABS: { value: string; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'delivered', label: 'Đã giao' },
  { value: 'cancelled', label: 'Đã hủy' },
];

export const Orders = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const socket = useSocket();
  const [tab, setTab] = useState('all');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Thong bao ket qua thanh toan tu redirect
  useEffect(() => {
    const p = params.get('payment');
    if (p === 'success') toast.success('Thanh toán thành công');
    if (p === 'failed') toast.error('Thanh toán thất bại');
  }, [params]);

  useEffect(() => {
    setLoading(true);
    orderApi
      .list(tab)
      .then(setOrders)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [tab]);

  // Real-time: cap nhat trang thai don ngay khi admin thay doi
  useEffect(() => {
    if (!socket) return;
    const onUpdate = (updated: Order) => {
      setOrders((prev) => {
        const exists = prev.some((o) => o._id === updated._id);
        // Neu dang loc theo tab khac, bo qua don khong con phu hop
        if (tab !== 'all' && updated.status !== tab) {
          return prev.filter((o) => o._id !== updated._id);
        }
        return exists
          ? prev.map((o) => (o._id === updated._id ? { ...o, ...updated } : o))
          : [updated, ...prev];
      });
      toast(`Đơn #${updated.code}: ${ORDER_STATUS[updated.status]?.label || updated.status}`, {
        icon: '🔔',
      });
    };
    socket.on('order:update', onUpdate);
    return () => {
      socket.off('order:update', onUpdate);
    };
  }, [socket, tab]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-4xl px-5 py-8">
        <h1 className="mb-5 text-2xl font-bold text-slate-900">Đơn hàng của tôi</h1>

        {/* Tabs */}
        <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-px">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`rounded-t-lg px-4 py-2 text-sm font-medium transition ${
                tab === t.value
                  ? 'border-b-2 border-brand-600 text-brand-600'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid h-40 place-items-center">
            <span className="h-7 w-7 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          </div>
        ) : orders.length === 0 ? (
          <p className="py-16 text-center text-slate-400">Chưa có đơn hàng nào.</p>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => {
              const st = ORDER_STATUS[o.status as OrderStatus];
              return (
                <Link
                  key={o._id}
                  to={`/orders/${o._id}`}
                  className="block rounded-2xl border border-slate-200 bg-white p-4 transition hover:shadow-md"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-sm font-semibold text-slate-700">#{o.code}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.color}`}>
                      {st.label}
                    </span>
                  </div>

                  <div className="flex gap-3 py-3">
                    <img
                      src={o.items[0]?.image}
                      alt=""
                      className="h-16 w-12 rounded object-cover"
                    />
                    <div className="flex-1">
                      <p className="line-clamp-1 text-sm font-medium text-slate-800">
                        {o.items[0]?.title}
                      </p>
                      {o.items.length > 1 && (
                        <p className="text-xs text-slate-400">
                          và {o.items.length - 1} sản phẩm khác
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2">
                    <span className="text-xs text-slate-400">
                      {new Date(o.createdAt).toLocaleString('vi-VN')}
                    </span>
                    <span className="text-sm">
                      Tổng:{' '}
                      <span className="font-bold text-red-600">{formatVND(o.total)}</span>
                    </span>
                  </div>

                  {/* CTA danh gia khi don da giao */}
                  {o.status === 'delivered' &&
                    (o.items.some((i) => !i.reviewed) ? (
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          navigate(`/orders/${o._id}`);
                        }}
                        className="mt-3 w-full rounded-xl bg-amber-500 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
                      >
                        ★ Đánh giá sản phẩm
                      </button>
                    ) : (
                      <p className="mt-3 text-center text-xs font-medium text-green-600">
                        ✓ Bạn đã đánh giá đơn này
                      </p>
                    ))}
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
