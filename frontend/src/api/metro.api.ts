import axiosInstance from './axios';

// Dữ liệu công khai: tuyến, ga, loại vé, lịch tàu.
export const metroApi = {
  getLines: () => axiosInstance.get('/lines/list.php'),
  getStations: (lineId: number) => axiosInstance.get('/stations/list.php', { params: { line_id: lineId } }),
  getTicketTypes: () => axiosInstance.get('/ticket-types/list.php'),
  getTrips: (params?: Record<string, string | number>) => axiosInstance.get('/trips/list.php', { params }),
};
