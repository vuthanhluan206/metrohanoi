<?php
// Điểm nạp chung cho API: request, đăng nhập, CSRF, database, kiểm tra dữ liệu, phân trang.
require_once __DIR__ . '/request.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/csrf.php';
require_once __DIR__ . '/database.php';
require_once __DIR__ . '/validation.php';
require_once __DIR__ . '/pagination.php';

// Lỗi không bắt được: ghi log chi tiết, chỉ trả thông báo ngắn cho frontend.
set_exception_handler(function (Throwable $exception): void {
    global $conn;
    $conn->rollback();
    error_log((string) $exception);
    respond(false, 'Không thể xử lý yêu cầu. Vui lòng thử lại.', null, 500);
});
