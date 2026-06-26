import { useState } from 'react';
import toast from 'react-hot-toast';
import { reviewApi } from '../api/shop';
import { getErrorMessage } from '../utils/error';

// Modal danh gia san pham (dung chung cho OrderDetail va BookDetail)
export const ReviewModal = ({
  orderId,
  bookId,
  title,
  onClose,
  onDone,
}: {
  orderId: string;
  bookId: string;
  title: string;
  onClose: () => void;
  onDone: () => void;
}) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async () => {
    setSubmitting(true);
    try {
      await reviewApi.create({ orderId, bookId, rating, comment });
      toast.success('Cảm ơn bạn đã đánh giá');
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <h3 className="font-bold text-slate-900">Đánh giá sản phẩm</h3>
        <p className="mt-1 line-clamp-1 text-sm text-slate-500">{title}</p>

        <div className="mt-4 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              onClick={() => setRating(n)}
              className={`text-3xl transition ${n <= rating ? 'text-amber-400' : 'text-slate-200'}`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          placeholder="Chia sẻ cảm nhận của bạn..."
          className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-brand-500"
        />

        <div className="mt-4 flex gap-2">
          <button
            onClick={submit}
            disabled={submitting}
            className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            Gửi đánh giá
          </button>
          <button
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Hủy
          </button>
        </div>
      </div>
    </div>
  );
};
