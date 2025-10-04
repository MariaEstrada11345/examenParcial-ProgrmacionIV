<?php
session_start();
header('Content-Type: application/json');
$data = json_decode(file_get_contents('php://input'), true);
$index = isset($data['index']) ? (int)$data['index'] : -1;
if (!isset($_SESSION['cart']) || $index < 0 || $index >= count($_SESSION['cart'])) {
    echo json_encode(['success'=>false,'message'=>'Índice inválido']);
    exit;
}
array_splice($_SESSION['cart'], $index, 1);
echo json_encode(['success'=>true,'message'=>'Item eliminado']);
?>