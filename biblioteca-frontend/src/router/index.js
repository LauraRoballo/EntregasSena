/**
 * Enrutador de la aplicación (Vue Router).
 * - Rutas de cuenta (AuthLayout): una por cada pantalla del prototipo en Figma.
 * - Rutas del panel (PanelLayout): una por cada caso de uso del actor Bibliotecario.
 * Se usa el historial con "#" para que la app funcione también abriendo el archivo directamente.
 */
import { createRouter, createWebHashHistory } from 'vue-router';
import { tieneAccesoPanel, cerrarSesion } from '../services/sesion';
import { obtenerRecuperacion } from '../services/recuperacion';
import AuthLayout from '../layouts/AuthLayout.vue';
import PanelLayout from '../layouts/PanelLayout.vue';

const rutas = [
    {
        path: '/',
        component: AuthLayout,
        children: [
            { path: '', redirect: { name: 'login' } },
            {
                path: 'login',
                name: 'login',
                component: () => import('../views/auth/LoginView.vue'),
                meta: { titulo: 'Inicio de sesión' }
            },
            {
                path: 'registro',
                name: 'registro',
                component: () => import('../views/auth/RegistroView.vue'),
                meta: { titulo: 'Crear cuenta' }
            },
            {
                path: 'recuperar-contrasena',
                name: 'recuperar',
                component: () => import('../views/auth/RecuperarContrasenaView.vue'),
                meta: { titulo: 'Recuperar contraseña' }
            },
            {
                path: 'validar-codigo',
                name: 'validarCodigo',
                component: () => import('../views/auth/ValidarCodigoView.vue'),
                meta: { titulo: 'Validar código', requiere: 'correo' }
            },
            {
                path: 'cambiar-contrasena',
                name: 'cambiarContrasena',
                component: () => import('../views/auth/CambiarContrasenaView.vue'),
                meta: { titulo: 'Cambiar contraseña', requiere: 'tokenRestablecer' }
            },
            {
                path: 'contrasena-restablecida',
                name: 'contrasenaRestablecida',
                component: () => import('../views/auth/ContrasenaRestablecidaView.vue'),
                meta: { titulo: 'Contraseña restablecida' }
            }
        ]
    },
    {
        path: '/panel',
        component: PanelLayout,
        meta: { privada: true },
        children: [
            { path: '', redirect: { name: 'dashboard' } },
            {
                path: 'dashboard',
                name: 'dashboard',
                component: () => import('../views/panel/DashboardView.vue'),
                meta: { titulo: 'Dashboard' }
            },
            {
                path: 'libros',
                name: 'libros',
                component: () => import('../views/panel/LibrosView.vue'),
                meta: { titulo: 'Consultar libros' }
            },
            {
                path: 'prestamos',
                name: 'prestamos',
                component: () => import('../views/panel/PrestamosView.vue'),
                meta: { titulo: 'Préstamos' }
            },
            {
                path: 'devoluciones/:prestamoId?',
                name: 'devoluciones',
                component: () => import('../views/panel/DevolucionesView.vue'),
                meta: { titulo: 'Devoluciones' }
            },
            {
                path: 'reservas',
                name: 'reservas',
                component: () => import('../views/panel/ReservasView.vue'),
                meta: { titulo: 'Gestionar reservas' }
            },
            {
                path: 'usuarios',
                name: 'usuarios',
                component: () => import('../views/panel/UsuariosView.vue'),
                meta: { titulo: 'Consultar usuarios' }
            },
            {
                path: 'notificaciones',
                name: 'notificaciones',
                component: () => import('../views/panel/NotificacionesView.vue'),
                meta: { titulo: 'Notificaciones' }
            },
            {
                path: 'perfil',
                name: 'perfil',
                component: () => import('../views/panel/PerfilView.vue'),
                meta: { titulo: 'Perfil' }
            }
        ]
    },
    { path: '/:pathMatch(.*)*', redirect: { name: 'login' } }
];

const router = createRouter({ history: createWebHashHistory(), routes: rutas });

/**
 * Guardas de navegación:
 * - El panel exige sesión de Bibliotecario o Administrador.
 * - Con sesión activa, el login lleva directo al panel.
 * - Los pasos de recuperación exigen haber completado el paso anterior.
 */
router.beforeEach((destino) => {
    if (destino.matched.some((ruta) => ruta.meta.privada) && !tieneAccesoPanel()) {
        cerrarSesion();
        return { name: 'login' };
    }
    if (destino.name === 'login' && tieneAccesoPanel()) {
        return { name: 'dashboard' };
    }
    if (destino.meta.requiere && !obtenerRecuperacion()[destino.meta.requiere]) {
        return { name: 'recuperar' };
    }
    return true;
});

router.afterEach((destino) => {
    document.title = (destino.meta.titulo ? destino.meta.titulo + ' · ' : '') + 'Biblioteca Liceísta';
});

export default router;
