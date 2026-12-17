/**
 * Composable para cargar datos de la API en una vista del panel.
 * Maneja el estado "cargando", muestra el error y, si el token venció (401),
 * cierra la sesión y vuelve al inicio de sesión.
 */
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { cerrarSesion } from './sesion';

export function useCarga(funcionCarga) {
    const router = useRouter();
    const cargando = ref(true);
    const errorCarga = ref('');

    async function cargar() {
        cargando.value = true;
        errorCarga.value = '';
        try {
            await funcionCarga();
        } catch (error) {
            if (error.codigo === 401) {
                cerrarSesion();
                router.push({ name: 'login' });
                return;
            }
            errorCarga.value = error.message;
        } finally {
            cargando.value = false;
        }
    }

    return { cargando, errorCarga, cargar };
}
