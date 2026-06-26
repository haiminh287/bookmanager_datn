import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { adminApi } from '../../api/admin';
import { Stats } from '../../types';
import { formatVND, formatCompact } from '../../utils/format';
import { ORDER_STATUS } from '../../utils/orderStatus';
import { getErrorMessage } from '../../utils/error';

export const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi
      .stats()
      .then(setStats)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !stats)
    return (
      <AdminLayout>
        <div className="grid h-64 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
      </AdminLayout>
    );

  const maxRevenue = Math.max(...stats.daily.map((d) => d.revenue), 1);

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Tổng quan</h1>

      {/* Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Doanh thu" value={formatVND(stats.revenue)} icon="💰" tint="bg-green-50 text-green-700" />
        <StatCard title="Đơn đã giao" value={String(stats.deliveredOrders)} icon="✅" tint="bg-blue-50 text-blue-700" />
        <StatCard title="Tổng đơn hàng" value={String(stats.totalOrders)} icon="📦" tint="bg-amber-50 text-amber-700" />
        <StatCard title="Khách hàng" value={String(stats.totalCustomers)} icon="👥" tint="bg-purple-50 text-purple-700" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Bieu do doanh thu 14 ngay */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Doanh thu 14 ngày gần nhất</h2>
          {stats.daily.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              Chưa có doanh thu (cần đơn hàng ở trạng thái "Đã giao").
            </p>
          ) : (
            <div className="flex h-48 items-end gap-1.5">
              {stats.daily.map((d) => (
                <div key={d._id} className="group flex flex-1 flex-col items-center justify-end">
                  <div className="mb-1 hidden text-[10px] font-medium text-slate-500 group-hover:block">
                    {formatCompact(d.revenue)}
                  </div>
                  <div
                    className="w-full rounded-t bg-brand-500 transition hover:bg-brand-600"
                    style={{ height: `${(d.revenue / maxRevenue) * 100}%`, minHeight: 4 }}
                  />
                  <span className="mt-1 text-[9px] text-slate-400">{d._id.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Trang thai don hang */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Đơn theo trạng thái</h2>
          <div className="space-y-2">
            {(['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'] as const).map((s) => (
              <div key={s} className="flex items-center justify-between">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS[s].color}`}>
                  {ORDER_STATUS[s].label}
                </span>
                <span className="text-sm font-bold text-slate-700">{stats.statusCount[s] || 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Top ban chay */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Top sách bán chạy</h2>
          <div className="space-y-3">
            {stats.topBooks.map((b, i) => (
              <div key={b._id} className="flex items-center gap-3">
                <span className="w-5 text-center font-bold text-slate-400">{i + 1}</span>
                <img src={b.image} alt="" className="h-12 w-9 rounded object-cover" />
                <span className="line-clamp-1 flex-1 text-sm text-slate-700">{b.title}</span>
                <span className="text-sm font-semibold text-brand-600">Đã bán {b.soldCount}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Don gan day */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Đơn hàng gần đây</h2>
          <div className="space-y-2">
            {stats.recentOrders.map((o) => (
              <div key={o._id} className="flex items-center justify-between text-sm">
                <div>
                  <span className="font-medium text-slate-700">#{o.code}</span>
                  <span className="ml-2 text-slate-400">{o.user?.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${ORDER_STATUS[o.status].color}`}>
                    {ORDER_STATUS[o.status].label}
                  </span>
                  <span className="font-semibold text-slate-700">{formatVND(o.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

const StatCard = ({
  title,
  value,
  icon,
  tint,
}: {
  title: string;
  value: string;
  icon: string;
  tint: string;
}) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5">
    <div className={`grid h-10 w-10 place-items-center rounded-xl text-lg ${tint}`}>{icon}</div>
    <p className="mt-3 text-sm text-slate-500">{title}</p>
    <p className="text-xl font-bold text-slate-900">{value}</p>
  </div>
);
