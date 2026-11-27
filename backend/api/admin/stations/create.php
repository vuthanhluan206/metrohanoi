<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';
require_once __DIR__ . '/../../../helpers/stations.php';

require_method('POST');
require_admin();
require_csrf();
$id = save_station(read_json(), null);
respond(true, 'Đã thêm ga.', ['id' => $id], 201);
