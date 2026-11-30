import axiosInstance from './axios';

// Dữ liệu công khai: tuyến, ga, loại vé, lịch tàu.
export const metroApi = {
  getLines: () => axiosInstance.get('/user/lines/list.php'),
  getStations: (lineId: number) => axiosInstance.get('/user/stations/list.php', { params: { line_id: lineId } }),
  getTicketTypes: () => axiosInstance.get('/user/ticket-types/list.php'),
  getTrips: (params?: Record<string, string | number>) => axiosInstance.get('/user/trips/list.php', { params }),
};
