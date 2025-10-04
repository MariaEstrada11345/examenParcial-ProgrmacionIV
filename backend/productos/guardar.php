<?php
header('Content-Type: application/json');
require '../db.php';
$data = json_decode(file_get_contents('php://input'), true);
$nombre = $data['nombre'] ?? '';
$descripcion = $data['descripcion'] ?? '';
$precio = isset($data['precio']) ? (float)$data['precio'] : 0;
$stock = isset($data['stock']) ? (int)$data['stock'] : 0;
if (empty($nombre) || $precio <= 0) { echo json_encode(['success'=>false,'message'=>'Nombre o precio inválido']); exit; }
$stmt = $conn->prepare("INSERT INTO productos (nombre, descripcion, precio, stock) VALUES (?, ?, ?, ?)");
$stmt->bind_param("ssdi",$nombre,$descripcion,$precio,$stock);
if ($stmt->execute()) echo json_encode(['success'=>true,'message'=>'Producto guardado']);
else echo json_encode(['success'=>false,'message'=>'Error: '.$stmt->error]);
$stmt->close(); $conn->close();
?>