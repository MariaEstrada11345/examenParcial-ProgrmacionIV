let servicioEditandoId = null;
let modalServicio = null;

function loadServicios() {
  fetch('../backend/servicios/listar.php') // Cambiado a minúsculas
    .then(r => {
      if (!r.ok) throw new Error('Error en la respuesta del servidor');
      return r.json();
    })
    .then(data => {
      const container = document.getElementById('servicios-container');
      container.innerHTML = '';
      
      if (data.length === 0) {
        container.innerHTML = `
          <div class="col-12">
            <div class="alert alert-info">
              No hay servicios registrados. Agrega el primero haciendo clic en "Agregar Servicio".
            </div>
          </div>`;
        return;
      }
      
      data.forEach(servicio => {
        const card = document.createElement('div');
        card.className = 'col-md-6 col-lg-4';
        card.innerHTML = `
          <div class="card h-100 shadow-sm">
            <div class="card-body">
              <h5 class="card-title text-primary">${servicio.nombre}</h5>
              <p class="card-text">${servicio.descripcion || 'Sin descripción'}</p>
              <p class="card-text"><strong class="text-success">Precio: Q ${parseFloat(servicio.precio).toFixed(2)}</strong></p>
              <div class="d-flex gap-2 mt-3">
                <button class="btn btn-primary btn-sm" onclick="seleccionarServicio(${servicio.id_servicio}, '${servicio.nombre}', ${servicio.precio})">Seleccionar</button>
                <button class="btn btn-warning btn-sm btn-editar" data-id="${servicio.id_servicio}">✏️ Editar</button>
                <button class="btn btn-danger btn-sm btn-baja" data-id="${servicio.id_servicio}">🗑️ Eliminar</button>
              </div>
            </div>
          </div>`;
        container.appendChild(card);
      });
    })
    .catch(err => {
      console.error('Error cargando servicios:', err);
      const container = document.getElementById('servicios-container');
      if (container) container.innerHTML = '<div class="col-12"><div class="alert alert-danger">Error cargando servicios: ' + err.message + '</div></div>';
    });
}

// Función para abrir modal de edición
function abrirEditarServicio(id) {
  servicioEditandoId = id;
  
  // Cargar datos del servicio
  fetch(`../backend/servicios/obtener.php?id=${id}`) // Cambiado a minúsculas
    .then(r => {
      if (!r.ok) throw new Error('Error al cargar servicio');
      return r.json();
    })
    .then(servicio => {
      // Llenar el formulario con los datos
      document.getElementById('servicio-id').value = servicio.id_servicio;
      document.getElementById('nombre').value = servicio.nombre;
      document.getElementById('descripcion').value = servicio.descripcion || '';
      document.getElementById('precio').value = servicio.precio;
      
      // Cambiar título del modal
      document.getElementById('modalServicioLabel').textContent = 'Editar Servicio';
      document.getElementById('btn-baja-modal').style.display = 'inline-block';
      
      // Mostrar modal
      if (!modalServicio) {
        modalServicio = new bootstrap.Modal(document.getElementById('modalServicio'));
      }
      modalServicio.show();
    })
    .catch(err => {
      console.error('Error cargando servicio:', err);
      alert('Error al cargar el servicio: ' + err.message);
    });
}

// Función para abrir modal para nuevo servicio
function abrirNuevoServicio() {
  servicioEditandoId = null;
  document.getElementById('modalServicioLabel').textContent = 'Agregar Servicio';
  document.getElementById('form-servicio').reset();
  document.getElementById('servicio-id').value = '';
  document.getElementById('btn-baja-modal').style.display = 'none';
  
  if (!modalServicio) {
    modalServicio = new bootstrap.Modal(document.getElementById('modalServicio'));
  }
  modalServicio.show();
}

document.addEventListener('click', (e) => {
  // Editar servicio
  if (e.target && e.target.matches('.btn-editar')) {
    const id = parseInt(e.target.dataset.id);
    abrirEditarServicio(id);
  }

  // Dar de baja (eliminar)
  if (e.target && e.target.matches('.btn-baja')) {
    if (!confirm('¿Estás seguro de que deseas eliminar este servicio?')) return;
    const id = parseInt(e.target.dataset.id);
    fetch('../backend/servicios/eliminar.php', { // Cambiado a eliminar.php
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ id_servicio: id }) // Cambiado a id_servicio
    })
    .then(r => {
      if (!r.ok) throw new Error('Error en la respuesta del servidor');
      return r.json();
    })
    .then(resp => {
      alert(resp.message);
      if (resp.success) loadServicios();
    })
    .catch(err => { 
      console.error('Error eliminando servicio:', err); 
      alert('Error al eliminar servicio: ' + err.message); 
    });
  }
});

function seleccionarServicio(id, nombre, precio) {
    agregarAlCarrito('servicio', id, nombre, precio);
}

document.addEventListener('DOMContentLoaded', () => {
  // Configurar el formulario
  const form = document.getElementById('form-servicio');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const id = document.getElementById('servicio-id').value;
      const payload = {
        nombre: document.getElementById('nombre').value,
        descripcion: document.getElementById('descripcion').value,
        precio: parseFloat(document.getElementById('precio').value)
      };
      
      // Validaciones
      if (!payload.nombre.trim()) {
        alert('El nombre es requerido');
        return;
      }
      
      if (!payload.precio || payload.precio <= 0) {
        alert('El precio debe ser mayor a 0');
        return;
      }
      
      // Si hay ID, es edición
      if (id) {
        payload.id_servicio = parseInt(id);
      }
      
      console.log('Enviando datos:', payload);
      
      const url = id ? '../backend/servicios/editar.php' : '../backend/servicios/guardar.php';
      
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
        console.log('Respuesta:', resp);
        alert(resp.message);
        if (resp.success) {
          form.reset();
          if (modalServicio) {
            modalServicio.hide();
          }
          loadServicios();
        }
      })
      .catch(err => { 
        console.error(err); 
        alert('Error guardando servicio: ' + err.message); 
      });
    });
  }
  
  // Configurar botón de dar de baja en el modal
  const btnBajaModal = document.getElementById('btn-baja-modal');
  if (btnBajaModal) {
    btnBajaModal.addEventListener('click', function() {
      const id = document.getElementById('servicio-id').value;
      if (id && confirm('¿Estás seguro de que deseas eliminar este servicio?')) {
        fetch('../backend/servicios/eliminar.php', { // Cambiado a eliminar.php
          method: 'POST',
          headers: {'Content-Type':'application/json'},
          body: JSON.stringify({ id_servicio: parseInt(id) }) // Cambiado a id_servicio
        })
        .then(r => {
          if (!r.ok) throw new Error('Error en la respuesta del servidor');
          return r.json();
        })
        .then(resp => {
          alert(resp.message);
          if (resp.success) {
            if (modalServicio) {
              modalServicio.hide();
            }
            loadServicios();
          }
        })
        .catch(err => { 
          console.error(err); 
          alert('Error al eliminar servicio: ' + err.message); 
        });
      }
    });
  }
  
  // Configurar evento cuando se cierra el modal
  const modalElement = document.getElementById('modalServicio');
  if (modalElement) {
    modalElement.addEventListener('hidden.bs.modal', function () {
      document.getElementById('servicio-id').value = '';
      document.getElementById('btn-baja-modal').style.display = 'none';
    });
  }
  
  // Cargar servicios al inicio
  loadServicios();
});