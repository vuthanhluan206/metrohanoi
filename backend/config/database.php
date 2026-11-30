<?php
if (is_file(__DIR__ . '/local.php')) require_once __DIR__ . '/local.php';
require_once __DIR__ . '/../helpers/request.php';
// Production: đặt biến môi trường METRO_DB_*; không đặt thì dùng mặc định của XAMPP.
$host = getenv('METRO_DB_HOST') ?: '127.0.0.1';
$port = (int) (getenv('METRO_DB_PORT') ?: 3306);
$username = getenv('METRO_DB_USER') ?: 'root';
$password = getenv('METRO_DB_PASSWORD') ?: '';
$dbname = getenv('METRO_DB_NAME') ?: 'metro';
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
try {
    $conn = new mysqli($host, $username, $password, $dbname, $port);
    $conn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());
    respond(false, 'Lỗi kết nối database.', null, 500);
}
