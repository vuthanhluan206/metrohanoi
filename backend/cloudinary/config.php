<?php
if (is_file(__DIR__ . '/../config/local.php')) require_once __DIR__ . '/../config/local.php';
return [
    'cloud_name' => getenv('CLOUDINARY_CLOUD_NAME') ?: '',
    'api_key' => getenv('CLOUDINARY_API_KEY') ?: '',
    'api_secret' => getenv('CLOUDINARY_API_SECRET') ?: '',
    // Chỉ thay địa chỉ này khi chạy kiểm tra giả lập.
    'api_base' => getenv('CLOUDINARY_API_BASE') ?: 'https://api.cloudinary.com/v1_1',
];
