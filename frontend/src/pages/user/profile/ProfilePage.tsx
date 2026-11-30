import { useNavigate } from 'react-router-dom';
import { History, Users, CreditCard, Shield, LogOut, ChevronRight, User } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { isAxiosError } from 'axios';
import { authApi } from '../../../api/auth.api';

interface UserProfile {
  fullname?: string;
  phone?: string;
  avatar_url?: string | null;
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserProfile | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [avatarMessage, setAvatarMessage] = useState('');

  useEffect(() => {
    authApi.getProfile()
      .then(res => {
        if (res.data?.status === 200 && res.data.data) {
          setUser(res.data.data);
          if (res.data.data.csrf_token) localStorage.setItem('csrf_token', res.data.data.csrf_token);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const changeAvatar = async (action: 'upload' | 'delete', file?: File) => {
    setSavingAvatar(true);
    setAvatarMessage('');
    try {
      const res = action === 'upload' && file
        ? await authApi.uploadAvatar(file)
        : await authApi.deleteAvatar();
      setUser(current => ({ ...current, ...res.data.data }));
      setAvatarMessage(res.data.message);
    } catch (error) {
      setAvatarMessage(isAxiosError(error) ? error.response?.data?.message || 'Không thể cập nhật ảnh. Vui lòng thử lại.' : 'Không thể cập nhật ảnh.');
    } finally {
      setSavingAvatar(false);
    }
  };

  const selectAvatar = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setAvatarMessage('Chọn ảnh JPG, PNG hoặc WebP không quá 2 MB.');
      return;
    }
    void changeAvatar('upload', file);
  };

  const handleLogout = async () => {
    if (window.confirm('Bạn có chắc chắn muốn đăng xuất?')) {
      try {
        await authApi.logout();
      } catch {
        console.warn('Không gọi được API đăng xuất, vẫn xóa phiên trên máy.');
      }
      localStorage.clear();
      navigate('/user/login');
    }
  };

  return (
    <div className="min-h-dvh bg-gray-50 pb-24 max-w-3xl lg:max-w-5xl mx-auto shadow-lg relative">
      {/* Header Profile */}
      <div className="bg-primary pt-5 sm:pt-10 pb-12 sm:pb-16 px-4 sm:px-6 text-white rounded-b-[36px] text-center relative">
        <div className="w-24 h-24 sm:w-40 sm:h-40 overflow-hidden bg-white/20 rounded-full mx-auto mb-3 sm:mb-4 flex items-center justify-center border-4 border-white/70 shadow-lg">
          {user?.avatar_url
            ? <img src={user.avatar_url} alt="Ảnh đại diện" className="w-full h-full object-cover" />
            : <User className="w-12 h-12 sm:w-20 sm:h-20 text-white" />}
        </div>
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectAvatar} className="hidden" aria-label="Chọn ảnh đại diện" disabled={savingAvatar} />
        <div className="flex flex-wrap justify-center gap-3 mb-3 text-xs">
          <button onClick={() => fileInput.current?.click()} disabled={!user || savingAvatar} className="rounded-full bg-white/20 px-3 py-2 hover:bg-white/30 disabled:opacity-50">
            {savingAvatar ? 'Đang xử lý…' : user?.avatar_url ? 'Đổi ảnh' : 'Thêm ảnh'}
          </button>
          {user?.avatar_url && <button onClick={() => void changeAvatar('delete')} disabled={savingAvatar} className="rounded-full bg-white/20 px-3 py-2 hover:bg-white/30 disabled:opacity-50">Xóa ảnh</button>}
        </div>
        {avatarMessage && <p role="status" className="text-sm mb-3">{avatarMessage}</p>}
        <h1 className="text-xl font-bold">{user?.fullname || 'Hành khách'}</h1>
        <p className="text-xs text-emerald-200 mt-1">{user?.phone || '098*****449'}</p>
      </div>

      {/* Menu danh mục */}
      <div className="px-4 -mt-8 space-y-3 relative z-10">
        <div className="bg-white rounded-2xl shadow-sm p-2 border border-gray-100">
          {/* Nút Lịch sử chuyến đi */}
          <button
            onClick={() => navigate('/user/journeys')}
            className="w-full flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-xl transition text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-primary rounded-lg">
                <History size={20} />
              </div>
              <span className="text-sm font-semibold text-gray-800">Lịch sử chuyến đi</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>

          {/* Nút Quản lý Định danh hộ */}
          <button
            onClick={() => navigate('/user/relatives')}
            className="w-full flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-xl transition text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
                <Users size={20} />
              </div>
              <span className="text-sm font-semibold text-gray-800">Định danh hộ (Người thân)</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>

          {/* Nút Đăng ký ưu đãi */}
          <button
            onClick={() => navigate('/user/registration/history')}
            className="w-full flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-xl transition text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                <Shield size={20} />
              </div>
              <span className="text-sm font-semibold text-gray-800">Đơn đăng ký vé ưu tiên</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>

          {/* Nút Nạp tiền / Ví */}
          <button
            onClick={() => navigate('/user/wallet')}
            className="w-full flex items-center justify-between p-3.5 hover:bg-gray-50 rounded-xl transition text-left"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                <CreditCard size={20} />
              </div>
              <span className="text-sm font-semibold text-gray-800">Ví thanh toán</span>
            </div>
            <ChevronRight size={18} className="text-gray-400" />
          </button>
        </div>

        {/* Nút Đăng xuất */}
        <div className="bg-white rounded-2xl shadow-sm p-2 border border-gray-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-between p-3.5 hover:bg-red-50 rounded-xl transition text-left text-red-600"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-50 rounded-lg">
                <LogOut size={20} />
              </div>
              <span className="text-sm font-bold">Đăng xuất tài khoản</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
