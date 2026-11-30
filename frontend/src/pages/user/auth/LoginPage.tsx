// src/pages/user/Login.tsx
import { TrainFront, Phone, Lock, EyeOff, Eye } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../../../api/auth.api';
import Turnstile from '../../../components/Turnstile';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [challenge, setChallenge] = useState(0);

const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !turnstileToken) return;
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await authApi.login({ phone, password, turnstile_token: turnstileToken });
      const responseData = res.data || res;

      // Mở rộng điều kiện check thành công, bắt chính xác thông điệp trả về
      const isSuccess =
        responseData.success === true ||
        responseData.success === 'true' ||
        responseData.status === true ||
        responseData.status === 200 ||
        responseData.message === 'Đăng nhập thành công.';

      if (isSuccess) {
    const userData = responseData.data || responseData;
    localStorage.clear(); // Xóa sạch token/user cũ
    localStorage.setItem('token', userData.token); // Chỉ dùng 'token'
    localStorage.setItem('csrf_token', userData.csrf_token);
    localStorage.setItem('user', JSON.stringify(userData)); // Chỉ dùng 'user'

    navigate('/user');
}
    } catch (error: unknown) {
      const errorResponse = isRecord(error) && isRecord(error.response) ? error.response : undefined;
      const errorPayload = errorResponse && isRecord(errorResponse.data) ? errorResponse.data : undefined;
      const userData = errorPayload && isRecord(errorPayload.data) ? errorPayload.data : undefined;

      const isCatchSuccess = errorResponse?.status === 200 &&
        (errorPayload?.success === true || errorPayload?.status === true || errorPayload?.message === 'Đăng nhập thành công.');

      if (isCatchSuccess && userData && typeof userData.csrf_token === 'string') {
        localStorage.setItem('csrf_token', userData.csrf_token);
        localStorage.setItem('user', JSON.stringify(userData));

        // THÊM DÒNG NÀY:
        localStorage.setItem('token', userData.token as string);

        navigate('/user');
        return;
      }

      const msg = typeof errorPayload?.message === 'string'
        ? errorPayload.message
        : 'Không thể kết nối đến máy chủ. Vui lòng thử lại sau.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
      setTurnstileToken('');
      setChallenge(value => value + 1);
    }
  };

  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-[#edf5f1] flex justify-center items-center">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_0%_0%,#a7d9c8_0%,transparent_55%),radial-gradient(ellipse_at_100%_100%,#c5dfc3_0%,transparent_55%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-48 -top-56 -z-10 size-[650px] rounded-full border border-emerald-800/10 shadow-[0_0_0_60px_#04785706,0_0_0_120px_#04785704]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-72 -right-64 -z-10 size-[650px] rounded-full border border-emerald-800/10 shadow-[0_0_0_60px_#04785706,0_0_0_120px_#04785704]" />
      <div className="w-full max-w-md min-h-dvh sm:min-h-0 flex flex-col justify-center px-0 min-[360px]:px-3 sm:px-6 py-8 sm:py-12">

        {/* Logo & Tiêu đề */}
        <div className="flex flex-col items-center mb-7">
          <div className="bg-linear-to-br from-emerald-700 to-teal-900 p-5 rounded-[1.4rem] mb-5 ring-4 ring-white/70 shadow-xl shadow-emerald-900/20">
            <TrainFront size={36} strokeWidth={1.7} className="text-white" />
          </div>
          <h1 className="text-2xl font-black text-emerald-950 tracking-wide">HANOI METRO</h1>
          <p className="text-emerald-950/60 text-sm mt-2">Đăng nhập để bắt đầu hành trình</p>
        </div>

        {/* Form Đăng nhập */}
        <div className="bg-white/95 rounded-3xl ring-1 ring-white px-2 min-[360px]:px-4 sm:px-6 py-6 shadow-[0_20px_70px_-20px_#134e4a30]">
          <form onSubmit={handleLogin} className="space-y-5">
            {errorMsg && (
              <div className="bg-red-100 text-red-600 p-3 rounded-xl text-sm font-medium text-center">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="text-sm font-bold text-gray-700 block mb-2">Số điện thoại</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Phone size={20} className="text-gray-400" />
                </div>
                <input
                  type="tel"
                  placeholder="Nhập số điện thoại"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition font-medium"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-bold text-gray-700 block mb-2">Mật khẩu</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={20} className="text-gray-400" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600/20 focus:border-emerald-600 transition font-medium"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-emerald-700"
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
            </div>

            <Turnstile key={challenge} onToken={setTurnstileToken} />
            <button
              type="submit"
              disabled={isLoading || !turnstileToken}
              className={`w-full text-white font-bold py-4 rounded-xl shadow-lg transition ${
                isLoading || !turnstileToken ? 'bg-emerald-800/45 cursor-not-allowed shadow-none' : 'bg-emerald-700 hover:bg-emerald-800 shadow-emerald-900/15 active:scale-95'
              }`}
            >
              {isLoading ? 'ĐANG XỬ LÝ...' : 'ĐĂNG NHẬP'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Chưa có tài khoản?{' '}
            <span onClick={() => navigate('/user/register')} className="text-emerald-700 font-bold cursor-pointer hover:underline">
              Đăng ký ngay
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
