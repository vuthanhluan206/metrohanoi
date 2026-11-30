<?php
// Kiểm tra dữ liệu đầu vào trước khi xử lý nghiệp vụ.
require_once __DIR__ . '/request.php';

function id_value(array $input, string $key): int
{
    $value = $input[$key] ?? null;
    if(!is_int($value) && !is_string($value)){
        validation_error([$key => 'Phải là số nguyên dương hợp lệ.']);
    }
    if(!preg_match('/^[1-9][0-9]*$/', (string) $value)){
        validation_error([$key => 'Phải là số nguyên dương hợp lệ.']);
    }
    if(filter_var($value, FILTER_VALIDATE_INT) == false || (int) $value > 4294967295){
        validation_error([$key => 'Phải là số nguyên dương hợp lệ.']);
    }
    return (int) $value;
}

function text_value(array $input, string $key, int $max = 100): string
{
    $value = $input[$key] ?? null;
    if(!is_string($value)){
        validation_error([$key => 'Chuỗi từ 1 đến ' .$max. 'ký tự.']);
    }
    $value = trim($value);
    $length = preg_match_all('/./us', $value);
    if($length === false || $length <1 || $length > $max){
        validation_error([$key => 'Chuỗi từ 1 đến ' . $max . 'Ký tự']);
    }
    return $value;
}

function choice(array $input, string $key, array $allowed): string
{
    $value = $input[$key] ?? null;
    if(!is_string($value) || !in_array($value, $allowed, true)){
        validation_error([$key => 'Giá trị hợp lệ: ' . implode(', ', $allowed)]);
    }
    return $value;
}

function date_value(array $input, string $key, bool $time = false): string
{
    $value = $input[$key] ?? null;
    $format = $time ? 'Y-m-d H:i:s' : 'Y-m-d';
    if(!is_string($value) || strpos($value, chr(0)) !== false){
        validation_error([$key => 'Dùng định dạng' .$format]);
    }
    $date = DateTimeImmutable::createFromFormat('!' . $format, $value);
    if(!$date || $date->format($format) !== $value){
        validation_error([$key => 'Dùng định dạng ' . $format]);
    }
    return $value;
}

function route_id(): int
{
    $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    if (preg_match('~/([0-9]+)(?:/(?:status))?/?$~', $path, $match)) {
        return id_value(['id' => $match[1]], 'id');
    }
    // Hỗ trợ mở trực tiếp file PHP khi học và debug.
    return id_value($_GET, 'id');
}

// Phân trang danh sách.

function pagination(): array
{
    $page = isset($_GET['page']) ? id_value($_GET, 'page') : 1;
    $pageSize = isset($_GET['per_page']) ? id_value($_GET, 'per_page') : 20;
    if ($page > 1000000 || $pageSize > 100) {
        validation_error(['pagination' => 'page tối đa 1000000, per_page tối đa 100.']);
    }
    return [$page, $pageSize, ($page - 1) * $pageSize];
}

function paged(array $items, int $total, int $page, int $pageSize): array
{
    return [
        'items' => $items,
        'pagination' => [
            'page' => $page,
            'per_page' => $pageSize,
            'total' => $total,
            'total_pages' => (int) ceil($total / $pageSize)
        ]
    ];
}
