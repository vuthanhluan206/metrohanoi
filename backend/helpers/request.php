<?php
// Đọc và kiểm tra request gửi lên.

function require_method(string $method): void
{
    if ($_SERVER['REQUEST_METHOD'] !== $method) {
        header('Allow: ' . $method);
        respond(false, 'Phương thức không được hỗ trợ.', null, 405);
    }
}

function read_json(): array
{
    $contentType = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($contentType !== 'application/json') {
        respond(false, 'Content-Type phải là application/json.', null, 415);
    }

    $raw = file_get_contents('php://input');
    try {
        $value = json_decode($raw, false, 512, JSON_THROW_ON_ERROR);
    } catch (JsonException $e) {
        respond(false, 'Dữ liệu JSON không hợp lệ.', null, 400);
    }
    if (!is_object($value)) {
        respond(false, 'Dữ liệu gửi lên phải là một JSON object.', null, 400);
    }
    return (array) $value;
}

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

// Tương tự tạo HTTP response trong Java. Hàm này gửi JSON rồi kết thúc request (exit).
function respond(bool $success, string $message, $data = null, int $status = 200, ?array $errors = null): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    $response = [
        'status' => $status,
        'message' => $message,
        'data' => $success ? $data : null
    ];
    if(!$success){
        if($errors !== null){
            $response['error'] = 'Validation Failed';
            $response['errors'] = (object) $errors;
        } else {
            $labels = [
                400 => 'Bad Request',
                401 => 'Unauthorized',
                403 => 'Forbidden',
                404 => 'Resource Not Found',
                405 => 'Method Not Allowed',
                409 => 'Conflict',
                415 => 'Unsupported Media Type',
                500 => 'Internal Server Error',
                501 => 'Not Implemented'
            ];
            $response['error'] = $labels[$status] ?? 'Request Failed';
            $requestPath = explode('?', $_SERVER['REQUEST_URI'] ?? '');
            $response['path'] = $requestPath[0];
            $now = new DateTimeImmutable('now', new DateTimeZone('UTC'));
            $response['timestamp'] = $now->format('Y-m-d\TH:i:s.vP');
        }
    }
    echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function validation_error(array $errors): void
{
    respond(false, 'Dữ liệu không hợp lệ', null, 400, $errors);
}
