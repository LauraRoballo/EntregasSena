/**
 * Controlador de usuarios (RF-001 y RF-008).
 * Solo el administrador crea, modifica o elimina usuarios (RN-06);
 * el bibliotecario puede consultarlos.
 */
const Usuario = require('../models/Usuario');
const Prestamo = require('../models/Prestamo');
const { ErrorApi, responderExito } = require('../utils/respuesta');
const { escaparTexto } = require('../utils/texto');

/**
 * GET /api/usuarios?rol=Alumno&buscar=texto
 */
async function listarUsuarios(req, res) {
    const filtro = {};
    if (req.query.rol) {
        filtro.rol = req.query.rol;
    }
    if (req.query.buscar) {
        const texto = new RegExp(escaparTexto(req.query.buscar), 'i');
        filtro.$or = [{ nombre: texto }, { apellido: texto }, { correo: texto }];
    }
    const usuarios = await Usuario.find(filtro).sort({ apellido: 1, nombre: 1 });
    return responderExito(res, 200, `Se encontraron ${usuarios.length} usuario(s)`, usuarios);
}

/**
 * GET /api/usuarios/:id
 */
async function obtenerUsuario(req, res) {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
        throw new ErrorApi(404, 'Usuario no encontrado');
    }
    return responderExito(res, 200, 'Usuario encontrado', usuario);
}

/**
 * POST /api/usuarios
 * Registro de usuarios: no es público, lo hace el administrador (RF-001).
 */
async function crearUsuario(req, res) {
    const { nombre, apellido, correo, telefono, contrasena, rol } = req.body;
    const usuario = await Usuario.create({ nombre, apellido, correo, telefono, contrasena, rol });

    const datosUsuario = usuario.toObject();
    delete datosUsuario.contrasena;
    return responderExito(res, 201, 'Usuario registrado correctamente', datosUsuario);
}

/**
 * PUT /api/usuarios/:id
 * Actualiza datos y rol. Si llega contraseña se vuelve a cifrar (hook pre save).
 */
async function actualizarUsuario(req, res) {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
        throw new ErrorApi(404, 'Usuario no encontrado');
    }

    const camposPermitidos = ['nombre', 'apellido', 'correo', 'telefono', 'contrasena', 'rol', 'activo'];
    camposPermitidos.forEach((campo) => {
        if (req.body[campo] !== undefined) {
            usuario[campo] = req.body[campo];
        }
    });
    await usuario.save();

    const datosUsuario = usuario.toObject();
    delete datosUsuario.contrasena;
    return responderExito(res, 200, 'Usuario actualizado correctamente', datosUsuario);
}

/**
 * DELETE /api/usuarios/:id
 * No permite eliminar usuarios con préstamos sin devolver.
 */
async function eliminarUsuario(req, res) {
    const usuario = await Usuario.findById(req.params.id);
    if (!usuario) {
        throw new ErrorApi(404, 'Usuario no encontrado');
    }
    if (usuario._id.equals(req.usuario._id)) {
        throw new ErrorApi(400, 'No puede eliminar su propia cuenta');
    }

    const prestamosPendientes = await Prestamo.countDocuments({
        usuario: usuario._id,
        estado: { $in: ['Prestado', 'Retrasado'] }
    });
    if (prestamosPendientes > 0) {
        throw new ErrorApi(409, 'El usuario tiene préstamos sin devolver, no se puede eliminar');
    }

    await usuario.deleteOne();
    return responderExito(res, 200, 'Usuario eliminado correctamente');
}

module.exports = { listarUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario, eliminarUsuario };
