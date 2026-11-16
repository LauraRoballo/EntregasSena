/**
 * Vista Notificaciones del bibliotecario (RF-010):
 * alertas de préstamos vencidos, reservas listas para entregar y sanciones por cobrar.
 * Consume GET /api/prestamos, GET /api/reservas, GET /api/sanciones y PUT /api/sanciones/:id/pagar.
 */
const VistaNotificaciones = (function () {
    const U = Utilidades;
    let contenedorVista = null;

    function itemAlerta(icono, texto, detalle, accion) {
        return (
            '<li><div class="noti-icono"><i class="bi ' +
            icono +
            '"></i></div><div class="noti-texto flex-grow-1">' +
            '<p>' +
            texto +
            '</p><small>' +
            detalle +
            '</small></div>' +
            (accion || '') +
            '</li>'
        );
    }

    async function pagarSancion(id) {
        try {
            const respuesta = await Api.put('/sanciones/' + id + '/pagar');
            U.notificar(respuesta.mensaje);
            await mostrar(contenedorVista);
        } catch (error) {
            U.notificarError(error);
        }
    }

    async function mostrar(contenedor) {
        contenedorVista = contenedor;
        const [retrasados, reservas, sanciones] = await Promise.all([
            Api.get('/prestamos?estado=Retrasado'),
            Api.get('/reservas?estado=Notificada'),
            Api.get('/sanciones?estado=Activa')
        ]);

        const alertas = []
            .concat(
                retrasados.datos.map((p) =>
                    itemAlerta(
                        'bi-exclamation-triangle',
                        '<strong>Préstamo vencido:</strong> ' +
                            U.escapar(p.libro.titulo) +
                            ' – ' +
                            U.escapar(p.usuario.nombre + ' ' + p.usuario.apellido),
                        'Debía devolverse el ' + U.formatearFecha(p.fechaLimite)
                    )
                )
            )
            .concat(
                reservas.datos.map((r) =>
                    itemAlerta(
                        'bi-bookmark-check',
                        '<strong>Reserva lista para entregar:</strong> ' +
                            U.escapar(r.libro.titulo) +
                            ' – ' +
                            U.escapar(r.usuario.nombre + ' ' + r.usuario.apellido),
                        'Reservado el ' + U.formatearFecha(r.fechaReserva)
                    )
                )
            )
            .concat(
                sanciones.datos.map((s) =>
                    itemAlerta(
                        'bi-cash-coin',
                        '<strong>Sanción activa:</strong> ' +
                            U.escapar(s.usuario.nombre + ' ' + s.usuario.apellido) +
                            ' – ' +
                            U.formatearPesos(s.valor),
                        U.escapar(s.motivo),
                        '<button class="btn btn-sm botonPrincipal align-self-center" data-pagar="' +
                            s._id +
                            '">Registrar pago</button>'
                    )
                )
            );

        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-bell"></i> Notificaciones</h2></div>' +
            '<div class="panel-card"><ul class="lista-notificaciones">' +
            (alertas.length ? alertas.join('') : '<li class="texto-vacio">No hay notificaciones pendientes</li>') +
            '</ul></div>';

        contenedor
            .querySelectorAll('[data-pagar]')
            .forEach((boton) => boton.addEventListener('click', () => pagarSancion(boton.dataset.pagar)));
    }

    return { mostrar };
})();
