document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-cliente-inner');
  const tbody = document.getElementById('clientes-tbody');
  let clienteEditando = null;

  // Cargar clientes desde backend
  function cargarClientes() {
    fetch('../backend/clientes/listar.php')
      .then(r => {
        if (!r.ok) throw new Error('Error en la respuesta del servidor');
        return r.json();
      })
      .then(clientes => {
        console.log("Clientes cargados:", clientes);
        tbody.innerHTML = '';
        clientes.forEach(c => agregarFilaCliente(c));
      })
      .catch(err => {
        console.error("Error cargando clientes:", err);
        alert("Error al cargar clientes: " + err.message);
      });
  }

  // Agregar fila a la tabla
  function agregarFilaCliente(cliente) {
    const tr = document.createElement('tr');
    tr.dataset.id = cliente.id_cliente; // Cambiado a id_cliente
    tr.innerHTML = `
      <td>${cliente.nombre}</td>
      <td>${cliente.telefono || ''}</td>
      <td>${cliente.direccion || ''}</td>
      <td>${cliente.correo || ''}</td>
      <td class="text-center">
        <button class="btn btn-sm btn-warning me-1 btn-editar">✏ Editar</button>
        <button class="btn btn-sm btn-danger btn-eliminar">🗑 Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  }

  // Eventos en tabla
  tbody.addEventListener('click', (e) => {
    const tr = e.target.closest('tr');
    if (!tr) return;
    
    const id = tr.dataset.id;

    // Editar cliente
    if (e.target.classList.contains('btn-editar')) {
      clienteEditando = id;
      document.getElementById('cli-id').value = id;
      document.getElementById('cli-nombre').value = tr.children[0].innerText;
      document.getElementById('cli-telefono').value = tr.children[1].innerText;
      document.getElementById('cli-direccion').value = tr.children[2].innerText;
      document.getElementById('cli-correo').value = tr.children[3].innerText;

      // Cambiar título del modal
      document.getElementById('modalClienteLabel').textContent = 'Editar Cliente';
      
      const modal = new bootstrap.Modal(document.getElementById('modalCliente'));
      modal.show();
    }

    // Eliminar cliente
    if (e.target.classList.contains('btn-eliminar')) {
      if (!confirm("¿Seguro que deseas eliminar este cliente?")) return;
      
      const payload = {
        id_cliente: parseInt(id) // Cambiado a id_cliente
      };
      
      fetch('../backend/clientes/eliminar.php', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(payload)
      })
      .then(r => {
        if (!r.ok) throw new Error('Error en la respuesta del servidor');
        return r.json();
      })
      .then(resp => {
        if (resp.success) {
          tr.remove();
          alert('Cliente eliminado correctamente');
        } else {
          alert(resp.message || "Error al eliminar");
        }
      })
      .catch(err => {
        console.error(err);
        alert("Error en la conexión: " + err.message);
      });
    }
  });

  // Guardar cliente
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const id = document.getElementById('cli-id').value;
    const payload = {
      nombre: document.getElementById('cli-nombre').value.trim(),
      telefono: document.getElementById('cli-telefono').value.trim() || null,
      direccion: document.getElementById('cli-direccion').value.trim() || null,
      correo: document.getElementById('cli-correo').value.trim() || null
    };

    // Validación
    if (!payload.nombre) {
      alert('El nombre es requerido');
      return;
    }

    // Si hay ID, es edición
    if (id) {
      payload.id_cliente = parseInt(id); // Cambiado a id_cliente
    }

    console.log("Enviando datos:", payload);

    const url = id 
      ? '../backend/clientes/editar.php' 
      : '../backend/clientes/guardar.php';

    fetch(url, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    })
    .then(r => {
      if (!r.ok) throw new Error('Error en la respuesta del servidor');
      return r.json();
    })
    .then(resp => {
      console.log("Respuesta:", resp);
      if (resp.success) {
        cargarClientes(); // refrescar tabla
        form.reset();
        document.getElementById('cli-id').value = '';
        clienteEditando = null;
        
        // Cambiar título de vuelta a "Agregar"
        document.getElementById('modalClienteLabel').textContent = 'Agregar Cliente';
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('modalCliente'));
        modal.hide();
        
        alert(id ? 'Cliente actualizado correctamente' : 'Cliente guardado correctamente');
      } else {
        alert(resp.message || "Error al guardar cliente");
      }
    })
    .catch(err => {
      console.error("Error:", err);
      alert("Error en la conexión: " + err.message);
    });
  });

  // Resetear modal cuando se cierra
  document.getElementById('modalCliente').addEventListener('hidden.bs.modal', () => {
    document.getElementById('cli-id').value = '';
    document.getElementById('modalClienteLabel').textContent = 'Agregar Cliente';
  });

  cargarClientes();
});