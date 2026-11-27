<?php
//File này sẽ đếm tổng số User, tính doanh thu vé bán ra hôm nay, số lượt đi và hồ sơ chờ duyệt
require_once __DIR__ . '/../../../helpers/bootstrap.php';

// Chỉ Admin mới được gọi API này
require_admin();

// 1. Tổng hành khách (bỏ qua admin)
$totalUsers = fetch_one_row("SELECT COUNT(id) as count FROM users WHERE role = 'USER' ") ['count'] ?? 0;

// 2. Doanh thu hôm nay (Tính tổng giá vé đã mua trong ngày hiện tại)
$todayRevenueRow = fetch_one_row("
    SELECT SUM(purchase_price) as total
    FROM tickets
    WHERE DATE(purchased_at) = CURDATE()
");
$todayRevenue = $todayRevenueRow['total'] ?? 0;

// 3. Lượt đi trong ngày (Đếm số chuyến đi được tạo hôm nay)
$todayTrips = fetch_one_row("SELECT COUNT(id) as count FROM journeys WHERE DATE(checked_in_at) = CURDATE()")['count'] ?? 0;

// 4. Hồ sơ chờ duyệt (Định danh hộ / Ưu tiên)
$pendingProfiles = fetch_one_row("SELECT COUNT(user_id) as count FROM priority_applications WHERE status = 'PENDING'")['count'] ?? 0;

respond(true, 'Thành công', [
    'total_users' => (int)$totalUsers,
    'today_revenue' => (int)$todayRevenue,
    'today_trips' => (int)$todayTrips,
    'pending_profiles' => (int)$pendingProfiles
]);