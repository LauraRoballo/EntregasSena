/**
 * Punto de entrada: carga las variables de entorno, conecta MongoDB e inicia el servidor.
 *   npm start        -> usa MONGODB_URI del archivo .env
 *   npm run memoria  -> usa un MongoDB temporal en memoria y carga datos de prueba
 */
require('dotenv').config();
const app = require('./app');
const { conectarBaseDatos } = require('./config/db');
const { cargarDatosPrueba } = require('./seed');

const puerto = process.env.PORT || 3000;
const usarMemoria = process.argv.includes('--memoria');

async function iniciarServidor() {
    try {
        if (!process.env.JWT_SECRETO) {
            if (!usarMemoria) {
                throw new Error('No se definió JWT_SECRETO en el archivo .env');
            }
            // Solo para pruebas en memoria: clave por defecto si no se creó el archivo .env
            process.env.JWT_SECRETO = 'clave_de_desarrollo_biblioteca';
            console.warn('Aviso: se usa una clave JWT de desarrollo (cree el archivo .env para producción)');
        }
        await conectarBaseDatos(usarMemoria);
        console.log(usarMemoria ? 'Conectado a MongoDB en memoria' : 'Conectado a MongoDB');

        if (usarMemoria) {
            await cargarDatosPrueba();
        }

        app.listen(puerto, () => {
            console.log(`Servidor escuchando en http://localhost:${puerto}/api`);
        });
    } catch (error) {
        console.error('No se pudo iniciar el servidor:', error.message);
        process.exit(1);
    }
}

iniciarServidor();
