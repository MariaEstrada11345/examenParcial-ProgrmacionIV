<?php
session_start();
header('Content-Type: application/json');

$cart = $_SESSION['cart'] ?? [];
$total = 0.0;
foreach ($cart as $it) $total += (float)$it['subtotal'];

echo json_encode(['success'=>true,'cart'=>$cart,'total'=>number_format($total,2,'.','')]);
?>