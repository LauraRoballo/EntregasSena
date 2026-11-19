/**
 * Rutas de reservas: /api/reservas
 */
const express = require('express');
const { body, param, query } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const reservasController = require('../controllers/reservasController');

const router = express.Router();

router.use(verificarToken);

router.get(
    '/',
    [
        query('estado')
            .optional()
            .isIn(['Pendiente', 'Notificada', 'Atendida', 'Cancelada'])
            .withMessage('Estado no válido'),
        query('libroId').optional().isMongoId().withMessage('libroId no es válido'),
        validarCampos
    ],
    manejarAsync(reservasController.listarReservas)
);

router.post(
    '/',
    [
        body('libroId').isMongoId().withMessage('libroId es obligatorio y debe ser válido'),
        body('usuarioId').optional().isMongoId().withMessage('usuarioId no es válido'),
        validarCampos
    ],
    manejarAsync(reservasController.crearReserva)
);

router.put(
    '/:id/cancelar',
    [param('id').isMongoId().withMessage('El id de la reserva no es válido'), validarCampos],
    manejarAsync(reservasController.cancelarReserva)
);

module.exports = router;
