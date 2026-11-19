/**
 * Middleware que revisa el resultado de las reglas de express-validator.
 * Si hay errores, responde 400 con la lista de campos inválidos y no deja
 * que la petición llegue al controlador.
 */
const { validationResult } = require('express-validator');

function validarCampos(req, res, next) {
    const resultado = validationResult(req);

    if (!resultado.isEmpty()) {
        const errores = resultado.array().map((error) => ({
            campo: error.path,
            mensaje: error.msg
        }));
        return res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });
    }
    next();
}

module.exports = validarCampos;
