/**
 * Cliente de la API REST.
 * Centraliza las peticiones fetch: agrega el token JWT, convierte la respuesta
 * a JSON y lanza un error con el mensaje de la API cuando algo falla.
 */
const Api = (function () {
    const CLAVE_TOKEN = 'bibliotecaToken';
    const CLAVE_USUARIO = 'bibliotecaUsuario';
    const CLAVE_DEMO = 'bibliotecaModoDemo';

    /**
     * Error con el mensaje y la lista de errores que devuelve la API.
     */
    class ErrorApi extends Error {
        constructor(mensaje, codigo, errores) {
            super(mensaje);
            this.codigo = codigo;
            this.errores = errores || [];
        }
    }

    function estaEnModoDemo() {
        return sessionStorage.getItem(CLAVE_DEMO) === '1';
    }

    /**
     * Realiza la petición real a la API con fetch.
     */
    async function peticionReal(metodo, ruta, cuerpo) {
        const encabezados = { 'Content-Type': 'application/json' };
        const token = sessionStorage.getItem(CLAVE_TOKEN);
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
     * Envía una petición. Si la API no responde (servidor apagado) cambia a modo demostración.
     * @param {string} metodo GET, POST, PUT o DELETE.
     * @param {string} ruta ruta después de /api, por ejemplo '/libros'.
     * @param {object} [cuerpo] datos a enviar en formato JSON.
     * @returns {Promise<object>} respuesta { ok, mensaje, datos }.
     */
    async function peticion(metodo, ruta, cuerpo) {
        let resultado;
        if (estaEnModoDemo()) {
            resultado = DemoApi.peticion(metodo, ruta, cuerpo, sessionStorage.getItem(CLAVE_TOKEN));
        } else {
            try {
                resultado = await peticionReal(metodo, ruta, cuerpo);
            } catch (error) {
                // TypeError = no hubo conexión con el servidor
                if (!(error instanceof TypeError)) {
                    throw error;
                }
                sessionStorage.setItem(CLAVE_DEMO, '1');
                resultado = DemoApi.peticion(metodo, ruta, cuerpo, sessionStorage.getItem(CLAVE_TOKEN));
            }
        }

        if (!resultado.json.ok) {
            throw new ErrorApi(resultado.json.mensaje, resultado.codigo, resultado.json.errores);
        }
        return resultado.json;
    }

    /**
     * Guarda la sesión después del login.
     */
    function guardarSesion(token, usuario) {
        sessionStorage.setItem(CLAVE_TOKEN, token);
        sessionStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    }

    function obtenerUsuario() {
        const texto = sessionStorage.getItem(CLAVE_USUARIO);
        return texto ? JSON.parse(texto) : null;
    }

    function cerrarSesion() {
        sessionStorage.removeItem(CLAVE_TOKEN);
        sessionStorage.removeItem(CLAVE_USUARIO);
        sessionStorage.removeItem(CLAVE_DEMO);
    }

    return {
        ErrorApi,
        peticion,
        guardarSesion,
        obtenerUsuario,
        cerrarSesion,
        estaEnModoDemo,
        get: (ruta) => peticion('GET', ruta),
        post: (ruta, cuerpo) => peticion('POST', ruta, cuerpo),
        put: (ruta, cuerpo) => peticion('PUT', ruta, cuerpo || {}),
        eliminar: (ruta) => peticion('DELETE', ruta)
    };
})();
