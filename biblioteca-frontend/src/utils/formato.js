/**
 * Funciones de formato y validación compartidas por las vistas.
 */

/** Formatea una fecha ISO como dd/mm/aaaa. */
export function formatearFecha(fechaIso) {
    if (!fechaIso) {
        return '—';
    }
    return new Date(fechaIso).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Formatea un valor como pesos colombianos. */
export function formatearPesos(valor) {
    return '$' + Number(valor || 0).toLocaleString('es-CO');
}

/** Nombre completo de un usuario. */
export function nombreCompleto(usuario) {
    return usuario ? usuario.nombre + ' ' + usuario.apellido : '—';
}

export const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Reglas de la contraseña definidas en el prototipo "Cambiar contraseña".
 * Cada regla tiene el texto que se muestra y la función que la verifica.
 */
export const REGLAS_CONTRASENA = [
    { texto: 'Mínimo 8 caracteres', cumple: (c) => c.length >= 8 },
    { texto: 'Al menos una letra mayúscula', cumple: (c) => /[A-Z]/.test(c) },
    { texto: 'Al menos una letra minúscula', cumple: (c) => /[a-z]/.test(c) },
    { texto: 'Al menos un número', cumple: (c) => /\d/.test(c) },
    { texto: 'Al menos un carácter especial (!@#$%&)', cumple: (c) => /[!@#$%&]/.test(c) }
];

export function contrasenaEsValida(contrasena) {
    return REGLAS_CONTRASENA.every((regla) => regla.cumple(contrasena || ''));
}
