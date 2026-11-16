/**
 * Rutas del servicio de autenticación y sus validaciones.
 */
const express = require('express');
const { body } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const authController = require('../controllers/authController');

const router = express.Router();

// Reglas comunes: el usuario y la contraseña siempre son obligatorios
const reglasCredenciales = [
    body('usuario').trim().notEmpty().withMessage('El usuario es obligatorio'),
    body('contrasena').notEmpty().withMessage('La contraseña es obligatoria')
];

// Reglas adicionales para el registro (formato del usuario y seguridad de la contraseña)
const reglasRegistro = [
    ...reglasCredenciales,
    body('usuario')
        .isLength({ min: 4, max: 30 })
        .withMessage('El usuario debe tener entre 4 y 30 caracteres')
        .matches(/^[a-zA-Z0-9._]+$/)
        .withMessage('El usuario solo puede tener letras, números, punto y guion bajo'),
    body('contrasena')
        .isLength({ min: 8 })
        .withMessage('La contraseña debe tener mínimo 8 caracteres')
        .matches(/[A-Za-z]/)
        .withMessage('La contraseña debe tener al menos una letra')
        .matches(/\d/)
        .withMessage('La contraseña debe tener al menos un número'),
    validarCampos
];

// POST /api/registro -> registro de usuario
router.post('/registro', reglasRegistro, authController.registrarUsuario);

// POST /api/login -> inicio de sesión
router.post('/login', [...reglasCredenciales, validarCampos], authController.iniciarSesion);

module.exports = router;
