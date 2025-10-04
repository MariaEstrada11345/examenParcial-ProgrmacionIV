// Carrito global
let carrito = [];

// Función para abrir el modal del carrito
function abrirCarrito() {
    cargarClientesCarrito();
    actualizarCarrito();
    
    const modal = new bootstrap.Modal(document.getElementById('modalCarrito'));
    modal.show();
}

// Función para agregar items al carrito
function agregarAlCarrito(tipo, id, nombre, precio) {
    const itemExistente = carrito.find(item => item.tipo === tipo && item.id === id);
    
    if (itemExistente) {
        itemExistente.cantidad += 1;
    } else {
        carrito.push({
            tipo: tipo,
            id: id,
            nombre: nombre,
            precio: parseFloat(precio),
            cantidad: 1
        });
    }
    
    actualizarCarrito();
    mostrarNotificacion(`${nombre} agregado al carrito`);
}

// Actualizar la visualización del carrito
function actualizarCarrito() {
    const contador = document.getElementById('carrito-contador');
    const carritoVacio = document.getElementById('carrito-vacio');
    const carritoContenido = document.getElementById('carrito-contenido');
    const carritoItems = document.getElementById('carrito-items');
    const carritoTotal = document.getElementById('carrito-total');
    const btnFinalizar = document.getElementById('btn-finalizar');
    
    // Actualizar contador
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    contador.textContent = totalItems;
    
    if (carrito.length === 0) {
        carritoVacio.style.display = 'block';
        carritoContenido.style.display = 'none';
        btnFinalizar.disabled = true;
    } else {
        carritoVacio.style.display = 'none';
        carritoContenido.style.display = 'block';
        btnFinalizar.disabled = false;
        
        // Actualizar items
        let html = '';
        let total = 0;
        
        carrito.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            total += subtotal;
            
            html += `
            <tr>
                <td>
                    <strong>${item.nombre}</strong><br>
                    <small class="text-muted">${item.tipo === 'servicio' ? '🛠 Servicio' : '🧴 Producto'}</small>
                </td>
                <td>Q ${item.precio.toFixed(2)}</td>
                <td>
                    <div class="input-group input-group-sm" style="width: 120px;">
                        <button class="btn btn-outline-secondary" onclick="cambiarCantidadCarrito(${index}, -1)">-</button>
                        <input type="number" class="form-control text-center" value="${item.cantidad}" min="1" 
                               onchange="actualizarCantidadCarrito(${index}, this.value)">
                        <button class="btn btn-outline-secondary" onclick="cambiarCantidadCarrito(${index}, 1)">+</button>
                    </div>
                </td>
                <td>Q ${subtotal.toFixed(2)}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="eliminarDelCarrito(${index})">🗑️</button>
                </td>
            </tr>`;
        });
        
        carritoItems.innerHTML = html;
        carritoTotal.textContent = total.toFixed(2);
    }
}

// Funciones para manejar cantidades
function cambiarCantidadCarrito(index, cambio) {
    const nuevaCantidad = carrito[index].cantidad + cambio;
    if (nuevaCantidad >= 1) {
        carrito[index].cantidad = nuevaCantidad;
        actualizarCarrito();
    }
}

function actualizarCantidadCarrito(index, nuevaCantidad) {
    const cantidad = parseInt(nuevaCantidad);
    if (cantidad >= 1) {
        carrito[index].cantidad = cantidad;
        actualizarCarrito();
    }
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    actualizarCarrito();
}

function vaciarCarrito() {
    if (confirm('¿Estás seguro de que quieres vaciar el carrito?')) {
        carrito = [];
        actualizarCarrito();
    }
}

// Cargar clientes para el carrito
function cargarClientesCarrito() {
    fetch('../backend/clientes/listar.php')
        .then(r => r.json())
        .then(clientes => {
            const select = document.getElementById('carrito-select-cliente');
            select.innerHTML = '<option value="">Seleccionar cliente...</option>';
            
            clientes.forEach(cliente => {
                const option = document.createElement('option');
                option.value = cliente.id_cliente;
                option.textContent = cliente.nombre;
                select.appendChild(option);
            });
        })
        .catch(err => {
            console.error('Error cargando clientes:', err);
        });
}

// Finalizar orden desde el carrito
function finalizarOrden() {
    const clienteId = document.getElementById('carrito-select-cliente').value;
    const tipoVenta = document.getElementById('carrito-select-tipo-venta').value;
    
    if (!clienteId) {
        alert('Por favor selecciona un cliente');
        return;
    }
    
    if (carrito.length === 0) {
        alert('El carrito está vacío');
        return;
    }
    
    const orden = {
        id_cliente: parseInt(clienteId),
        tipo_venta: tipoVenta,
        items: carrito
    };
    
    console.log('Enviando orden:', orden);
    
    fetch('../backend/ordenes/guardar.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(orden)
    })
    .then(r => r.json())
    .then(resp => {
        if (resp.success) {
            alert('✅ Orden guardada correctamente');
            carrito = [];
            actualizarCarrito();
            const modal = bootstrap.Modal.getInstance(document.getElementById('modalCarrito'));
            modal.hide();
        } else {
            alert('Error: ' + resp.message);
        }
    })
    .catch(err => {
        console.error('Error guardando orden:', err);
        alert('Error al guardar la orden');
    });
}

// Notificación temporal
function mostrarNotificacion(mensaje) {
    const notificacion = document.createElement('div');
    notificacion.className = 'alert alert-success position-fixed';
    notificacion.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notificacion.textContent = mensaje;
    
    document.body.appendChild(notificacion);
    
    setTimeout(() => {
        notificacion.remove();
    }, 2000);
}

// Persistencia del carrito
document.addEventListener('DOMContentLoaded', () => {
    const carritoGuardado = localStorage.getItem('carrito');
    if (carritoGuardado) {
        carrito = JSON.parse(carritoGuardado);
        actualizarCarrito();
    }
    
    // Guardar carrito en localStorage automáticamente
    setInterval(() => {
        localStorage.setItem('carrito', JSON.stringify(carrito));
    }, 1000);
});