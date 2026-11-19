/**
 * Rutas de notificaciones: /api/notificaciones
 */
const express = require('express');
const { param } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const notificacionesController = require('../controllers/notificacionesController');

const router = express.Router();

router.use(verificarToken);

router.get('/', manejarAsync(notificacionesController.listarNotificaciones));
router.put(
    '/:id/leida',
    [param('id').isMongoId().withMessage('El id de la notificación no es válido'), validarCampos],
    manejarAsync(notificacionesController.marcarLeida)
);

module.exports = router;
