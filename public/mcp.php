<?php
// Stateless Streamable HTTP. Only public, build-time portfolio data is available.
header('Cache-Control: no-store');
header('Content-Type: application/json; charset=utf-8');

function respond(int $status, $body = null): void {
    http_response_code($status);
    if ($body !== null) echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function rpcError($id, int $code, string $message, int $status = 200): void {
    respond($status, ['jsonrpc' => '2.0', 'id' => $id, 'error' => compact('code', 'message')]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405);
}
$card = json_decode(file_get_contents(__DIR__ . '/.well-known/mcp/server-card.json'));
if (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] !== dirname($card->transport->endpoint)) {
    respond(403);
}
if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') respond(415);
$body = file_get_contents('php://input', false, null, 0, 65537);
if (strlen($body) > 65536) respond(413);
$request = json_decode($body);
if (json_last_error() !== JSON_ERROR_NONE) rpcError(null, -32700, 'Parse error', 400);
if (($request->jsonrpc ?? null) !== '2.0' || !is_string($request->method ?? null)) {
    rpcError(null, -32600, 'Invalid Request', 400);
}
if (!property_exists($request, 'id')) respond(202);
$id = $request->id;
if (!is_string($id) && !is_int($id)) rpcError(null, -32600, 'Invalid ID', 400);

$data = json_decode(file_get_contents(__DIR__ . '/portfolio-tool.json'));
switch ($request->method) {
    case 'initialize':
        $result = [
            'protocolVersion' => $card->protocolVersion,
            'capabilities' => $card->capabilities,
            'serverInfo' => $card->serverInfo,
        ];
        break;
    case 'ping':
        $result = new stdClass();
        break;
    case 'tools/list':
        $result = ['tools' => [$data->tool]];
        break;
    case 'tools/call':
        $args = $request->params->arguments ?? new stdClass();
        if (($request->params->name ?? null) !== $data->tool->name || !is_object($args) || (array)$args) {
            rpcError($id, -32602, 'Invalid tool or arguments');
        }
        $result = $data->result;
        break;
    default:
        rpcError($id, -32601, 'Method not found');
}
respond(200, ['jsonrpc' => '2.0', 'id' => $id, 'result' => $result]);
