/**
 * Rutas de libros: /api/libros
 * Consultar: cualquier usuario autenticado. Registrar/editar/eliminar: Bibliotecario y Administrador.
 */
const express = require('express');
const { body, param } = require('express-validator');
const validarCampos = require('../middlewares/validarCampos');
const { verificarToken, permitirRoles } = require('../middlewares/autenticacion');
const { manejarAsync } = require('../utils/respuesta');
const { ROLES } = require('../config/politicas');
const librosController = require('../controllers/librosController');

const router = express.Router();
const soloPersonal = permitirRoles(ROLES.administrador, ROLES.bibliotecario);
const validarId = [param('id').isMongoId().withMessage('El id del libro no es válido'), validarCampos];
const anioActual = new Date().getFullYear();

const reglasCrear = [
    body('titulo')
        .trim()
        .notEmpty()
        .withMessage('El título es obligatorio')
        .isLength({ max: 200 })
        .withMessage('El título no puede superar 200 caracteres'),
    body('autor').trim().notEmpty().withMessage('El autor es obligatorio'),
    body('categoria').trim().notEmpty().withMessage('La categoría es obligatoria'),
    body('isbn')
        .optional()
        .trim()
        .matches(/^[\d-]{10,17}$/)
        .withMessage('El ISBN debe tener entre 10 y 13 dígitos'),
    body('anioPublicacion')
        .optional()
        .isInt({ min: 1000, max: anioActual })
        .withMessage(`El año debe estar entre 1000 y ${anioActual}`),
    body('ejemplaresTotales')
        .isInt({ min: 1 })
        .withMessage('ejemplaresTotales debe ser un número entero mayor a 0')
        .toInt(),
    body('estado').optional().isIn(['Activo', 'Inactivo']).withMessage('El estado debe ser Activo o Inactivo'),
    validarCampos
];

const reglasActualizar = [
    param('id').isMongoId().withMessage('El id del libro no es válido'),
    body('titulo').optional().trim().notEmpty().withMessage('El título no puede quedar vacío'),
    body('autor').optional().trim().notEmpty().withMessage('El autor no puede quedar vacío'),
    body('categoria').optional().trim().notEmpty().withMessage('La categoría no puede quedar vacía'),
    body('isbn')
        .optional()
        .trim()
        .matches(/^[\d-]{10,17}$/)
        .withMessage('El ISBN debe tener entre 10 y 13 dígitos'),
    body('anioPublicacion')
        .optional()
        .isInt({ min: 1000, max: anioActual })
        .withMessage(`El año debe estar entre 1000 y ${anioActual}`),
    body('ejemplaresTotales').optional().isInt({ min: 1 }).withMessage('ejemplaresTotales debe ser mayor a 0').toInt(),
    body('estado').optional().isIn(['Activo', 'Inactivo']).withMessage('El estado debe ser Activo o Inactivo'),
    validarCampos
];

router.use(verificarToken);

router.get('/', manejarAsync(librosController.listarLibros));
router.get('/:id', validarId, manejarAsync(librosController.obtenerLibro));
router.get('/:id/disponibilidad', validarId, manejarAsync(librosController.consultarDisponibilidad));
router.post('/', soloPersonal, reglasCrear, manejarAsync(librosController.crearLibro));
router.put('/:id', soloPersonal, reglasActualizar, manejarAsync(librosController.actualizarLibro));
router.delete('/:id', soloPersonal, validarId, manejarAsync(librosController.eliminarLibro));

module.exports = router;
