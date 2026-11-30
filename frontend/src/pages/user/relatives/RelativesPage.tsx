import { useEffect, useState } from 'react';
import { ArrowLeft, UserPlus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { relativesApi, type Relative, type RelativeData } from '../../../api/relatives.api';

const EMPTY_FORM: RelativeData = { fullname: '', birth_date: '', relationship: 'Con' };
const inputClass = 'w-full text-sm border border-gray-200 p-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-primary';

export default function RelativesPage() {
  const navigate = useNavigate();
  const [relatives, setRelatives] = useState<Relative[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<RelativeData>(EMPTY_FORM);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    relativesApi.getRelatives()
      .then(res => setRelatives(res.data.data || []))
      .catch(error => console.error(error));
  }, [reloadKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await relativesApi.createRelative(formData);
      setShowForm(false);
      setFormData(EMPTY_FORM);
      setReloadKey(key => key + 1);
    } catch (error) {
      console.error(error);
      alert('Không thêm được người thân. Kiểm tra lại họ tên và ngày sinh.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Xóa thông tin người thân này?')) return;
    try {
      await relativesApi.deleteRelative(id);
      setReloadKey(key => key + 1);
    } catch (error) {
      console.error(error);
      alert('Không xóa được người thân.');
    }
  };

  return (
    <div className="min-h-dvh bg-gray-50 pb-24 max-w-3xl lg:max-w-5xl mx-auto relative shadow-lg">
      <div className="bg-primary pt-8 pb-6 px-4 text-white rounded-b-[28px] flex justify-between items-center">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/10 rounded-full hover:bg-white/20">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold">Định danh hộ</h1>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-white/20 px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1"
        >
          <UserPlus size={14} /> {showForm ? 'Đóng' : 'Thêm'}
        </button>
      </div>

      <div className="p-4 space-y-4">
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase">Thông tin người thân</h3>
            <input required placeholder="Họ tên" value={formData.fullname} onChange={e => setFormData({ ...formData, fullname: e.target.value })} className={inputClass} />
            <input required type="date" aria-label="Ngày sinh" value={formData.birth_date} onChange={e => setFormData({ ...formData, birth_date: e.target.value })} className={inputClass} />
            <select aria-label="Quan hệ" value={formData.relationship} onChange={e => setFormData({ ...formData, relationship: e.target.value })} className={inputClass}>
              <option value="Con">Con</option>
              <option value="Cha/Mẹ">Cha/Mẹ</option>
              <option value="Vợ/Chồng">Vợ/Chồng</option>
              <option value="Khác">Khác</option>
            </select>
            <button type="submit" className="w-full bg-primary text-white font-bold py-3 rounded-xl text-sm shadow-md">Lưu thông tin</button>
          </form>
        )}

        {relatives.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">Chưa đăng ký người thân nào</p>
        ) : (
          relatives.map(r => (
            <div key={r.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-gray-800 text-sm">{r.fullname}</h4>
                <p className="text-xs text-gray-400">Ngày sinh: {new Date(r.birth_date).toLocaleDateString('vi-VN')}</p>
                <span className="inline-block mt-2 text-[10px] bg-emerald-50 text-primary font-bold px-2 py-0.5 rounded-full">{r.relationship}</span>
              </div>
              <button onClick={() => handleDelete(r.id)} aria-label="Xóa" className="text-red-400 hover:text-red-600 p-2">
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
