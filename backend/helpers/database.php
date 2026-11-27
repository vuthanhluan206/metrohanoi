<?php
// Các hàm chạy câu lệnh SQL. Dấu ? và $params giống PreparedStatement, chống SQL Injection.
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/../config/database.php';

// SELECT nhiều dòng.
function fetch_all_rows(string $sql, array $params = []): array
{
    global $conn;
    return $conn->execute_query($sql, $params)->fetch_all(MYSQLI_ASSOC);
}

// SELECT một dòng: trả về null nếu không tìm thấy.
function fetch_one_row(string $sql, array $params = []): ?array
{
    return fetch_all_rows($sql, $params)[0] ?? null;
}

// INSERT / UPDATE / DELETE.
function execute_sql(string $sql, array $params = []): void
{
    global $conn;
    $conn->execute_query($sql, $params);
}

// Hủy transaction và trả lỗi cho frontend.
function reject_transaction(string $message, int $status = 409): void
{
    global $conn;
    $conn->rollback();
    respond(false, $message, null, $status);
}
