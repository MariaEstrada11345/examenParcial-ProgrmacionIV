<?php
header('Content-Type: application/json');
require '../db.php';
$sql = "SELECT id_cliente, nombre, telefono, direccion, correo FROM clientes ORDER BY nombre ASC";
$res = $conn->query($sql);
$out = [];
if ($res) {
    while($r = $res->fetch_assoc()) $out[] = $r;
}
echo json_encode($out);
?>