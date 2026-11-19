/**
 * Controlador de estadísticas (RF-009).
 * Resume el uso de la biblioteca: totales, libros más prestados y usuarios con
 * más préstamos.
 */
const Prestamo = require('../models/Prestamo');
const Libro = require('../models/Libro');
const Usuario = require('../models/Usuario');
const Reserva = require('../models/Reserva');
const Sancion = require('../models/Sancion');
const { responderExito } = require('../utils/respuesta');

/**
 * Agrupa los préstamos por un campo (libro o usuario) y devuelve el top 5.
 */
async function obtenerTop(campo, Modelo, camposMostrar) {
    const agrupados = await Prestamo.aggregate([
        { $group: { _id: `$${campo}`, totalPrestamos: { $sum: 1 } } },
        { $sort: { totalPrestamos: -1 } },
        { $limit: 5 }
    ]);
    const documentos = await Modelo.find({ _id: { $in: agrupados.map((item) => item._id) } }).select(camposMostrar);

    return agrupados.map((item) => ({
        ...documentos.find((documento) => documento._id.equals(item._id))?.toObject(),
        totalPrestamos: item.totalPrestamos
    }));
}

/**
 * GET /api/estadisticas
 */
async function obtenerEstadisticas(req, res) {
    const [totalLibros, totalUsuarios, prestamosActivos, prestamosRetrasados, reservasPendientes, sancionesActivas] =
        await Promise.all([
            Libro.countDocuments(),
            Usuario.countDocuments(),
            Prestamo.countDocuments({ estado: { $in: ['Prestado', 'Retrasado'] } }),
            Prestamo.countDocuments({ estado: { $in: ['Prestado', 'Retrasado'] }, fechaLimite: { $lt: new Date() } }),
            Reserva.countDocuments({ estado: { $in: ['Pendiente', 'Notificada'] } }),
            Sancion.countDocuments({ estado: 'Activa' })
        ]);

    const librosMasPrestados = await obtenerTop('libro', Libro, 'titulo autor');
    const usuariosConMasPrestamos = await obtenerTop('usuario', Usuario, 'nombre apellido rol');

    return responderExito(res, 200, 'Estadísticas de la biblioteca', {
        totales: {
            totalLibros,
            totalUsuarios,
            prestamosActivos,
            prestamosRetrasados,
            reservasPendientes,
            sancionesActivas
        },
        librosMasPrestados,
        usuariosConMasPrestamos
    });
}

module.exports = { obtenerEstadisticas };
