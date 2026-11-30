<?php

require_once __DIR__ . '/../../helpers/request.php';
require_method('GET');
$config = require __DIR__ . '/../../cloudflare/config.php';
respond(true, 'Cấu hình xác thực.', ['site_key' => $config['turnstile_site_key']]);
