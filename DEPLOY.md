# Triển khai HaNoi Metro (Apache + PHP + MariaDB)

## Yêu cầu máy chủ

- Apache có `mod_rewrite`, `mod_setenvif`, `mod_env`; cho phép `.htaccess` (`AllowOverride All`).
- PHP 8.2+ có `mysqli`.
- MariaDB 10.4+ (script nâng cấp dùng `ADD COLUMN IF NOT EXISTS`, MySQL không hỗ trợ).
- Tên miền hoặc subdomain riêng có HTTPS. Ứng dụng phải nằm ở gốc `/`, không đặt trong thư mục con.

Bản Cloudflare Worker trong `backend/worker/` mới chuyển đổi một phần API (đăng ký, đăng nhập, hồ sơ, tuyến, ga, loại vé) nên chưa dùng để chạy thật được.

## 1. Đóng gói

```
node scripts/build-deploy.mjs
```

Kết quả: `deploy/public/` (web root) và `deploy/database/` (SQL). Mỗi lần chạy sẽ tạo lại toàn bộ `deploy/`.

## 2. Database

Tạo database trống (utf8mb4) và một user riêng, không dùng `root`. Import theo đúng thứ tự:

1. `schema.sql`
2. `seed.sql`
3. `upgrade-27.sql`

Nếu đã có dữ liệu theo schema hiện tại: sao lưu, rồi chỉ chạy `upgrade-27.sql`. Không chạy `metro.sql` (xóa dữ liệu).

`seed.sql` chỉ có một tuyến (Nhổn - Ga Hà Nội, 8 ga). Kiểm tra giá trong bảng `ticket_types` trước khi mở bán.

## 3. Upload và cấu hình

1. Upload toàn bộ nội dung `deploy/public/` (gồm cả các file `.htaccess`) vào web root.
2. Trong `.htaccess` ở gốc, bỏ dấu `#` ở các dòng `SetEnv METRO_DB_*` và điền thông tin thật.
3. Tắt `display_errors`, bật `log_errors` trong cấu hình PHP.
4. Nên tăng `session.gc_maxlifetime` (mặc định khoảng 24 phút, hết hạn thì người dùng phải đăng nhập lại).

## 4. Tạo tài khoản quản trị

Đăng ký một tài khoản trên web, rồi chạy:

```sql
UPDATE users SET role='ADMIN' WHERE phone='SỐ_ĐIỆN_THOẠI';
```

Không mang tài khoản demo (`seed-demo.sql`) lên máy chủ thật.

## 5. Kiểm tra sau triển khai

| Đường dẫn / thao tác | Kết quả mong đợi |
|---|---|
| `/api/health.php` | 200, JSON |
| `/api/ticket-types/list.php` | 200, 4 loại vé |
| `/config/database.php` | 403 |
| Tải lại trang `/tickets` | Vẫn hiện ứng dụng |
| Đăng ký, nạp ví, mua vé, quét vào ga, quét ra ga | Thành công |
| Đăng xuất rồi mở `/` | Chuyển về trang đăng nhập |

## Giới hạn (web học tập)

- Nạp ví là giả lập: không có thanh toán thật.
- Chưa giới hạn số lần đăng nhập sai.
- Chưa có chức năng SOS (có trong tài liệu thiết kế, chưa có backend).
- Hồ sơ ưu tiên chỉ lưu người sử dụng và diện đăng ký, không lưu CCCD hay giấy tờ.
- Trang xem ga và bản đồ dùng dữ liệu mẫu trong `frontend/src/data/stationsData.ts`, không lấy từ database. Đoàn tàu trên trang xem ga là mô phỏng.
- Trang quản lý chuyến chỉ tạo chuyến cho tuyến có ID 1.
- Bản đồ dùng ảnh nền Google trực tiếp; cần xem điều khoản nếu công khai.

## Kiểm thử

```
node backend/tests/features-27.cjs
```

Chạy trên MariaDB tạm (cổng 13317, PHP 18981/18982), cần XAMPP ở `C:/xampp`.
