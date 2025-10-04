<?php
// backend/helpers.php
function json_response($status, $message, $data = null) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'status' => $status,
        'message' => $message,
        'data' => $data
    ]);
    exit;
}

function input_post($key, $default = null) {
    return isset($_POST[$key]) ? trim($_POST[$key]) : $default;
}

// Para recibir payload JSON (ej: items de la orden)
function get_json_input() {
    $raw = file_get_contents('php://input');
    return json_decode($raw, true);
}
?>
