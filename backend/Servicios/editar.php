<?php
header('Content-Type: application/json');
require '../db.php';

// Obtener datos enviados vía POST (JSON)
$data = json_decode(file_get_contents('php://input'), true);

$id_servicio = $data['id_servicio'] ?? 0;
$nombre = $data['nombre'] ?? '';
$descripcion = $data['descripcion'] ?? '';
$precio = $data['precio'] ?? 0;

if (empty($nombre) || $precio <= 0 || $id_servicio <= 0) {
    echo json_encode(['success' => false, 'message' => 'Datos inválidos']);
    exit;
}

// Preparar la consulta de actualización (sin los campos de disponibilidad)
$stmt = $conn->prepare("UPDATE servicios SET nombre = ?, descripcion = ?, precio = ? WHERE id_servicio = ?");
$stmt->bind_param("ssdi", $nombre, $descripcion, $precio, $id_servicio);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Servicio actualizado correctamente']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al actualizar el servicio: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>