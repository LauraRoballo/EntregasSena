/**
 * Rutas de préstamos y devoluciones: /api/prestamos
 * Consultar: todos (alumno/docente solo ve los suyos).
 * Registrar préstamo y devolución: Bibliotecario y Administrador.
 */
const express = require('express');
const { body, param, query } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken, permitirRoles } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const { ROLES } = require('../config/politicas');
const prestamosController = require('../controllers/prestamosController');

const router = express.Router();
const soloPersonal = permitirRoles(ROLES.administrador, ROLES.bibliotecario);

router.use(verificarToken);

router.get(
    '/',
    [
        query('estado').optional().isIn(['Prestado', 'Retrasado', 'Devuelto']).withMessage('Estado no válido'),
        query('usuarioId').optional().isMongoId().withMessage('usuarioId no es válido'),
        validarCampos
    ],
    manejarAsync(prestamosController.listarPrestamos)
);

router.get(
    '/:id',
    [param('id').isMongoId().withMessage('El id del préstamo no es válido'), validarCampos],
    manejarAsync(prestamosController.obtenerPrestamo)
);

router.post(
    '/',
    soloPersonal,
    [
        body('usuarioId').isMongoId().withMessage('usuarioId es obligatorio y debe ser válido'),
        body('libroId').isMongoId().withMessage('libroId es obligatorio y debe ser válido'),
        body('fechaLimite').optional().isISO8601().withMessage('fechaLimite debe tener formato AAAA-MM-DD'),
        validarCampos
    ],
    manejarAsync(prestamosController.registrarPrestamo)
);

router.put(
    '/:id/devolucion',
    soloPersonal,
    [
        param('id').isMongoId().withMessage('El id del préstamo no es válido'),
        body('observaciones').optional().isString().isLength({ max: 300 }).withMessage('Máximo 300 caracteres'),
        validarCampos
    ],
    manejarAsync(prestamosController.registrarDevolucion)
);

module.exports = router;
