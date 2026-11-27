import axiosInstance from './axios';

// Soát vé tại cổng ga
export const adminGateApi = {
  checkIn: (qr_code: string, station_id: number) =>
    axiosInstance.post('/admin/tickets/check-in.php', { qr_code, station_id }),
  checkOut: (qr_code: string, station_id: number) =>
    axiosInstance.post('/admin/tickets/check-out.php', { qr_code, station_id }),
};
