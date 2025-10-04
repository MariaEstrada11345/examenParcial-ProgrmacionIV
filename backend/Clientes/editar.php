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

$id_cliente = $data['id_cliente'] ?? 0;
$nombre = $data['nombre'] ?? '';
$telefono = $data['telefono'] ?? null;
$direccion = $data['direccion'] ?? null;
$correo = $data['correo'] ?? null;

if (empty($nombre) || $id_cliente <= 0) { 
    echo json_encode(['success' => false, 'message' => 'Datos inválidos']); 
    exit; 
}

try {
    $stmt = $conn->prepare("UPDATE clientes SET nombre = ?, telefono = ?, direccion = ?, correo = ? WHERE id_cliente = ?");
    $stmt->bind_param("ssssi", $nombre, $telefono, $direccion, $correo, $id_cliente);
    
    if ($stmt->execute()) {
        echo json_encode([
            'success' => true, 
            'message' => 'Cliente actualizado'
        ]);
    } else {
        echo json_encode([
            'success' => false, 
            'message' => 'Error en la base de datos: ' . $stmt->error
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