// =====================
// MAIN.JS - SISTEMA CARWASH
// =====================

// =====================
// CLIENTES
// =====================
function listarClientes(){
    $.getJSON('../backend/clientes/listar.php', function(res){
        let tbody = $('#tablaClientes tbody');
        tbody.empty();
        res.data.forEach(c => {
            tbody.append(`<tr>
                <td>${c.nombre}</td>
                <td>${c.telefono||''}</td>
                <td>${c.direccion||''}</td>
                <td>${c.correo||''}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarCliente(${c.id_cliente})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarCliente(${c.id_cliente})">Eliminar</button>
                </td>
            </tr>`);
        });
    });
}

function editarCliente(id){
    $.getJSON(`../backend/clientes/obtener.php?id=${id}`, function(res){
        if(res.status){
            $('#id_cliente').val(res.data.id_cliente);
            $('#nombre').val(res.data.nombre);
            $('#telefono').val(res.data.telefono);
            $('#direccion').val(res.data.direccion);
            $('#correo').val(res.data.correo);
        } else alert(res.message);
    });
}

function eliminarCliente(id){
    if(confirm('¿Seguro de eliminar este cliente?')){
        $.post('../backend/clientes/eliminar.php', {id_cliente:id}, function(res){
            alert(res.message);
            listarClientes();
        }, 'json');
    }
}

// =====================
// PRODUCTOS
// =====================
function listarProductos(){
    $.getJSON('../backend/productos/listar.php', function(res){
        let tbody = $('#tablaProductos tbody');
        tbody.empty();
        res.data.forEach(p => {
            tbody.append(`<tr>
                <td>${p.nombre}</td>
                <td>${p.descripcion||''}</td>
                <td>${p.precio}</td>
                <td>${p.stock}</td>
                <td>${p.ruta_imagen ? '<img src="../'+p.ruta_imagen+'" width="50">' : ''}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarProducto(${p.id_producto})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarProducto(${p.id_producto})">Eliminar</button>
                </td>
            </tr>`);
        });
    });
}

function editarProducto(id){
    $.getJSON(`../backend/productos/obtener.php?id=${id}`, function(res){
        if(res.status){
            $('#id_producto').val(res.data.id_producto);
            $('#nombre').val(res.data.nombre);
            $('#descripcion').val(res.data.descripcion);
            $('#precio').val(res.data.precio);
            $('#stock').val(res.data.stock);
        } else alert(res.message);
    });
}

function eliminarProducto(id){
    if(confirm('¿Seguro de eliminar este producto?')){
        $.post('../backend/productos/eliminar.php', {id_producto:id}, function(res){
            alert(res.message);
            listarProductos();
        }, 'json');
    }
}

// =====================
// SERVICIOS
// =====================
function listarServicios(){
    $.getJSON('../backend/servicios/listar.php', function(res){
        let tbody = $('#tablaServicios tbody');
        tbody.empty();
        res.data.forEach(s=>{
            tbody.append(`<tr>
                <td>${s.nombre}</td>
                <td>${s.descripcion||''}</td>
                <td>${s.precio}</td>
                <td>${s.disponible_local?'Sí':'No'}</td>
                <td>${s.disponible_domicilio?'Sí':'No'}</td>
                <td>
                    <button class="btn btn-sm btn-warning" onclick="editarServicio(${s.id_servicio})">Editar</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarServicio(${s.id_servicio})">Eliminar</button>
                </td>
            </tr>`);
        });
    });
}

function editarServicio(id){
    $.getJSON(`../backend/servicios/obtener.php?id=${id}`, function(res){
        if(res.status){
            $('#id_servicio').val(res.data.id_servicio);
            $('#nombre').val(res.data.nombre);
            $('#descripcion').val(res.data.descripcion);
            $('#precio').val(res.data.precio);
            $('#disponible_local').prop('checked', res.data.disponible_local==1);
            $('#disponible_domicilio').prop('checked', res.data.disponible_domicilio==1);
        } else alert(res.message);
    });
}

function eliminarServicio(id){
    if(confirm('¿Seguro de eliminar este servicio?')){
        $.post('../backend/servicios/eliminar.php', {id_servicio:id}, function(res){
            alert(res.message);
            listarServicios();
        }, 'json');
    }
}

// =====================
// ORDENES / VENTAS
// =====================
let orden = [];

