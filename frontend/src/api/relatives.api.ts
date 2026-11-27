import axiosInstance from './axios';

export interface RelativeData {
  fullname: string;
  birth_date: string;
  relationship: string;
}

export interface Relative extends RelativeData {
  id: number;
}

export const relativesApi = {
  getRelatives: () => axiosInstance.get('/relatives/list.php'),
  createRelative: (data: RelativeData) => axiosInstance.post('/relatives/create.php', data),
  deleteRelative: (id: number) => axiosInstance.delete('/relatives/delete.php', { data: { id } }),
};
