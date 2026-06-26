import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { categoryApi } from '../../api/shop';
import { adminApi } from '../../api/admin';
import { Category } from '../../types';
import { getErrorMessage } from '../../utils/error';

export const AdminCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newName, setNewName] = useState('');

  const load = () => categoryApi.list().then(setCategories);
  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    if (!newName.trim()) return;
    try {
      await adminApi.createCategory(newName.trim());
      setNewName('');
      toast.success('Đã thêm thể loại');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const rename = async (c: Category) => {
    const name = prompt('Tên thể loại mới:', c.name);
    if (!name || name === c.name) return;
    try {
      await adminApi.updateCategory(c._id, name.trim());
      toast.success('Đã đổi tên');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const del = async (c: Category) => {
    if (!confirm(`Xóa thể loại "${c.name}"? Sách thuộc thể loại này sẽ chuyển sang "Khac".`)) return;
    try {
      await adminApi.deleteCategory(c._id);
      toast.success('Đã xóa');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <AdminLayout>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">Quản lý thể loại</h1>

      <div className="mb-4 flex max-w-md gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && add()}
          placeholder="Tên thể loại mới..."
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
        />
        <button onClick={add} className="rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
          Thêm
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div key={c._id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
            <div>
              <p className="font-semibold text-slate-800">{c.name}</p>
              <p className="text-xs text-slate-400">{c.bookCount} cuốn sách</p>
            </div>
            <div className="flex gap-2 text-sm">
              <button onClick={() => rename(c)} className="text-brand-600 hover:underline">
                Sửa
              </button>
              <button onClick={() => del(c)} className="text-red-500 hover:underline">
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  );
};
