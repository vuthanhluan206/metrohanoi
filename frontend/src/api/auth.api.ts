import axiosInstance from './axios';

export const authApi = {
  register: (data: { fullname: string; phone: string; password: string }) =>
    axiosInstance.post('/auth/register.php', data),
  getTurnstileConfig: () => axiosInstance.get('/auth/turnstile.php'),
  login: (data: { phone: string; password: string; turnstile_token: string; login_context?: 'user' | 'admin' }) =>
    axiosInstance.post('/auth/login.php', data),
  logout: () => axiosInstance.post('/auth/logout.php'),
  getProfile: () => axiosInstance.get('/auth/profile.php'),
  uploadAvatar: (file: File) => {
    const data = new FormData();
    data.append('avatar', file);
    return axiosInstance.post('/auth/avatar.php', data, { headers: { 'Content-Type': undefined }, timeout: 60000 });
  },
  deleteAvatar: () => axiosInstance.delete('/auth/avatar.php', { timeout: 60000 }),
  updateProfile: (data: { fullname: string; phone: string }) =>
    axiosInstance.put('/auth/update-profile.php', data),
  changePassword: (data: { current_password: string; new_password: string }) =>
    axiosInstance.post('/auth/change-password.php', data),
};
