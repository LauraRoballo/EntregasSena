/**
 * Rutas de estadísticas: /api/estadisticas (Administrador y Bibliotecario, RF-009)
 */
const express = require('express');
const { verificarToken, permitirRoles } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const { ROLES } = require('../config/politicas');
const estadisticasController = require('../controllers/estadisticasController');

const router = express.Router();

router.get(
    '/',
    verificarToken,
    permitirRoles(ROLES.administrador, ROLES.bibliotecario),
    manejarAsync(estadisticasController.obtenerEstadisticas)
);

module.exports = router;
