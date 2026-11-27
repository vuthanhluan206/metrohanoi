INSERT INTO lines (name, status)
SELECT 'Nhổn - Ga Hà Nội', 'ACTIVE'
WHERE NOT EXISTS (SELECT 1 FROM lines WHERE name = 'Nhổn - Ga Hà Nội');

INSERT INTO ticket_types (name, type, price, valid_days, requires_priority)
SELECT 'Vé lượt', 'SINGLE', 3000, 1, 0
WHERE NOT EXISTS (SELECT 1 FROM ticket_types WHERE name = 'Vé lượt' AND type = 'SINGLE');

INSERT INTO ticket_types (name, type, price, valid_days, requires_priority)
SELECT 'Vé ngày', 'DAILY', 30000, 1, 0
WHERE NOT EXISTS (SELECT 1 FROM ticket_types WHERE type = 'DAILY');

INSERT INTO ticket_types (name, type, price, valid_days, requires_priority)
SELECT 'Vé tháng', 'MONTHLY', 200000, 30, 0
WHERE NOT EXISTS (SELECT 1 FROM ticket_types WHERE name = 'Vé tháng' AND type = 'MONTHLY');

INSERT INTO ticket_types (name, type, price, valid_days, requires_priority)
SELECT 'Vé tháng ưu tiên', 'MONTHLY', 100000, 30, 1
WHERE NOT EXISTS (SELECT 1 FROM ticket_types WHERE requires_priority = 1);

INSERT INTO stations (line_id, name, order_index)
SELECT l.id, s.name, s.order_index
FROM lines l
JOIN (
  SELECT 'Nhổn' AS name, 1 AS order_index UNION ALL
  SELECT 'Minh Khai', 2 UNION ALL
  SELECT 'Phú Diễn', 3 UNION ALL
  SELECT 'Cầu Diễn', 4 UNION ALL
  SELECT 'Lê Đức Thọ', 5 UNION ALL
  SELECT 'Đại học Quốc gia', 6 UNION ALL
  SELECT 'Chùa Hà', 7 UNION ALL
  SELECT 'Cầu Giấy', 8
) s
WHERE l.name = 'Nhổn - Ga Hà Nội'
  AND NOT EXISTS (
    SELECT 1 FROM stations existing
    WHERE existing.line_id = l.id AND existing.order_index = s.order_index
  );
