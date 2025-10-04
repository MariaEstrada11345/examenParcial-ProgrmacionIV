<?php
header('Content-Type: application/json');
require '../db.php';

// Debug: Log para verificar que se está ejecutando
error_log("listar.php ejecutándose");

$sql = "SELECT id_producto, nombre, descripcion, precio, stock FROM productos";
$res = $conn->query($sql);

$out = [];
if ($res) {
    while($r = $res->fetch_assoc()) {
        $out[] = $r;
    }
    echo json_encode($out);
} else {
    // Si hay error en la consulta
    echo json_encode(['error' => 'Error en la consulta: ' . $conn->error]);
}

$conn->close();
?>