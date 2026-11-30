<?php

function verify_turnstile($token): bool
{
    if (!is_string($token) || $token === '' || strlen($token) > 2048) {
        return false;
    }
    $config = require __DIR__ . '/config.php';
    if ($config['turnstile_secret_key'] === '') {
        return false;
    }
    $curl = curl_init($config['turnstile_verify_url']);
    curl_setopt_array($curl, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query([
            'secret' => $config['turnstile_secret_key'],
            'response' => $token,
        ]),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 10,
    ]);
    $body = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    $data = is_string($body) ? json_decode($body, true) : null;
    return $status === 200 && ($data['success'] ?? false) === true
        && ($data['action'] ?? '') === 'login';
}
