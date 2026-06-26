import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { paymentApi } from '../api/shop';
import { formatVND } from '../utils/format';
import { getErrorMessage } from '../utils/error';

// Trang mo phong cong thanh toan (che do test khi chua co key MoMo/VNPay that)
export const PaymentSimulate = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get('orderId') || '';
  const method = params.get('method') || 'momo';
  const amount = Number(params.get('amount')) || 0;
  const [loading, setLoading] = useState(false);

  const finish = async (success: boolean) => {
    setLoading(true);
    try {
      await paymentApi.confirmSimulated(orderId, success);
      toast[success ? 'success' : 'error'](
        success ? 'Thanh toán thành công' : 'Đã hủy thanh toán'
      );
      navigate(`/orders/${orderId}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const isMomo = method === 'momo';

  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 p-5">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-xl">
        <div
          className={`p-6 text-center text-white ${
            isMomo ? 'bg-pink-600' : 'bg-blue-600'
          }`}
        >
          <p className="text-sm opacity-80">Cổng thanh toán (TEST)</p>
          <h1 className="text-2xl font-bold">{isMomo ? 'MoMo' : 'VNPay'}</h1>
        </div>
        <div className="p-6">
          <div className="rounded-xl bg-slate-50 p-4 text-center">
            <p className="text-sm text-slate-500">Số tiền cần thanh toán</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{formatVND(amount)}</p>
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">
            Đây là cổng giả lập để test. Nhấn "Thanh toán thành công" để hoàn tất đơn.
          </p>
          <div className="mt-5 space-y-2">
            <button
              onClick={() => finish(true)}
              disabled={loading}
              className={`w-full rounded-xl py-3 text-sm font-semibold text-white disabled:opacity-60 ${
                isMomo ? 'bg-pink-600 hover:bg-pink-700' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              Thanh toán thành công
            </button>
            <button
              onClick={() => finish(false)}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-60"
            >
              Hủy thanh toán
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
