import axiosInstance from './axios';

export const journeyApi = {
  getMyJourneys: () => axiosInstance.get('/user/journeys/list.php'),
};
