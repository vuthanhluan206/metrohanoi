import { useState } from 'react';
import { List, Map as MapIcon, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // Bổ sung import
import { type MetroLine, METRO_LINES } from '../../../data/stationsData';
import { useMultiTrainSimulation } from '../../../hooks/useMultiTrainSimulation';
import { StationTimelineList } from '../../../components/stations/StationTimelineList';
import { InteractiveMetroMap } from '../../../components/stations/InteractiveMetroMap';

export default function Stations() {
  const navigate = useNavigate(); // Khởi tạo navigate
  const [selectedLine, setSelectedLine] = useState<MetroLine>(METRO_LINES[0]);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedStation, setSelectedStation] = useState<string>(selectedLine.stations[0].name);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { trains } = useMultiTrainSimulation(selectedLine.stations);

  const handleLineChange = (line: MetroLine) => {
    setSelectedLine(line);
    setSelectedStation(line.stations[0]?.name || '');
  };

  // Hàm xử lý khi ấn vào chấm tròn của Ga
  const handleGoToDetail = (stationName: string) => {
    // Lấy ga đầu và ga cuối của tuyến đang chọn
    const ep1 = selectedLine.stations[0].name;
    const ep2 = selectedLine.stations[selectedLine.stations.length - 1].name;

    // Đẩy hết lên URL
    const query = new URLSearchParams({
      name: stationName,
      line: selectedLine.name,
      ep1: ep1,
      ep2: ep2
    }).toString();

    navigate(`/user/stations/detail?${query}`);
  };

  return (
    <div className="min-h-dvh bg-gray-200 sm:pt-6 sm:pb-28">
      <div className="bg-white min-h-dvh sm:rounded-t-[32px] shadow-[0_-8px_30px_rgba(0,0,0,0.12)] px-3 sm:px-4 pt-3 pb-4 relative">
        <div className="w-full hidden sm:flex justify-center mb-5">
          <div className="w-12 h-1.5 bg-gray-300 rounded-full"></div>
        </div>

        <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
          <h1 className="text-xl font-bold text-gray-800">Tìm ga & Vị trí tàu</h1>
          <div className="bg-gray-100 p-1 rounded-xl flex gap-1">
            <button onClick={() => setViewMode('list')} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${viewMode === 'list' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}><List size={14} /> Trực quan</button>
            <button onClick={() => setViewMode('map')} className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${viewMode === 'map' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}><MapIcon size={14} /> Bản đồ Live</button>
          </div>
        </div>

        <div className="mb-5 relative z-50">
          <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-2 px-1">Tuyến Metro vận hành</span>
          <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full flex items-center justify-between p-3.5 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 transition-all">
            <div className="flex min-w-0 items-center gap-3">
              <span className="text-xs font-extrabold px-2 py-0.5 rounded text-white" style={{ backgroundColor: selectedLine.color || '#047857' }}>{selectedLine.name.split(':')[0].replace('Tuyến ', '')}</span>
              <span className="text-sm font-bold text-gray-800 text-left truncate">{selectedLine.name}</span>
            </div>
            <ChevronDown size={18} className={`text-gray-500 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isDropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-xl shadow-[0_10px_25px_rgba(0,0,0,0.1)] overflow-hidden">
              {METRO_LINES.map((line) => (
                <button key={line.id} onClick={() => { handleLineChange(line); setIsDropdownOpen(false); }} className={`w-full flex min-w-0 items-center gap-3 p-3.5 border-b border-gray-50 last:border-0 hover:bg-emerald-50 ${selectedLine.id === line.id ? 'bg-emerald-50/50' : ''}`}>
                  <span className="text-xs font-extrabold px-2 py-0.5 rounded text-white" style={{ backgroundColor: line.color || '#047857' }}>{line.name.split(':')[0].replace('Tuyến ', '')}</span>
                  <span className={`text-sm text-left truncate ${selectedLine.id === line.id ? 'font-bold text-emerald-700' : 'font-medium text-gray-700'}`}>{line.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {viewMode === 'list' ? (
          <StationTimelineList stations={selectedLine.stations} trains={trains} onSelectStation={handleGoToDetail} />
        ) : (
          <InteractiveMetroMap stations={selectedLine.stations} trains={trains} selectedStation={selectedStation} onSelectStation={handleGoToDetail} />
        )}
      </div>
    </div>
  );
}