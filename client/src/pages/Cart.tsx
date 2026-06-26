import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { cartApi } from '../api/cart';
import { Cart as CartType } from '../types';
import { formatVND, finalPrice } from '../utils/format';
import { useShop } from '../context/ShopContext';
import { getErrorMessage } from '../utils/error';

export const Cart = () => {
  const navigate = useNavigate();
  const { refreshCart } = useShop();
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () =>
    cartApi
      .get()
      .then(setCart)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const changeQty = async (bookId: string, quantity: number) => {
    if (quantity < 1) return;
    const updated = await cartApi.update(bookId, quantity);
    setCart(updated);
    refreshCart();
  };

  const remove = async (bookId: string) => {
    const updated = await cartApi.remove(bookId);
    setCart(updated);
    refreshCart();
    toast.success('Đã xóa khỏi giỏ');
  };

  const items = cart?.items || [];
  const subtotal = items.reduce(
    (s, i) => s + finalPrice(i.book.price, i.book.discount) * i.quantity,
    0
  );

  if (loading)
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="grid h-64 place-items-center">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-brand-500 border-t-transparent" />
        </div>
      </div>
    );

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-5 py-8">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Giỏ hàng</h1>

        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center">
            <p className="text-slate-400">Giỏ hàng của bạn đang trống.</p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            {/* Danh sach item */}
            <div className="space-y-3">
              {items.map((it) => {
                const price = finalPrice(it.book.price, it.book.discount);
                return (
                  <div
                    key={it.book._id}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-3"
                  >
                    <Link to={`/books/${it.book._id}`} className="shrink-0">
                      <img
                        src={it.book.image}
                        alt=""
                        className="h-24 w-18 rounded-lg object-cover"
                        style={{ width: 72 }}
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <Link
                        to={`/books/${it.book._id}`}
                        className="line-clamp-2 text-sm font-semibold text-slate-800 hover:text-brand-600"
                      >
                        {it.book.title}
                      </Link>
                      <p className="text-xs text-slate-400">{it.book.author}</p>
                      <span className="mt-1 text-sm font-bold text-red-600">{formatVND(price)}</span>

                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div className="flex items-center rounded-lg border border-slate-200">
                          <button
                            onClick={() => changeQty(it.book._id, it.quantity - 1)}
                            className="px-2.5 py-1 text-slate-500 hover:bg-slate-50"
                          >
                            −
                          </button>
                          <span className="w-9 text-center text-sm">{it.quantity}</span>
                          <button
                            onClick={() => changeQty(it.book._id, it.quantity + 1)}
                            className="px-2.5 py-1 text-slate-500 hover:bg-slate-50"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => remove(it.book._id)}
                          className="text-xs font-medium text-slate-400 hover:text-red-500"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Tom tat */}
            <div className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="mb-3 font-semibold text-slate-900">Tóm tắt đơn hàng</h2>
              <div className="flex justify-between text-sm text-slate-600">
                <span>Tạm tính ({items.reduce((s, i) => s + i.quantity, 0)} sản phẩm)</span>
                <span className="font-semibold text-slate-800">{formatVND(subtotal)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Phí ship & mã giảm giá sẽ tính ở bước thanh toán.
              </p>
              <button
                onClick={() => navigate('/checkout')}
                className="mt-4 w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
              >
                Tiến hành đặt hàng
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
