<?php
header('Content-Type: application/json');
require '../db.php';

// Obtener datos JSON
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    echo json_encode(['success' => false, 'message' => 'Datos JSON inválidos']);
    exit;
}

$id_servicio = $data['id_servicio'] ?? 0;

if ($id_servicio <= 0) {
    echo json_encode(['success' => false, 'message' => 'ID inválido']);
    exit;
}

try {
    $stmt = $conn->prepare("DELETE FROM servicios WHERE id_servicio = ?");
    $stmt->bind_param("i", $id_servicio);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true, 
            'message' => 'Servicio eliminado correctamente'
        ]);
    } else {
        echo json_encode([
            'success' => false, 
            'message' => 'Error al eliminar el servicio: ' . $stmt->error
        ]);
    }
    
    $stmt->close();
} catch (Exception $e) {
    echo json_encode([
        'success' => false, 
        'message' => 'Error: ' . $e->getMessage()
    ]);
}

$conn->close();
?>