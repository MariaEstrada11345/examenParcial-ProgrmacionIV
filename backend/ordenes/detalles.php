<?php
header('Content-Type: application/json');
require '../db.php';
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) { echo json_encode(['success'=>false,'message'=>'ID inválido']); exit; }

$stmt = $conn->prepare("SELECT od.id_detalle, od.tipo_item, od.id_item, od.cantidad, od.subtotal, 
    p.nombre as nombre_producto, s.nombre as nombre_servicio
    FROM orden_detalles od
    LEFT JOIN productos p ON (od.tipo_item='producto' AND od.id_item = p.id_producto)
    LEFT JOIN servicios s ON (od.tipo_item='servicio' AND od.id_item = s.id_servicio)
    WHERE od.id_orden = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$res = $stmt->get_result();
$items = [];
while ($row = $res->fetch_assoc()) {
    $name = $row['nombre_producto'] ? $row['nombre_producto'] : $row['nombre_servicio'];
    $items[] = [
        'id_detalle' => $row['id_detalle'],
        'tipo_item' => $row['tipo_item'],
        'id_item' => (int)$row['id_item'],
        'nombre' => $name,
        'cantidad' => (int)$row['cantidad'],
        'subtotal' => (float)$row['subtotal']
    ];
}
echo json_encode(['success'=>true,'items'=>$items]);
$conn->close();
