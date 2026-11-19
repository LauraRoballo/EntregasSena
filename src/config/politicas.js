/**
 * Políticas de préstamo por rol (RF-011).
 * Se centralizan aquí para no escribir números "mágicos" en los controladores.
 * Si la biblioteca cambia sus políticas, solo se modifica este archivo.
 */
const ROLES = {
    administrador: 'Administrador',
    bibliotecario: 'Bibliotecario',
    alumno: 'Alumno',
    docente: 'Docente'
};

const politicasPrestamo = {
    // RN-01: número máximo de libros prestados al mismo tiempo según el rol
    maxLibros: {
        Alumno: 3,
        Docente: 5
    },
    // RN-02: días máximos de préstamo según el perfil
    diasPrestamo: {
        Alumno: 8,
        Docente: 15
    },
    // RN-05: valor en pesos de la multa por cada día de retraso
    multaPorDia: 1000,
    // RN-07: número máximo de reservas activas por libro
    maxReservasPorLibro: 5
};

/**
 * Indica si el usuario es personal de la biblioteca (Administrador o Bibliotecario).
 * @param {object} usuario usuario autenticado.
 * @returns {boolean}
 */
function esPersonalBiblioteca(usuario) {
    return [ROLES.administrador, ROLES.bibliotecario].includes(usuario.rol);
}

module.exports = { ROLES, politicasPrestamo, esPersonalBiblioteca };
