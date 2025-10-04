<?php
session_start();
header('Content-Type: application/json');
require '../db.php';
$data = json_decode(file_get_contents('php://input'), true);
$tipo_item = $data['tipo_item'] ?? '';
$id_item = isset($data['id_item']) ? (int)$data['id_item'] : 0;
$cantidad = isset($data['cantidad']) ? max(1,(int)$data['cantidad']) : 1;
if (!in_array($tipo_item, ['servicio','producto']) || $id_item <= 0) {
    echo json_encode(['success'=>false,'message'=>'Datos inválidos']);
    exit;
}
if ($tipo_item === 'servicio') {
    $stmt = $conn->prepare("SELECT nombre, precio FROM servicios WHERE id_servicio = ?");
} else {
    $stmt = $conn->prepare("SELECT nombre, precio FROM productos WHERE id_producto = ?");
}
$stmt->bind_param("i", $id_item);
$stmt->execute();
$res = $stmt->get_result();
if ($res->num_rows === 0) {
    echo json_encode(['success'=>false,'message'=>'Item no encontrado']);
    exit;
}
$row = $res->fetch_assoc();
$nombre = $row['nombre'];
$precio = (float)$row['precio'];
$stmt->close();
if (!isset($_SESSION['cart'])) $_SESSION['cart'] = [];
$found = false;
foreach ($_SESSION['cart'] as &$it) {
    if ($it['tipo_item'] === $tipo_item && $it['id_item'] == $id_item) {
        $it['cantidad'] += $cantidad;
        $it['subtotal'] = $it['cantidad'] * $it['precio'];
        $found = true;
        break;
    }
}
unset($it);
if (!$found) {
    $_SESSION['cart'][] = [
        'tipo_item' => $tipo_item,
        'id_item' => $id_item,
        'nombre' => $nombre,
        'precio' => $precio,
        'cantidad' => $cantidad,
        'subtotal' => $precio * $cantidad
    ];
}
echo json_encode(['success'=>true,'message'=>'Item agregado al carrito']);
?>