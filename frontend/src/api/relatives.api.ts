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
  getRelatives: () => axiosInstance.get('/user/relatives/list.php'),
  createRelative: (data: RelativeData) => axiosInstance.post('/user/relatives/create.php', data),
  deleteRelative: (id: number) => axiosInstance.delete('/user/relatives/delete.php', { data: { id } }),
};
