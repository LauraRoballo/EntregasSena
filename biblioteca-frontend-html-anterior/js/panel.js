/**
 * Controlador del panel: verifica la sesión, pinta los datos del usuario y
 * navega entre vistas usando el "hash" de la URL (#dashboard, #libros, ...).
 */
(function () {
    const usuario = Api.obtenerUsuario();

    // Sin sesión no se puede entrar al panel
    if (!usuario) {
        window.location.href = 'index.html';
        return;
    }

    // Cada opción del menú tiene su vista con un método mostrar(contenedor)
    const vistas = {
        dashboard: VistaDashboard,
        libros: VistaLibros,
        prestamos: VistaPrestamos,
        devoluciones: VistaDevoluciones,
        reservas: VistaReservas,
        usuarios: VistaUsuarios,
        notificaciones: VistaNotificaciones,
        perfil: VistaPerfil
    };
    const contenedor = document.getElementById('contenidoVista');

    document.getElementById('nombreUsuario').textContent = usuario.nombre + ' ' + usuario.apellido;
    document.getElementById('pillRol').textContent = usuario.rol;
    document.getElementById('tituloRol').textContent = usuario.rol;
    document.getElementById('anioActual').textContent = new Date().getFullYear();

    document.getElementById('cerrarSesion').addEventListener('click', (evento) => {
        evento.preventDefault();
        Api.cerrarSesion();
        window.location.href = 'index.html';
    });
    document.getElementById('botonMenu').addEventListener('click', () => {
        document.getElementById('barraLateral').classList.toggle('oculto');
    });

    /**
     * Marca como activa la opción del menú de la vista actual.
     */
    function marcarMenu(nombreVista) {
        document.querySelectorAll('#menuPanel a').forEach((enlace) => {
            enlace.classList.toggle('activo', enlace.getAttribute('href') === '#' + nombreVista);
        });
    }

    function mostrarBannerDemo() {
        document.getElementById('bannerDemo').innerHTML = Api.estaEnModoDemo()
            ? '<div class="banner-demo"><i class="bi bi-info-circle"></i> Modo demostración: la API no está ' +
              'encendida, ' +
              'se muestran datos de ejemplo guardados en este navegador.</div>'
            : '';
    }

    /**
     * Carga la vista indicada en el hash; si no existe, abre el dashboard.
     */
    async function navegar() {
        const nombreVista = window.location.hash.replace('#', '') || 'dashboard';
        const vista = vistas[nombreVista];
        if (!vista) {
            window.location.hash = '#dashboard';
            return;
        }
        marcarMenu(nombreVista);
        document.getElementById('barraLateral').classList.add('oculto');
        contenedor.innerHTML = Utilidades.htmlCargando();
        try {
            await vista.mostrar(contenedor);
        } catch (error) {
            // Token vencido o inválido: vuelve al login
            if (error.codigo === 401) {
                Api.cerrarSesion();
                window.location.href = 'index.html';
                return;
            }
            contenedor.innerHTML = '<div class="alert alert-danger">' + Utilidades.escapar(error.message) + '</div>';
        }
        mostrarBannerDemo();
    }

    window.addEventListener('hashchange', navegar);
    navegar();
})();
