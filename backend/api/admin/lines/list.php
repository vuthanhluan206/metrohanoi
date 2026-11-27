<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('GET');
require_admin();
respond(true, 'Danh sách tuyến.', fetch_all_rows('SELECT * FROM `lines` ORDER BY id'));
