/**
 * Rutas de sanciones: /api/sanciones
 */
const express = require('express');
const { param, query } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken, permitirRoles } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const { ROLES } = require('../config/politicas');
const sancionesController = require('../controllers/sancionesController');

const router = express.Router();

router.use(verificarToken);

router.get(
    '/',
    [query('estado').optional().isIn(['Activa', 'Pagada']).withMessage('Estado no válido'), validarCampos],
    manejarAsync(sancionesController.listarSanciones)
);

router.put(
    '/:id/pagar',
    permitirRoles(ROLES.administrador, ROLES.bibliotecario),
    [param('id').isMongoId().withMessage('El id de la sanción no es válido'), validarCampos],
    manejarAsync(sancionesController.pagarSancion)
);

module.exports = router;
