/**
 * Vista Devoluciones (RF-006): registra la devolución de un préstamo activo.
 * Consume GET /api/prestamos y PUT /api/prestamos/:id/devolucion.
 * La API calcula los días de retraso, la multa y la sanción (RN-05) y avisa
 * a la primera reserva en cola (RN-08).
 */
const VistaDevoluciones = (function () {
    const U = Utilidades;
    let contenedorVista = null;
    let prestamosActivos = [];

    function filaActivo(prestamo) {
        const vencido = new Date(prestamo.fechaLimite) < new Date();
        return (
            '<tr><td>' +
            U.escapar(prestamo.usuario.nombre + ' ' + prestamo.usuario.apellido) +
            '</td>' +
            '<td>' +
            U.escapar(prestamo.libro.titulo) +
            '</td>' +
            '<td' +
            (vencido ? ' class="text-danger fw-semibold"' : '') +
            '>' +
            U.formatearFecha(prestamo.fechaLimite) +
            '</td>' +
            '<td>' +
            U.etiquetaEstado(prestamo.estado) +
            '</td>' +
            '<td><button class="btn btn-sm botonPrincipal" data-seleccionar="' +
            prestamo._id +
            '">Registrar devolución</button></td></tr>'
        );
    }

    function filaDevuelto(prestamo) {
        return (
            '<tr><td>' +
            U.escapar(prestamo.usuario.nombre + ' ' + prestamo.usuario.apellido) +
            '</td>' +
            '<td>' +
            U.escapar(prestamo.libro.titulo) +
            '</td><td>' +
            U.formatearFecha(prestamo.fechaDevolucion) +
            '</td>' +
            '<td>' +
            (prestamo.diasRetraso || 0) +
            '</td><td>' +
            U.formatearPesos(prestamo.multa) +
            '</td></tr>'
        );
    }

    /**
     * Muestra el formulario de confirmación para el préstamo elegido.
     */
    function seleccionarPrestamo(idPrestamo) {
        const prestamo = prestamosActivos.find((p) => p._id === idPrestamo);
        if (!prestamo) {
            return;
        }
        const zona = document.getElementById('zonaDevolucion');
        zona.innerHTML =
            '<div class="panel-card"><h5>Registrar devolución</h5>' +
            '<p class="mb-3"><strong>' +
            U.escapar(prestamo.usuario.nombre + ' ' + prestamo.usuario.apellido) +
            '</strong> · ' +
            U.escapar(prestamo.libro.titulo) +
            '<br><small class="text-muted">Prestado el ' +
            U.formatearFecha(prestamo.fechaPrestamo) +
            ' · fecha límite ' +
            U.formatearFecha(prestamo.fechaLimite) +
            '</small></p>' +
            '<form id="formDevolucion"><label class="form-label">Observaciones</label>' +
            '<textarea class="form-control" name="observaciones" maxlength="300" rows="2" placeholder="Estado ' +
            'del libro, novedades..."></textarea>' +
            '<div class="mt-3"><button type="submit" class="btn botonPrincipal"><i class="bi bi-check-lg"></i> ' +
            'Confirmar devolución</button> ' +
            '<button type="button" class="btn btn-outline-secondary" ' +
            'id="cancelarDevolucion">Cancelar</button></div></form></div>';

        document.getElementById('cancelarDevolucion').addEventListener('click', () => {
            zona.innerHTML = '';
        });
        document.getElementById('formDevolucion').addEventListener('submit', async (evento) => {
            evento.preventDefault();
            const observaciones = evento.target.observaciones.value.trim();
            try {
                const respuesta = await Api.put(
                    '/prestamos/' + prestamo._id + '/devolucion',
                    observaciones ? { observaciones } : {}
                );
                U.notificar(
                    respuesta.mensaje +
                        (respuesta.datos.reservaNotificada ? ' · Se notificó la siguiente reserva.' : '')
                );
                await mostrar(contenedorVista);
            } catch (error) {
                U.notificarError(error);
            }
        });
        zona.scrollIntoView({ behavior: 'smooth' });
    }

    async function mostrar(contenedor) {
        contenedorVista = contenedor;
        const respuesta = await Api.get('/prestamos');
        prestamosActivos = respuesta.datos.filter((p) => p.estado !== 'Devuelto');
        const devueltos = respuesta.datos.filter((p) => p.estado === 'Devuelto').slice(0, 10);

        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-arrow-return-left"></i> Devoluciones</h2></div>' +
            '<div id="zonaDevolucion"></div>' +
            '<div class="panel-card"><h5>Préstamos pendientes por devolver</h5><div class="filtros-tabla">' +
            '<input type="search" class="form-control panel-busqueda" id="buscarPrestamo" placeholder="Buscar ' +
            'por usuario o libro"></div>' +
            '<div class="table-responsive"><table ' +
            'class="table"><thead><tr><th>Usuario</th><th>Libro</th><th>Fecha límite</th>' +
            '<th>Estado</th><th>Acción</th></tr></thead><tbody id="cuerpoActivos"></tbody></table></div></div>' +
            '<div class="panel-card"><h5>Últimas devoluciones</h5><div class="table-responsive"><table ' +
            'class="table"><thead><tr>' +
            '<th>Usuario</th><th>Libro</th><th>Devuelto</th><th>Días retraso</th><th>Multa</th></tr></thead><tbody>' +
            (devueltos.length
                ? devueltos.map(filaDevuelto).join('')
                : '<tr><td colspan="5" class="texto-vacio">Aún no hay devoluciones</td></tr>') +
            '</tbody></table></div></div>';

        pintarActivos('');
        document
            .getElementById('buscarPrestamo')
            .addEventListener('input', (evento) => pintarActivos(evento.target.value));

        // Si se llegó desde el botón "Devolver" de la vista Préstamos, abre ese préstamo
        const pendiente = sessionStorage.getItem('prestamoADevolver');
        if (pendiente) {
            sessionStorage.removeItem('prestamoADevolver');
            seleccionarPrestamo(pendiente);
        }
    }

    /**
     * Pinta la tabla de préstamos activos aplicando el texto de búsqueda.
     */
    function pintarActivos(texto) {
        const filtro = texto.trim().toLowerCase();
        const lista = prestamosActivos.filter(
            (p) =>
                !filtro ||
                (p.usuario.nombre + ' ' + p.usuario.apellido + ' ' + p.libro.titulo).toLowerCase().includes(filtro)
        );
        const cuerpo = document.getElementById('cuerpoActivos');
        cuerpo.innerHTML = lista.length
            ? lista.map(filaActivo).join('')
            : '<tr><td colspan="5" class="texto-vacio">No hay préstamos pendientes</td></tr>';
        cuerpo
            .querySelectorAll('[data-seleccionar]')
            .forEach((boton) => boton.addEventListener('click', () => seleccionarPrestamo(boton.dataset.seleccionar)));
    }

    return { mostrar };
})();
