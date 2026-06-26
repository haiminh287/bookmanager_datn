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

// Danh gia do manh mat khau o muc co ban
const passwordStrength = (pwd: string) => {
  let score = 0;
  if (pwd.length >= 6) score++;
  if (pwd.length >= 10) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score++;
  return score; // 0..4
};

const strengthLabel = ['', 'Yeu', 'Trung binh', 'Kha', 'Manh'];
const strengthColor = ['', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];

export const Register = () => {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const strength = passwordStrength(form.password);
  const mismatch = form.confirm.length > 0 && form.confirm !== form.password;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Mat khau xac nhan khong khop');
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      setSession(data.token, data.user);
      toast.success('Dang ky thanh cong!');
      navigate('/profile');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Dang ky that bai'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Tao tai khoan"
      subtitle="Chi mat mot phut de bat dau"
      footer={
        <>
          Da co tai khoan?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Dang nhap
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Ho ten"
          placeholder="Nguyen Van A"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <Input
          label="Email"
          type="email"
          placeholder="ban@email.com"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <div>
          <Input
            label="Mat khau"
            type="password"
            placeholder="Toi thieu 6 ky tu"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          {form.password && (
            <div className="mt-2 flex items-center gap-2">
              <div className="flex h-1.5 flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-full flex-1 rounded-full ${
                      i <= strength ? strengthColor[strength] : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <span className="w-16 text-right text-xs text-slate-500">
                {strengthLabel[strength]}
              </span>
            </div>
          )}
        </div>
        <Input
          label="Xac nhan mat khau"
          type="password"
          placeholder="Nhap lai mat khau"
          required
          value={form.confirm}
          onChange={(e) => setForm({ ...form, confirm: e.target.value })}
          error={mismatch ? 'Mat khau khong khop' : undefined}
        />
        <Button type="submit" loading={loading}>
          Dang ky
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
