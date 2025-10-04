<?php
header('Content-Type: application/json');
require '../db.php';

$params = [];
$where = [];

if (isset($_GET['cliente']) && intval($_GET['cliente'])>0) {
    $where[] = "o.id_cliente = ?";
    $params[] = ['i', intval($_GET['cliente'])];
}
if (!empty($_GET['tipo'])) {
    $tipo = $_GET['tipo'] === 'domicilio' ? 'domicilio' : 'local';
    $where[] = "o.tipo_venta = ?";
    $params[] = ['s', $tipo];
}
if (!empty($_GET['date_from'])) {
    $where[] = "o.fecha >= ?";
    $params[] = ['s', $_GET['date_from'].' 00:00:00'];
}
if (!empty($_GET['date_to'])) {
    $where[] = "o.fecha <= ?";
    $params[] = ['s', $_GET['date_to'].' 23:59:59'];
}

$sql = "SELECT o.id_orden, o.fecha, o.tipo_venta, o.total, c.nombre as cliente FROM ordenes o JOIN clientes c ON o.id_cliente = c.id_cliente";
if (count($where)>0) {
    $sql .= " WHERE " . implode(" AND ", $where);
}
$sql .= " ORDER BY o.fecha DESC";

$stmt = $conn->prepare($sql);
if ($stmt) {
    if (count($params)>0) {
        $types = '';
        $vals = [];
        foreach($params as $p){ $types .= $p[0]; $vals[] = $p[1]; }
        $stmt->bind_param($types, ...$vals);
    }
    $stmt->execute();
    $res = $stmt->get_result();
    $out = $res->fetch_all(MYSQLI_ASSOC);
    echo json_encode($out);
    $stmt->close();
} else {
    // fallback
    $res = $conn->query($sql);
    $out = [];
    if ($res) while($r=$res->fetch_assoc()) $out[]=$r;
    echo json_encode($out);
}
