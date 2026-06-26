import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { adminApi } from '../../api/admin';
import { Order, OrderStatus } from '../../types';
import { formatVND } from '../../utils/format';
import { ORDER_STATUS, PAYMENT_LABEL } from '../../utils/orderStatus';
import { getErrorMessage } from '../../utils/error';

const STATUSES: { value: string; label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'pending', label: 'Chờ xác nhận' },
  { value: 'confirmed', label: 'Đã xác nhận' },
  { value: 'shipping', label: 'Đang giao' },
  { value: 'delivered', label: 'Đã giao' },
  { value: 'cancelled', label: 'Đã hủy' },
];

// Trang thai tiep theo cho phep chuyen
const NEXT: Record<string, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['delivered'],
};

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);

  const load = () => adminApi.orders({ status, search }).then(setOrders);
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, search]);

  const changeStatus = async (order: Order, next: OrderStatus) => {
    try {
      const updated = await adminApi.setOrderStatus(order._id, next);
      toast.success(`Đã chuyển sang "${ORDER_STATUS[next].label}"`);
      setOrders((prev) => prev.map((o) => (o._id === order._id ? updated : o)));
      if (selected?._id === order._id) setSelected(updated);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Quản lý đơn hàng</h1>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button
              key={s.value}
              onClick={() => setStatus(s.value)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                status === s.value ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
          }}
          className="ml-auto flex gap-2"
        >
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Mã đơn..."
            className="w-44 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
          />
          <button className="rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white">Tìm</button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Mã đơn</th>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Tổng tiền</th>
              <th className="p-3">Thanh toán</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Cập nhật</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o._id} className="hover:bg-slate-50">
                <td className="p-3">
                  <button onClick={() => setSelected(o)} className="font-semibold text-brand-600 hover:underline">
                    #{o.code}
                  </button>
                  <p className="text-xs text-slate-400">
                    {new Date(o.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </td>
                <td className="p-3">
                  <p className="text-slate-700">{o.user?.name || '—'}</p>
                  <p className="text-xs text-slate-400">{o.shipping?.phone}</p>
                </td>
                <td className="p-3 font-semibold text-red-600">{formatVND(o.total)}</td>
                <td className="p-3 text-xs text-slate-500">
                  {PAYMENT_LABEL[o.paymentMethod]}
                  <br />
                  <span className={o.paymentStatus === 'paid' ? 'text-green-600' : 'text-amber-600'}>
                    {o.paymentStatus === 'paid' ? 'Đã TT' : 'Chưa TT'}
                  </span>
                </td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS[o.status].color}`}>
                    {ORDER_STATUS[o.status].label}
                  </span>
                </td>
                <td className="p-3">
                  {NEXT[o.status] ? (
                    <div className="flex flex-wrap gap-1">
                      {NEXT[o.status].map((n) => (
                        <button
                          key={n}
                          onClick={() => changeStatus(o, n)}
                          className={`rounded-md px-2 py-1 text-xs font-medium ${
                            n === 'cancelled'
                              ? 'border border-red-200 text-red-600 hover:bg-red-50'
                              : 'border border-brand-200 text-brand-600 hover:bg-brand-50'
                          }`}
                        >
                          → {ORDER_STATUS[n].label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-300">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-8 text-center text-slate-400">Không có đơn hàng.</p>}
      </div>

      {/* Modal chi tiet */}
      {selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" onClick={() => setSelected(null)}>
          <div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-bold text-slate-900">Đơn #{selected.code}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {selected.shipping?.name} · {selected.shipping?.phone}
            </p>
            <p className="text-sm text-slate-500">{selected.shipping?.address}</p>
            <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
              {selected.items.map((it) => (
                <div key={it.book} className="flex justify-between text-sm">
                  <span className="line-clamp-1 text-slate-600">
                    {it.title} x{it.quantity}
                  </span>
                  <span className="font-medium text-slate-700">{formatVND(it.price * it.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 font-bold">
              <span>Tổng</span>
              <span className="text-red-600">{formatVND(selected.total)}</span>
            </div>
            <button onClick={() => setSelected(null)} className="mt-5 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              Đóng
            </button>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
