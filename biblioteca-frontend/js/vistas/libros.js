/**
 * Vista Consultar Libros (RF-004): búsqueda, registro, edición y eliminación.
 * Consume GET/POST/PUT/DELETE /api/libros.
 */
const VistaLibros = (function () {
    const U = Utilidades;
    let contenedorVista = null;
    let libroEnEdicion = null;

    function filaLibro(libro) {
        return (
            '<tr><td><strong>' +
            U.escapar(libro.titulo) +
            '</strong><br><small class="text-muted">ISBN ' +
            U.escapar(libro.isbn || '—') +
            '</small></td>' +
            '<td>' +
            U.escapar(libro.autor) +
            '</td><td>' +
            U.escapar(libro.categoria) +
            '</td>' +
            '<td>' +
            libro.ejemplaresDisponibles +
            ' / ' +
            libro.ejemplaresTotales +
            '</td>' +
            '<td>' +
            U.etiquetaEstado(libro.estado) +
            '</td>' +
            '<td class="acciones-tabla text-nowrap">' +
            '<button class="btn btn-sm btn-outline-primary" data-editar="' +
            libro._id +
            '" title="Editar"><i class="bi bi-pencil"></i></button>' +
            '<button class="btn btn-sm btn-outline-danger" data-eliminar="' +
            libro._id +
            '" title="Eliminar"><i class="bi bi-trash"></i></button>' +
            '</td></tr>'
        );
    }

    /**
     * Formulario para registrar o editar (si recibe un libro).
     */
    function htmlFormulario(libro) {
        const l = libro || {};
        const valor = (campo) => U.escapar(l[campo] === undefined ? '' : l[campo]);
        return (
            '<div class="panel-card"><h5>' +
            (libro ? 'Editar libro' : 'Registrar libro') +
            '</h5>' +
            '<form id="formLibro" novalidate><div class="row g-3">' +
            '<div class="col-md-6"><label class="form-label">Título *</label><input class="form-control" ' +
            'name="titulo" maxlength="200" required value="' +
            valor('titulo') +
            '"></div>' +
            '<div class="col-md-6"><label class="form-label">Autor *</label><input class="form-control" ' +
            'name="autor" required value="' +
            valor('autor') +
            '"></div>' +
            '<div class="col-md-4"><label class="form-label">Categoría *</label><input class="form-control" ' +
            'name="categoria" required value="' +
            valor('categoria') +
            '"></div>' +
            '<div class="col-md-4"><label class="form-label">Editorial</label><input class="form-control" ' +
            'name="editorial" value="' +
            valor('editorial') +
            '"></div>' +
            '<div class="col-md-4"><label class="form-label">ISBN</label><input class="form-control" ' +
            'name="isbn" value="' +
            valor('isbn') +
            '"></div>' +
            '<div class="col-md-3"><label class="form-label">Año de publicación</label><input type="number" ' +
            'class="form-control" name="anioPublicacion" value="' +
            valor('anioPublicacion') +
            '"></div>' +
            '<div class="col-md-3"><label class="form-label">Ejemplares *</label><input type="number" min="1" ' +
            'class="form-control" name="ejemplaresTotales" required value="' +
            valor('ejemplaresTotales') +
            '"></div>' +
            '<div class="col-md-3"><label class="form-label">Estado</label><select class="form-select" name="estado">' +
            ['Activo', 'Inactivo']
                .map((e) => '<option' + (l.estado === e ? ' selected' : '') + '>' + e + '</option>')
                .join('') +
            '</select></div>' +
            '<div class="col-12"><label class="form-label">Descripción</label><textarea class="form-control" ' +
            'name="descripcion" rows="2">' +
            valor('descripcion') +
            '</textarea></div>' +
            '</div><div class="mt-3"><button type="submit" class="btn botonPrincipal"><i class="bi ' +
            'bi-check-lg"></i> Guardar</button> ' +
            '<button type="button" class="btn btn-outline-secondary" ' +
            'id="cancelarLibro">Cancelar</button></div></form></div>'
        );
    }

    /**
     * Lee el formulario y arma el objeto que se envía a la API.
     */
    function leerFormulario(formulario) {
        const datos = Object.fromEntries(new FormData(formulario).entries());
        const libro = {};
        Object.keys(datos).forEach((campo) => {
            if (datos[campo].trim() !== '') {
                libro[campo] = datos[campo].trim();
            }
        });
        if (libro.anioPublicacion) {
            libro.anioPublicacion = Number(libro.anioPublicacion);
        }
        if (libro.ejemplaresTotales) {
            libro.ejemplaresTotales = Number(libro.ejemplaresTotales);
        }
        return libro;
    }

    async function guardarLibro(evento) {
        evento.preventDefault();
        const libro = leerFormulario(evento.target);
        if (!libro.titulo || !libro.autor || !libro.categoria || !(libro.ejemplaresTotales > 0)) {
            U.notificar('Complete los campos obligatorios (*)', 'error');
            return;
        }
        try {
            const respuesta = libroEnEdicion
                ? await Api.put('/libros/' + libroEnEdicion._id, libro)
                : await Api.post('/libros', libro);
            U.notificar(respuesta.mensaje);
            libroEnEdicion = null;
            await mostrar(contenedorVista);
        } catch (error) {
            U.notificarError(error);
        }
    }

    function abrirFormulario(libro) {
        libroEnEdicion = libro || null;
        const zona = document.getElementById('zonaFormularioLibro');
        zona.innerHTML = htmlFormulario(libro);
        document.getElementById('formLibro').addEventListener('submit', guardarLibro);
        document.getElementById('cancelarLibro').addEventListener('click', () => {
            zona.innerHTML = '';
            libroEnEdicion = null;
        });
        zona.scrollIntoView({ behavior: 'smooth' });
    }

    async function eliminarLibro(id) {
        if (!U.confirmar('¿Desea eliminar este libro del catálogo?')) {
            return;
        }
        try {
            const respuesta = await Api.eliminar('/libros/' + id);
            U.notificar(respuesta.mensaje);
            await cargarTabla();
        } catch (error) {
            U.notificarError(error);
        }
    }

    /**
     * Consulta los libros con los filtros y llena la tabla.
     */
    async function cargarTabla() {
        const parametros = new URLSearchParams();
        const texto = document.getElementById('buscarLibro').value.trim();
        if (texto) {
            parametros.set('buscar', texto);
        }
        if (document.getElementById('soloDisponibles').checked) {
            parametros.set('disponibles', 'true');
        }
        const respuesta = await Api.get('/libros' + (parametros.toString() ? '?' + parametros : ''));
        const cuerpo = document.getElementById('cuerpoLibros');
        cuerpo.innerHTML = respuesta.datos.length
            ? respuesta.datos.map(filaLibro).join('')
            : '<tr><td colspan="6" class="texto-vacio">No se encontraron libros</td></tr>';

        cuerpo.querySelectorAll('[data-editar]').forEach((boton) =>
            boton.addEventListener('click', () => {
                abrirFormulario(respuesta.datos.find((libro) => libro._id === boton.dataset.editar));
            })
        );
        cuerpo.querySelectorAll('[data-eliminar]').forEach((boton) =>
            boton.addEventListener('click', () => {
                eliminarLibro(boton.dataset.eliminar);
            })
        );
    }

    async function mostrar(contenedor) {
        contenedorVista = contenedor;
        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-journal-bookmark"></i> Consultar Libros</h2>' +
            '<button class="btn botonPrincipal" id="nuevoLibro"><i class="bi bi-plus-lg"></i> Registrar ' +
            'libro</button></div>' +
            '<div id="zonaFormularioLibro"></div>' +
            '<div class="panel-card"><div class="filtros-tabla">' +
            '<input type="search" class="form-control panel-busqueda" id="buscarLibro" placeholder="Buscar por ' +
            'título, autor o ISBN">' +
            '<div class="form-check"><input class="form-check-input" type="checkbox" id="soloDisponibles">' +
            '<label class="form-check-label" for="soloDisponibles">Solo disponibles</label></div></div>' +
            '<div class="table-responsive"><table ' +
            'class="table"><thead><tr><th>Título</th><th>Autor</th><th>Categoría</th>' +
            '<th>Disponibles</th><th>Estado</th><th>Acciones</th></tr></thead><tbody ' +
            'id="cuerpoLibros"></tbody></table></div></div>';

        document.getElementById('nuevoLibro').addEventListener('click', () => abrirFormulario(null));
        document.getElementById('soloDisponibles').addEventListener('change', cargarTabla);
        let temporizador = null;
        document.getElementById('buscarLibro').addEventListener('input', () => {
            clearTimeout(temporizador);
            temporizador = setTimeout(cargarTabla, 300);
        });
        await cargarTabla();
    }

    return { mostrar };
})();
