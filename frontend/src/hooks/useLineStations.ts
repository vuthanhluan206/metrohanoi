import { useEffect, useState } from 'react';
import { metroApi } from '../api/metro.api';

export interface Line {
  id: number;
  name: string;
  status: string;
}

export interface LineStation {
  id: number;
  name: string;
}

// Tải các tuyến đang hoạt động và ga của tuyến đang chọn từ database.
export function useLineStations() {
  const [lines, setLines] = useState<Line[]>([]);
  const [selectedLineId, setLineId] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<{ lineId: number; stations: LineStation[] } | null>(null);

  const lineId = selectedLineId ?? lines[0]?.id ?? null;
  const stations = loaded && loaded.lineId === lineId ? loaded.stations : [];

  useEffect(() => {
    metroApi.getLines()
      .then(res => setLines((res.data.data as Line[]).filter(line => line.status === 'ACTIVE')))
      .catch(error => console.error('Không thể tải tuyến:', error));
  }, []);

  useEffect(() => {
    if (lineId === null) return;
    metroApi.getStations(lineId)
      .then(res => setLoaded({ lineId, stations: res.data.data }))
      .catch(error => console.error('Không thể tải ga:', error));
  }, [lineId]);

  return { lines, lineId, setLineId, stations };
}
