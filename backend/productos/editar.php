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
$nombre = $data['nombre'] ?? '';
$descripcion = $data['descripcion'] ?? '';
$precio = $data['precio'] ?? 0;
$stock = $data['stock'] ?? 0;

if (empty($nombre) || $precio <= 0 || $id_producto <= 0) {
    echo json_encode(['success' => false, 'message' => 'Datos inválidos']);
    exit;
}

try {
    $stmt = $conn->prepare("UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, stock = ? WHERE id_producto = ?");
    $stmt->bind_param("ssdii", $nombre, $descripcion, $precio, $stock, $id_producto);

    if ($stmt->execute()) {
        echo json_encode([
            'success' => true, 
            'message' => 'Producto actualizado correctamente'
        ]);
    } else {
        echo json_encode([
            'success' => false, 
            'message' => 'Error al actualizar el producto: ' . $stmt->error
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