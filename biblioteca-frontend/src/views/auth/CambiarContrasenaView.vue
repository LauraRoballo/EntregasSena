<!--
    Prototipo "Cambiar contraseña": requisitos de la contraseña a la izquierda y
    los campos Contraseña / Confirme la contraseña con el botón de ojo.
    Estados de error de los prototipos móviles "Contraseña inválida" y "Contraseña diferente".
    Consume POST /api/auth/restablecer.
-->
<template>
    <section class="contenedorAuth">
        <h2 class="tituloAuth">CAMBIAR CONTRASEÑA</h2>
        <div class="row align-items-center gy-4">
            <div class="col-md-4">
                <div class="iconoCandado text-center"><i class="bi bi-shield-lock-fill"></i></div>
                <ReglasContrasena :contrasena="contrasena" />
            </div>
            <div class="col-md-5 offset-md-1">
                <form class="formAuth" novalidate @submit.prevent="cambiar">
                    <label for="nuevaContrasena" class="visually-hidden">Contraseña</label>
                    <CampoContrasena
                        id="nuevaContrasena"
                        v-model="contrasena"
                        autocomplete="new-password"
                        :invalido="error.titulo === 'Contraseña inválida'"
                    />
                    <label for="confirmarContrasena" class="visually-hidden">Confirme la contraseña</label>
                    <CampoContrasena
                        id="confirmarContrasena"
                        v-model="confirmacion"
                        placeholder="Confirme la contraseña"
                        autocomplete="new-password"
                        :invalido="error.titulo === 'Las contraseñas no coinciden'"
                    />
                    <button class="btn botonPrincipal mt-3" type="submit" :disabled="enviando">Confirmar</button>
                </form>
            </div>
        </div>

        <AlertaBiblioteca
            v-if="error.titulo"
            flotante
            :titulo="error.titulo"
            :mensaje="error.mensaje"
            @cerrar="error = {}"
        />
    </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AlertaBiblioteca from '../../components/AlertaBiblioteca.vue';
import CampoContrasena from '../../components/CampoContrasena.vue';
import ReglasContrasena from '../../components/ReglasContrasena.vue';
import { Api } from '../../services/api';
import { obtenerRecuperacion, limpiarRecuperacion } from '../../services/recuperacion';
import { contrasenaEsValida } from '../../utils/formato';

const router = useRouter();
const contrasena = ref('');
const confirmacion = ref('');
const error = ref({});
const enviando = ref(false);

async function cambiar() {
    error.value = {};
    if (!contrasenaEsValida(contrasena.value)) {
        error.value = { titulo: 'Contraseña inválida', mensaje: 'La contraseña no cumple los requisitos indicados.' };
        return;
    }
    if (contrasena.value !== confirmacion.value) {
        error.value = {
            titulo: 'Las contraseñas no coinciden',
            mensaje: 'Escriba la misma contraseña en ambos campos.'
        };
        return;
    }
    enviando.value = true;
    try {
        await Api.post('/auth/restablecer', {
            tokenRestablecer: obtenerRecuperacion().tokenRestablecer,
            contrasena: contrasena.value
        });
        limpiarRecuperacion();
        router.push({ name: 'contrasenaRestablecida' });
    } catch (e) {
        error.value = { titulo: 'No se pudo cambiar la contraseña', mensaje: e.message };
    } finally {
        enviando.value = false;
    }
}
</script>
