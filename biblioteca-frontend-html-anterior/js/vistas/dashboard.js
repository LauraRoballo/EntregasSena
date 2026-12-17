/**
 * Vista Dashboard: indicadores generales y préstamos recientes.
 * Consume GET /api/estadisticas y GET /api/prestamos.
 */
const VistaDashboard = (function () {
    const U = Utilidades;

    function tarjeta(icono, numero, etiqueta) {
        return (
            '<div class="stat-card"><div class="stat-icono"><i class="bi ' +
            icono +
            '"></i></div><div>' +
            '<p class="stat-numero">' +
            U.escapar(numero) +
            '</p><p class="stat-label">' +
            U.escapar(etiqueta) +
            '</p></div></div>'
        );
    }

    function filaPrestamo(prestamo) {
        return (
            '<tr><td>' +
            U.formatearFecha(prestamo.fechaPrestamo) +
            '</td>' +
            '<td>' +
            U.escapar(prestamo.usuario.nombre + ' ' + prestamo.usuario.apellido) +
            '</td>' +
            '<td>' +
            U.escapar(prestamo.libro.titulo) +
            '</td>' +
            '<td>' +
            U.formatearFecha(prestamo.fechaLimite) +
            '</td>' +
            '<td>' +
            U.etiquetaEstado(prestamo.estado) +
            '</td></tr>'
        );
    }

    async function mostrar(contenedor) {
        const [estadisticas, prestamos] = await Promise.all([Api.get('/estadisticas'), Api.get('/prestamos')]);
        const totales = estadisticas.datos.totales;
        const recientes = prestamos.datos.slice(0, 6);
        const masPrestados = estadisticas.datos.librosMasPrestados
            .map(
                (libro) =>
                    '<li class="d-flex justify-content-between py-1"><span>' +
                    U.escapar(libro.titulo) +
                    '</span><strong>' +
                    libro.totalPrestamos +
                    '</strong></li>'
            )
            .join('');

        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-speedometer2"></i> Dashboard</h2></div>' +
            '<div class="stats-grid">' +
            tarjeta('bi-arrow-left-right', totales.prestamosActivos, 'Préstamos activos') +
            tarjeta('bi-exclamation-triangle', totales.prestamosRetrasados, 'Préstamos retrasados') +
            tarjeta('bi-calendar-check', totales.reservasPendientes, 'Reservas pendientes') +
            tarjeta('bi-journal-bookmark', totales.totalLibros, 'Libros en catálogo') +
            '</div>' +
            '<div class="row g-4"><div class="col-lg-8"><div class="panel-card"><h5>Préstamos recientes</h5>' +
            '<div class="table-responsive"><table ' +
            'class="table"><thead><tr><th>Fecha</th><th>Usuario</th><th>Libro</th>' +
            '<th>Fecha límite</th><th>Estado</th></tr></thead><tbody>' +
            (recientes.length
                ? recientes.map(filaPrestamo).join('')
                : '<tr><td colspan="5" class="texto-vacio">No hay préstamos registrados</td></tr>') +
            '</tbody></table></div></div></div>' +
            '<div class="col-lg-4"><div class="panel-card"><h5>Libros más prestados</h5><ul ' +
            'class="list-unstyled mb-0">' +
            (masPrestados || '<li class="texto-vacio">Sin datos</li>') +
            '</ul>' +
            '<a href="#prestamos" class="btn botonPrincipal btn-sm mt-3"><i class="bi bi-plus-lg"></i> ' +
            'Registrar préstamo</a>' +
            '</div></div></div>';
    }

    return { mostrar };
})();
