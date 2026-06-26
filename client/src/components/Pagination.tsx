interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

// Tao danh sach trang co dau "..." khi qua nhieu trang
const buildPages = (page: number, total: number): (number | '...')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '...')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) pages.push('...');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('...');
  pages.push(total);
  return pages;
};

export const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
  if (totalPages <= 1) return null;
  const pages = buildPages(page, totalPages);

  const btn =
    'grid h-9 min-w-9 place-items-center rounded-lg px-2 text-sm font-medium transition';

  return (
    <nav className="mt-8 flex items-center justify-center gap-1.5">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className={`${btn} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40`}
      >
        ‹
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`dot-${i}`} className="px-1 text-slate-400">
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`${btn} ${
              p === page
                ? 'bg-brand-600 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className={`${btn} border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40`}
      >
        ›
      </button>
    </nav>
  );
};
