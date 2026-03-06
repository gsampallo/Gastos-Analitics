<?php
require __DIR__ . '/../config/bootstrap.php';

// Proxy simple solo para GET hacia el microservicio, evita CORS en el navegador.
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Solo se permite GET']);
    exit;
}

$allowed = [
    '/api/v1/comprobantes',
    '/api/v1/comprobantes/sum',
    '/api/v1/comprobantes/export',
];

$path = isset($_GET['path']) ? '/' . ltrim($_GET['path'], '/') : '';
if (!in_array($path, $allowed, true)) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Ruta no permitida']);
    exit;
}

$query = $_GET;
unset($query['path']);

$url = API_BASE_URL . $path;
if (!empty($query)) {
    $url .= '?' . http_build_query($query);
}

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_TIMEOUT => 15,
]);

$response = curl_exec($ch);

if ($response === false) {
    http_response_code(502);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'No se pudo contactar al microservicio']);
    curl_close($ch);
    exit;
}

$headerSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
$body = substr($response, $headerSize);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE) ?: 502;
$contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE) ?: 'application/json';

curl_close($ch);

http_response_code($status);
header('Content-Type: ' . $contentType);
echo $body;
