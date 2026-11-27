import axiosInstance from './axios';

export const priorityApi = {
  // relative_id bỏ trống nghĩa là đăng ký cho chính mình
  submit: (data: { relative_id?: number; reason: string }) =>
    axiosInstance.post('/priority/create.php', data),
  getHistory: () => axiosInstance.get('/priority/list.php'),
};
