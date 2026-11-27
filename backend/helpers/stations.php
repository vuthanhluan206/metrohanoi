<?php
// Thêm ga ($id = null) hoặc sửa ga.
require_once __DIR__ . '/bootstrap.php';

function save_station(array $input, ?int $id): int
{
    global $conn;
    $lineId = id_value($input, 'line_id');
    $name = text_value($input, 'name');
    $order = id_value($input, 'order_index');

    $conn->begin_transaction();
    // Khóa tuyến để hai lần đổi thứ tự không cùng chiếm một vị trí.
    if (!fetch_one_row('SELECT id FROM `lines` WHERE id=? FOR UPDATE', [$lineId])) {
        reject_transaction('Không tìm thấy tuyến.', 404);
    }
    if ($id) {
        $station = fetch_one_row('SELECT * FROM stations WHERE id=? FOR UPDATE', [$id]);
        if (!$station) reject_transaction('Không tìm thấy ga.', 404);
        if ((int) $station['line_id'] !== $lineId) {
            reject_transaction('Không chuyển ga sang tuyến khác vì có thể ảnh hưởng lịch sử.', 400);
        }
    }
    if (fetch_one_row('SELECT id FROM stations WHERE line_id=? AND order_index=? AND id<>?', [$lineId, $order, $id ?? 0])) {
        reject_transaction('Thứ tự ga đã được sử dụng. Hãy chọn vị trí trống.');
    }
    if ($id) {
        execute_sql('UPDATE stations SET name=?,order_index=? WHERE id=?', [$name, $order, $id]);
    } else {
        execute_sql('INSERT INTO stations(line_id,name,order_index) VALUES(?,?,?)', [$lineId, $name, $order]);
        $id = $conn->insert_id;
    }
    $conn->commit();
    return $id;
}
