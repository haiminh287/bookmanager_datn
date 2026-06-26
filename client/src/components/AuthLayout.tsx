import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

// Khung trang cho Login / Register: ben trai gioi thieu, ben phai form
export const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
  <div className="flex min-h-screen w-full">
    {/* Cot trang tri (an tren mobile) */}
    <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-900 p-12 text-white lg:flex">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15">📚</span>
        BookStore
      </Link>
      <div>
        <h2 className="text-4xl font-bold leading-tight">
          Kho tri thuc <br /> trong tam tay ban
        </h2>
        <p className="mt-4 max-w-md text-white/70">
          Hang nghin dau sach chon loc, giao tan noi. Dang nhap de bat dau hanh trinh doc sach
          cua ban.
        </p>
      </div>
      <p className="text-sm text-white/50">© 2026 BookStore. All rights reserved.</p>
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-2xl" />
    </div>

    {/* Cot form */}
    <div className="flex w-full items-center justify-center p-6 lg:w-1/2">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center lg:text-left">
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
        </div>
        {children}
        {footer && <div className="mt-6 text-center text-sm text-slate-500">{footer}</div>}
      </div>
    </div>
  </div>
);
