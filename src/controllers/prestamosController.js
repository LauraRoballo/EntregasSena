/**
 * Controlador de préstamos y devoluciones (RF-005, RF-006 y RF-011).
 * Aplica las reglas de negocio RN-01, RN-02, RN-03, RN-05, RN-08 y RN-09.
 */
const Prestamo = require('../models/Prestamo');
const Libro = require('../models/Libro');
const Usuario = require('../models/Usuario');
const Reserva = require('../models/Reserva');
const Sancion = require('../models/Sancion');
const { ROLES, politicasPrestamo, esPersonalBiblioteca } = require('../config/politicas');
const { notificarSiguienteReserva, contarApartadosParaOtros } = require('../services/colaReservas');
const { ErrorApi, responderExito } = require('../utils/respuesta');

const MILISEGUNDOS_DIA = 24 * 60 * 60 * 1000;
const ESTADOS_ACTIVOS = ['Prestado', 'Retrasado'];
const CAMPOS_USUARIO = 'nombre apellido correo rol';
const CAMPOS_LIBRO = 'titulo autor isbn categoria';

/**
 * Marca como "Retrasado" los préstamos vigentes cuya fecha límite ya pasó.
 */
function actualizarRetrasos() {
    return Prestamo.updateMany({ estado: 'Prestado', fechaLimite: { $lt: new Date() } }, { estado: 'Retrasado' });
}

/**
 * Calcula los días de retraso comparando solo las fechas (sin la hora).
 */
function calcularDiasRetraso(fechaLimite, fechaDevolucion) {
    const limite = new Date(fechaLimite).setHours(0, 0, 0, 0);
    const devolucion = new Date(fechaDevolucion).setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((devolucion - limite) / MILISEGUNDOS_DIA));
}

/**
 * GET /api/prestamos?estado=Prestado&usuarioId=...
 * Alumnos y docentes solo ven sus propios préstamos.
 */
async function listarPrestamos(req, res) {
    await actualizarRetrasos();

    const filtro = {};
    if (req.query.estado) {
        filtro.estado = req.query.estado;
    }
    if (!esPersonalBiblioteca(req.usuario)) {
        filtro.usuario = req.usuario._id;
    } else if (req.query.usuarioId) {
        filtro.usuario = req.query.usuarioId;
    }

    const prestamos = await Prestamo.find(filtro)
        .populate('usuario', CAMPOS_USUARIO)
        .populate('libro', CAMPOS_LIBRO)
        .sort({ fechaPrestamo: -1 });
    return responderExito(res, 200, `Se encontraron ${prestamos.length} préstamo(s)`, prestamos);
}

/**
 * GET /api/prestamos/:id
 */
async function obtenerPrestamo(req, res) {
    await actualizarRetrasos();
    const prestamo = await Prestamo.findById(req.params.id)
        .populate('usuario', CAMPOS_USUARIO)
        .populate('libro', CAMPOS_LIBRO)
        .populate('bibliotecario', 'nombre apellido');

    if (!prestamo) {
        throw new ErrorApi(404, 'Préstamo no encontrado');
    }
    if (!esPersonalBiblioteca(req.usuario) && !prestamo.usuario._id.equals(req.usuario._id)) {
        throw new ErrorApi(403, 'Solo puede consultar sus propios préstamos');
    }
    return responderExito(res, 200, 'Préstamo encontrado', prestamo);
}

/**
 * Valida que el usuario pueda recibir un préstamo (RN-01 y sanciones).
 */
async function validarPrestatario(usuarioId) {
    const usuario = await Usuario.findById(usuarioId);
    if (!usuario || !usuario.activo) {
        throw new ErrorApi(404, 'El usuario no existe o está inactivo');
    }
    if (![ROLES.alumno, ROLES.docente].includes(usuario.rol)) {
        throw new ErrorApi(400, 'Solo se prestan libros a alumnos y docentes');
    }

    const sancionesActivas = await Sancion.countDocuments({ usuario: usuario._id, estado: 'Activa' });
    if (sancionesActivas > 0) {
        throw new ErrorApi(409, 'El usuario tiene sanciones activas; debe pagarlas antes de un nuevo préstamo');
    }

    const prestamosActivos = await Prestamo.countDocuments({ usuario: usuario._id, estado: { $in: ESTADOS_ACTIVOS } });
    const maximo = politicasPrestamo.maxLibros[usuario.rol];
    if (prestamosActivos >= maximo) {
        throw new ErrorApi(
            409,
            `El ${usuario.rol.toLowerCase()} ya tiene ${prestamosActivos} libro(s); el máximo es ${maximo} (RN-01)`
        );
    }
    return usuario;
}

/**
 * Calcula la fecha límite. Si no se envía, usa los días máximos del rol (RN-02).
 */
