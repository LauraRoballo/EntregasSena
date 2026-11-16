/**
 * Vista Gestionar Reservas (RF-007): reservas en cola, registro y cancelación.
 * Consume GET/POST /api/reservas y PUT /api/reservas/:id/cancelar.
 */
const VistaReservas = (function () {
    const U = Utilidades;
    let contenedorVista = null;

    function filaReserva(reserva, posicion) {
        const activa = ['Pendiente', 'Notificada'].includes(reserva.estado);
        return (
            '<tr><td>' +
            (reserva.estado === 'Pendiente' ? posicion : '—') +
            '</td>' +
            '<td>' +
            U.escapar(reserva.usuario.nombre + ' ' + reserva.usuario.apellido) +
            '</td>' +
            '<td>' +
            U.escapar(reserva.libro ? reserva.libro.titulo : '(libro eliminado)') +
            '</td>' +
            '<td>' +
            U.formatearFecha(reserva.fechaReserva) +
            '</td><td>' +
            U.etiquetaEstado(reserva.estado) +
            '</td>' +
            '<td>' +
            (activa
                ? '<button class="btn btn-sm btn-outline-danger" data-cancelar="' +
                  reserva._id +
                  '">' +
                  '<i class="bi bi-x-lg"></i> Cancelar</button>'
                : '—') +
            '</td></tr>'
        );
    }

    async function htmlFormulario() {
        const [usuarios, libros] = await Promise.all([Api.get('/usuarios'), Api.get('/libros')]);
        const prestatarios = usuarios.datos.filter((u) => ['Alumno', 'Docente'].includes(u.rol));
        // Solo se reservan libros activos sin ejemplares disponibles (RF-007)
        const agotados = libros.datos.filter((l) => l.estado === 'Activo' && l.ejemplaresDisponibles === 0);
        return (
            '<div class="panel-card"><h5>Registrar reserva</h5><form id="formReserva"><div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label">Usuario *</label><select class="form-select" ' +
            'name="usuarioId">' +
            '<option value="">Seleccione...</option>' +
            prestatarios
                .map(
                    (u) =>
                        '<option value="' +
                        u._id +
                        '">' +
                        U.escapar(u.nombre + ' ' + u.apellido + ' – ' + u.rol) +
                        '</option>'
                )
                .join('') +
            '</select></div>' +
            '<div class="col-md-6"><label class="form-label">Libro prestado *</label><select ' +
            'class="form-select" name="libroId">' +
            '<option value="">Seleccione...</option>' +
            agotados.map((l) => '<option value="' + l._id + '">' + U.escapar(l.titulo) + '</option>').join('') +
            '</select>' +
            '<small class="text-muted">Solo aparecen libros sin ejemplares disponibles.</small></div>' +
            '</div><div class="mt-3"><button type="submit" class="btn botonPrincipal"><i class="bi ' +
            'bi-check-lg"></i> Guardar reserva</button> ' +
            '<button type="button" class="btn btn-outline-secondary" ' +
            'id="cancelarFormReserva">Cancelar</button></div></form></div>'
        );
    }

    async function abrirFormulario() {
        const zona = document.getElementById('zonaFormularioReserva');
        zona.innerHTML = await htmlFormulario();
        document.getElementById('cancelarFormReserva').addEventListener('click', () => {
            zona.innerHTML = '';
        });
        document.getElementById('formReserva').addEventListener('submit', async (evento) => {
            evento.preventDefault();
            const datos = Object.fromEntries(new FormData(evento.target).entries());
            if (!datos.usuarioId || !datos.libroId) {
                U.notificar('Seleccione el usuario y el libro', 'error');
                return;
            }
            try {
                const respuesta = await Api.post('/reservas', datos);
                U.notificar(respuesta.mensaje);
                await mostrar(contenedorVista);
            } catch (error) {
                U.notificarError(error);
            }
        });
    }

    async function cancelarReserva(id) {
        if (!U.confirmar('¿Desea cancelar esta reserva?')) {
            return;
        }
        try {
            const respuesta = await Api.put('/reservas/' + id + '/cancelar');
            U.notificar(respuesta.mensaje);
            await cargarTabla();
        } catch (error) {
            U.notificarError(error);
        }
    }

    async function cargarTabla() {
        const estado = document.getElementById('filtroReserva').value;
        const respuesta = await Api.get('/reservas' + (estado ? '?estado=' + estado : ''));
        // Posición en la cola por libro (RN-09: orden de solicitud)
        const contadorPorLibro = {};
        const filas = respuesta.datos.map((reserva) => {
            const idLibro = reserva.libro ? reserva.libro._id : '';
            if (reserva.estado === 'Pendiente') {
                contadorPorLibro[idLibro] = (contadorPorLibro[idLibro] || 0) + 1;
            }
            return filaReserva(reserva, contadorPorLibro[idLibro]);
        });
        const cuerpo = document.getElementById('cuerpoReservas');
        cuerpo.innerHTML = filas.length
            ? filas.join('')
            : '<tr><td colspan="6" class="texto-vacio">No hay reservas</td></tr>';
        cuerpo
            .querySelectorAll('[data-cancelar]')
            .forEach((boton) => boton.addEventListener('click', () => cancelarReserva(boton.dataset.cancelar)));
    }

    async function mostrar(contenedor) {
        contenedorVista = contenedor;
        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-calendar-check"></i> Gestionar Reservas</h2>' +
            '<button class="btn botonPrincipal" id="nuevaReserva"><i class="bi bi-plus-lg"></i> Registrar ' +
            'reserva</button></div>' +
            '<div id="zonaFormularioReserva"></div>' +
            '<div class="panel-card"><div class="filtros-tabla"><label for="filtroReserva" ' +
            'class="mb-0">Estado:</label>' +
            '<select id="filtroReserva" class="form-select w-auto"><option ' +
            'value="">Todas</option><option>Pendiente</option>' +
            '<option>Notificada</option><option>Atendida</option><option>Cancelada</option></select></div>' +
            '<div class="table-responsive"><table ' +
            'class="table"><thead><tr><th>Turno</th><th>Usuario</th><th>Libro</th>' +
            '<th>Fecha</th><th>Estado</th><th>Acción</th></tr></thead><tbody ' +
            'id="cuerpoReservas"></tbody></table></div></div>';

        document.getElementById('nuevaReserva').addEventListener('click', abrirFormulario);
        document.getElementById('filtroReserva').addEventListener('change', cargarTabla);
        await cargarTabla();
    }

    return { mostrar };
})();
