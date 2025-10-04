<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "carwash_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}
?>
