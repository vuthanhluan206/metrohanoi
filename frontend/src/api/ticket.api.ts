import axiosInstance from './axios';
import { newIdempotencyKey } from '../utils/idempotencyKey';

export const ticketApi = {
  buyTicket: (data: {
    line_id: number;
    ticket_type_id: number;
    origin_station_id?: number;
    destination_station_id?: number;
    relative_id?: number;
  }) =>
    axiosInstance.post('/tickets/buy.php', data, {
      headers: { 'X-Idempotency-Key': newIdempotencyKey() },
    }),
  getMyTickets: () => axiosInstance.get('/tickets/list.php'),
  getActiveQR: () => axiosInstance.get('/tickets/active-qr.php'),
  getTicketDetail: (id: number) => axiosInstance.get(`/tickets/detail.php?id=${id}`),
};
