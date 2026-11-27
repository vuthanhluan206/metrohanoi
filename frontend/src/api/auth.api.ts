import axiosInstance from './axios';

export const authApi = {
  register: (data: { fullname: string; phone: string; password: string }) =>
    axiosInstance.post('/auth/register.php', data),
  login: (data: { phone: string; password: string }) =>
    axiosInstance.post('/auth/login.php', data),
  logout: () => axiosInstance.post('/auth/logout.php'),
  getProfile: () => axiosInstance.get('/auth/profile.php'),
  updateProfile: (data: { fullname: string; phone: string }) =>
    axiosInstance.put('/auth/update-profile.php', data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    axiosInstance.post('/auth/change-password.php', data),
};
