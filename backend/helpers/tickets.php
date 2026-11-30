<?php

require_once __DIR__ . '/bootstrap.php';

// Chỉ trả dữ liệu vé công khai; thông tin chủ vé được kiểm tra tại từng API.
function ticket_rows(string $where, array $params, string $order = ''): array
{
    $rows = fetch_all_rows(
        "SELECT t.relative_id,t.passenger_name,t.id, t.line_id, t.ticket_type_id, t.qr_code, t.purchase_price,
            t.purchased_at, t.valid_from, t.expires_at, t.used_at,
            CASE
                WHEN t.status = 'ACTIVE' AND t.expires_at <= NOW() THEN 'EXPIRED'
                ELSE t.status
            END AS status,
            l.name AS line_name,
            tt.name AS ticket_type_name, tt.type AS ticket_type,
            t.origin_station_id, t.destination_station_id,
            os.name AS origin_station_name, ds.name AS destination_station_name,
            j.origin_station_id AS entry_station_id, es.name AS entry_station_name,
            (j.id IS NOT NULL) AS has_open_journey
            FROM tickets t
            JOIN `lines` l ON l.id = t.line_id
            JOIN ticket_types tt ON tt.id = t.ticket_type_id
            LEFT JOIN journeys j ON j.active_ticket_id = t.id
            LEFT JOIN stations os ON os.id = t.origin_station_id
            LEFT JOIN stations ds ON ds.id = t.destination_station_id
            LEFT JOIN stations es ON es.id = j.origin_station_id
            WHERE $where $order",
        $params
    );

    foreach ($rows as &$ticket) {
        foreach (['id', 'line_id', 'ticket_type_id', 'origin_station_id', 'destination_station_id', 'entry_station_id'] as $field) {
            $ticket[$field] = $ticket[$field] === null ? null : (int) $ticket[$field];
        }
        $ticket['has_open_journey'] = (bool) $ticket['has_open_journey'];
    }
    unset($ticket);

    return $rows;
}

// Bộ lọc vé dùng cho danh sách vé và báo cáo của quản trị.

function ticket_filters(bool $withStatus = true): array
{
    $where = ['1=1'];
    $params = [];
    foreach (['from', 'to'] as $key){
        if(isset($_GET[$key])){
            $params[] = date_value($_GET, $key);
            $where[] = $key === 'from' ? 't.purchased_at >= ?' : 't.purchased_at < DATE_ADD(?, INTERVAL 1 DAY)';
        }
    }
    if(isset($_GET['from'], $_GET['to']) && $_GET['from'] > $_GET['to']){
        validation_error(['to' => 'Ngày kết thúc phải từ ngày bắt đầu.']);
    }
    foreach (['line_id', 'ticket_type_id'] as $key){
        if(isset($_GET[$key])){
            $where[] = 't.' . $key . ' = ?';
            $params[] = id_value($_GET, $key);
        }
    }
    if($withStatus && isset($_GET['status'])){
        $where[] = "(CASE WHEN t.status='ACTIVE' AND t.expires_at <= NOW() THEN 'EXPIRED' ELSE t.status END) = ?";
        $params[] = choice($_GET, 'status', ['ACTIVE', 'USED', 'EXPIRED']);
    }
    return [implode(' AND ', $where), $params];
}

function request_key(): string
{
    // 1. Tìm key trong $_SERVER
    $key = $_SERVER['HTTP_X_IDEMPOTENCY_KEY']
        ?? $_SERVER['HTTP_IDEMPOTENCY_KEY']
        ?? '';

    // 2. Nếu chưa thấy, tìm tiếp qua getallheaders()
    if (!$key && function_exists('getallheaders')) {
        $headers = array_change_key_case(getallheaders(), CASE_LOWER);
        $key = $headers['x-idempotency-key'] ?? $headers['idempotency-key'] ?? '';
    }

    if (!is_string($key) || !preg_match('/^[A-Za-z0-9:_-]{1,64}$/D', $key)) {
        validation_error([
            'Idempotency-Key' => 'Gửi header Idempotency-Key từ 1 đến 64 ký tự chữ số, :, _ hoặc -.'
        ]);
    }
    return $key;
}

// Khóa users trước khi gọi để các thao tác ví cùng tài khoản được xử lý tuần tự.
function previous_transaction(int $userId, string $key): ?array
{
    return fetch_one_row(
        'SELECT * FROM wallet_transactions WHERE user_id = ? AND idempotency_key = ? FOR UPDATE',
        [$userId, $key]
    );
}

function journey_rows(string $where, array $params, int $pageSize = 100, int $offset = 0): array
{
    return fetch_all_rows("SELECT j.id, j.ticket_id, t.user_id, u.fullname, u.phone,
        t.line_id, l.name AS line_name, j.origin_station_id, os.name AS origin_station_name,
        j.destination_station_id, ds.name AS destination_station_name, j.checked_in_at, j.checked_out_at,
        j.checked_in_by, j.checked_out_by,
        CASE WHEN j.checked_out_at IS NULL THEN 'IN_PROGRESS' ELSE 'COMPLETED' END AS status
        FROM journeys j JOIN tickets t ON t.id=j.ticket_id JOIN users u ON u.id=t.user_id
        JOIN `lines` l ON l.id=t.line_id
        JOIN stations os ON os.id=j.origin_station_id LEFT JOIN stations ds ON ds.id=j.destination_station_id
        WHERE $where ORDER BY j.checked_in_at DESC,j.id DESC LIMIT ? OFFSET ?", [...$params, $pageSize, $offset]);
}
