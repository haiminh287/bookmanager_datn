import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';

// Nut dang nhap Google. Chi hien thi neu da cau hinh VITE_GOOGLE_CLIENT_ID.
export const GoogleButton = () => {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-2.5 text-center text-xs text-slate-400">
        Dang nhap Google se kha dung sau khi cau hinh VITE_GOOGLE_CLIENT_ID
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={async (res) => {
          if (!res.credential) return;
          try {
            const data = await authApi.google(res.credential);
            setSession(data.token, data.user);
            toast.success('Dang nhap Google thanh cong');
            navigate('/profile');
          } catch (err) {
            toast.error(getErrorMessage(err));
          }
        }}
        onError={() => toast.error('Dang nhap Google that bai')}
        width="360"
      />
    </div>
  );
};
