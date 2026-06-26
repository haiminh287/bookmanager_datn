import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { BookCard } from '../components/BookCard';
import { favoriteApi } from '../api/shop';
import { Book } from '../types';
import { useShop } from '../context/ShopContext';
import { getErrorMessage } from '../utils/error';

export const Wishlist = () => {
  const { favoriteIds } = useShop();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  // Tai lai khi danh sach yeu thich thay doi (vd: bo thich tu card)
  useEffect(() => {
    setLoading(true);
    favoriteApi
      .list()
      .then(setBooks)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [favoriteIds]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-5 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Sách yêu thích</h1>

        {loading ? (
          <div className="grid h-40 place-items-center">
            <span className="h-7 w-7 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
            <p className="text-slate-400">Bạn chưa có sách yêu thích nào.</p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Khám phá sách
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {books.map((b) => (
              <BookCard key={b._id} book={b} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
