import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { BookCard } from '../components/BookCard';
import { FeaturedRow } from '../components/FeaturedRow';
import { Pagination } from '../components/Pagination';
import { booksApi } from '../api/books';
import { Book } from '../types';
import { getErrorMessage } from '../utils/error';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'bestselling', label: 'Bán chạy' },
  { value: 'rating', label: 'Đánh giá cao' },
  { value: 'price-asc', label: 'Giá thấp → cao' },
  { value: 'price-desc', label: 'Giá cao → thấp' },
];

const LIMIT = 12;

export const Home = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [topSelling, setTopSelling] = useState<Book[]>([]);
  const [flashSale, setFlashSale] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  // Lay category + sach noi bat 1 lan
  useEffect(() => {
    booksApi.categories().then(setCategories).catch(() => {});
    booksApi
      .featured()
      .then((d) => {
        setTopSelling(d.topSelling);
        setFlashSale(d.flashSale);
      })
      .catch(() => {});
  }, []);

  // Chi hien thi section noi bat o che do mac dinh (khong tim kiem / loc)
  const showFeatured = category === 'all' && !search;

  // Tai sach khi cac bo loc / trang thay doi
  useEffect(() => {
    setLoading(true);
    booksApi
      .list({ page, limit: LIMIT, category, sort, search })
      .then((data) => {
        setBooks(data.books);
        setTotalPages(data.totalPages);
        setTotal(data.total);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Khong tai duoc danh sach sach')))
      .finally(() => setLoading(false));
  }, [page, category, sort, search]);

  // Doi bo loc thi quay ve trang 1
  const changeFilter = (fn: () => void) => {
    setPage(1);
    fn();
  };

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-600 via-brand-700 to-indigo-800 text-white">
        <div className="mx-auto max-w-6xl px-5 py-12 text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">Nhà sách trực tuyến BookStore</h1>
          <p className="mt-2 text-white/70">Hàng nghìn đầu sách chính hãng, giá tốt mỗi ngày</p>

          {/* Thanh tim kiem */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              changeFilter(() => setSearch(searchInput.trim()));
            }}
            className="mx-auto mt-6 flex max-w-xl gap-2"
          >
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm theo tên sách..."
              className="flex-1 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-slate-100"
            >
              Tìm kiếm
            </button>
          </form>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-5 py-8">
        {/* Sach noi bat */}
        {showFeatured && (
          <>
            <FeaturedRow
              title="🔥 Flash Sale - Giảm sốc"
              icon="🔥"
              accent="bg-red-100"
              books={flashSale}
            />
            <FeaturedRow
              title="Top sách bán chạy"
              icon="🏆"
              accent="bg-amber-100"
              books={topSelling}
            />
          </>
        )}

        {/* Bo loc category */}
        <div className="mb-5 flex flex-wrap gap-2">
          <Chip active={category === 'all'} onClick={() => changeFilter(() => setCategory('all'))}>
            Tất cả
          </Chip>
          {categories.map((c) => (
            <Chip key={c} active={category === c} onClick={() => changeFilter(() => setCategory(c))}>
              {c}
            </Chip>
          ))}
        </div>

        {/* Thanh trang thai + sort */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {search ? (
              <>
                Kết quả cho “<span className="font-medium text-slate-700">{search}</span>”:{' '}
              </>
            ) : null}
            <span className="font-semibold text-slate-700">{total}</span> cuốn sách
          </p>
          <label className="flex items-center gap-2 text-sm text-slate-500">
            Sắp xếp:
            <select
              value={sort}
              onChange={(e) => changeFilter(() => setSort(e.target.value))}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none focus:border-brand-500"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Luoi sach */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: LIMIT }).map((_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="py-20 text-center text-slate-400">Không tìm thấy sách nào.</div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {books.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          onChange={(p) => {
            setPage(p);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </main>
    </div>
  );
};

const Chip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
      active
        ? 'bg-brand-600 text-white'
        : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
    }`}
  >
    {children}
  </button>
);
