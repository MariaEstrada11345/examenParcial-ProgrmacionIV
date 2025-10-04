<?php
$host = "localhost";
$user = "root";
$pass = "";   // por defecto en XAMPP
$db   = "carwash_db";

// Conexión con MariaDB (usa mysqli)
$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die("Error de conexión: " . $conn->connect_error);
}
echo "✅ Conexión exitosa a MariaDB";
?>
