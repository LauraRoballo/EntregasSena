/**
 * Vista Consultar Usuarios (RF-008, solo consulta para el bibliotecario: RN-06).
 * Consume GET /api/usuarios?rol=&buscar=.
 */
const VistaUsuarios = (function () {
    const U = Utilidades;

    function filaUsuario(usuario) {
        return (
            '<tr><td>' +
            U.escapar(usuario.nombre + ' ' + usuario.apellido) +
            '</td>' +
            '<td>' +
            U.escapar(usuario.correo) +
            '</td><td>' +
            U.escapar(usuario.telefono || '—') +
            '</td>' +
            '<td>' +
            U.escapar(usuario.rol) +
            '</td>' +
            '<td>' +
            (usuario.activo ? U.etiquetaEstado('Activo') : U.etiquetaEstado('Inactivo')) +
            '</td></tr>'
        );
    }

    async function cargarTabla() {
        const parametros = new URLSearchParams();
        const rol = document.getElementById('filtroRol').value;
        const texto = document.getElementById('buscarUsuario').value.trim();
        if (rol) {
            parametros.set('rol', rol);
        }
        if (texto) {
            parametros.set('buscar', texto);
        }
        const respuesta = await Api.get('/usuarios' + (parametros.toString() ? '?' + parametros : ''));
        document.getElementById('cuerpoUsuarios').innerHTML = respuesta.datos.length
            ? respuesta.datos.map(filaUsuario).join('')
            : '<tr><td colspan="5" class="texto-vacio">No se encontraron usuarios</td></tr>';
    }

    async function mostrar(contenedor) {
        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-people"></i> Consultar Usuarios</h2></div>' +
            '<div class="panel-card"><div class="filtros-tabla">' +
            '<input type="search" class="form-control panel-busqueda" id="buscarUsuario" placeholder="Buscar ' +
            'por nombre o correo">' +
            '<select id="filtroRol" class="form-select w-auto"><option value="">Todos los ' +
            'roles</option><option>Alumno</option>' +
            '<option>Docente</option><option>Bibliotecario</option><option>Administrador</option></select></div>' +
            '<div class="table-responsive"><table class="table"><thead><tr><th>Nombre</th><th>Correo ' +
            'institucional</th>' +
            '<th>Teléfono</th><th>Rol</th><th>Estado</th></tr></thead><tbody ' +
            'id="cuerpoUsuarios"></tbody></table></div></div>';

        document.getElementById('filtroRol').addEventListener('change', cargarTabla);
        let temporizador = null;
        document.getElementById('buscarUsuario').addEventListener('input', () => {
            clearTimeout(temporizador);
            temporizador = setTimeout(cargarTabla, 300);
        });
        await cargarTabla();
    }

    return { mostrar };
})();
