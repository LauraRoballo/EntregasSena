/**
 * Controlador de autenticación (RF-003 Inicio de sesión).
 */
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');
const { ErrorApi, responderExito } = require('../utils/respuesta');

/**
 * Genera el token JWT con el id y el rol del usuario.
 */
function generarToken(usuario) {
    return jwt.sign({ id: usuario._id, rol: usuario.rol }, process.env.JWT_SECRETO, {
        expiresIn: process.env.JWT_EXPIRA || '8h'
    });
}

/**
 * POST /api/auth/login
 * Valida correo institucional y contraseña; si son correctos devuelve el token.
 */
async function iniciarSesion(req, res) {
    const { correo, contrasena } = req.body;

    // Se pide explícitamente la contraseña porque en el modelo tiene select: false
    const usuario = await Usuario.findOne({ correo: correo.toLowerCase() }).select('+contrasena');
    const credencialesValidas = usuario && (await usuario.verificarContrasena(contrasena));

    // Mismo mensaje para correo o contraseña incorrectos, así no se revela cuál falló
    if (!credencialesValidas) {
        throw new ErrorApi(401, 'Error en la autenticación: correo o contraseña incorrectos');
    }
    if (!usuario.activo) {
        throw new ErrorApi(403, 'La cuenta está inactiva, comuníquese con el administrador');
    }

    const token = generarToken(usuario);
    const datosUsuario = usuario.toObject();
    delete datosUsuario.contrasena;

    return responderExito(res, 200, 'Autenticación satisfactoria', { token, usuario: datosUsuario });
}

/**
 * GET /api/auth/perfil
 * Devuelve los datos del usuario dueño del token.
 */
async function obtenerPerfil(req, res) {
    return responderExito(res, 200, 'Perfil del usuario', req.usuario);
}

module.exports = { iniciarSesion, obtenerPerfil };
