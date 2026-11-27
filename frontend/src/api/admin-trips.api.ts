import axiosInstance from './axios';

export type CreateAdminTripData = {
  line_id: number;
  trip_code: string;
  direction: 'OUTBOUND' | 'INBOUND';
  departure_time: string; // dạng "YYYY-MM-DD HH:mm:ss"
  capacity?: number;
};

export const adminTripsApi = {
  getTrips: (params?: Record<string, string | number>) =>
    axiosInstance.get('/admin/trips/list.php', { params }),
  createTrip: (data: CreateAdminTripData) => axiosInstance.post('/admin/trips/create.php', data),
  updateTripStatus: (id: number, status: string) =>
    axiosInstance.patch(`/admin/trips/status.php?id=${id}`, { status }),
};
