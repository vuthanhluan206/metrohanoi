<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('PUT');
require_admin();
require_csrf();
$input = read_json();
$id = id_value($input, 'id');
$name = text_value($input, 'name');
$status = choice($input, 'status', ['ACTIVE', 'INACTIVE']);
if (!fetch_one_row('SELECT id FROM `lines` WHERE id=?', [$id])) {
    respond(false, 'Không tìm thấy tuyến.', null, 404);
}
execute_sql('UPDATE `lines` SET name=?,status=? WHERE id=?', [$name, $status, $id]);
respond(true, 'Đã cập nhật tuyến.');
