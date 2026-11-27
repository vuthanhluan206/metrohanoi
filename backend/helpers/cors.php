<?php
// CORS: chỉ cho phép frontend chạy trên máy dev. Khi deploy chung tên miền thì không cần CORS.
$allowedOrigins = ['http://localhost:5173', 'https://localhost:5173', 'http://localhost:4173'];
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token, X-Idempotency-Key, Idempotency-Key');
}

// Trình duyệt hỏi trước (preflight) thì trả lời ngay.
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}
