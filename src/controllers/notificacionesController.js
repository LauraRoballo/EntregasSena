/**
 * Controlador de notificaciones (RF-010).
 * Cada usuario consulta y marca como leídas sus notificaciones.
 */
const Notificacion = require('../models/Notificacion');
const { ErrorApi, responderExito } = require('../utils/respuesta');

/**
 * GET /api/notificaciones
 */
async function listarNotificaciones(req, res) {
    const notificaciones = await Notificacion.find({ usuario: req.usuario._id }).sort({ fecha: -1 });
    const sinLeer = notificaciones.filter((notificacion) => !notificacion.leida).length;
    return responderExito(res, 200, `Tiene ${sinLeer} notificación(es) sin leer`, notificaciones);
}

/**
 * PUT /api/notificaciones/:id/leida
 */
async function marcarLeida(req, res) {
    const notificacion = await Notificacion.findOne({ _id: req.params.id, usuario: req.usuario._id });
    if (!notificacion) {
        throw new ErrorApi(404, 'Notificación no encontrada');
    }
    notificacion.leida = true;
    await notificacion.save();
    return responderExito(res, 200, 'Notificación marcada como leída', notificacion);
}

module.exports = { listarNotificaciones, marcarLeida };
