import axiosInstance from './axios';

export const journeyApi = {
  getMyJourneys: () => axiosInstance.get('/journeys/list.php'),
};
