/**
 * Rutas de usuarios: /api/usuarios
 * Consultar: Administrador y Bibliotecario. Crear/editar/eliminar: solo Administrador (RN-06).
 */
const express = require('express');
const { body, param } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken, permitirRoles } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const { ROLES } = require('../config/politicas');
const usuariosController = require('../controllers/usuariosController');

const router = express.Router();
const validarId = [param('id').isMongoId().withMessage('El id del usuario no es válido'), validarCampos];

// Reglas para la contraseña: mínimo 8 caracteres, con letras y números
const reglaContrasena = (campo) =>
    campo
        .isLength({ min: 8 })
        .withMessage('La contraseña debe tener mínimo 8 caracteres')
        .matches(/[A-Za-z]/)
        .withMessage('La contraseña debe tener al menos una letra')
        .matches(/\d/)
        .withMessage('La contraseña debe tener al menos un número');

const reglasCrear = [
    body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
    body('apellido').trim().notEmpty().withMessage('El apellido es obligatorio'),
    body('correo').trim().isEmail().withMessage('El correo institucional no es válido'),
    reglaContrasena(body('contrasena')),
    body('rol')
        .isIn(Object.values(ROLES))
        .withMessage(`El rol debe ser: ${Object.values(ROLES).join(', ')}`),
    body('telefono').optional().isNumeric().withMessage('El teléfono solo debe tener números'),
    validarCampos
];

const reglasActualizar = [
    param('id').isMongoId().withMessage('El id del usuario no es válido'),
    body('nombre').optional().trim().notEmpty().withMessage('El nombre no puede quedar vacío'),
    body('apellido').optional().trim().notEmpty().withMessage('El apellido no puede quedar vacío'),
    body('correo').optional().trim().isEmail().withMessage('El correo institucional no es válido'),
    reglaContrasena(body('contrasena').optional()),
    body('rol').optional().isIn(Object.values(ROLES)).withMessage('Rol no válido'),
    body('activo').optional().isBoolean().withMessage('activo debe ser true o false'),
    validarCampos
];

router.use(verificarToken);

router.get(
    '/',
    permitirRoles(ROLES.administrador, ROLES.bibliotecario),
    manejarAsync(usuariosController.listarUsuarios)
);
router.get(
    '/:id',
    permitirRoles(ROLES.administrador, ROLES.bibliotecario),
    validarId,
    manejarAsync(usuariosController.obtenerUsuario)
);
router.post('/', permitirRoles(ROLES.administrador), reglasCrear, manejarAsync(usuariosController.crearUsuario));
router.put(
    '/:id',
    permitirRoles(ROLES.administrador),
    reglasActualizar,
    manejarAsync(usuariosController.actualizarUsuario)
);
router.delete('/:id', permitirRoles(ROLES.administrador), validarId, manejarAsync(usuariosController.eliminarUsuario));

module.exports = router;
