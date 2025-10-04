<?php
header('Content-Type: application/json');
require '../db.php';

// Obtener datos enviados vía POST (JSON)
$data = json_decode(file_get_contents('php://input'), true);

$nombre = $data['nombre'] ?? '';
$descripcion = $data['descripcion'] ?? '';
$precio = $data['precio'] ?? 0;

if (empty($nombre) || $precio <= 0) {
    echo json_encode(['success' => false, 'message' => 'Nombre o precio inválido']);
    exit;
}

// Preparar la consulta (sin los campos de disponibilidad)
$stmt = $conn->prepare("INSERT INTO servicios (nombre, descripcion, precio) VALUES (?, ?, ?)");
$stmt->bind_param("ssd", $nombre, $descripcion, $precio);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'message' => 'Servicio guardado correctamente']);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al guardar el servicio: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>