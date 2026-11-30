import axiosInstance from './axios';
import { newIdempotencyKey } from '../utils/idempotencyKey';

export const walletApi = {
  getBalance: () => axiosInstance.get('/user/wallet/balance.php'),
  // Nạp tiền giả lập (web học tập, không thanh toán thật)
  topup: (amount: number) =>
    axiosInstance.post('/user/wallet/topup.php', { amount }, {
      headers: { 'Idempotency-Key': newIdempotencyKey() },
    }),
  getTransactions: () => axiosInstance.get('/user/wallet/transactions.php'),
};
