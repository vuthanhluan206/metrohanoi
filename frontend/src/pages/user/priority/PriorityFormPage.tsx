import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { priorityApi } from '../../../api/priority.api';
import { relativesApi, type Relative } from '../../../api/relatives.api';

const CATEGORIES = [
  'Học sinh, sinh viên',
  'Người cao tuổi (trên 60 tuổi)',
  'Người có công với cách mạng',
  'Hộ nghèo / Cận nghèo',
];
const inputClass = 'w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-3 text-sm text-gray-800 font-medium focus:outline-none focus:border-emerald-500';

export default function PriorityFormPage() {
  const navigate = useNavigate();
  const [relatives, setRelatives] = useState<Relative[]>([]);
  const [relativeId, setRelativeId] = useState('');
  const [category, setCategory] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    relativesApi.getRelatives()
      .then(res => setRelatives(res.data.data || []))
      .catch(error => console.error(error));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);
    try {
      await priorityApi.submit({
        relative_id: relativeId ? Number(relativeId) : undefined,
        reason: `Đăng ký diện: ${category}`,
      });
      alert('Đã gửi đơn đăng ký ưu tiên thành công!');
      navigate('/user/registration/history');
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } }).response?.data?.message;
      setErrorMsg(message || 'Không thể kết nối đến máy chủ.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-gray-50 max-w-3xl lg:max-w-5xl mx-auto">
      <div className="bg-white px-4 py-4 flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <button onClick={() => navigate(-1)} className="p-1 -ml-1 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={24} className="text-gray-800" />
        </button>
        <h1 className="text-[17px] font-bold text-gray-900">Đăng ký đối tượng ưu tiên</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-4">
        {errorMsg && <div className="bg-red-100 text-red-600 p-3 rounded-xl text-sm font-medium text-center">{errorMsg}</div>}

        <label className="block text-xs font-bold text-gray-700">
          Đăng ký cho
          <select value={relativeId} onChange={e => setRelativeId(e.target.value)} className={`${inputClass} mt-1`}>
            <option value="">Chính tôi</option>
            {relatives.map(r => <option key={r.id} value={r.id}>{r.fullname} ({r.relationship})</option>)}
          </select>
        </label>

        <label className="block text-xs font-bold text-gray-700">
          Đối tượng
          <select required value={category} onChange={e => setCategory(e.target.value)} className={`${inputClass} mt-1`}>
            <option value="" disabled>Chọn đối tượng ưu tiên</option>
            {CATEGORIES.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>

        <button type="submit" disabled={isLoading} className="w-full bg-primary text-white font-bold py-3.5 rounded-xl shadow-lg disabled:bg-gray-400">
          {isLoading ? 'ĐANG GỬI...' : 'Gửi đăng ký'}
        </button>
      </form>
    </div>
  );
}
