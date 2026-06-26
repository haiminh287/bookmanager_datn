import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: 'primary' | 'outline';
}

export const Button = ({
  loading,
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) => {
  const base =
    'inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60';
  const styles =
    variant === 'primary'
      ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm shadow-brand-600/20'
      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50';

  return (
    <button className={`${base} ${styles} ${className}`} disabled={loading || disabled} {...props}>
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
};
