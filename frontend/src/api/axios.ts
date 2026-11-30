import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: '/backend/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false
});

// Interceptors: Tự động đính kèm CSRF Token và Authorization Token vào Header mọi request
axiosInstance.interceptors.request.use((config) => {
    const csrfToken = localStorage.getItem('csrf_token');
    if (csrfToken) config.headers['X-CSRF-Token'] = csrfToken;

    // CHỈ TÌM VÀ GỬI KEY 'token'
    const token = localStorage.getItem('token');
    if (token) config.headers['Authorization'] = `Bearer ${token}`;

    return config;
});

// Phiên hết hạn: xóa token cũ và quay về trang đăng nhập.
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login') && localStorage.getItem('token')) {
            localStorage.clear();
            window.location.assign(window.location.pathname.startsWith('/admin') ? '/admin/login' : '/user/login');
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;
