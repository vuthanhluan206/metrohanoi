<?php

require_once __DIR__ . '/../../helpers/request.php';
require_once __DIR__ . '/../../helpers/auth.php';
require_once __DIR__ . '/../../cloudinary/images.php';

$method = $_SERVER['REQUEST_METHOD'];
if (!in_array($method, ['POST', 'DELETE'], true)) {
    header('Allow: POST, DELETE');
    respond(false, 'Phương thức không được hỗ trợ.', null, 405);
}
$userId = require_login();
require_csrf();
$file = null;
if ($method === 'POST') {
    $file = $_FILES['avatar'] ?? null;
    if (!$file || !is_int($file['error'] ?? null) || $file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'] ?? '')) {
        respond(false, 'Không nhận được ảnh. Chọn tệp JPG, PNG hoặc WebP tối đa 2 MB.', null, 400);
    }
    if ($file['size'] > 2 * 1024 * 1024) {
        respond(false, 'Ảnh không được lớn hơn 2 MB.', null, 413);
    }
    $file['mime'] = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    $size = @getimagesize($file['tmp_name']);
    if (!in_array($file['mime'], ['image/jpeg', 'image/png', 'image/webp'], true) || !$size || $size[0] > 4096 || $size[1] > 4096) {
        respond(false, 'Ảnh phải là JPG, PNG hoặc WebP, kích thước tối đa 4096 × 4096.', null, 400);
    }
}

require_once __DIR__ . '/../../config/database.php';
$newImageId = null;
try {
    $conn->begin_transaction();
    $stmt = $conn->prepare('SELECT avatar_url FROM users WHERE id = ? FOR UPDATE');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    if (!$user) {
        $conn->rollback();
        respond(false, 'Tài khoản không còn tồn tại.', null, 401);
    }
    $url = null;
    if ($file !== null) {
        $newImageId = 'metro_avatars/' . bin2hex(random_bytes(16));
        $url = cloudinary_upload($file, $newImageId);
    }
    $stmt = $conn->prepare('UPDATE users SET avatar_url = ? WHERE id = ?');
    $stmt->bind_param('si', $url, $userId);
    $stmt->execute();
    $stmt->close();
    // Chưa commit: nếu xóa ảnh cũ lỗi thì rollback, giữ nguyên link đang dùng.
    cloudinary_delete_url($user['avatar_url']);
    $conn->commit();
} catch (Throwable $e) {
    $conn->rollback();
    if ($newImageId !== null) {
        try {
            cloudinary_delete($newImageId);
        } catch (Throwable $cleanupError) {
            error_log('Cloudinary: cần xóa ảnh upload chưa lưu ' . $newImageId);
        }
    }
    error_log($e->getMessage());
    respond(false, $e instanceof CloudinaryImagesException ? $e->getMessage() : 'Không thể lưu ảnh đại diện.', null, 502);
}

respond(true, 'Đã cập nhật ảnh đại diện.', [
    'avatar_url' => $url,
]);
