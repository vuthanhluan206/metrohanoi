import axiosInstance from './axios';

export const adminApi = {
  getDashboardStats: () => axiosInstance.get('/admin/dashboard/stats.php'),
  getUsers: () => axiosInstance.get('/admin/users/list.php'),
  getTickets: () => axiosInstance.get('/admin/tickets/list.php', { params: { per_page: 100 } }),
  getPriorityApplications: () => axiosInstance.get('/admin/priority/list.php'),
  reviewPriorityApplication: (id: number, status: 'APPROVED' | 'REJECTED', reason?: string) =>
    axiosInstance.patch('/admin/priority/review.php', { id, status, rejection_reason: reason }),
};
