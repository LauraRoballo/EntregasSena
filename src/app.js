/**
 * Configuración de la aplicación Express: middlewares globales y rutas.
 * Se separa de server.js para poder iniciar la app sin abrir el puerto.
 */
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const librosRoutes = require('./routes/librosRoutes');
const prestamosRoutes = require('./routes/prestamosRoutes');
const reservasRoutes = require('./routes/reservasRoutes');
const sancionesRoutes = require('./routes/sancionesRoutes');
const notificacionesRoutes = require('./routes/notificacionesRoutes');
const estadisticasRoutes = require('./routes/estadisticasRoutes');
const { rutaNoEncontrada, manejarErrores } = require('./middlewares/manejoErrores');

const app = express();

// Permite que el front-end (otro origen) consuma la API
app.use(cors());

// Convierte ("parsea") el cuerpo JSON de las peticiones; reemplaza al paquete body-parser
app.use(express.json());

// Ruta por defecto de prueba: confirma que el servidor responde
app.get('/api', (req, res) => {
    res.json({
        ok: true,
        mensaje: 'API Biblioteca Liceísta funcionando',
        version: '1.0.0',
        recursos: [
            '/api/auth',
            '/api/usuarios',
            '/api/libros',
            '/api/prestamos',
            '/api/reservas',
            '/api/sanciones',
            '/api/notificaciones',
            '/api/estadisticas'
        ]
    });
});

// Rutas de cada recurso
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/libros', librosRoutes);
app.use('/api/prestamos', prestamosRoutes);
app.use('/api/reservas', reservasRoutes);
app.use('/api/sanciones', sancionesRoutes);
app.use('/api/notificaciones', notificacionesRoutes);
app.use('/api/estadisticas', estadisticasRoutes);

// Rutas inexistentes y errores (siempre al final)
app.use(rutaNoEncontrada);
app.use(manejarErrores);

module.exports = app;
