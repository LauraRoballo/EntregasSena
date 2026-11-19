/**
 * Servicio de cola de reservas.
 * RN-08: al devolver un libro se notifica al primer usuario de la lista de reservas.
 * RN-09: las reservas se atienden en orden de solicitud (fecha de reserva ascendente).
 */
const Reserva = require('../models/Reserva');
const Notificacion = require('../models/Notificacion');

/**
 * Busca la reserva pendiente más antigua del libro, la marca como "Notificada"
 * y crea la notificación para el usuario.
 * @param {object} libro documento del libro que quedó disponible.
 * @returns {Promise<object|null>} la reserva notificada o null si no había cola.
 */
async function notificarSiguienteReserva(libro) {
    const siguienteReserva = await Reserva.findOne({ libro: libro._id, estado: 'Pendiente' }).sort({ fechaReserva: 1 });

    if (!siguienteReserva) {
        return null;
    }

    siguienteReserva.estado = 'Notificada';
    await siguienteReserva.save();

    await Notificacion.create({
        usuario: siguienteReserva.usuario,
        mensaje:
            `El libro "${libro.titulo}" que reservaste ya está disponible. ` +
            'Acércate a la biblioteca para reclamarlo.'
    });

    return siguienteReserva;
}

/**
 * Cuenta cuántos ejemplares del libro están "apartados" para otros usuarios
 * que ya fueron notificados y todavía no lo reclaman.
 * @param {object} libroId id del libro.
 * @param {object} usuarioId id del usuario que pide el préstamo (se excluye).
 */
function contarApartadosParaOtros(libroId, usuarioId) {
    return Reserva.countDocuments({ libro: libroId, estado: 'Notificada', usuario: { $ne: usuarioId } });
}

module.exports = { notificarSiguienteReserva, contarApartadosParaOtros };