function listarOrdenes(){
    $.getJSON('../backend/ordenes/listar.php', function(res){
        let tbody = $('#tablaOrdenes tbody');
        tbody.empty();
        res.data.forEach(o=>{
            let items = o.detalles.map(d => `${d.cantidad} x ${d.nombre}`).join('<br>');
            tbody.append(`<tr>
                <td>${o.cliente}</td>
                <td>${o.tipo}</td>
                <td>${items}</td>
                <td>${o.total}</td>
            </tr>`);
        });
    });
}

function agregarItemAOrden(tipo, id, nombre, precio, cantidad){
    orden.push({tipo, id, nombre, precio, cantidad});
    actualizarTablaOrden();
}

function actualizarTablaOrden(){
    let tbody = $('#ordenItems tbody');
    tbody.empty();
    let total = 0;
    orden.forEach((item, idx)=>{
        total += item.precio * item.cantidad;
        tbody.append(`<tr>
            <td>${item.nombre}</td>
            <td>${item.cantidad}</td>
            <td>${item.precio}</td>
            <td>${item.precio*item.cantidad}</td>
            <td><button class="btn btn-sm btn-danger" onclick="eliminarItem(${idx})">Eliminar</button></td>
        </tr>`);
    });
    $('#totalOrden').text(total.toFixed(2));
}

function eliminarItem(idx){
    orden.splice(idx,1);
    actualizarTablaOrden();
}

function guardarOrden(){
    let cliente = $('#selectCliente').val();
    let tipo = $('input[name="tipoVenta"]:checked').val();
    $.post('../backend/ordenes/guardar.php', {cliente, tipo, detalles: JSON.stringify(orden)}, function(res){
        alert(res.message);
        orden = [];
        actualizarTablaOrden();
        listarOrdenes();
    }, 'json');
}

// =====================
// DOCUMENT READY
// =====================
$(document).ready(function(){
    if($('#tablaClientes').length) listarClientes();
    if($('#formCliente').length){
        $('#formCliente').submit(function(e){
            e.preventDefault();
            let id = $('#id_cliente').val();
            let data = {
                id_cliente: id,
                nombre: $('#nombre').val(),
                telefono: $('#telefono').val(),
                direccion: $('#direccion').val(),
                correo: $('#correo').val()
            };
            let url = id ? '../backend/clientes/editar.php' : '../backend/clientes/guardar.php';
            $.post(url, data, function(res){ alert(res.message); $('#formCliente')[0].reset(); listarClientes(); }, 'json');
        });
        $('#btnLimpiar').click(()=>$('#formCliente')[0].reset());
    }

    if($('#tablaProductos').length) listarProductos();
    if($('#formProducto').length){
        $('#formProducto').submit(function(e){
            e.preventDefault();
            let formData = new FormData();
            formData.append('id_producto', $('#id_producto').val());
            formData.append('nombre', $('#nombre').val());
            formData.append('descripcion', $('#descripcion').val());
            formData.append('precio', $('#precio').val());
            formData.append('stock', $('#stock').val());
            if($('#imagen')[0].files[0]) formData.append('imagen', $('#imagen')[0].files[0]);
            let url = $('#id_producto').val() ? '../backend/productos/editar.php' : '../backend/productos/guardar.php';
            $.ajax({url, type:'POST', data:formData, contentType:false, processData:false, dataType:'json', success:function(res){alert(res.message);$('#formProducto')[0].reset();listarProductos();}});
        });
        $('#btnLimpiar').click(()=>$('#formProducto')[0].reset());
    }

    if($('#tablaServicios').length) listarServicios();
    if($('#formServicio').length){
        $('#formServicio').submit(function(e){
            e.preventDefault();
            let data = {
                id_servicio: $('#id_servicio').val(),
                nombre: $('#nombre').val(),
                descripcion: $('#descripcion').val(),
                precio: $('#precio').val(),
                disponible_local: $('#disponible_local').is(':checked')?1:0,
                disponible_domicilio: $('#disponible_domicilio').is(':checked')?1:0
            };
            let url = $('#id_servicio').val() ? '../backend/servicios/editar.php' : '../backend/servicios/guardar.php';
            $.post(url, data, function(res){ alert(res.message); $('#formServicio')[0].reset(); listarServicios(); }, 'json');
        });
        $('#btnLimpiar').click(()=>$('#formServicio')[0].reset());
    }

    if($('#formOrden').length){
        $('#btnGuardarOrden').click(function(e){
            e.preventDefault();
            guardarOrden();
        });
    }
});
