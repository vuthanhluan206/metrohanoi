// Khóa ngẫu nhiên gửi kèm request mua vé / nạp tiền: server thấy trùng khóa thì không trừ/cộng tiền lần nữa.
export const newIdempotencyKey = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
