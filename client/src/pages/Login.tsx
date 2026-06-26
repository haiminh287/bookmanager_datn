import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AuthLayout } from '../components/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { GoogleButton } from '../components/GoogleButton';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';

export const Login = () => {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await authApi.login(form);
      setSession(data.token, data.user);
      toast.success(`Chao mung tro lai, ${data.user.name}!`);
      navigate('/profile');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Dang nhap that bai'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Dang nhap"
      subtitle="Nhap thong tin tai khoan de tiep tuc"
      footer={
        <>
          Chua co tai khoan?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:underline">
            Dang ky ngay
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          placeholder="ban@email.com"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <Input
          label="Mat khau"
          type="password"
          placeholder="••••••••"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <Button type="submit" loading={loading}>
          Dang nhap
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        HOAC
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleButton />
    </AuthLayout>
  );
};
