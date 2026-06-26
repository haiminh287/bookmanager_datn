import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Pagination } from '../../components/Pagination';
import { booksApi } from '../../api/books';
import { categoryApi } from '../../api/shop';
import { adminApi } from '../../api/admin';
import { Book, Category } from '../../types';
import { formatVND } from '../../utils/format';
import { getErrorMessage } from '../../utils/error';

const empty: Partial<Book> = {
  title: '',
  author: '',
  image: '',
  category: '',
  price: 0,
  discount: 0,
  description: '',
};

export const AdminBooks = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [editing, setEditing] = useState<Partial<Book> | null>(null);

  const load = () =>
    booksApi.list({ page, limit: 10, search }).then((d) => {
      setBooks(d.books);
      setTotalPages(d.totalPages);
    });

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  useEffect(() => {
    categoryApi.list().then(setCategories);
  }, []);

  const save = async () => {
    if (!editing?.title || !editing.price) {
      toast.error('Nhập tên và giá sách');
      return;
    }
    try {
      if (editing._id) {
        await adminApi.updateBook(editing._id, editing);
        toast.success('Đã cập nhật sách');
      } else {
        await adminApi.createBook(editing);
        toast.success('Đã thêm sách');
      }
      setEditing(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const del = async (b: Book) => {
    if (!confirm(`Xóa sách "${b.title}"?`)) return;
    try {
      await adminApi.deleteBook(b._id);
      toast.success('Đã xóa');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Quản lý sách</h1>
        <button
          onClick={() => setEditing({ ...empty, category: categories[0]?.name || 'Khac' })}
          className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          + Thêm sách
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setSearch(searchInput.trim());
        }}
        className="mb-4 flex gap-2"
      >
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm theo tên sách..."
          className="w-72 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
        <button className="rounded-lg bg-slate-800 px-4 text-sm font-semibold text-white">Tìm</button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Sách</th>
              <th className="p-3">Thể loại</th>
              <th className="p-3">Giá</th>
              <th className="p-3">Giảm</th>
              <th className="p-3">Đã bán</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {books.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    <img src={b.image} alt="" className="h-12 w-9 rounded object-cover" />
                    <div>
                      <p className="line-clamp-1 max-w-xs font-medium text-slate-800">{b.title}</p>
                      <p className="text-xs text-slate-400">{b.author}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-slate-600">{b.category}</td>
                <td className="p-3 text-slate-600">{formatVND(b.price)}</td>
                <td className="p-3 text-slate-600">{b.discount}%</td>
                <td className="p-3 text-slate-600">{b.soldCount}</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => setEditing(b)}
                    className="mr-2 text-brand-600 hover:underline"
                  >
                    Sửa
                  </button>
                  <button onClick={() => del(b)} className="text-red-500 hover:underline">
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />

      {/* Modal them/sua */}
      {editing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-5" onClick={() => setEditing(null)}>
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 font-bold text-slate-900">
              {editing._id ? 'Sửa sách' : 'Thêm sách mới'}
            </h3>
            <div className="space-y-3">
              <Field label="Tên sách">
                <input className={inp} value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </Field>
              <Field label="Tác giả">
                <input className={inp} value={editing.author || ''} onChange={(e) => setEditing({ ...editing, author: e.target.value })} />
              </Field>
              <Field label="Ảnh bìa (URL)">
                <input className={inp} value={editing.image || ''} onChange={(e) => setEditing({ ...editing, image: e.target.value })} />
              </Field>
              <Field label="Thể loại">
                <select className={inp} value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {categories.map((c) => (
                    <option key={c._id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Giá (VND)">
                  <input type="number" className={inp} value={editing.price || 0} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
                </Field>
                <Field label="Giảm giá (%)">
                  <input type="number" className={inp} value={editing.discount || 0} onChange={(e) => setEditing({ ...editing, discount: Number(e.target.value) })} />
                </Field>
              </div>
              <Field label="Mô tả">
                <textarea rows={3} className={inp} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </Field>
            </div>
            <div className="mt-5 flex gap-2">
              <button onClick={save} className="flex-1 rounded-xl bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Lưu
              </button>
              <button onClick={() => setEditing(null)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

const inp = 'w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500';
const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
    {children}
  </label>
);
