/**
 * Utilidades para responder siempre con el mismo formato JSON:
 * { ok, mensaje, datos } o { ok, mensaje, errores }.
 */

/**
 * Error controlado de la aplicación: lleva el código HTTP que se debe devolver.
 */
class ErrorApi extends Error {
    constructor(codigoHttp, mensaje, errores) {
        super(mensaje);
        this.codigoHttp = codigoHttp;
        this.errores = errores;
    }
}

/**
 * Envía una respuesta exitosa.
 */
function responderExito(res, codigoHttp, mensaje, datos) {
    const cuerpo = { ok: true, mensaje };
    if (datos !== undefined) {
        cuerpo.datos = datos;
    }
    return res.status(codigoHttp).json(cuerpo);
}

/**
 * Envuelve un controlador async para que cualquier excepción llegue al
 * middleware de errores sin tener que escribir try/catch en cada ruta.
 */
function manejarAsync(controlador) {
    return function (req, res, next) {
        Promise.resolve(controlador(req, res, next)).catch(next);
    };
}

module.exports = { ErrorApi, responderExito, manejarAsync };
