let modalProducto = null;

function loadProductos(){
  fetch('../backend/productos/listar.php')
    .then(r => r.json())
    .then(data => {
      let html = "";
      data.forEach(producto => {
        html += `
        <div class="col-md-4 mb-4">
          <div class="card h-100">
            <div class="card-body">
              <h5 class="card-title">${producto.nombre}</h5>
              <p class="card-text">${producto.descripcion || "Sin descripción"}</p>
              <p class="card-text"><strong>Precio: Q ${parseFloat(producto.precio).toFixed(2)}</strong></p>
              <p class="card-text"><small>Stock: ${producto.stock}</small></p>
              <div class="d-flex gap-2 mt-3">
                <button class="btn btn-primary btn-sm" onclick="seleccionarProducto(${producto.id_producto})">Seleccionar</button>
                <button class="btn btn-warning btn-sm" onclick="abrirEditarProducto(${producto.id_producto})">✏️ Editar</button>
                <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${producto.id_producto})">🗑️ Eliminar</button>
              </div>
            </div>
          </div>
        </div>`;
      });
      document.getElementById("productos-container").innerHTML = html;
    })
    .catch(error => {
      console.error("Error:", error);
    });
}

function seleccionarProducto(id, nombre, precio) {
    agregarAlCarrito('producto', id, nombre, precio);
}

function abrirEditarProducto(id) {
  fetch(`../backend/productos/obtener.php?id=${id}`)
    .then(r => r.json())
    .then(producto => {
      document.getElementById("modalProductoLabel").textContent = "Editar Producto";
      document.getElementById("producto-id").value = producto.id_producto;
      document.getElementById("prod-nombre").value = producto.nombre;
      document.getElementById("prod-descripcion").value = producto.descripcion || "";
      document.getElementById("prod-precio").value = producto.precio;
      document.getElementById("prod-stock").value = producto.stock;
      document.getElementById("btn-eliminar-modal").style.display = "inline-block";
      
      modalProducto = new bootstrap.Modal(document.getElementById("modalProducto"));
      modalProducto.show();
    });
}

function eliminarProducto(id) {
  if (confirm("¿Eliminar producto?")) {
    fetch('../backend/productos/eliminar.php', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ id_producto: id })
    }).then(r => r.json()).then(resp => {
      alert(resp.message);
      if (resp.success) loadProductos();
    });
  }
}

document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById("form-producto");
  form.addEventListener("submit", function(e) {
    e.preventDefault();
    const id = document.getElementById("producto-id").value;
    const payload = {
      nombre: document.getElementById("prod-nombre").value,
      descripcion: document.getElementById("prod-descripcion").value,
      precio: parseFloat(document.getElementById("prod-precio").value),
      stock: parseInt(document.getElementById("prod-stock").value) || 0
    };
    if (id) payload.id_producto = parseInt(id);
    
    const url = id ? "../backend/productos/editar.php" : "../backend/productos/guardar.php";
    fetch(url, {
      method: "POST",
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    }).then(r => r.json()).then(resp => {
      alert(resp.message);
      if (resp.success) {
        form.reset();
        document.getElementById("producto-id").value = "";
        document.getElementById("btn-eliminar-modal").style.display = "none";
        if (modalProducto) modalProducto.hide();
        loadProductos();
      }
    });
  });

  document.getElementById("btn-eliminar-modal").addEventListener("click", function() {
    const id = document.getElementById("producto-id").value;
    if (id) eliminarProducto(id);
  });

  loadProductos();
});