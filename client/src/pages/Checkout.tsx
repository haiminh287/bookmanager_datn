import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { Input } from '../components/ui/Input';
import { cartApi } from '../api/cart';
import { couponApi, orderApi, paymentApi } from '../api/shop';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { Cart } from '../types';
import { formatVND, finalPrice } from '../utils/format';
import { getErrorMessage } from '../utils/error';

const FREE_SHIP = 300000;
const SHIP_FEE = 30000;

const PAYMENTS = [
  { value: 'cod', label: 'Thanh toán khi nhận hàng (COD)', icon: '💵' },
  { value: 'momo', label: 'Ví MoMo (test)', icon: '🟣' },
  { value: 'vnpay', label: 'VNPay (test)', icon: '🔵' },
];

export const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshCart } = useShop();
  const [cart, setCart] = useState<Cart | null>(null);
  const [shipping, setShipping] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
    note: '',
  });
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [method, setMethod] = useState('cod');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    cartApi.get().then((c) => {
      setCart(c);
      if (c.items.length === 0) {
        toast.error('Giỏ hàng trống');
        navigate('/');
      }
    });
  }, [navigate]);

  const items = cart?.items || [];
  const subtotal = items.reduce(
    (s, i) => s + finalPrice(i.book.price, i.book.discount) * i.quantity,
    0
  );
  const shipFee = subtotal >= FREE_SHIP ? 0 : SHIP_FEE;
  const discount = coupon?.discount || 0;
  const total = subtotal - discount + shipFee;

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await couponApi.validate(couponInput.trim(), subtotal);
      setCoupon({ code: res.code, discount: res.discount });
      toast.success(`Áp dụng mã giảm ${formatVND(res.discount)}`);
    } catch (err) {
      setCoupon(null);
      toast.error(getErrorMessage(err));
    }
  };

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const order = await orderApi.create({
        shipping,
        couponCode: coupon?.code,
        paymentMethod: method,
      });
      refreshCart();

      if (method === 'cod') {
        toast.success('Đặt hàng thành công!');
        navigate(`/orders/${order._id}`);
      } else {
        // Thanh toan online -> lay payUrl
        const pay = await paymentApi.create(order._id);
        window.location.href = pay.payUrl;
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Đặt hàng thất bại'));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Thanh toán</h1>

        <form onSubmit={placeOrder} className="grid gap-6 lg:grid-cols-[1fr_340px]">
          {/* Thong tin giao hang */}
          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 font-semibold text-slate-900">Thông tin nhận hàng</h2>
              <div className="space-y-4">
                <Input
                  label="Họ tên người nhận"
                  required
                  value={shipping.name}
                  onChange={(e) => setShipping({ ...shipping, name: e.target.value })}
                />
                <Input
                  label="Số điện thoại"
                  required
                  value={shipping.phone}
                  onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                />
                <Input
                  label="Địa chỉ nhận hàng"
                  required
                  value={shipping.address}
                  onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                />
                <Input
                  label="Ghi chú (tùy chọn)"
                  value={shipping.note}
                  onChange={(e) => setShipping({ ...shipping, note: e.target.value })}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 font-semibold text-slate-900">Phương thức thanh toán</h2>
              <div className="space-y-2">
                {PAYMENTS.map((p) => (
                  <label
                    key={p.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                      method === p.value
                        ? 'border-brand-500 bg-brand-50'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={p.value}
                      checked={method === p.value}
                      onChange={(e) => setMethod(e.target.value)}
                      className="accent-brand-600"
                    />
                    <span className="text-lg">{p.icon}</span>
                    <span className="text-sm font-medium text-slate-700">{p.label}</span>
                  </label>
                ))}
              </div>
            </section>
          </div>

          {/* Tom tat */}
          <div className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">Đơn hàng ({items.length} sản phẩm)</h2>
            <div className="max-h-48 space-y-2 overflow-auto">
              {items.map((it) => (
                <div key={it.book._id} className="flex justify-between gap-2 text-sm">
                  <span className="line-clamp-1 text-slate-600">
                    {it.book.title} <span className="text-slate-400">x{it.quantity}</span>
                  </span>
                  <span className="shrink-0 font-medium text-slate-700">
                    {formatVND(finalPrice(it.book.price, it.book.discount) * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon */}
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Mã giảm giá"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm uppercase outline-none focus:border-brand-500"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-900"
              >
                Áp dụng
              </button>
            </div>

            <div className="space-y-1.5 border-t border-slate-100 pt-3 text-sm">
              <Row label="Tạm tính" value={formatVND(subtotal)} />
              {discount > 0 && (
                <Row label={`Giảm giá (${coupon?.code})`} value={'-' + formatVND(discount)} green />
              )}
              <Row label="Phí vận chuyển" value={shipFee === 0 ? 'Miễn phí' : formatVND(shipFee)} />
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold">
                <span>Tổng cộng</span>
                <span className="text-red-600">{formatVND(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              {placing ? 'Đang xử lý...' : 'Đặt hàng'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

const Row = ({ label, value, green }: { label: string; value: string; green?: boolean }) => (
  <div className="flex justify-between">
    <span className="text-slate-500">{label}</span>
    <span className={green ? 'font-medium text-green-600' : 'font-medium text-slate-700'}>
      {value}
    </span>
  </div>
);
