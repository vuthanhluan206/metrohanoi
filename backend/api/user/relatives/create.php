<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';
require_once __DIR__ . '/../../../helpers/relatives.php';

require_method('POST');
$userId = require_login();
require_csrf();
[$name, $birth, $relationship] = relative_input(read_json());
execute_sql('INSERT INTO relatives(user_id,fullname,birth_date,relationship) VALUES(?,?,?,?)', [$userId, $name, $birth, $relationship]);
respond(true, 'Đã thêm người thân.', ['id' => $conn->insert_id], 201);
