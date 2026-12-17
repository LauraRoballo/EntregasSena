/**
 * Vista Préstamos (RF-005, RF-011): registrar préstamos y consultar los activos.
 * Consume GET /api/usuarios, GET /api/libros, GET/POST /api/prestamos.
 */
const VistaPrestamos = (function () {
    const U = Utilidades;
    // Mismas políticas que la API (RN-01 y RN-02), solo para orientar al bibliotecario
    const politicas = { Alumno: { libros: 3, dias: 8 }, Docente: { libros: 5, dias: 15 } };
    let contenedorVista = null;

    function filaPrestamo(prestamo) {
        return (
            '<tr><td>' +
            U.escapar(prestamo.usuario.nombre + ' ' + prestamo.usuario.apellido) +
            '<br><small class="text-muted">' +
            U.escapar(prestamo.usuario.rol) +
            '</small></td>' +
            '<td>' +
            U.escapar(prestamo.libro.titulo) +
            '</td>' +
            '<td>' +
            U.formatearFecha(prestamo.fechaPrestamo) +
            '</td><td>' +
            U.formatearFecha(prestamo.fechaLimite) +
            '</td>' +
            '<td>' +
            U.etiquetaEstado(prestamo.estado) +
            '</td>' +
            '<td>' +
            (prestamo.estado === 'Devuelto'
                ? '—'
                : '<a class="btn btn-sm btn-outline-primary" href="#devoluciones" data-devolver="' +
                  prestamo._id +
                  '">' +
                  '<i class="bi bi-arrow-return-left"></i> Devolver</a>') +
            '</td></tr>'
        );
    }

    async function htmlFormulario() {
        const [usuarios, libros] = await Promise.all([Api.get('/usuarios'), Api.get('/libros?disponibles=true')]);
        const prestatarios = usuarios.datos.filter((u) => ['Alumno', 'Docente'].includes(u.rol));
        return (
            '<div class="panel-card"><h5>Registrar préstamo</h5><form id="formPrestamo" novalidate><div ' +
            'class="row g-3">' +
            '<div class="col-md-5"><label class="form-label">Usuario (alumno o docente) *</label>' +
            '<select class="form-select" name="usuarioId" id="usuarioPrestamo"><option ' +
            'value="">Seleccione...</option>' +
            prestatarios
                .map(
                    (u) =>
                        '<option value="' +
                        u._id +
                        '" data-rol="' +
                        u.rol +
                        '">' +
                        U.escapar(u.nombre + ' ' + u.apellido + ' – ' + u.rol) +
                        '</option>'
                )
                .join('') +
            '</select><small class="text-muted d-block mt-1" id="ayudaPolitica"></small></div>' +
            '<div class="col-md-4"><label class="form-label">Libro disponible *</label><select ' +
            'class="form-select" name="libroId">' +
            '<option value="">Seleccione...</option>' +
            libros.datos
                .map(
                    (l) =>
                        '<option value="' +
                        l._id +
                        '">' +
                        U.escapar(l.titulo) +
                        ' (' +
                        l.ejemplaresDisponibles +
                        ' disp.)</option>'
                )
                .join('') +
            '</select></div>' +
            '<div class="col-md-3"><label class="form-label">Fecha límite</label><input type="date" ' +
            'class="form-control" name="fechaLimite">' +
            '<small class="text-muted">Vacía = máximo del rol</small></div>' +
            '</div><div class="mt-3"><button type="submit" class="btn botonPrincipal"><i class="bi ' +
            'bi-check-lg"></i> Guardar préstamo</button> ' +
            '<button type="button" class="btn btn-outline-secondary" ' +
            'id="cancelarPrestamo">Cancelar</button></div></form></div>'
        );
    }

    async function guardarPrestamo(evento) {
        evento.preventDefault();
        const datos = Object.fromEntries(new FormData(evento.target).entries());
        if (!datos.usuarioId || !datos.libroId) {
            U.notificar('Seleccione el usuario y el libro', 'error');
            return;
        }
        if (!datos.fechaLimite) {
            delete datos.fechaLimite;
        }
        try {
            const respuesta = await Api.post('/prestamos', datos);
            U.notificar(respuesta.mensaje + ' · Devolver antes del ' + U.formatearFecha(respuesta.datos.fechaLimite));
            await mostrar(contenedorVista);
        } catch (error) {
            U.notificarError(error);
        }
    }

    async function abrirFormulario() {
        const zona = document.getElementById('zonaFormularioPrestamo');
        zona.innerHTML = U.htmlCargando();
        zona.innerHTML = await htmlFormulario();
        document.getElementById('formPrestamo').addEventListener('submit', guardarPrestamo);
        document.getElementById('cancelarPrestamo').addEventListener('click', () => {
            zona.innerHTML = '';
        });
        document.getElementById('usuarioPrestamo').addEventListener('change', (evento) => {
            const rol = evento.target.selectedOptions[0].dataset.rol;
            document.getElementById('ayudaPolitica').textContent = rol
                ? rol +
                  ': máximo ' +
                  politicas[rol].libros +
                  ' libro(s) a la vez y ' +
                  politicas[rol].dias +
                  ' días de préstamo.'
                : '';
        });
    }

    async function cargarTabla() {
        const estado = document.getElementById('filtroEstado').value;
        const respuesta = await Api.get('/prestamos' + (estado ? '?estado=' + estado : ''));
        const cuerpo = document.getElementById('cuerpoPrestamos');
        cuerpo.innerHTML = respuesta.datos.length
            ? respuesta.datos.map(filaPrestamo).join('')
            : '<tr><td colspan="6" class="texto-vacio">No hay préstamos con ese estado</td></tr>';
        cuerpo.querySelectorAll('[data-devolver]').forEach((enlace) =>
            enlace.addEventListener('click', () => {
                sessionStorage.setItem('prestamoADevolver', enlace.dataset.devolver);
            })
        );
    }

    async function mostrar(contenedor) {
        contenedorVista = contenedor;
        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-arrow-left-right"></i> Préstamos</h2>' +
            '<button class="btn botonPrincipal" id="nuevoPrestamo"><i class="bi bi-plus-lg"></i> Registrar ' +
            'Préstamo</button></div>' +
            '<div id="zonaFormularioPrestamo"></div>' +
            '<div class="panel-card"><div class="filtros-tabla"><label for="filtroEstado" ' +
            'class="mb-0">Estado:</label>' +
            '<select id="filtroEstado" class="form-select w-auto"><option ' +
            'value="">Todos</option><option>Prestado</option>' +
            '<option>Retrasado</option><option>Devuelto</option></select></div>' +
            '<div class="table-responsive"><table ' +
            'class="table"><thead><tr><th>Usuario</th><th>Libro</th><th>Préstamo</th>' +
            '<th>Fecha límite</th><th>Estado</th><th>Acción</th></tr></thead><tbody ' +
            'id="cuerpoPrestamos"></tbody></table></div></div>';

        document.getElementById('nuevoPrestamo').addEventListener('click', abrirFormulario);
        document.getElementById('filtroEstado').addEventListener('change', cargarTabla);
        await cargarTabla();
    }

    return { mostrar };
})();
