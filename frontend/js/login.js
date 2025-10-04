// Credenciales de prueba
const USER = "admin";
const PASS = "12345";

document.getElementById("loginForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const errorMsg = document.getElementById("error-msg");

  if (username === USER && password === PASS) {
    // Guardar sesión temporal
    sessionStorage.setItem("loggedIn", "true");
    window.location.href = "index.html"; // redirige al panel
  } else {
    errorMsg.textContent = "Usuario o contraseña incorrectos.";
  }
});

// Proteger index.html
if (window.location.pathname.includes("index.html")) {
  if (sessionStorage.getItem("loggedIn") !== "true") {
    window.location.href = "login.html";
  }
}
