<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('GET');
$userId = require_login();
respond(true, 'Hồ sơ ưu tiên.', fetch_all_rows('SELECT p.*,COALESCE(r.fullname,u.fullname) AS passenger_name FROM priority_applications p JOIN users u ON u.id=p.user_id LEFT JOIN relatives r ON r.id=p.relative_id WHERE p.user_id=? ORDER BY p.id DESC', [$userId]));
