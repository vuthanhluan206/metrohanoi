-- Chỉ thêm cột URL; NULL nghĩa là chưa có ảnh đại diện.
ALTER TABLE users
    ADD COLUMN IF NOT EXISTS avatar_url varchar(2048) DEFAULT NULL;
