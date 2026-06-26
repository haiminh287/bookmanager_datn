import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Navbar } from '../components/Navbar';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';

export const ChangePassword = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  // Tai khoan Google chua co mat khau -> khong cho doi
  const isGoogleOnly = user?.authProvider === 'google';

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      toast.error('Mat khau moi xac nhan khong khop');
      return;
    }
    setLoading(true);
    try {
      await authApi.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      toast.success('Doi mat khau thanh cong');
      navigate('/profile');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-md px-5 py-10">
        <h1 className="mb-6 text-2xl font-bold text-slate-900">Doi mat khau</h1>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {isGoogleOnly ? (
            <p className="text-sm text-slate-500">
              Tai khoan cua ban dang nhap bang Google nen khong co mat khau de doi.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <Input
                label="Mat khau hien tai"
                type="password"
                required
                value={form.currentPassword}
                onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              />
              <Input
                label="Mat khau moi"
                type="password"
                placeholder="Toi thieu 6 ky tu"
                required
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              />
              <Input
                label="Xac nhan mat khau moi"
                type="password"
                required
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                error={
                  form.confirm && form.confirm !== form.newPassword
                    ? 'Mat khau khong khop'
                    : undefined
                }
              />
              <Button type="submit" loading={loading}>
                Cap nhat mat khau
              </Button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};
