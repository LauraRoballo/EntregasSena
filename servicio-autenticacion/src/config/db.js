/**
 * Conexión a la base de datos MongoDB usando mongoose.
 *
 * - Modo normal: se conecta a la cadena MONGODB_URI del archivo .env
 *   (MongoDB local o MongoDB Atlas).
 * - Modo memoria (npm run memoria): levanta un MongoDB temporal en memoria con
 *   mongodb-memory-server. Sirve para probar la API sin instalar MongoDB;
 *   los datos se pierden al detener el servidor.
 */
const mongoose = require('mongoose');

// Referencia al servidor en memoria (solo se usa en modo memoria)
let servidorMemoria = null;

/**
 * Abre la conexión con MongoDB.
 * @param {boolean} usarMemoria indica si se debe usar la base de datos en memoria.
 * @returns {Promise<string>} la cadena de conexión utilizada.
 */
async function conectarBaseDatos(usarMemoria) {
    let cadenaConexion = process.env.MONGODB_URI;

    if (usarMemoria) {
        // Se carga solo cuando se necesita, porque es una dependencia de desarrollo
        const { MongoMemoryServer } = require('mongodb-memory-server');
        servidorMemoria = await MongoMemoryServer.create();
        cadenaConexion = servidorMemoria.getUri('servicio_autenticacion');
    }

    if (!cadenaConexion) {
        throw new Error('No se definió MONGODB_URI en el archivo .env');
    }

    await mongoose.connect(cadenaConexion);
    return cadenaConexion;
}

/**
 * Cierra la conexión (y el servidor en memoria si existe).
 */
async function desconectarBaseDatos() {
    await mongoose.disconnect();
    if (servidorMemoria) {
        await servidorMemoria.stop();
    }
}

module.exports = { conectarBaseDatos, desconectarBaseDatos };
