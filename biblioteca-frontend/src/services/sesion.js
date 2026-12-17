/**
 * Manejo de la sesión del usuario en sessionStorage.
 * Expone un estado reactivo de Vue para que el layout se actualice solo.
 */
import { reactive } from 'vue';

const CLAVE_TOKEN = 'bibliotecaToken';
const CLAVE_USUARIO = 'bibliotecaUsuario';
const CLAVE_DEMO = 'bibliotecaModoDemo';

function leerUsuario() {
    const texto = sessionStorage.getItem(CLAVE_USUARIO);
    return texto ? JSON.parse(texto) : null;
}

/** Estado reactivo compartido por toda la aplicación. */
export const sesion = reactive({
    usuario: leerUsuario(),
    modoDemo: sessionStorage.getItem(CLAVE_DEMO) === '1'
});

export function obtenerToken() {
    return sessionStorage.getItem(CLAVE_TOKEN);
}

export function guardarSesion(token, usuario) {
    sessionStorage.setItem(CLAVE_TOKEN, token);
    sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    sesion.usuario = usuario;
}

export function activarModoDemo() {
    sessionStorage.setItem(CLAVE_DEMO, '1');
    sesion.modoDemo = true;
}

export function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_TOKEN);
    sessionStorage.removeItem(CLAVE_USUARIO);
    sessionStorage.removeItem(CLAVE_DEMO);
    sesion.usuario = null;
    sesion.modoDemo = false;
}

/** Solo estos roles pueden entrar al panel de gestión. */
export const ROLES_PANEL = ['Bibliotecario', 'Administrador'];

export function tieneAccesoPanel() {
    return Boolean(sesion.usuario && obtenerToken() && ROLES_PANEL.includes(sesion.usuario.rol));
}
