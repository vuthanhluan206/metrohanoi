<?php
// Bộ lọc vé dùng cho danh sách vé và báo cáo của quản trị.
require_once __DIR__ . '/validation.php';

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
