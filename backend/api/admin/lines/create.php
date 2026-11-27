<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('POST');
require_admin();
require_csrf();
$input = read_json();
$name = text_value($input, 'name');
$status = choice($input, 'status', ['ACTIVE', 'INACTIVE']);
execute_sql('INSERT INTO `lines`(name,status) VALUES(?,?)', [$name, $status]);
respond(true, 'Đã thêm tuyến.', ['id' => $conn->insert_id], 201);
