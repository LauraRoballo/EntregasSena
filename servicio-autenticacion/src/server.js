/**
 * Punto de entrada: carga el .env, conecta MongoDB e inicia el servidor.
 *   npm start        -> usa MONGODB_URI del archivo .env
 *   npm run memoria  -> usa un MongoDB temporal en memoria (no requiere instalar MongoDB)
 */
require('dotenv').config();
const app = require('./app');
const { conectarBaseDatos } = require('./config/db');

const puerto = process.env.PORT || 4000;
const usarMemoria = process.argv.includes('--memoria');

async function iniciarServidor() {
    try {
        await conectarBaseDatos(usarMemoria);
        console.log(usarMemoria ? 'Conectado a MongoDB en memoria' : 'Conectado a MongoDB');

        app.listen(puerto, () => {
            console.log(`Servicio de autenticación en http://localhost:${puerto}/api`);
        });
    } catch (error) {
        console.error('No se pudo iniciar el servidor:', error.message);
        process.exit(1);
    }
}

iniciarServidor();
