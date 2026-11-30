<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';
require_once __DIR__ . '/../../../helpers/relatives.php';

require_method('DELETE');
$userId = require_login();
require_csrf();
$id = id_value(read_json(), 'id');
$conn->begin_transaction();
lock_relative($userId, $id);
// Xóa mềm để giữ người sử dụng trên vé và hồ sơ cũ.
execute_sql('UPDATE relatives SET deleted_at=NOW() WHERE id=? AND user_id=?', [$id, $userId]);
$conn->commit();
respond(true, 'Đã xóa người thân.', ['id' => $id]);
