<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('PATCH');
$adminId = require_admin();
require_csrf();
$input = read_json();
$id = id_value($input, 'id');
$status = choice($input, 'status', ['APPROVED','REJECTED']);
$reason = $status === 'REJECTED' ? text_value($input, 'rejection_reason', 1000) : null;
execute_sql("UPDATE priority_applications SET status=?,rejection_reason=?,reviewed_at=NOW(),reviewed_by=? WHERE id=? AND status='PENDING'", [$status,$reason,$adminId,$id]);
if ($conn->affected_rows !== 1) respond(false, 'Hồ sơ không tồn tại hoặc đã được xét duyệt.', null, 409);
respond(true, 'Đã xét duyệt hồ sơ.');
