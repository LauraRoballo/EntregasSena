<!--
    Prototipo "Olvido su contraseña" (Recuperar contraseña).
    El usuario escribe su correo institucional y la API le envía un código de verificación.
    Consume POST /api/auth/recuperar.
-->
<template>
    <section class="contenedorAuth">
        <h2 class="tituloAuth">RECUPERAR CONTRASEÑA</h2>
        <div class="row align-items-center gy-4">
            <div class="col-md-4 text-center">
                <div class="iconoCandado"><i class="bi bi-unlock-fill"></i></div>
                <p class="textoAuth">Ingrese su correo institucional para recibir un código de verificación</p>
            </div>
            <div class="col-md-5 offset-md-1">
                <form class="formAuth" novalidate @submit.prevent="enviar">
                    <label for="correoRecuperar" class="visually-hidden">Correo institucional</label>
                    <input
                        id="correoRecuperar"
                        v-model.trim="correo"
                        type="email"
                        :class="['form-control', { 'is-invalid': errorCampo }]"
                        placeholder="Correo institucional"
                    />
                    <div class="mensajeCampo">{{ errorCampo }}</div>
                    <button class="btn botonPrincipal" type="submit" :disabled="enviando">Confirmar</button>
                </form>
                <RouterLink :to="{ name: 'login' }" class="enlaceAuth">Volver al inicio de sesión</RouterLink>
            </div>
        </div>

        <AlertaBiblioteca v-if="error" flotante titulo="Correo no registrado" :mensaje="error" @cerrar="error = ''" />
    </section>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AlertaBiblioteca from '../../components/AlertaBiblioteca.vue';
import { Api } from '../../services/api';
import { notificar } from '../../services/avisos';
import { guardarRecuperacion, limpiarRecuperacion } from '../../services/recuperacion';
import { PATRON_CORREO } from '../../utils/formato';

const router = useRouter();
const correo = ref('');
const errorCampo = ref('');
const error = ref('');
const enviando = ref(false);

async function enviar() {
    error.value = '';
    errorCampo.value = PATRON_CORREO.test(correo.value) ? '' : 'Ingrese un correo institucional válido.';
    if (errorCampo.value) {
        return;
    }
    enviando.value = true;
    try {
        const respuesta = await Api.post('/auth/recuperar', { correo: correo.value });
        limpiarRecuperacion();
        guardarRecuperacion({ correo: correo.value });
        notificar(respuesta.mensaje);
        // Sin servidor de correo (modo demostración o desarrollo) se muestra el código para la prueba
        if (respuesta.datos && respuesta.datos.codigoPrueba) {
            notificar('Código de prueba: ' + respuesta.datos.codigoPrueba);
        }
        router.push({ name: 'validarCodigo' });
    } catch (e) {
        error.value = e.message;
    } finally {
        enviando.value = false;
    }
}
</script>
