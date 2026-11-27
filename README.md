# Hệ thống Quản lý và Đặt vé Tàu điện Đô thị HaNoiMetro

Web học tập: React (frontend) + PHP thuần + MariaDB (backend). Cách đóng gói và triển khai: [DEPLOY.md](DEPLOY.md).

## Quy ước

Mỗi file làm đúng một việc theo tên của nó. Ví dụ `api/relatives/create.php` chỉ thêm người thân.

## Backend (`backend/`)

| Thư mục / file | Chức năng |
|---|---|
| `api/<đối tượng>/<việc>.php` | Một API: `list`, `detail`, `create`, `update`, `delete`... |
| `api/admin/` | API chỉ quản trị viên được gọi |
| `config/database.php` | Kết nối database |
| `helpers/bootstrap.php` | Nạp chung các helper và xử lý lỗi |
| `helpers/request.php`, `response.php` | Đọc request, trả JSON |
| `helpers/cors.php` | Cho phép frontend chạy trên máy dev |
| `helpers/auth.php`, `csrf.php` | Đăng nhập, quyền, CSRF |
| `helpers/database.php` | Chạy câu lệnh SQL |
| `helpers/validation.php`, `pagination.php` | Kiểm tra đầu vào, phân trang |
| `helpers/scan.php` | Soát vé vào/ra ga |

## Frontend (`frontend/src/`)

| Thư mục | Chức năng |
|---|---|
| `api/<đối tượng>.api.ts` | Gọi API của một đối tượng |
| `pages/user/<chức năng>/` | Màn hình hành khách |
| `pages/admin/<chức năng>/` | Màn hình quản trị |
| `hooks/`, `utils/`, `components/` | Phần dùng chung |
