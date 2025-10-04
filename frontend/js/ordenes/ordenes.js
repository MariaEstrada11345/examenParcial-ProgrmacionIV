document.addEventListener('DOMContentLoaded', ()=> {
  loadClientesSelect();
  document.getElementById('btn-filter').addEventListener('click', loadOrdenes);
  document.getElementById('btn-clear').addEventListener('click', ()=> {
    document.getElementById('filter-cliente').value = '';
    document.getElementById('filter-from').value = '';
    document.getElementById('filter-to').value = '';
    document.getElementById('filter-tipo').value = '';
    loadOrdenes();
  });
  loadOrdenes();
});

function loadClientesSelect(){
  fetch('../backend/Clientes/listar.php').then(r=>r.json()).then(data=>{
    const sel = document.getElementById('filter-cliente');
    sel.innerHTML = '<option value="">Todos los clientes</option>';
    data.forEach(c=>{
      const opt = document.createElement('option'); opt.value = c.id_cliente; opt.textContent = c.nombre; sel.appendChild(opt);
    });
  });
}

function loadOrdenes(){
  const cliente = document.getElementById('filter-cliente').value;
  const from = document.getElementById('filter-from').value;
  const to = document.getElementById('filter-to').value;
  const tipo = document.getElementById('filter-tipo').value;
  const params = new URLSearchParams();
  if (cliente) params.append('cliente', cliente);
  if (from) params.append('date_from', from);
  if (to) params.append('date_to', to);
  if (tipo) params.append('tipo', tipo);
  fetch('../backend/ordenes/listar.php?'+params.toString()).then(r=>r.json()).then(data=>{
    const tb = document.getElementById('ordenes-tbody'); tb.innerHTML = '';
    data.forEach(o=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${o.id_orden}</td><td>${o.fecha}</td><td>${o.cliente}</td><td>${o.tipo_venta}</td><td>Q ${parseFloat(o.total).toFixed(2)}</td>
      <td><button class="btn btn-sm btn-outline-primary btn-detalle" data-id="${o.id_orden}">Detalle</button></td>`;
      tb.appendChild(tr);
    });
  });
}

document.addEventListener('click', (e)=>{
  if (e.target && e.target.matches('.btn-detalle')) {
    const id = e.target.dataset.id;
    fetch('../backend/ordenes/detalles.php?id='+encodeURIComponent(id)).then(r=>r.json()).then(resp=>{
      if (!resp.success) { alert('Error al obtener detalle'); return; }
      const container = document.getElementById('detalle-items');
      container.innerHTML = '<ul class="list-group">' + resp.items.map(it=>`<li class="list-group-item d-flex justify-content-between align-items-center">${it.nombre} <span>Q ${parseFloat(it.subtotal).toFixed(2)} (x${it.cantidad})</span></li>`).join('') + '</ul>';
      const modal = new bootstrap.Modal(document.getElementById('modalDetalle'));
      modal.show();
    });
  }
});