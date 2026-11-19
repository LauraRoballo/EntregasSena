/**
 * Controlador del servicio de autenticación: registro e inicio de sesión.
 */
const Usuario = require('../models/Usuario');

/**
 * POST /api/registro
 * Registra un usuario nuevo con usuario y contraseña.
 */
async function registrarUsuario(req, res, next) {
    try {
        const { usuario, contrasena } = req.body;

        // Verifica que el nombre de usuario no esté registrado
        const existe = await Usuario.findOne({ usuario: usuario.toLowerCase() });
        if (existe) {
            return res.status(409).json({ ok: false, mensaje: 'El usuario ya está registrado' });
        }

        const nuevoUsuario = await Usuario.create({ usuario, contrasena });

        return res.status(201).json({
            ok: true,
            mensaje: 'Usuario registrado correctamente',
            datos: { id: nuevoUsuario._id, usuario: nuevoUsuario.usuario, fechaRegistro: nuevoUsuario.fechaRegistro }
        });
    } catch (error) {
        next(error);
    }
}

/**
 * POST /api/login
 * Si el usuario y la contraseña son correctos responde "Autenticación satisfactoria";
 * en caso contrario responde "Error en la autenticación".
 */
async function iniciarSesion(req, res, next) {
    try {
        const { usuario, contrasena } = req.body;

        const usuarioEncontrado = await Usuario.findOne({ usuario: usuario.toLowerCase() });
        const contrasenaValida = usuarioEncontrado && (await usuarioEncontrado.verificarContrasena(contrasena));

        // Se usa el mismo mensaje si falla el usuario o la contraseña, para no dar pistas
        if (!contrasenaValida) {
            return res.status(401).json({ ok: false, mensaje: 'Error en la autenticación' });
        }

        return res.status(200).json({
            ok: true,
            mensaje: 'Autenticación satisfactoria',
            datos: { id: usuarioEncontrado._id, usuario: usuarioEncontrado.usuario }
        });
    } catch (error) {
        next(error);
    }
}

module.exports = { registrarUsuario, iniciarSesion };
