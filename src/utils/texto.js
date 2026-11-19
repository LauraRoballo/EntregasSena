/**
 * Utilidades de texto.
 */

/**
 * Escapa caracteres especiales para usar un texto de búsqueda dentro de una
 * expresión regular sin que el usuario pueda inyectar patrones.
 * @param {string} texto texto escrito por el usuario.
 * @returns {string}
 */
function escaparTexto(texto) {
    return String(texto).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { escaparTexto };
