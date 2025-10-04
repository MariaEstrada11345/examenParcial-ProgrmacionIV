<?php
header('Content-Type: application/json');
require '../db.php';

$id = $_GET['id'] ?? 0;

if ($id <= 0) {
    echo json_encode(['success' => false, 'message' => 'ID inválido']);
    exit;
}

try {
    $stmt = $conn->prepare("SELECT id_servicio, nombre, descripcion, precio FROM servicios WHERE id_servicio = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows > 0) {
        $servicio = $result->fetch_assoc();
        echo json_encode($servicio);
    } else {
        echo json_encode(['success' => false, 'message' => 'Servicio no encontrado']);
    }
    
    $stmt->close();
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'Error: ' . $e->getMessage()]);
}

$conn->close();
?>