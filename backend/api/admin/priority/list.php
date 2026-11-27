<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('GET');
require_admin();
[$page, $size, $offset] = pagination();
$status = isset($_GET['status']) ? choice($_GET, 'status', ['PENDING', 'APPROVED', 'REJECTED']) : 'PENDING';
$total = (int) fetch_one_row('SELECT COUNT(*) AS total FROM priority_applications WHERE status=?', [$status])['total'];
$rows = fetch_all_rows('SELECT p.*,u.phone,COALESCE(r.fullname,u.fullname) AS passenger_name FROM priority_applications p JOIN users u ON u.id=p.user_id LEFT JOIN relatives r ON r.id=p.relative_id WHERE p.status=? ORDER BY p.id DESC LIMIT ? OFFSET ?', [$status, $size, $offset]);
respond(true, 'Danh sách hồ sơ.', paged($rows, $total, $page, $size));
