<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';
require_once __DIR__ . '/../../../helpers/relatives.php';

require_method('PUT');
$userId = require_login();
require_csrf();
$input = read_json();
$id = id_value($input, 'id');
[$name, $birth, $relationship] = relative_input($input);
$conn->begin_transaction();
lock_relative($userId, $id);
execute_sql('UPDATE relatives SET fullname=?,birth_date=?,relationship=? WHERE id=? AND user_id=?', [$name, $birth, $relationship, $id, $userId]);
$conn->commit();
respond(true, 'Đã cập nhật người thân.', ['id' => $id]);
