import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/admin', label: 'Tổng quan', icon: '📊', end: true },
  { to: '/admin/books', label: 'Quản lý sách', icon: '📚' },
  { to: '/admin/categories', label: 'Thể loại', icon: '🏷️' },
  { to: '/admin/orders', label: 'Đơn hàng', icon: '📦' },
  { to: '/admin/customers', label: 'Khách hàng', icon: '👥' },
  { to: '/admin/reviews', label: 'Đánh giá', icon: '⭐' },
  { to: '/admin/coupons', label: 'Mã giảm giá', icon: '🎟️' },
];

export const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const isActive = (to: string, end?: boolean) =>
    end ? pathname === to : pathname.startsWith(to);

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside className="fixed flex h-screen w-60 flex-col bg-slate-900 text-slate-300">
        <Link to="/admin" className="flex items-center gap-2 px-5 py-5 text-lg font-bold text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600">📚</span>
          Admin
        </Link>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive(n.to, n.end)
                  ? 'bg-brand-600 text-white'
                  : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span>{n.icon}</span>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-3">
          <Link to="/" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-800 hover:text-white">
            ← Về trang bán hàng
          </Link>
          <button
            onClick={() => {
              logout();
              toast.success('Đã đăng xuất');
              navigate('/login');
            }}
            className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-red-400 hover:bg-slate-800"
          >
            Đăng xuất ({user?.name})
          </button>
        </div>
      </aside>

      {/* Content */}
      <div className="ml-60 flex-1 p-6">{children}</div>
    </div>
  );
};
