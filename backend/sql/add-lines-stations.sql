SET NAMES utf8mb4;
START TRANSACTION;
INSERT INTO `lines` (name,status)
SELECT 'Cát Linh - Hà Đông','ACTIVE' WHERE NOT EXISTS (SELECT 1 FROM `lines` WHERE name='Cát Linh - Hà Đông');
SET @line_2a=(SELECT id FROM `lines` WHERE name='Cát Linh - Hà Đông' ORDER BY id LIMIT 1);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Cát Linh',1 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=1);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'La Thành',2 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=2);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Thái Hà',3 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=3);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Láng',4 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=4);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Thượng Đình',5 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=5);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Vành Đai 3',6 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=6);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Phùng Khoang',7 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=7);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Văn Quán',8 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=8);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Hà Đông',9 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=9);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'La Khê',10 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=10);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Văn Khê',11 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=11);
INSERT INTO stations (line_id,name,order_index) SELECT @line_2a,'Yên Nghĩa',12 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_2a AND order_index=12);
INSERT INTO `lines` (name,status)
SELECT 'Nhổn - Ga Hà Nội','ACTIVE' WHERE NOT EXISTS (SELECT 1 FROM `lines` WHERE name='Nhổn - Ga Hà Nội');
SET @line_3=(SELECT id FROM `lines` WHERE name='Nhổn - Ga Hà Nội' ORDER BY id LIMIT 1);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Nhổn',1 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=1);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Minh Khai',2 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=2);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Phú Diễn',3 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=3);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Cầu Diễn',4 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=4);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Lê Đức Thọ',5 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=5);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Đại học Quốc gia',6 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=6);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Chùa Hà',7 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=7);
INSERT INTO stations (line_id,name,order_index) SELECT @line_3,'Cầu Giấy',8 WHERE NOT EXISTS (SELECT 1 FROM stations WHERE line_id=@line_3 AND order_index=8);
COMMIT;
