import { FormEvent, ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';

export const Profile = () => {
  const { user, setUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    avatar: user?.avatar || '',
    phone: user?.phone || '',
    address: user?.address || '',
  });
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const updated = await authApi.updateProfile(form);
      setUser(updated);
      setEditing(false);
      toast.success('Cập nhật thông tin thành công');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const cancelEdit = () => {
    setForm({ name: user.name, avatar: user.avatar, phone: user.phone, address: user.address });
    setEditing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-10">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Tài khoản của tôi</h1>

        <div className="grid items-start gap-6 lg:grid-cols-[320px_1fr]">
          {/* Cot trai: the tom tat + menu */}
          <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-24 bg-gradient-to-r from-brand-500 to-indigo-600" />
            <div className="flex flex-col items-center px-6 pb-6">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  className="-mt-12 h-24 w-24 rounded-2xl border-4 border-white object-cover shadow"
                />
              ) : (
                <span className="-mt-12 grid h-24 w-24 place-items-center rounded-2xl border-4 border-white bg-brand-100 text-3xl font-bold text-brand-700 shadow">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              )}
              <h2 className="mt-3 text-center text-lg font-bold text-slate-900">{user.name}</h2>
              <p className="text-center text-sm text-slate-500">{user.email}</p>
              <span
                className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${
                  user.role === 'admin'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-brand-100 text-brand-700'
                }`}
              >
                {user.role === 'admin' ? 'Quản trị viên' : 'Thành viên'}
              </span>
            </div>

            <nav className="border-t border-slate-100 p-3">
              <NavLink to="/orders" icon="📦">
                Đơn hàng của tôi
              </NavLink>
              <NavLink to="/wishlist" icon="♥">
                Sách yêu thích
              </NavLink>
              <NavLink to="/change-password" icon="🔒">
                Đổi mật khẩu
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" icon="📊">
                  Trang quản trị
                </NavLink>
              )}
            </nav>
          </aside>

          {/* Cot phai: thong tin / chinh sua */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Thông tin cá nhân</h2>
              {!editing && (
                <Button className="!w-auto" onClick={() => setEditing(true)}>
                  Chỉnh sửa
                </Button>
              )}
            </div>

            {!editing ? (
              <dl className="grid gap-4 sm:grid-cols-2">
                <InfoItem label="Họ tên">{user.name}</InfoItem>
                <InfoItem label="Email">{user.email}</InfoItem>
                <InfoItem label="Số điện thoại" empty={!user.phone}>
                  {user.phone || 'Chưa cập nhật'}
                </InfoItem>
                <InfoItem label="Phương thức đăng nhập">
                  {user.authProvider === 'google' ? 'Google' : 'Email & mật khẩu'}
                </InfoItem>
                <InfoItem label="Địa chỉ nhận hàng" empty={!user.address} className="sm:col-span-2">
                  {user.address || 'Chưa cập nhật'}
                </InfoItem>
              </dl>
            ) : (
              <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Họ tên"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
                <Input
                  label="Số điện thoại"
                  placeholder="0901234567"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  label="Email"
                  value={user.email}
                  disabled
                  className="sm:col-span-2"
                />
                <Input
                  label="Ảnh đại diện (URL)"
                  placeholder="https://..."
                  value={form.avatar}
                  onChange={(e) => setForm({ ...form, avatar: e.target.value })}
                  className="sm:col-span-2"
                />
                <Input
                  label="Địa chỉ nhận hàng"
                  placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/TP"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="sm:col-span-2"
                />
                <div className="flex gap-3 pt-1 sm:col-span-2">
                  <Button type="submit" className="!w-auto" loading={loading}>
                    Lưu thay đổi
                  </Button>
                  <Button type="button" variant="outline" className="!w-auto" onClick={cancelEdit}>
                    Hủy
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

const NavLink = ({ to, icon, children }: { to: string; icon: string; children: ReactNode }) => (
  <Link
    to={to}
    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-brand-600"
  >
    <span className="w-5 text-center">{icon}</span>
    {children}
  </Link>
);

const InfoItem = ({
  label,
  children,
  empty,
  className = '',
}: {
  label: string;
  children: ReactNode;
  empty?: boolean;
  className?: string;
}) => (
  <div className={`rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 ${className}`}>
    <dt className="text-xs font-medium text-slate-400">{label}</dt>
    <dd className={`mt-0.5 text-sm font-medium ${empty ? 'text-slate-400' : 'text-slate-800'}`}>
      {children}
    </dd>
  </div>
);
