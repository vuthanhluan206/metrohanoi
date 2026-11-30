<?php
require_once __DIR__ . '/../../../helpers/bootstrap.php';

require_method('GET');
$userId = require_login();
respond(true, 'Danh sách người thân.', fetch_all_rows('SELECT id,fullname,birth_date,relationship FROM relatives WHERE user_id=? AND deleted_at IS NULL ORDER BY id', [$userId]));
