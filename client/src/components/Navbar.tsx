import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useShop();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Da dang xuat');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
            📚
          </span>
          BookStore
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-amber-600 transition hover:bg-amber-50"
            >
              Quản trị
            </Link>
          )}

          {user && (
            <>
              <Link
                to="/orders"
                className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 sm:block"
              >
                Đơn hàng
              </Link>
              <Link
                to="/wishlist"
                title="Yêu thích"
                className="grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
              >
                ♥
              </Link>
              <Link
                to="/cart"
                title="Giỏ hàng"
                className="relative grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100"
              >
                🛒
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            </>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-slate-100"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden text-sm font-medium text-slate-700 sm:block">
                  {user.name.split(' ').slice(-1)[0]}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
