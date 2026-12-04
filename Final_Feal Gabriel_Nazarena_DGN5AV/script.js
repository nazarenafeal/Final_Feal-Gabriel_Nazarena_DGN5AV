const carruselGrid = document.getElementById('carrusel-grid');

if (carruselGrid) {
    const tarjetas = document.querySelectorAll('.tarjeta-producto');
    const btnIzq = document.getElementById('flecha-izq');
    const btnDer = document.getElementById('flecha-der');
    let inicio = 0;

    function mostrarProductos() {
        tarjetas.forEach((tarjeta, index) => {
            if (index >= inicio && index < inicio + 3) {
                tarjeta.classList.remove('oculto');
            } else {
                tarjeta.classList.add('oculto');
            }
        });
    }

    btnDer.addEventListener('click', () => {
        if (inicio + 3 < tarjetas.length) {
            inicio++;
        } else {
            inicio = 0;
        }
        mostrarProductos();
    });

    btnIzq.addEventListener('click', () => {
        if (inicio > 0) {
            inicio--;
        } else {
            inicio = tarjetas.length - 3;
        }
        mostrarProductos();
    });

    const botonesAgregar = document.querySelectorAll('.botón-producto');
    botonesAgregar.forEach(boton => {
        boton.addEventListener('click', () => {
            const tarjeta = boton.parentElement;
            const nombre = tarjeta.querySelector('h3').textContent;
            const precioTexto = tarjeta.querySelector('.precio').textContent;
            const precio = parseInt(precioTexto.replace('$', '').replace(/\./g, ''));
            const imagen = tarjeta.querySelector('img').getAttribute('src');

            let carrito = JSON.parse(localStorage.getItem('carritoLolla')) || [];
            const existente = carrito.find(item => item.nombre === nombre);

            if (existente) {
                existente.cantidad++;
                existente.imagen = imagen;
                existente.precio = precio;
            } else {
                carrito.push({ nombre, precio, imagen, cantidad: 1 });
            }

            localStorage.setItem('carritoLolla', JSON.stringify(carrito));
        });
    });
}

const listaCarrito = document.getElementById('lista-carrito');

if (listaCarrito) {
    const mensajeVacio = document.getElementById('mensaje-vacio');
    const totalCarrito = document.getElementById('total-carrito');
    const btnIniciarCompra = document.getElementById('btn-iniciar-compra');

    let carrito = JSON.parse(localStorage.getItem('carritoLolla'));
    if (carrito === null) {
        carrito = [{ nombre: 'Remera "Paz"', precio: 70000, imagen: 'merch1.jfif', cantidad: 1 }];
        localStorage.setItem('carritoLolla', JSON.stringify(carrito));
    }

    function renderizarCarrito() {
        listaCarrito.innerHTML = '';

        if (carrito.length === 0) {
            mensajeVacio.classList.remove('oculto');
            btnIniciarCompra.classList.add('oculto');
            totalCarrito.textContent = '$0';
            return;
        }

        mensajeVacio.classList.add('oculto');
        btnIniciarCompra.classList.remove('oculto');

        let total = 0;

        carrito.forEach((producto, index) => {
            const subtotal = producto.precio * producto.cantidad;
            total += subtotal;

            const caja = document.createElement('div');
            caja.className = 'caja-carrito';
            caja.style.marginBottom = '15px';
            caja.innerHTML = `
                <img src="${producto.imagen}" alt="${producto.nombre}">
                <div class="detalle-carrito">
                    <h3>${producto.nombre}</h3>
                    <div class="cantidad-carrito">
                        <button type="button" class="btn-cant" onclick="cambiarCantidad(${index}, -1)">&lt;</button>
                        <strong>${producto.cantidad}</strong>
                        <button type="button" class="btn-cant" onclick="cambiarCantidad(${index}, 1)">&gt;</button>
                    </div>
                </div>
                <div class="acciones-carrito">
                    <button type="button" class="icono-borrar" onclick="eliminarProducto(${index})">&#128465;</button>
                    <p class="precio-carrito">$${subtotal.toLocaleString('es-AR')}</p>
                </div>
            `;
            listaCarrito.appendChild(caja);
        });

        totalCarrito.textContent = '$' + total.toLocaleString('es-AR');
    }

    window.cambiarCantidad = function(index, delta) {
        if (carrito[index].cantidad + delta >= 1) {
            carrito[index].cantidad += delta;
            localStorage.setItem('carritoLolla', JSON.stringify(carrito));
            renderizarCarrito();
        }
    };

    window.eliminarProducto = function(index) {
        carrito.splice(index, 1);
        localStorage.setItem('carritoLolla', JSON.stringify(carrito));
        renderizarCarrito();
    };

    renderizarCarrito();
}

const itemsResumen = document.getElementById('items-resumen');

