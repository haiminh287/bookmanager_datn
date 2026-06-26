import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { StarRating } from '../components/StarRating';
import { ReviewModal } from '../components/ReviewModal';
import { booksApi } from '../api/books';
import { reviewApi } from '../api/shop';
import { Book, Review } from '../types';
import { formatVND, formatCompact, finalPrice } from '../utils/format';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';

const FALLBACK = 'https://via.placeholder.com/300x450?text=No+Cover';

export const BookDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, toggleFavorite, favoriteIds } = useShop();
  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [eligibleOrderId, setEligibleOrderId] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);

  const loadReviews = () => {
    if (id) reviewApi.byBook(id).then(setReviews);
  };

  const checkEligibility = () => {
    if (id && user) {
      reviewApi
        .canReview(id)
        .then((r) => setEligibleOrderId(r.canReview ? r.orderId : null))
        .catch(() => setEligibleOrderId(null));
    } else {
      setEligibleOrderId(null);
    }
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([booksApi.get(id), reviewApi.byBook(id)])
      .then(([b, r]) => {
        setBook(b);
        setReviews(r);
      })
      .catch((err) => toast.error(getErrorMessage(err, 'Khong tai duoc sach')))
      .finally(() => setLoading(false));
    checkEligibility();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user]);

  if (loading)
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="grid h-64 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
      </div>
    );

  if (!book)
    return (
      <div className="min-h-screen">
        <Navbar />
        <p className="py-20 text-center text-slate-400">Không tìm thấy sách.</p>
      </div>
    );

  const sale = finalPrice(book.price, book.discount);
  const liked = favoriteIds.has(book._id);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-8">
        <button onClick={() => navigate(-1)} className="mb-4 text-sm text-slate-500 hover:text-brand-600">
          ← Quay lại
        </button>

        <div className="grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-[300px_1fr]">
          {/* Anh */}
          <div className="aspect-[3/4] overflow-hidden rounded-xl bg-slate-100">
            <img
              src={book.image || FALLBACK}
              alt={book.title}
              onError={(e) => ((e.target as HTMLImageElement).src = FALLBACK)}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Thong tin */}
          <div>
            <span className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-500">
              {book.category}
            </span>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{book.title}</h1>
            <p className="mt-1 text-sm text-slate-500">Tác giả: {book.author}</p>

            <div className="mt-3 flex items-center gap-2">
              <StarRating rating={book.rating} size={18} />
              <span className="font-semibold text-slate-700">{book.rating.toFixed(1)}</span>
              <span className="text-sm text-slate-400">({book.ratingCount} đánh giá)</span>
              <span className="text-slate-300">·</span>
              <span className="text-sm text-slate-400">Đã bán {formatCompact(book.soldCount)}</span>
            </div>

            <div className="mt-4 flex items-baseline gap-3 rounded-xl bg-slate-50 p-4">
              <span className="text-3xl font-bold text-red-600">{formatVND(sale)}</span>
              {book.discount > 0 && (
                <>
                  <span className="text-base text-slate-400 line-through">{formatVND(book.price)}</span>
                  <span className="rounded bg-red-500 px-2 py-0.5 text-sm font-bold text-white">
                    -{book.discount}%
                  </span>
                </>
              )}
            </div>

            {book.description && (
              <p className="mt-4 text-sm leading-relaxed text-slate-600">{book.description}</p>
            )}

            {/* So luong + nut */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-200">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-slate-500 hover:bg-slate-50"
                >
                  −
                </button>
                <span className="w-12 text-center text-sm font-medium">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3 py-2 text-slate-500 hover:bg-slate-50"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => addToCart(book._id, qty)}
                className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Thêm vào giỏ
              </button>
              <button
                onClick={() => toggleFavorite(book._id)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  liked
                    ? 'border-red-200 bg-red-50 text-red-600'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                ♥ Yêu thích
              </button>
            </div>
          </div>
        </div>

        {/* Danh gia */}
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Đánh giá ({reviews.length})</h2>
            {eligibleOrderId && (
              <button
                onClick={() => setShowReview(true)}
                className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-600"
              >
                ★ Viết đánh giá
              </button>
            )}
          </div>
          {reviews.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-400">
              Chưa có đánh giá nào cho cuốn sách này.
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((rv) => (
                <div key={rv._id} className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                      {rv.user?.name?.charAt(0).toUpperCase() || 'U'}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{rv.user?.name}</p>
                      <StarRating rating={rv.rating} />
                    </div>
                  </div>
                  {rv.comment && <p className="mt-2 text-sm text-slate-600">{rv.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {showReview && eligibleOrderId && (
        <ReviewModal
          orderId={eligibleOrderId}
          bookId={book._id}
          title={book.title}
          onClose={() => setShowReview(false)}
          onDone={() => {
            setShowReview(false);
            loadReviews();
            checkEligibility();
          }}
        />
      )}
    </div>
  );
};
