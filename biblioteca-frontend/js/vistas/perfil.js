/**
 * Vista Perfil: datos del usuario autenticado (GET /api/auth/perfil).
 */
const VistaPerfil = (function () {
    const U = Utilidades;

    function filaDato(etiqueta, valor) {
        return '<tr><th class="w-25">' + etiqueta + '</th><td>' + U.escapar(valor) + '</td></tr>';
    }

    async function mostrar(contenedor) {
        const respuesta = await Api.get('/auth/perfil');
        const usuario = respuesta.datos;
        contenedor.innerHTML =
            '<div class="panel-titulo"><h2><i class="bi bi-person-circle"></i> Perfil</h2></div>' +
            '<div class="panel-card"><div class="d-flex align-items-center gap-3 mb-4">' +
            '<img src="img/usuario.png" alt="Usuario" width="70" height="70">' +
            '<div><h5 class="mb-0">' +
            U.escapar(usuario.nombre + ' ' + usuario.apellido) +
            '</h5>' +
            '<small class="text-muted">' +
            U.escapar(usuario.rol) +
            '</small></div></div>' +
            '<table class="table">' +
            filaDato('Correo institucional', usuario.correo) +
            filaDato('Teléfono', usuario.telefono || '—') +
            filaDato('Rol', usuario.rol) +
            filaDato('Registrado el', U.formatearFecha(usuario.fechaRegistro)) +
            '</table></div>';
    }

    return { mostrar };
})();
