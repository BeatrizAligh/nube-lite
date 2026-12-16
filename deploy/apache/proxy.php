<?php
/**
 * «Backend» mínimo para hosting por FTP: reenvía /api y /cdn al proveedor.
 * - El código PHP no se sirve al navegador: los destinos reales no son visibles.
 * - Lista cerrada de rutas y métodos (no es un proxy abierto).
 * - Sin cookies, con límite de tamaño y de tiempo, y errores genéricos.
 */
declare(strict_types=1);

const UPSTREAMS = [
    'api' => 'https://dummyjson.com',
    'cdn' => 'https://cdn.dummyjson.com',
];
const TIMEOUT = 15;
const MAX_BODY = 8192;

function fail(int $status): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['message' => 'No pudimos completar la solicitud.']);
    exit;
}

$target = $_GET['__t'] ?? '';
$path = $_GET['__p'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if (!isset(UPSTREAMS[$target]) || !is_string($path) || !preg_match('#^[A-Za-z0-9/_.\-]{1,200}$#', $path) || str_contains($path, '..')) {
    fail(404);
}

// Rutas permitidas.
$allowed = $target === 'cdn'
    ? ($method === 'GET' && preg_match('#^product-images/[A-Za-z0-9/_.\-]+\.(webp|png|jpg|jpeg)$#', $path))
    : (($method === 'GET' && preg_match('#^products(/search|/categories|/category/[a-z0-9\-]+|/\d+)?$#', $path))
        || ($method === 'POST' && $path === 'carts/add'));
if (!$allowed) {
    fail($method === 'GET' || $method === 'POST' ? 404 : 405);
}

$query = $_GET;
unset($query['__t'], $query['__p']);
$url = UPSTREAMS[$target] . '/' . $path . ($query ? '?' . http_build_query($query) : '');

$ch = curl_init($url);
$headers = ['Accept: ' . ($target === 'cdn' ? 'image/*' : 'application/json')];
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => TIMEOUT,
    CURLOPT_CONNECTTIMEOUT => 5,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
]);
if ($method === 'POST') {
    $body = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
    if ($body === false || strlen($body) > MAX_BODY || json_decode($body) === null) {
        fail(400);
    }
    $headers[] = 'Content-Type: application/json';
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $body);
}
curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

$response = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$type = (string) curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
curl_close($ch);

if ($response === false || $status === 0) {
    fail(502);
}
if ($status >= 400) {
    fail($status === 404 ? 404 : 502);
}
// Solo se reenvían JSON (API) o imágenes (CDN).
$okType = $target === 'cdn' ? str_starts_with($type, 'image/') : str_starts_with($type, 'application/json');
if (!$okType) {
    fail(502);
}

http_response_code($status);
header('Content-Type: ' . $type);
header('X-Content-Type-Options: nosniff');
header($target === 'cdn' ? 'Cache-Control: public, max-age=604800' : 'Cache-Control: no-store');
echo $response;
