<?php
// Đọc và kiểm tra thông tin người thân gửi lên (dùng cho thêm và sửa).
require_once __DIR__ . '/bootstrap.php';

function relative_input(array $input): array
{
    $name = text_value($input, 'fullname');
    $birth = date_value($input, 'birth_date');
    $relationship = text_value($input, 'relationship', 50);
    if ($birth > date('Y-m-d')) {
        validation_error(['birth_date' => 'Ngày sinh không được ở tương lai.']);
    }
    return [$name, $birth, $relationship];
}

// Khóa tài khoản và người thân, tránh sửa/xóa khi đang mua vé.
function lock_relative(int $userId, int $relativeId): void
{
    fetch_one_row('SELECT id FROM users WHERE id=? FOR UPDATE', [$userId]);
    if (!fetch_one_row('SELECT id FROM relatives WHERE id=? AND user_id=? AND deleted_at IS NULL FOR UPDATE', [$relativeId, $userId])) {
        reject_transaction('Không tìm thấy người thân.', 404);
    }
}
