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

$id_producto = $data['id_producto'] ?? 0;

if ($id_producto <= 0) {
    echo json_encode(['success' => false, 'message' => 'ID inválido']);
    exit;
}

try {
    $stmt = $conn->prepare("DELETE FROM productos WHERE id_producto = ?");
    $stmt->bind_param("i", $id_producto);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true, 
            'message' => 'Producto eliminado correctamente'
        ]);
    } else {
        echo json_encode([
            'success' => false, 
            'message' => 'Error al eliminar el producto: ' . $stmt->error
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