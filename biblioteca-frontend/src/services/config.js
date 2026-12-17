/**
 * Configuración del front-end.
 * urlApi: dirección de la API REST del proyecto (evidencia GA7-220501096-AA5-EV03).
 * Se puede cambiar sin tocar el código con la variable VITE_URL_API en un archivo .env.
 * Si la API no está encendida, el front-end entra en "modo demostración".
 */
export const CONFIG = {
    urlApi: import.meta.env.VITE_URL_API || 'http://localhost:3000/api'
};
