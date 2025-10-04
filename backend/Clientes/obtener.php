<?php
require_once __DIR__.'/../../includes/conexion.php';
require_once __DIR__.'/../helpers.php';

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
if ($id <= 0) json_response(false, 'ID inválido');

$stmt = $conn->prepare("SELECT * FROM clientes WHERE id_cliente = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$res = $stmt->get_result();
$row = $res->fetch_assoc();

if ($row) json_response(true, 'Cliente encontrado', $row);
else json_response(false, 'Cliente no encontrado');
?>
