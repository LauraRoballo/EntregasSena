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

// GET /api/auth/perfil -> datos del usuario autenticado
router.get('/perfil', verificarToken, manejarAsync(authController.obtenerPerfil));

module.exports = router;
