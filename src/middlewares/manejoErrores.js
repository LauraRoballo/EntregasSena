/**
 * Manejo centralizado de errores.
 * Captura cualquier excepción para evitar que el servidor termine de forma
 * abrupta y devuelve un mensaje preciso al cliente (buena práctica del
 * componente formativo: capturar con catch y lanzar un mensaje claro).
 */
const { ErrorApi } = require('../utils/respuesta');

/**
 * Responde 404 cuando la ruta solicitada no existe.
 */
function rutaNoEncontrada(req, res) {
    res.status(404).json({ ok: false, mensaje: `La ruta ${req.method} ${req.originalUrl} no existe` });
}

/**
 * Traduce los distintos tipos de error a una respuesta HTTP.
 */
// eslint-disable-next-line no-unused-vars
function manejarErrores(error, req, res, next) {
    // Errores controlados por la aplicación
    if (error instanceof ErrorApi) {
        const cuerpo = { ok: false, mensaje: error.message };
        if (error.errores) {
            cuerpo.errores = error.errores;
        }
        return res.status(error.codigoHttp).json(cuerpo);
    }

    // JSON mal formado en el cuerpo de la petición
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido' });
    }

    // Identificador de MongoDB con formato incorrecto
    if (error.name === 'CastError') {
        return res.status(400).json({ ok: false, mensaje: `El valor '${error.value}' no es un identificador válido` });
    }

    // Validaciones definidas en los esquemas de mongoose
    if (error.name === 'ValidationError') {
        const errores = Object.values(error.errors).map((detalle) => ({
            campo: detalle.path,
            mensaje: detalle.message
        }));
        return res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });
    }

    // Llave duplicada (correo o ISBN repetido)
    if (error.code === 11000) {
        const campo = Object.keys(error.keyValue || {})[0] || 'campo';
        return res.status(409).json({ ok: false, mensaje: `Ya existe un registro con ese ${campo}` });
    }

    // Error no esperado: se registra en consola y se responde 500
    console.error('Error no controlado:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
}

module.exports = { rutaNoEncontrada, manejarErrores };
