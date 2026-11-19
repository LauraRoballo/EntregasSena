/**
 * Middlewares de seguridad (RN-002 requerimiento no funcional).
 * - verificarToken: exige un token JWT válido en el encabezado Authorization.
 * - permitirRoles: restringe una ruta a ciertos roles (RN-06).
 */
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { ErrorApi } = require('../utils/respuesta');

/**
 * Valida el encabezado "Authorization: Bearer <token>" y carga el usuario en req.usuario.
 */
async function verificarToken(req, res, next) {
    try {
        const encabezado = req.headers.authorization || '';
        const [tipo, token] = encabezado.split(' ');

        if (tipo !== 'Bearer' || !token) {
            throw new ErrorApi(401, 'Debe iniciar sesión: falta el token de acceso');
        }

        const datosToken = jwt.verify(token, process.env.JWT_SECRETO);
        const usuario = await Usuario.findById(datosToken.id);

        if (!usuario || !usuario.activo) {
            throw new ErrorApi(401, 'El usuario del token no existe o está inactivo');
        }

        req.usuario = usuario;
        next();
    } catch (error) {
        // Errores propios de jsonwebtoken (token vencido o alterado)
        if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
            return next(new ErrorApi(401, 'Token inválido o vencido, inicie sesión nuevamente'));
        }
        next(error);
    }
}

/**
 * Devuelve un middleware que solo deja pasar a los roles indicados.
 * @param  {...string} rolesPermitidos roles que pueden usar la ruta.
 */
function permitirRoles(...rolesPermitidos) {
    return function (req, res, next) {
        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return next(new ErrorApi(403, 'No tiene permisos para realizar esta acción'));
        }
        next();
    };
}

module.exports = { verificarToken, permitirRoles };
