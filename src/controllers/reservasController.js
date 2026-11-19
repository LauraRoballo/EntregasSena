/**
 * Controlador de reservas (RF-007 Gestión de reservas).
 * Aplica RN-04 (sin reservas con sanciones activas), RN-07 (máximo de reservas
 * por libro) y RN-09 (cola por orden de solicitud).
 */
const Reserva = require('../models/Reserva');
const Libro = require('../models/Libro');
const Usuario = require('../models/Usuario');
const Prestamo = require('../models/Prestamo');
const Sancion = require('../models/Sancion');
const { ROLES, politicasPrestamo, esPersonalBiblioteca } = require('../config/politicas');
const { notificarSiguienteReserva } = require('../services/colaReservas');
const { ErrorApi, responderExito } = require('../utils/respuesta');

const ESTADOS_RESERVA_ACTIVA = ['Pendiente', 'Notificada'];

/**
 * GET /api/reservas?estado=Pendiente&libroId=...
 */
async function listarReservas(req, res) {
    const filtro = {};
    if (req.query.estado) {
        filtro.estado = req.query.estado;
    }
    if (req.query.libroId) {
        filtro.libro = req.query.libroId;
    }
    if (!esPersonalBiblioteca(req.usuario)) {
        filtro.usuario = req.usuario._id;
    }

    const reservas = await Reserva.find(filtro)
        .populate('usuario', 'nombre apellido correo rol')
        .populate('libro', 'titulo autor ejemplaresDisponibles')
        .sort({ fechaReserva: 1 });
    return responderExito(res, 200, `Se encontraron ${reservas.length} reserva(s)`, reservas);
}

/**
 * Define para quién es la reserva: el alumno/docente la hace para sí mismo;
 * el bibliotecario puede hacerla a nombre de un usuario (usuarioId).
 */
async function obtenerUsuarioReserva(req) {
    if (!esPersonalBiblioteca(req.usuario)) {
        return req.usuario;
    }
    if (!req.body.usuarioId) {
        throw new ErrorApi(400, 'Indique el usuarioId del alumno o docente que reserva');
    }
    const usuario = await Usuario.findById(req.body.usuarioId);
    if (!usuario || ![ROLES.alumno, ROLES.docente].includes(usuario.rol)) {
        throw new ErrorApi(404, 'El usuario no existe o no es alumno/docente');
    }
    return usuario;
}

/**
 * Aplica las validaciones de negocio antes de crear la reserva.
 */
async function validarReserva(usuario, libro) {
    if (libro.estado !== 'Activo') {
        throw new ErrorApi(409, 'El libro está inactivo y no se puede reservar');
    }
    if (libro.ejemplaresDisponibles > 0) {
        throw new ErrorApi(409, 'El libro tiene ejemplares disponibles; solicite el préstamo directamente');
    }
    const sancionesActivas = await Sancion.countDocuments({ usuario: usuario._id, estado: 'Activa' });
    if (sancionesActivas > 0) {
        throw new ErrorApi(409, 'Tiene sanciones activas, no puede realizar reservas (RN-04)');
    }
    const reservaPrevia = await Reserva.findOne({
        usuario: usuario._id,
        libro: libro._id,
        estado: { $in: ESTADOS_RESERVA_ACTIVA }
    });
    if (reservaPrevia) {
        throw new ErrorApi(409, 'Ya tiene una reserva activa de este libro');
    }
    const prestamoActual = await Prestamo.findOne({
        usuario: usuario._id,
        libro: libro._id,
        estado: { $in: ['Prestado', 'Retrasado'] }
    });
    if (prestamoActual) {
        throw new ErrorApi(409, 'Ya tiene este libro en préstamo');
    }
    const reservasDelLibro = await Reserva.countDocuments({
        libro: libro._id,
        estado: { $in: ESTADOS_RESERVA_ACTIVA }
    });
    if (reservasDelLibro >= politicasPrestamo.maxReservasPorLibro) {
        throw new ErrorApi(
            409,
            `El libro alcanzó el máximo de ${politicasPrestamo.maxReservasPorLibro} reservas activas (RN-07)`
        );
    }
    return reservasDelLibro;
}

/**
 * POST /api/reservas
 * Cuerpo: { libroId, usuarioId? }
 */
async function crearReserva(req, res) {
    const usuario = await obtenerUsuarioReserva(req);
    const libro = await Libro.findById(req.body.libroId);
    if (!libro) {
        throw new ErrorApi(404, 'Libro no encontrado');
    }

    const reservasPrevias = await validarReserva(usuario, libro);
    const reserva = await Reserva.create({ usuario: usuario._id, libro: libro._id });
    await reserva.populate('libro', 'titulo autor');

    return responderExito(res, 201, `Reserva registrada. Posición en la cola: ${reservasPrevias + 1}`, reserva);
}

/**
 * PUT /api/reservas/:id/cancelar
 * Si se cancela una reserva ya notificada, se notifica al siguiente de la cola.
 */
async function cancelarReserva(req, res) {
    const reserva = await Reserva.findById(req.params.id);
    if (!reserva) {
        throw new ErrorApi(404, 'Reserva no encontrada');
    }
    if (!esPersonalBiblioteca(req.usuario) && !reserva.usuario.equals(req.usuario._id)) {
        throw new ErrorApi(403, 'Solo puede cancelar sus propias reservas');
    }
    if (!ESTADOS_RESERVA_ACTIVA.includes(reserva.estado)) {
        throw new ErrorApi(409, `La reserva ya está ${reserva.estado.toLowerCase()}`);
    }

    const estabaNotificada = reserva.estado === 'Notificada';
    reserva.estado = 'Cancelada';
    await reserva.save();

    if (estabaNotificada) {
        const libro = await Libro.findById(reserva.libro);
        await notificarSiguienteReserva(libro);
    }
    return responderExito(res, 200, 'Reserva cancelada correctamente', reserva);
}

module.exports = { listarReservas, crearReserva, cancelarReserva };
