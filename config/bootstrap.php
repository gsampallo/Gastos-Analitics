<?php

// Minimal .env loader to expose API_BASE_URL to the frontend
$envPath = __DIR__ . '/../.env';
$env = [];
if (file_exists($envPath)) {
    $env = parse_ini_file($envPath, false, INI_SCANNER_TYPED) ?: [];
}

$apiBaseUrl = $env['API_BASE_URL'] ?? 'http://192.168.0.170:8000';

define('API_BASE_URL', rtrim($apiBaseUrl, '/'));
