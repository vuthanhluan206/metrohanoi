<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';
require_once __DIR__ . '/../../../helpers/stations.php';

require_method('PUT');
require_admin();
require_csrf();
$input = read_json();
$id = save_station($input, id_value($input, 'id'));
respond(true, 'Đã cập nhật ga.', ['id' => $id]);
