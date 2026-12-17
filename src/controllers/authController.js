/**
 * Controlador de autenticación (RF-003 Inicio de sesión).
 */
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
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

/**
 * POST /api/auth/registro
 * Crea la cuenta de un Alumno o Docente (prototipo "Registro").
 */
async function registrarUsuario(req, res) {
    const { nombre, apellido, fechaNacimiento, rol, correo, contrasena } = req.body;
    if (await Usuario.exists({ correo: correo.toLowerCase() })) {
        throw new ErrorApi(409, 'Ya existe una cuenta con ese correo institucional');
    }
    const usuario = await Usuario.create({ nombre, apellido, fechaNacimiento, rol, correo, contrasena });
    const datosUsuario = usuario.toObject();
    delete datosUsuario.contrasena;
    return responderExito(res, 201, 'Cuenta creada correctamente', datosUsuario);
}

/**
 * POST /api/auth/recuperar
 * Genera un código de 6 dígitos válido por 15 minutos y lo guarda cifrado.
 * Mientras no se configure un servicio de correo, fuera de producción el código
 * se devuelve en "codigoPrueba" para poder probar el flujo.
 */
async function solicitarRecuperacion(req, res) {
    const usuario = await Usuario.findOne({ correo: req.body.correo.toLowerCase() });
    if (!usuario) {
        throw new ErrorApi(404, 'No existe una cuenta con ese correo institucional');
    }
    const codigo = String(crypto.randomInt(100000, 1000000));
    usuario.codigoRecuperacion = await bcrypt.hash(codigo, 10);
    usuario.codigoExpira = new Date(Date.now() + 15 * 60 * 1000);
    await usuario.save();

    const datos = process.env.NODE_ENV === 'production' ? undefined : { codigoPrueba: codigo };
    return responderExito(res, 200, 'Se envió un código de verificación al correo institucional', datos);
}

/**
 * POST /api/auth/validar-codigo
 * Si el código es correcto devuelve un token corto (15 min) para cambiar la contraseña.
 */
async function validarCodigo(req, res) {
    const usuario = await Usuario.findOne({ correo: req.body.correo.toLowerCase() }).select(
        '+codigoRecuperacion +codigoExpira'
    );
    if (!usuario || !usuario.codigoRecuperacion || usuario.codigoExpira < new Date()) {
        throw new ErrorApi(400, 'El código expiró, solicite uno nuevo');
    }
    if (!(await bcrypt.compare(req.body.codigo, usuario.codigoRecuperacion))) {
        throw new ErrorApi(400, 'Código incorrecto');
    }
    const tokenRestablecer = jwt.sign({ id: usuario._id, proposito: 'restablecer' }, process.env.JWT_SECRETO, {
        expiresIn: '15m'
    });
    return responderExito(res, 200, 'Código verificado', { tokenRestablecer });
}

/**
 * POST /api/auth/restablecer
 * Cambia la contraseña con el token entregado por validar-codigo.
 */
async function restablecerContrasena(req, res) {
    let carga;
    try {
        carga = jwt.verify(req.body.tokenRestablecer, process.env.JWT_SECRETO);
    } catch (error) {
        throw new ErrorApi(400, 'La solicitud de cambio de contraseña no es válida o expiró');
    }
    if (carga.proposito !== 'restablecer') {
        throw new ErrorApi(400, 'La solicitud de cambio de contraseña no es válida o expiró');
    }
    const usuario = await Usuario.findById(carga.id).select('+codigoRecuperacion');
    if (!usuario || !usuario.codigoRecuperacion) {
        throw new ErrorApi(400, 'La solicitud de cambio de contraseña no es válida o expiró');
    }
    usuario.contrasena = req.body.contrasena;
    usuario.codigoRecuperacion = undefined;
    usuario.codigoExpira = undefined;
    await usuario.save();
    return responderExito(res, 200, 'Se ha cambiado la contraseña. Ingrese nuevamente.');
}

module.exports = {
    iniciarSesion,
    obtenerPerfil,
    registrarUsuario,
    solicitarRecuperacion,
    validarCodigo,
    restablecerContrasena
};
