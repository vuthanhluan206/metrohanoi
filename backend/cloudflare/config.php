<?php
if (is_file(__DIR__ . '/../config/local.php')) require_once __DIR__ . '/../config/local.php';

// Điền bằng biến môi trường của PHP/Apache, không đặt token trong React.
return [
    'turnstile_site_key' => getenv('CLOUDFLARE_TURNSTILE_SITE_KEY') ?: '',
    'turnstile_secret_key' => getenv('CLOUDFLARE_TURNSTILE_SECRET_KEY') ?: '',
    'turnstile_verify_url' => getenv('CLOUDFLARE_TURNSTILE_VERIFY_URL') ?: 'https://challenges.cloudflare.com/turnstile/v0/siteverify',
];
