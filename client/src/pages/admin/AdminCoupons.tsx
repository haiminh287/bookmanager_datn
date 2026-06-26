import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { adminApi } from '../../api/admin';
import { Coupon } from '../../types';
import { formatVND } from '../../utils/format';
import { getErrorMessage } from '../../utils/error';

const empty: Partial<Coupon> = {
  code: '',
  type: 'percent',
  value: 10,
  minOrder: 0,
  maxDiscount: 0,
  usageLimit: 0,
  active: true,
};

export const AdminCoupons = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [editing, setEditing] = useState<Partial<Coupon> | null>(null);

  const load = () => adminApi.coupons().then(setCoupons);
  useEffect(() => {
    load();
  }, []);

  const save = async () => {
    if (!editing?.code || editing.value == null) {
      toast.error('Nhập mã và giá trị');
      return;
    }
    try {
      if (editing._id) await adminApi.updateCoupon(editing._id, editing);
      else await adminApi.createCoupon(editing);
      toast.success('Đã lưu mã giảm giá');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const del = async (c: Coupon) => {
    if (!confirm(`Xóa mã "${c.code}"?`)) return;
    try {
      await adminApi.deleteCoupon(c._id);
      toast.success('Đã xóa');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Quản lý mã giảm giá</h1>
        <button
          onClick={() => setEditing({ ...empty })}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Thêm mã
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Mã</th>
              <th className="p-3">Giảm</th>
              <th className="p-3">Đơn tối thiểu</th>
              <th className="p-3">Đã dùng</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50">
                <td className="p-3 font-bold text-slate-800">{c.code}</td>
                <td className="p-3 text-slate-600">
                  {c.type === 'percent' ? `${c.value}%` : formatVND(c.value)}
                  {c.type === 'percent' && c.maxDiscount > 0 && (
                    <span className="text-xs text-slate-400"> (tối đa {formatVND(c.maxDiscount)})</span>
                  )}
                </td>
                <td className="p-3 text-slate-600">{c.minOrder > 0 ? formatVND(c.minOrder) : '—'}</td>
                <td className="p-3 text-slate-600">
                  {c.usedCount}
                  {c.usageLimit > 0 ? `/${c.usageLimit}` : ''}
                </td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      c.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {c.active ? 'Đang bật' : 'Tắt'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button onClick={() => setEditing(c)} className="mr-2 text-brand-600 hover:underline">
                    Sửa
                  </button>
                  <button onClick={() => del(c)} className="text-red-500 hover:underline">
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {coupons.length === 0 && <p className="p-8 text-center text-slate-400">Chưa có mã nào.</p>}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 font-bold text-slate-900">{editing._id ? 'Sửa mã' : 'Thêm mã mới'}</h3>
            <div className="space-y-3">
              <Field label="Mã code">
                <input
                  className={inp}
                  value={editing.code || ''}
                  onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Loại">
                  <select
                    className={inp}
                    value={editing.type}
                    onChange={(e) => setEditing({ ...editing, type: e.target.value as 'percent' | 'fixed' })}
                  >
                    <option value="percent">Theo % </option>
                    <option value="fixed">Số tiền cố định</option>
                  </select>
                </Field>
                <Field label={editing.type === 'percent' ? 'Giá trị (%)' : 'Giá trị (VND)'}>
                  <input
                    type="number"
                    className={inp}
                    value={editing.value ?? 0}
                    onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Đơn tối thiểu (VND)">
                  <input
                    type="number"
                    className={inp}
                    value={editing.minOrder ?? 0}
                    onChange={(e) => setEditing({ ...editing, minOrder: Number(e.target.value) })}
                  />
                </Field>
                <Field label="Giảm tối đa (VND, 0=∞)">
                  <input
                    type="number"
                    className={inp}
                    value={editing.maxDiscount ?? 0}
                    onChange={(e) => setEditing({ ...editing, maxDiscount: Number(e.target.value) })}
                  />
                </Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Giới hạn lượt (0=∞)">
                  <input
                    type="number"
                    className={inp}
                    value={editing.usageLimit ?? 0}
                    onChange={(e) => setEditing({ ...editing, usageLimit: Number(e.target.value) })}
                  />
                </Field>
                <Field label="Trạng thái">
                  <select
                    className={inp}
                    value={editing.active ? '1' : '0'}
                    onChange={(e) => setEditing({ ...editing, active: e.target.value === '1' })}
                  >
                    <option value="1">Đang bật</option>
                    <option value="0">Tắt</option>
                  </select>
                </Field>
              </div>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={save} className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Lưu
              </button>
              <button onClick={() => setEditing(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

const inp = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
    {children}
  </label>
);
