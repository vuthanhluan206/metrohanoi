<?php

class CloudinaryImagesException extends RuntimeException {}

function cloudinary_request(string $action, string $imageId, ?array $file = null): array
{
    $config = require __DIR__ . '/config.php';
    if (!$config['cloud_name'] || !$config['api_key'] || !$config['api_secret']) {
        throw new CloudinaryImagesException('Chưa cấu hình Cloudinary trên máy chủ.');
    }
    $params = ['public_id' => $imageId, 'timestamp' => (string) time()];
    if ($action === 'destroy') $params['invalidate'] = 'true';
    if ($action === 'upload') $params['overwrite'] = 'false';
    ksort($params);
    $pairs = [];
    foreach ($params as $key => $value) $pairs[] = $key . '=' . $value;
    $params['signature'] = sha1(implode('&', $pairs) . $config['api_secret']);
    $params['api_key'] = $config['api_key'];
    if ($file !== null) $params['file'] = new CURLFile($file['tmp_name'], $file['mime'], 'avatar');
    $curl = curl_init(rtrim($config['api_base'], '/') . '/' . rawurlencode($config['cloud_name']) . '/image/' . $action);
    curl_setopt_array($curl, [
        CURLOPT_POST => true, CURLOPT_POSTFIELDS => $params,
        CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 15,
    ]);
    $body = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    $data = is_string($body) ? json_decode($body, true) : null;
    if ($status < 200 || $status >= 300 || !is_array($data) || isset($data['error'])) {
        throw new CloudinaryImagesException('Cloudinary chưa xử lý được ảnh. Vui lòng thử lại.');
    }
    return $data;
}

function cloudinary_upload(array $file, string $imageId): string
{
    $data = cloudinary_request('upload', $imageId, $file);
    $url = $data['secure_url'] ?? '';
    if (($data['public_id'] ?? '') !== $imageId || !is_string($url) || cloudinary_id_from_url($url) !== $imageId) {
        throw new CloudinaryImagesException('Cloudinary không trả về link ảnh hợp lệ.');
    }
    return $url;
}

function cloudinary_delete(?string $imageId): void
{
    if (!$imageId) return;
    $data = cloudinary_request('destroy', $imageId);
    if (!in_array($data['result'] ?? '', ['ok', 'not found'], true)) {
        throw new CloudinaryImagesException('Không thể xóa ảnh trên Cloudinary.');
    }
}

// Chỉ dùng URL gốc do upload trả về; không cần thêm cột public_id vào users.
function cloudinary_id_from_url(string $url): ?string
{
    $config = require __DIR__ . '/config.php';
    $parts = parse_url($url);
    $prefix = '/' . $config['cloud_name'] . '/image/upload/';
    if (($parts['scheme'] ?? '') !== 'https' || ($parts['host'] ?? '') !== 'res.cloudinary.com'
        || !str_starts_with($parts['path'] ?? '', $prefix)) return null;
    $path = substr($parts['path'], strlen($prefix));
    return preg_match('~^v[0-9]+/(metro_avatars/[a-f0-9]{32})\.[a-z0-9]+$~', $path, $match) ? $match[1] : null;
}

function cloudinary_delete_url(?string $url): void
{
    if (!$url) return;
    $id = cloudinary_id_from_url($url);
    if ($id === null) throw new CloudinaryImagesException('Link ảnh cũ không phải ảnh đại diện Cloudinary hợp lệ.');
    cloudinary_delete($id);
}
