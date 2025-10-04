<?php
session_start();
header('Content-Type: application/json');
require '../db.php';
$data = json_decode(file_get_contents('php://input'), true);
$id_cliente = isset($data['id_cliente']) ? (int)$data['id_cliente'] : 0;
$tipo_venta = ($data['tipo_venta'] === 'domicilio') ? 'domicilio' : 'local';
if ($id_cliente <= 0) {
    echo json_encode(['success'=>false,'message'=>'Cliente inválido']);
    exit;
}
$cart = $_SESSION['cart'] ?? [];
if (count($cart) === 0) {
    echo json_encode(['success'=>false,'message'=>'Carrito vacío']);
    exit;
}
$total = 0.0;
foreach ($cart as $it) $total += $it['subtotal'];
$conn->begin_transaction();
try {
    $stmt = $conn->prepare("INSERT INTO ordenes (id_cliente, tipo_venta, total) VALUES (?, ?, ?)");
    $stmt->bind_param("isd", $id_cliente, $tipo_venta, $total);
    $stmt->execute();
    $id_orden = $stmt->insert_id;
    $stmt->close();
    $stmt = $conn->prepare("INSERT INTO orden_detalles (id_orden, tipo_item, id_item, cantidad, subtotal) VALUES (?, ?, ?, ?, ?)");
    foreach ($cart as $it) {
        $stmt->bind_param("isiid", $id_orden, $it['tipo_item'], $it['id_item'], $it['cantidad'], $it['subtotal']);
        $stmt->execute();
        if ($it['tipo_item'] === 'producto') {
            $upd = $conn->prepare("UPDATE productos SET stock = stock - ? WHERE id_producto = ?");
            $upd->bind_param("ii", $it['cantidad'], $it['id_item']);
            $upd->execute();
            $upd->close();
        }
    }
    $stmt->close();
    $conn->commit();
    unset($_SESSION['cart']);
    echo json_encode(['success'=>true,'message'=>'Orden registrada','id_orden'=>$id_orden]);
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success'=>false,'message'=>'Error al finalizar compra: '.$e->getMessage()]);
}
?>