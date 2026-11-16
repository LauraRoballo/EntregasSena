/**
 * Configuración de Express: middlewares, rutas y manejo de errores.
 */
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(cors());
// Convierte el cuerpo JSON de las peticiones (cumple la función de body-parser)
app.use(express.json());

// Ruta de prueba para verificar que el servidor responde
app.get('/api', (req, res) => {
    res.json({
        ok: true,
        mensaje: 'Servicio de autenticación funcionando',
        servicios: ['POST /api/registro', 'POST /api/login']
    });
});

app.use('/api', authRoutes);

// Ruta no encontrada
app.use((req, res) => {
    res.status(404).json({ ok: false, mensaje: `La ruta ${req.method} ${req.originalUrl} no existe` });
});

// Manejo de errores: evita que el servidor se detenga y responde un mensaje claro
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({ ok: false, mensaje: 'El cuerpo de la petición no es un JSON válido' });
    }
    if (error.code === 11000) {
        return res.status(409).json({ ok: false, mensaje: 'El usuario ya está registrado' });
    }
    console.error('Error no controlado:', error);
    return res.status(500).json({ ok: false, mensaje: 'Error interno del servidor' });
});

module.exports = app;