function calcularFechaLimite(usuario, fechaSolicitada) {
    const diasMaximos = politicasPrestamo.diasPrestamo[usuario.rol];
    const fechaMaxima = new Date(Date.now() + diasMaximos * MILISEGUNDOS_DIA);

    if (!fechaSolicitada) {
        return fechaMaxima;
    }
    const fechaLimite = new Date(fechaSolicitada);
    if (fechaLimite <= new Date()) {
        throw new ErrorApi(400, 'La fecha límite debe ser posterior a hoy');
    }
    if (fechaLimite > fechaMaxima) {
        throw new ErrorApi(
            400,
            `Para un ${usuario.rol.toLowerCase()} el préstamo máximo es de ${diasMaximos} días (RN-02)`
        );
    }
    return fechaLimite;
}

/**
 * Valida que el libro se pueda prestar (RN-03) respetando la cola de reservas (RN-09).
 */
async function validarLibro(libroId, usuarioId) {
    const libro = await Libro.findById(libroId);
    if (!libro) {
        throw new ErrorApi(404, 'Libro no encontrado');
    }
    if (!libro.estaDisponible()) {
        throw new ErrorApi(409, 'El libro no está disponible para préstamo (RN-03); puede reservarlo');
    }
    const apartados = await contarApartadosParaOtros(libro._id, usuarioId);
    if (libro.ejemplaresDisponibles <= apartados) {
        throw new ErrorApi(409, 'Los ejemplares disponibles están apartados para usuarios con reserva (RN-09)');
    }
    return libro;
}

/**
 * POST /api/prestamos
 * Cuerpo: { usuarioId, libroId, fechaLimite? }
 */
async function registrarPrestamo(req, res) {
    const { usuarioId, libroId, fechaLimite } = req.body;

    const usuario = await validarPrestatario(usuarioId);
    const fechaLimiteFinal = calcularFechaLimite(usuario, fechaLimite);
    await validarLibro(libroId, usuario._id);

    // Descuenta un ejemplar solo si todavía hay disponibles (operación atómica)
    const libro = await Libro.findOneAndUpdate(
        { _id: libroId, ejemplaresDisponibles: { $gt: 0 } },
        { $inc: { ejemplaresDisponibles: -1 } },
        { new: true }
    );
    if (!libro) {
        throw new ErrorApi(409, 'El último ejemplar acaba de ser prestado');
    }

    const prestamo = await Prestamo.create({
        usuario: usuario._id,
        libro: libro._id,
        bibliotecario: req.usuario._id,
        fechaLimite: fechaLimiteFinal
    });

    // Si el usuario tenía una reserva de este libro, queda atendida
    await Reserva.updateMany(
        { usuario: usuario._id, libro: libro._id, estado: { $in: ['Pendiente', 'Notificada'] } },
        { estado: 'Atendida' }
    );

    await prestamo.populate([
        { path: 'usuario', select: CAMPOS_USUARIO },
        { path: 'libro', select: CAMPOS_LIBRO }
    ]);
    return responderExito(res, 201, 'Préstamo registrado correctamente', prestamo);
}

/**
 * PUT /api/prestamos/:id/devolucion
 * Cuerpo: { observaciones? }
 * Registra la devolución, devuelve el ejemplar al inventario, genera la sanción
 * si hubo retraso (RN-05) y notifica al primero de la cola de reservas (RN-08).
 */
async function registrarDevolucion(req, res) {
    const prestamo = await Prestamo.findById(req.params.id);
    if (!prestamo) {
        throw new ErrorApi(404, 'Préstamo no encontrado');
    }
    if (prestamo.estado === 'Devuelto') {
        throw new ErrorApi(409, 'Este préstamo ya fue devuelto');
    }

    const ahora = new Date();
    const diasRetraso = calcularDiasRetraso(prestamo.fechaLimite, ahora);

    prestamo.fechaDevolucion = ahora;
    prestamo.estado = 'Devuelto';
    prestamo.diasRetraso = diasRetraso;
    prestamo.multa = diasRetraso * politicasPrestamo.multaPorDia;
    prestamo.observaciones = req.body.observaciones;
    await prestamo.save();

    const libro = await Libro.findByIdAndUpdate(prestamo.libro, { $inc: { ejemplaresDisponibles: 1 } }, { new: true });

    let sancion = null;
    if (diasRetraso > 0) {
        sancion = await Sancion.create({
            usuario: prestamo.usuario,
            prestamo: prestamo._id,
            valor: prestamo.multa,
            diasRetraso,
            motivo: `Devolución con ${diasRetraso} día(s) de retraso`
        });
    }

    const reservaNotificada = libro ? await notificarSiguienteReserva(libro) : null;

    const mensaje = sancion
        ? `Devolución registrada con ${diasRetraso} día(s) de retraso; se generó una sanción de $${prestamo.multa}`
        : 'Devolución registrada a tiempo';
    return responderExito(res, 200, mensaje, { prestamo, sancion, reservaNotificada });
}

module.exports = { listarPrestamos, obtenerPrestamo, registrarPrestamo, registrarDevolucion };
