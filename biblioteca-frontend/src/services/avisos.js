/**
 * Mensajes flotantes (toasts) de éxito o error.
 * Es un estado reactivo: cualquier vista llama notificar() y AvisosToast.vue los dibuja.
 */
import { reactive } from 'vue';

export const avisos = reactive([]);
let secuencia = 0;

/**
 * @param {string} mensaje texto a mostrar.
 * @param {'exito'|'error'} [tipo]
 */
export function notificar(mensaje, tipo = 'exito') {
    const id = ++secuencia;
    avisos.push({ id, mensaje, tipo });
    setTimeout(() => {
        const indice = avisos.findIndex((aviso) => aviso.id === id);
        if (indice >= 0) {
            avisos.splice(indice, 1);
        }
    }, 4500);
}

/** Muestra el error de la API, incluyendo cada campo inválido si los hay. */
export function notificarError(error) {
    const detalle = (error.errores || []).map((e) => e.mensaje).join(' · ');
    notificar(detalle ? error.message + ': ' + detalle : error.message, 'error');
}
