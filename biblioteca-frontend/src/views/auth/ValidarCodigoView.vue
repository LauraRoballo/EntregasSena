<!--
    Prototipo "Validar código": seis casillas para el código de verificación,
    enlace "¿No recibiste el código? Reenviar código" y botón Verificar.
    Estado de error del prototipo móvil "Código incorrecto".
    Consume POST /api/auth/validar-codigo y POST /api/auth/recuperar (reenvío).
-->
<template>
    <section class="contenedorAuth">
        <h2 class="tituloAuth">VALIDAR CÓDIGO</h2>
        <div class="row align-items-center gy-4">
            <div class="col-md-4 text-center">
                <div class="iconoCandado"><i class="bi bi-key-fill"></i></div>
                <p class="textoAuth">
                    Ingrese el código de verificación enviado a<br /><strong>{{ correo }}</strong>
                </p>
            </div>
            <div class="col-md-8 text-center">
                <form novalidate @submit.prevent="verificar">
                    <div class="casillasCodigo" @paste.prevent="pegar">
                        <input
                            v-for="(valor, indice) in digitos"
                            :key="indice"
                            :ref="(elemento) => (casillas[indice] = elemento)"
                            :value="valor"
                            :class="['codigoOTP', 'form-control', { 'is-invalid': error }]"
                            inputmode="numeric"
                            maxlength="1"
                            :aria-label="'Dígito ' + (indice + 1)"
                            @input="escribir(indice, $event)"
                            @keydown.backspace="retroceder(indice, $event)"
                        />
                    </div>
                    <p class="texto">¿No recibiste el código?</p>
                    <a href="#" class="reenviar" @click.prevent="reenviar">Reenviar código</a>
                    <div class="mt-3">
                        <button class="btn botonPrincipal" type="submit" :disabled="enviando">Verificar</button>
                    </div>
                </form>
            </div>
        </div>

        <AlertaBiblioteca v-if="error" flotante titulo="Código incorrecto" :mensaje="error" @cerrar="error = ''" />
    </section>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AlertaBiblioteca from '../../components/AlertaBiblioteca.vue';
import { Api } from '../../services/api';
import { notificar, notificarError } from '../../services/avisos';
import { obtenerRecuperacion, guardarRecuperacion } from '../../services/recuperacion';

const router = useRouter();
const correo = obtenerRecuperacion().correo;
const digitos = ref(['', '', '', '', '', '']);
const casillas = [];
const error = ref('');
const enviando = ref(false);

onMounted(() => casillas[0] && casillas[0].focus());

/** Guarda el dígito escrito y pasa a la siguiente casilla. */
function escribir(indice, evento) {
    const valor = evento.target.value.replace(/\D/g, '').slice(-1);
    digitos.value[indice] = valor;
    evento.target.value = valor;
    if (valor && indice < 5) {
        casillas[indice + 1].focus();
    }
}

function retroceder(indice, evento) {
    if (!digitos.value[indice] && indice > 0) {
        evento.preventDefault();
        digitos.value[indice - 1] = '';
        casillas[indice - 1].focus();
    }
}

/** Permite pegar el código completo de una vez. */
function pegar(evento) {
    const texto = (evento.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    texto.split('').forEach((digito, indice) => (digitos.value[indice] = digito));
    casillas[Math.min(texto.length, 5)].focus();
}

async function verificar() {
    error.value = '';
    const codigo = digitos.value.join('');
    if (codigo.length !== 6) {
        error.value = 'Ingrese los 6 dígitos del código.';
        return;
    }
    enviando.value = true;
    try {
        const respuesta = await Api.post('/auth/validar-codigo', { correo, codigo });
        guardarRecuperacion({ tokenRestablecer: respuesta.datos.tokenRestablecer });
        router.push({ name: 'cambiarContrasena' });
    } catch (e) {
        error.value =
            e.message === 'Código incorrecto'
                ? 'El código ingresado no es válido. Verifíquelo e inténtelo de nuevo.'
                : e.message;
        digitos.value = ['', '', '', '', '', ''];
        casillas[0].focus();
    } finally {
        enviando.value = false;
    }
}

async function reenviar() {
    try {
        const respuesta = await Api.post('/auth/recuperar', { correo });
        notificar('Se reenvió el código de verificación');
        if (respuesta.datos && respuesta.datos.codigoPrueba) {
            notificar('Código de prueba: ' + respuesta.datos.codigoPrueba);
        }
    } catch (e) {
        notificarError(e);
    }
}
</script>
