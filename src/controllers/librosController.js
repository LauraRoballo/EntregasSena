/**
 * Controlador de libros (RF-004 Gestión de libros).
 * El bibliotecario y el administrador registran, editan y eliminan libros;
 * todos los usuarios pueden consultar la disponibilidad.
 */
const Libro = require('../models/Libro');
const Prestamo = require('../models/Prestamo');
const Reserva = require('../models/Reserva');
const { ErrorApi, responderExito } = require('../utils/respuesta');
const { escaparTexto } = require('../utils/texto');

/**
 * GET /api/libros?buscar=texto&categoria=Novela&disponibles=true
 */
async function listarLibros(req, res) {
    const filtro = {};
    if (req.query.buscar) {
        const texto = new RegExp(escaparTexto(req.query.buscar), 'i');
        filtro.$or = [{ titulo: texto }, { autor: texto }, { isbn: texto }];
    }
    if (req.query.categoria) {
        filtro.categoria = req.query.categoria;
    }
    if (req.query.disponibles === 'true') {
        filtro.estado = 'Activo';
        filtro.ejemplaresDisponibles = { $gt: 0 };
    }
    const libros = await Libro.find(filtro).sort({ titulo: 1 });
    return responderExito(res, 200, `Se encontraron ${libros.length} libro(s)`, libros);
}

/**
 * GET /api/libros/:id
 */
async function obtenerLibro(req, res) {
    const libro = await Libro.findById(req.params.id);
    if (!libro) {
        throw new ErrorApi(404, 'Libro no encontrado');
    }
    return responderExito(res, 200, 'Libro encontrado', libro);
}

/**
 * GET /api/libros/:id/disponibilidad
 * Consulta de disponibilidad (consult_dispo del diagrama de clases).
 */
async function consultarDisponibilidad(req, res) {
    const libro = await Libro.findById(req.params.id);
    if (!libro) {
        throw new ErrorApi(404, 'Libro no encontrado');
    }
    const reservasEnEspera = await Reserva.countDocuments({ libro: libro._id, estado: 'Pendiente' });
    return responderExito(res, 200, 'Disponibilidad del libro', {
        libro: libro.titulo,
        disponible: libro.estaDisponible(),
        ejemplaresDisponibles: libro.ejemplaresDisponibles,
        ejemplaresTotales: libro.ejemplaresTotales,
        reservasEnEspera
    });
}

/**
 * POST /api/libros
 * Al registrar, todos los ejemplares quedan disponibles.
 */
async function crearLibro(req, res) {
    const datos = { ...req.body, ejemplaresDisponibles: req.body.ejemplaresTotales };
    const libro = await Libro.create(datos);
    return responderExito(res, 201, 'Libro registrado correctamente', libro);
}

/**
 * PUT /api/libros/:id
 * Si cambia la cantidad total de ejemplares, ajusta los disponibles
 * respetando los que están prestados en este momento.
 */
async function actualizarLibro(req, res) {
    const libro = await Libro.findById(req.params.id);
    if (!libro) {
        throw new ErrorApi(404, 'Libro no encontrado');
    }

    const camposPermitidos = [
        'titulo',
        'isbn',
        'autor',
        'categoria',
        'editorial',
        'anioPublicacion',
        'descripcion',
        'estado'
    ];
    camposPermitidos.forEach((campo) => {
        if (req.body[campo] !== undefined) {
            libro[campo] = req.body[campo];
        }
    });

    if (req.body.ejemplaresTotales !== undefined) {
        const prestados = libro.ejemplaresTotales - libro.ejemplaresDisponibles;
        if (req.body.ejemplaresTotales < prestados) {
            throw new ErrorApi(409, `Hay ${prestados} ejemplar(es) prestados; el total no puede ser menor`);
        }
        libro.ejemplaresTotales = req.body.ejemplaresTotales;
        libro.ejemplaresDisponibles = req.body.ejemplaresTotales - prestados;
    }

    await libro.save();
    return responderExito(res, 200, 'Libro actualizado correctamente', libro);
}

/**
 * DELETE /api/libros/:id
 * No se elimina un libro con préstamos activos.
 */
async function eliminarLibro(req, res) {
    const libro = await Libro.findById(req.params.id);
    if (!libro) {
        throw new ErrorApi(404, 'Libro no encontrado');
    }
    const prestamosActivos = await Prestamo.countDocuments({
        libro: libro._id,
        estado: { $in: ['Prestado', 'Retrasado'] }
    });
    if (prestamosActivos > 0) {
        throw new ErrorApi(409, 'El libro tiene préstamos activos, no se puede eliminar');
    }

    await Reserva.updateMany({ libro: libro._id, estado: 'Pendiente' }, { estado: 'Cancelada' });
    await libro.deleteOne();
    return responderExito(res, 200, 'Libro eliminado correctamente');
}

module.exports = {
    listarLibros,
    obtenerLibro,
    consultarDisponibilidad,
    crearLibro,
    actualizarLibro,
    eliminarLibro
};
