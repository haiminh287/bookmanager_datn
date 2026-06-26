import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { adminApi } from '../../api/admin';
import { Customer } from '../../types';
import { formatVND } from '../../utils/format';
import { getErrorMessage } from '../../utils/error';

export const AdminCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });

  const load = () => adminApi.customers().then(setCustomers);
  useEffect(() => {
    load();
  }, []);

  const create = async () => {
    if (!form.name || !form.email || !form.password) {
      toast.error('Nhập đủ tên, email, mật khẩu');
      return;
    }
    try {
      await adminApi.createCustomer(form);
      toast.success('Đã thêm khách hàng');
      setAdding(false);
      setForm({ name: '', email: '', password: '', role: 'user' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleRole = async (c: Customer) => {
    const next = c.role === 'admin' ? 'user' : 'admin';
    if (!confirm(`Đổi vai trò của ${c.name} thành "${next}"?`)) return;
    try {
      await adminApi.setRole(c.id, next);
      toast.success('Đã cập nhật vai trò');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const toggleBan = async (c: Customer) => {
    if (!confirm(c.banned ? `Mở khóa ${c.name}?` : `Khóa (ban) tài khoản ${c.name}?`)) return;
    try {
      await adminApi.banCustomer(c.id, !c.banned);
      toast.success(c.banned ? 'Đã mở khóa' : 'Đã khóa tài khoản');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const del = async (c: Customer) => {
    if (!confirm(`Xóa vĩnh viễn khách hàng ${c.name}? Hành động không thể hoàn tác.`)) return;
    try {
      await adminApi.deleteCustomer(c.id);
      toast.success('Đã xóa khách hàng');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Quản lý khách hàng</h1>
        <button
          onClick={() => setAdding(true)}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Thêm khách hàng
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Vai trò</th>
              <th className="p-3">Đơn (đã giao)</th>
              <th className="p-3">Tổng chi tiêu</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c.id} className={`hover:bg-slate-50 ${c.banned ? 'opacity-60' : ''}`}>
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {c.avatar ? (
                      <img src={c.avatar} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                        {c.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="flex items-center gap-1.5 font-medium text-slate-800">
                        {c.name}
                        {c.banned && (
                          <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold text-red-600">
                            ĐÃ KHÓA
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      c.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {c.role}
                  </span>
                </td>
                <td className="p-3 text-slate-600">{c.orders}</td>
                <td className="p-3 font-semibold text-slate-700">{formatVND(c.spent)}</td>
                <td className="p-3">
                  <div className="flex flex-wrap justify-end gap-2 text-xs">
                    <button onClick={() => toggleRole(c)} className="text-brand-600 hover:underline">
                      {c.role === 'admin' ? 'Hạ user' : 'Nâng admin'}
                    </button>
                    <button onClick={() => toggleBan(c)} className="text-amber-600 hover:underline">
                      {c.banned ? 'Mở khóa' : 'Ban'}
                    </button>
                    <button onClick={() => del(c)} className="text-red-500 hover:underline">
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal them khach hang */}
      {adding && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" onClick={() => setAdding(false)}>
          <div className="w-full max-w-md rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="mb-4 font-bold text-slate-900">Thêm khách hàng mới</h3>
            <div className="space-y-3">
              <Field label="Họ tên">
                <input className={inp} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </Field>
              <Field label="Email">
                <input className={inp} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </Field>
              <Field label="Mật khẩu">
                <input className={inp} type="text" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </Field>
              <Field label="Vai trò">
                <select className={inp} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </Field>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={create} className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Tạo tài khoản
              </button>
              <button onClick={() => setAdding(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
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
