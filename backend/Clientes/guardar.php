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

$nombre = $data['nombre'] ?? '';
$telefono = $data['telefono'] ?? null;
$direccion = $data['direccion'] ?? null;
$correo = $data['correo'] ?? null;

if (empty($nombre)) { 
    echo json_encode(['success' => false, 'message' => 'Nombre inválido']); 
    exit; 
}

try {
    $stmt = $conn->prepare("INSERT INTO clientes (nombre, telefono, direccion, correo) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $nombre, $telefono, $direccion, $correo);
    
    if ($stmt->execute()) {
        echo json_encode([
            'success' => true, 
            'message' => 'Cliente guardado', 
            'id_cliente' => $conn->insert_id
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