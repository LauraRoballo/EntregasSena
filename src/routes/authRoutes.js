/**
 * Rutas de autenticación: /api/auth
 */
const express = require('express');
const { body } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const authController = require('../controllers/authController');

const router = express.Router();

// POST /api/auth/login -> inicio de sesión con correo institucional y contraseña
router.post(
    '/login',
    [
        body('correo')
            .trim()
            .notEmpty()
            .withMessage('El correo es obligatorio')
            .bail()
            .isEmail()
            .withMessage('El correo no tiene un formato válido'),
        body('contrasena').notEmpty().withMessage('La contraseña es obligatoria'),
        validarCampos
    ],
    manejarAsync(authController.iniciarSesion)
);

// Reglas de contraseña del prototipo "Cambiar contraseña"
const reglaContrasena = (campo) =>
    body(campo)
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%&]).{8,}$/)
        .withMessage(
            'La contraseña debe tener mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial (!@#$%&)'
        );
const reglaCorreo = body('correo')
    .trim()
    .notEmpty()
    .withMessage('El correo es obligatorio')
    .bail()
    .isEmail()
    .withMessage('El correo no tiene un formato válido');

// POST /api/auth/registro -> crear cuenta (prototipo "Registro"); solo roles Alumno o Docente
router.post(
    '/registro',
    [
        body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio'),
        body('apellido').trim().notEmpty().withMessage('El apellido es obligatorio'),
        body('fechaNacimiento').isISO8601().withMessage('La fecha de nacimiento no es válida'),
        body('rol').isIn(['Alumno', 'Docente']).withMessage('El tipo de usuario debe ser Alumno o Docente'),
        reglaCorreo,
        reglaContrasena('contrasena'),
        validarCampos
    ],
    manejarAsync(authController.registrarUsuario)
);

// POST /api/auth/recuperar -> genera y envía el código de verificación (prototipo "Olvidó su contraseña")
router.post('/recuperar', [reglaCorreo, validarCampos], manejarAsync(authController.solicitarRecuperacion));

// POST /api/auth/validar-codigo -> verifica el código de 6 dígitos (prototipo "Validar código")
router.post(
    '/validar-codigo',
    [reglaCorreo, body('codigo').matches(/^\d{6}$/).withMessage('El código debe tener 6 dígitos'), validarCampos],
    manejarAsync(authController.validarCodigo)
);

// POST /api/auth/restablecer -> guarda la nueva contraseña (prototipo "Cambiar contraseña")
router.post(
    '/restablecer',
    [body('tokenRestablecer').notEmpty().withMessage('Falta el token de restablecimiento'), reglaContrasena('contrasena'), validarCampos],
    manejarAsync(authController.restablecerContrasena)
);

// GET /api/auth/perfil -> datos del usuario autenticado
router.get('/perfil', verificarToken, manejarAsync(authController.obtenerPerfil));

module.exports = router;
