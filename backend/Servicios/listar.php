<?php
header('Content-Type: application/json');
require '../db.php';

$sql = "SELECT id_servicio, nombre, descripcion, precio, disponible_local, disponible_domicilio FROM servicios";
$result = $conn->query($sql);

$servicios = [];
if ($result) {
    while($row = $result->fetch_assoc()) {
        $servicios[] = $row;
    }
}

echo json_encode($servicios);
$conn->close();
?>