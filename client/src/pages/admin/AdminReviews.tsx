import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { StarRating } from '../../components/StarRating';
import { adminApi } from '../../api/admin';
import { Review } from '../../types';
import { getErrorMessage } from '../../utils/error';

export const AdminReviews = () => {
  const [reviews, setReviews] = useState<Review[]>([]);

  const load = () => adminApi.reviews().then(setReviews);
  useEffect(() => {
    load();
  }, []);

  const del = async (r: Review) => {
    if (!confirm('Xóa đánh giá này?')) return;
    try {
      await adminApi.deleteReview(r._id);
      toast.success('Đã xóa đánh giá');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Quản lý đánh giá</h1>

      {reviews.length === 0 ? (
        <p className="py-16 text-center text-slate-400">Chưa có đánh giá nào.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="flex items-start justify-between rounded-2xl border border-slate-200 bg-white p-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-800">{r.user?.name}</span>
                  <StarRating rating={r.rating} />
                  <span className="text-xs text-slate-400">
                    {new Date(r.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Sách: <span className="font-medium text-slate-700">{r.book?.title}</span>
                </p>
                {r.comment && <p className="mt-1 text-sm text-slate-600">"{r.comment}"</p>}
              </div>
              <button onClick={() => del(r)} className="ml-4 text-sm text-red-500 hover:underline">
                Xóa
              </button>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};
