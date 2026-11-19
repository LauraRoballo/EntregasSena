/**
 * Controlador de sanciones (RN-04 y RN-05).
 * Las sanciones se generan solas al devolver con retraso; aquí se consultan y
 * se registra su pago (pago_sancion del diagrama de clases).
 */
const Sancion = require('../models/Sancion');
const { esPersonalBiblioteca } = require('../config/politicas');
const { ErrorApi, responderExito } = require('../utils/respuesta');

/**
 * GET /api/sanciones?estado=Activa
 * Alumnos y docentes solo ven sus propias sanciones.
 */
async function listarSanciones(req, res) {
    const filtro = {};
    if (req.query.estado) {
        filtro.estado = req.query.estado;
    }
    if (!esPersonalBiblioteca(req.usuario)) {
        filtro.usuario = req.usuario._id;
    }
    const sanciones = await Sancion.find(filtro)
        .populate('usuario', 'nombre apellido correo rol')
        .populate({
            path: 'prestamo',
            select: 'libro fechaLimite fechaDevolucion',
            populate: { path: 'libro', select: 'titulo' }
        })
        .sort({ fechaSancion: -1 });
    return responderExito(res, 200, `Se encontraron ${sanciones.length} sanción(es)`, sanciones);
}

/**
 * PUT /api/sanciones/:id/pagar
 */
async function pagarSancion(req, res) {
    const sancion = await Sancion.findById(req.params.id);
    if (!sancion) {
        throw new ErrorApi(404, 'Sanción no encontrada');
    }
    if (sancion.estado === 'Pagada') {
        throw new ErrorApi(409, 'La sanción ya fue pagada');
    }
    sancion.estado = 'Pagada';
    sancion.fechaPago = new Date();
    await sancion.save();
    return responderExito(res, 200, 'Pago de la sanción registrado', sancion);
}

module.exports = { listarSanciones, pagarSancion };
