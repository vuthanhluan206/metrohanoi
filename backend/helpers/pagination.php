<?php
// Phân trang danh sách.
require_once __DIR__ . '/validation.php';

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
