/**
 * Revisa el resultado de las reglas de express-validator.
 * Si algún campo es inválido responde 400 con la lista de errores.
 */
const { validationResult } = require('express-validator');

function validarCampos(req, res, next) {
    const resultado = validationResult(req);

    if (!resultado.isEmpty()) {
        const errores = resultado.array().map((error) => ({ campo: error.path, mensaje: error.msg }));
        return res.status(400).json({ ok: false, mensaje: 'Datos inválidos', errores });
    }
    next();
}

module.exports = validarCampos;
