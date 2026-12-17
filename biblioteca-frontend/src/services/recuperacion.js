/**
 * Datos temporales del flujo "Olvidó su contraseña" (correo y token de restablecimiento),
 * compartidos entre las pantallas Recuperar → Validar código → Cambiar contraseña.
 */
const CLAVE = 'bibliotecaRecuperacion';

export function obtenerRecuperacion() {
    const texto = sessionStorage.getItem(CLAVE);
    return texto ? JSON.parse(texto) : {};
}

export function guardarRecuperacion(datos) {
    sessionStorage.setItem(CLAVE, JSON.stringify(Object.assign(obtenerRecuperacion(), datos)));
}

export function limpiarRecuperacion() {
    sessionStorage.removeItem(CLAVE);
}