if (itemsResumen) {
    const totalResumen = document.getElementById('total-resumen');
    const btnConfirmar = document.getElementById('btn-confirmar-pedido');

    let carrito = JSON.parse(localStorage.getItem('carritoLolla'));
    if (!carrito || carrito.length === 0) {
        carrito = [{ nombre: 'Remera "Paz"', precio: 70000, imagen: 'merch1.jfif', cantidad: 1 }];
    }

    let total = 0;
    carrito.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;

        const fila = document.createElement('div');
        fila.className = 'fila-resumen';
        fila.innerHTML = `
            <span>${producto.nombre} x${producto.cantidad}</span>
            <strong>$${subtotal.toLocaleString('es-AR')}</strong>
        `;
        itemsResumen.appendChild(fila);
    });

    totalResumen.textContent = '$' + total.toLocaleString('es-AR');

    btnConfirmar.addEventListener('click', () => {
        let historial = JSON.parse(localStorage.getItem('historialLolla')) || [];

        if (historial.length > 0 && !historial[0].productos) {
            historial = [{
                numero: 1,
                fecha: 'Fecha no disponible',
                productos: historial,
                total: historial.reduce((suma, producto) => suma + producto.precio * producto.cantidad, 0)
            }];
        }

        const numeroPedido = historial.length + 1;
        const pedido = {
            numero: numeroPedido,
            fecha: new Date().toLocaleDateString('es-AR'),
            productos: carrito,
            total: total,
            estado: 'En camino'
        };

        localStorage.setItem('ultimoPedidoLolla', JSON.stringify(pedido));
        historial.unshift(pedido);
        localStorage.setItem('historialLolla', JSON.stringify(historial));
        localStorage.removeItem('carritoLolla');
    });
}

const itemsConfirmacion = document.getElementById('items-confirmacion');

if (itemsConfirmacion) {
    const totalConfirmacion = document.getElementById('total-confirmacion');

    let pedido = JSON.parse(localStorage.getItem('ultimoPedidoLolla'));
    let productos = pedido && pedido.productos ? pedido.productos : pedido;

    if (!productos || productos.length === 0) {
        productos = [{ nombre: 'Remera "Paz"', precio: 70000, cantidad: 1 }];
    }

    let total = 0;
    productos.forEach(producto => {
        const subtotal = producto.precio * producto.cantidad;
        total += subtotal;

        const fila = document.createElement('div');
        fila.className = 'fila-resumen';
        fila.innerHTML = `
            <span>${producto.nombre} x${producto.cantidad}</span>
            <strong>$${subtotal.toLocaleString('es-AR')}</strong>
        `;
        itemsConfirmacion.appendChild(fila);
    });

    totalConfirmacion.textContent = '$' + total.toLocaleString('es-AR');
}

const listaHistorial = document.getElementById('lista-historial');

if (listaHistorial) {
    let historial = JSON.parse(localStorage.getItem('historialLolla')) || [];
    const historialVacio = document.getElementById('historial-vacio');

    if (historial.length === 0) {
        historial = [
            {
                numero: 1048,
                fecha: '02/12/2026',
                productos: [{ nombre: 'Remera "Paz"', precio: 70000, imagen: 'merch1.jfif', cantidad: 1 }],
                total: 70000,
                estado: 'En camino'
            },
            {
                numero: 1047,
                fecha: '28/11/2026',
                productos: [{ nombre: 'Musculosa "Tie-Dye"', precio: 65000, imagen: 'musculosa.webp', cantidad: 1 }],
                total: 65000,
                estado: 'Entregado'
            },
            {
                numero: 1046,
                fecha: '24/11/2026',
                productos: [{ nombre: 'Gorra "Lolla 2020"', precio: 45000, imagen: 'merch-5.jfif', cantidad: 1 }],
                total: 45000,
                estado: 'Entregado'
            }
        ];
        localStorage.setItem('historialLolla', JSON.stringify(historial));
    }

    if (historialVacio) {
        historialVacio.classList.add('oculto');
    }

    historial.forEach(pedido => {
        const productos = pedido.productos ? pedido.productos : [pedido];
        const primerProducto = productos[0];
        const caja = document.createElement('div');
        caja.className = 'caja-historial';

        let detalle = '';
        productos.forEach(producto => {
            const subtotal = producto.precio * producto.cantidad;
            detalle += `<p>${producto.nombre} x${producto.cantidad} - $${subtotal.toLocaleString('es-AR')}</p>`;
        });

        const estado = pedido.estado || 'En camino';
        caja.innerHTML = `
            <img src="${primerProducto.imagen || 'merch1.jfif'}" alt="${primerProducto.nombre || 'Producto de Lollapalooza'}">
            <div class="detalle-historial">
                <h3>Pedido #${pedido.numero || 1}</h3>
                <p>Fecha: ${pedido.fecha || 'Fecha no disponible'}</p>
                ${detalle}
                <p>Total: $${(pedido.total || productos.reduce((suma, producto) => suma + producto.precio * producto.cantidad, 0)).toLocaleString('es-AR')}</p>
                <p class="estado-pedido ${estado === 'Entregado' ? 'entregado' : 'en-camino'}">${estado}</p>
            </div>
        `;
        listaHistorial.appendChild(caja);
    });
}

// Contador regresivo basado en el ejemplo adjunto
const fechaLimite = new Date("Mar 12, 2027 00:00:00").getTime();

const x = setInterval(function() {
    const ahora = new Date().getTime();
    const diferencia = fechaLimite - ahora;

    const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));
    const horas = Math.floor((diferencia % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutos = Math.floor((diferencia % (1000 * 60 * 60)) / (1000 * 60));
    const segundos = Math.floor((diferencia % (1000 * 60)) / 1000);

    const contador = document.getElementById("countdown");
    if (contador) {
        contador.innerHTML = dias + "d " + horas + "h " + minutos + "m " + segundos + "s ";
    }

    if (diferencia < 0) {
        clearInterval(x);
        if (contador) {
            contador.innerHTML = "¡El tiempo ha expirado!";
        }
    }
}, 1000);
