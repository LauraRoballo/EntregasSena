/**
 * Cliente de la API REST.
 * Centraliza las peticiones fetch: agrega el token JWT, convierte la respuesta
 * a JSON y lanza un ErrorApi con el mensaje de la API cuando algo falla.
 * Si el servidor no responde, cambia automáticamente al modo demostración.
 */
import { CONFIG } from './config';
import { peticionDemo } from './demo';
import { sesion, obtenerToken, activarModoDemo } from './sesion';

/** Error con el mensaje, el código HTTP y la lista de errores de validación de la API. */
export class ErrorApi extends Error {
    constructor(mensaje, codigo, errores) {
        super(mensaje);
        this.codigo = codigo;
        this.errores = errores || [];
    }
}

async function peticionReal(metodo, ruta, cuerpo) {
    const encabezados = { 'Content-Type': 'application/json' };
    const token = obtenerToken();
    if (token) {
        encabezados.Authorization = 'Bearer ' + token;
    }
    const respuesta = await fetch(CONFIG.urlApi + ruta, {
        method: metodo,
        headers: encabezados,
        body: cuerpo ? JSON.stringify(cuerpo) : undefined
    });
    const json = await respuesta.json();
    return { codigo: respuesta.status, json };
}

/**
 * Envía una petición a la API.
 * @param {string} metodo GET, POST, PUT o DELETE.
 * @param {string} ruta ruta después de /api, por ejemplo '/libros'.
 * @param {object} [cuerpo] datos a enviar en JSON.
 * @returns {Promise<{ok:boolean, mensaje:string, datos:any}>}
 */
export async function peticion(metodo, ruta, cuerpo) {
    let resultado;
    if (sesion.modoDemo) {
        resultado = peticionDemo(metodo, ruta, cuerpo, obtenerToken());
    } else {
        try {
            resultado = await peticionReal(metodo, ruta, cuerpo);
        } catch (error) {
            // TypeError = no hubo conexión con el servidor
            if (!(error instanceof TypeError)) {
                throw error;
            }
            activarModoDemo();
            resultado = peticionDemo(metodo, ruta, cuerpo, obtenerToken());
        }
    }
    if (!resultado.json.ok) {
        throw new ErrorApi(resultado.json.mensaje, resultado.codigo, resultado.json.errores);
    }
    return resultado.json;
}

export const Api = {
    get: (ruta) => peticion('GET', ruta),
    post: (ruta, cuerpo) => peticion('POST', ruta, cuerpo),
    put: (ruta, cuerpo) => peticion('PUT', ruta, cuerpo || {}),
    eliminar: (ruta) => peticion('DELETE', ruta)
};
