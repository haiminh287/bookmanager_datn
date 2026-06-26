import { Link } from 'react-router-dom';
import { Book } from '../types';
import { StarRating } from './StarRating';
import { formatVND, formatCompact, finalPrice } from '../utils/format';
import { useShop } from '../context/ShopContext';

const FALLBACK = 'https://via.placeholder.com/200x300?text=No+Cover';

export const BookCard = ({ book }: { book: Book }) => {
  const { addToCart, toggleFavorite, favoriteIds } = useShop();
  const hasDiscount = book.discount > 0;
  const sale = finalPrice(book.price, book.discount);
  const liked = favoriteIds.has(book._id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200">
      {/* Nut yeu thich */}
      <button
        onClick={() => toggleFavorite(book._id)}
        title="Yêu thích"
        className={`absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full text-base shadow-sm transition ${
          liked ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-400 hover:text-red-500'
        }`}
      >
        ♥
      </button>

      <Link to={`/books/${book._id}`} className="block">
        <div className="relative aspect-[3/4] overflow-hidden bg-slate-100">
          <img
            src={book.image || FALLBACK}
            alt={book.title}
            loading="lazy"
            onError={(e) => ((e.target as HTMLImageElement).src = FALLBACK)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          {hasDiscount && (
            <span className="absolute left-2 top-2 rounded-lg bg-red-500 px-2 py-0.5 text-xs font-bold text-white shadow">
              -{book.discount}%
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <span className="mb-1 w-fit rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
          {book.category}
        </span>
        <Link to={`/books/${book._id}`}>
          <h3 className="line-clamp-2 text-sm font-semibold text-slate-800 hover:text-brand-600" title={book.title}>
            {book.title}
          </h3>
        </Link>
        <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">{book.author}</p>

        <div className="mt-2 flex items-center gap-1.5">
          <StarRating rating={book.rating} />
          <span className="text-xs font-medium text-slate-500">{book.rating.toFixed(1)}</span>
          <span className="text-xs text-slate-300">·</span>
          <span className="text-xs text-slate-400">Đã bán {formatCompact(book.soldCount)}</span>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-red-600">{formatVND(sale)}</span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">{formatVND(book.price)}</span>
            )}
          </div>
          <button
            onClick={() => addToCart(book._id)}
            className="mt-2 w-full rounded-lg border border-brand-200 bg-brand-50 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-600 hover:text-white"
          >
            + Thêm vào giỏ
          </button>
        </div>
      </div>
    </div>
  );
};
