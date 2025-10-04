<?php
header('Content-Type: application/json');
require '../db.php';

$data = json_decode(file_get_contents('php://input'), true);

$id_cliente = $data['id_cliente'] ?? 0;
$tipo_venta = $data['tipo_venta'] ?? '';
$items = $data['items'] ?? [];

if ($id_cliente <= 0 || empty($tipo_venta) || empty($items)) {
    echo json_encode(['success' => false, 'message' => 'Datos incompletos']);
    exit;
}

try {
    $conn->begin_transaction();
    
    // Insertar orden
    $stmt = $conn->prepare("INSERT INTO ordenes (id_cliente, tipo_venta, total, fecha) VALUES (?, ?, 0, NOW())");
    $stmt->bind_param("is", $id_cliente, $tipo_venta);
    $stmt->execute();
    $id_orden = $conn->insert_id;
    
    $total = 0;
    
    // Insertar items de la orden
    foreach ($items as $item) {
        $subtotal = $item['precio'] * $item['cantidad'];
        $total += $subtotal;
        
        if ($item['tipo'] === 'servicio') {
            $stmt = $conn->prepare("INSERT INTO orden_servicios (id_orden, id_servicio, cantidad, precio) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("iiid", $id_orden, $item['id'], $item['cantidad'], $item['precio']);
        } else {
            $stmt = $conn->prepare("INSERT INTO orden_productos (id_orden, id_producto, cantidad, precio) VALUES (?, ?, ?, ?)");
            $stmt->bind_param("iiid", $id_orden, $item['id'], $item['cantidad'], $item['precio']);
        }
        $stmt->execute();
    }
    
    // Actualizar total de la orden
    $stmt = $conn->prepare("UPDATE ordenes SET total = ? WHERE id_orden = ?");
    $stmt->bind_param("di", $total, $id_orden);
    $stmt->execute();
    
    $conn->commit();
    echo json_encode(['success' => true, 'message' => 'Orden guardada correctamente', 'id_orden' => $id_orden]);
    
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
}

$conn->close();
?>