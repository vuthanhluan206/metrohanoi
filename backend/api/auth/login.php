<?php


require_once __DIR__ . '/../../helpers/request.php';
require_once __DIR__ . '/../../helpers/auth.php';

require_method('POST');

$input = read_json();

foreach (['phone', 'password'] as $field) {
    if (!isset($input[$field]) || !is_string($input[$field])) {
        respond(
            false,
            "Thiếu hoặc sai kiểu dữ liệu: $field.",
            null,
            400
        );
    }
}

$phone = trim($input['phone']);
$userPassword = $input['password'];
$loginContext = $input['login_context'] ?? 'user';
if (!in_array($loginContext, ['user', 'admin'], true)) {
    respond(false, 'Cổng đăng nhập không hợp lệ.', null, 400);
}

if (!preg_match('/^0[0-9]{9}$/', $phone)) {
    respond(false, 'Số điện thoại không hợp lệ.', null, 400);
}

if (
    strlen($userPassword) < 8
    || strlen($userPassword) > 72
    || strpos($userPassword, "\0") !== false
) {
    respond(false, 'Mật khẩu không hợp lệ.', null, 400);
}

require_once __DIR__ . '/../../cloudflare/turnstile.php';
if (!verify_turnstile($input['turnstile_token'] ?? null)) {
    respond(false, 'Vui lòng xác thực Cloudflare và thử lại.', null, 403);
}

require_once __DIR__ . '/../../config/database.php';

try {
    $stmt = $conn->prepare(
    'SELECT id, fullname, phone, role, password_hash
     FROM `users`
     WHERE phone = ?'
);

    $stmt->bind_param('s', $phone);
    $stmt->execute();

    $user = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (
        !$user
        || !password_verify($userPassword, $user['password_hash'])
    ) {
        respond(
            false,
            'Số điện thoại hoặc mật khẩu không đúng.',
            null,
            401
        );
    }

    if ($loginContext === 'admin' && $user['role'] !== 'ADMIN') {
        respond(false, 'Tài khoản không có quyền quản trị.', null, 403);
    }

    start_session();

    // Tạo ID session mới sau khi đăng nhập.
    session_regenerate_id(true);

    $_SESSION = [];
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['login_context'] = $loginContext;

    // THÊM: Lấy ID phiên làm việc hiện tại để làm Token
    $token = session_id();

    respond(
    true,
    'Đăng nhập thành công.',
    [
        'id' => (int) $user['id'],
        'fullname' => $user['fullname'],
        'phone' => $user['phone'],
        'role' => $user['role'],
        'login_context' => $loginContext,
        'csrf_token' => csrf_token(),
        'token' => $token // THÊM DÒNG NÀY: Trả token về cho React
    ]
);
} catch (mysqli_sql_exception $e) {
    error_log($e->getMessage());

    respond(false, 'Không thể đăng nhập.', null, 500);
}
