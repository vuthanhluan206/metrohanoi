import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Ticket, Wallet, TrendingUp, Clock, QrCode } from 'lucide-react';
import { adminApi } from '../../../api/admin.api';
// Nhớ import các hook và component bản đồ bạn đã tạo
import { InteractiveMetroMap } from '../../../components/stations/InteractiveMetroMap';
import { useRealTrips } from '../../../hooks/useRealTrips'; // Đường dẫn tùy cấu trúc thư mục của bạn
import { METRO_LINES } from '../../../data/stationsData';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState({
    total_users: 0,
    today_revenue: 0,
    today_trips: 0,
    pending_profiles: 0,
  });
  // Khởi tạo state mặc định là tuyến đầu tiên
  const [selectedLineId, setSelectedLineId] = useState(METRO_LINES[0].id);

  // Lấy ra danh sách ga của tuyến đang được chọn
  const currentLine = METRO_LINES.find(line => line.id === selectedLineId) || METRO_LINES[0];
  const stationsData = currentLine.stations;

  // Gọi hook dựa trên số lượng ga của tuyến đã chọn (CHỈ GỌI 1 LẦN Ở ĐÂY)
  const realTrains = useRealTrips(stationsData.length);
  // Tải số liệu và tự cập nhật mỗi 5 giây
  useEffect(() => {
    const loadStats = () =>
      adminApi.getDashboardStats()
        .then(res => setStatsData(res.data.data))
        .catch(error => console.error('Lỗi tải dashboard:', error))
        .finally(() => setLoading(false));

    loadStats();
    const interval = window.setInterval(loadStats, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const statsCards = [
    { label: 'Khách hàng', value: statsData.total_users.toString(), icon: Users, accent: 'bg-emerald-50 text-emerald-600' },
    { label: 'Doanh thu', value: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(statsData.today_revenue), icon: Wallet, accent: 'bg-emerald-50 text-emerald-600' },
    { label: 'Lượt đi', value: statsData.today_trips.toString(), icon: Ticket, accent: 'bg-violet-50 text-violet-600' },
    { label: 'Hồ sơ chờ', value: statsData.pending_profiles.toString(), icon: TrendingUp, accent: 'bg-amber-50 text-amber-600' },
  ];

  if (loading) {
    return (
      <div className="flex min-h-50 items-center justify-center text-sm font-medium text-gray-500">
        Đang tải dữ liệu dashboard...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">Tổng quan</p>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard vận hành</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/scan-qr')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <QrCode size={18} /> Quét QR vé
          </button>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <Clock size={14} /> Cập nhật realtime
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {statsCards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="rounded-2xl border border-gray-100 bg-white p-3 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm text-gray-500">{label}</p>
                <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-bold text-gray-900 break-words">{value}</p>
              </div>
              <div className={`hidden sm:block rounded-xl p-3 ${accent}`}><Icon size={20} /></div>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div className="rounded-2xl border border-gray-100 bg-white p-3 sm:p-4 shadow-sm min-h-[450px] flex flex-col">
          {/* Header chứa nút Chọn tuyến */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 border-b pb-3">
            <h3 className="font-bold text-gray-800">Bản đồ Live Tracking</h3>
            <select
              value={selectedLineId}
              onChange={(e) => setSelectedLineId(e.target.value)}
              className="w-full sm:w-auto p-2 border-2 border-emerald-100 rounded-lg text-sm bg-emerald-50/50 outline-none font-bold text-emerald-700 cursor-pointer hover:bg-emerald-100 transition-colors"
            >
              {METRO_LINES.map(line => (
                <option key={line.id} value={line.id}>
                  {line.name}
                </option>
              ))}
            </select>
          </div>

          {/* Bản đồ động */}
          <div className="flex-1 relative min-w-0">
            <InteractiveMetroMap
              stations={stationsData}
              trains={realTrains}
              onSelectStation={(name) => console.log("Admin click ga:", name)}
            />
          </div>
        </div>

      </div>
    </div>
  );
}