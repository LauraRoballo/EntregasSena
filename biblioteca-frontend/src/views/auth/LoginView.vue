<!--
    Prototipo "Login" / "Inicio de sesión" (RF-003).
    Estado de error del prototipo móvil "Credenciales incorrectas".
    Consume POST /api/auth/login.
-->
<template>
    <section class="contenedorAuth contenedorAngosto">
        <h2 class="tituloAuth">INICIO DE SESIÓN</h2>

        <AlertaBiblioteca
            v-if="exito"
            tipo="exito"
            :titulo="exito.titulo"
            :mensaje="exito.mensaje"
            @cerrar="exito = null"
        />

        <form class="formAuth" novalidate @submit.prevent="iniciarSesion">
            <label for="correo" class="visually-hidden">Correo institucional</label>
            <input
                id="correo"
                v-model.trim="correo"
                type="email"
                :class="['form-control', { 'is-invalid': errores.correo }]"
                placeholder="Correo institucional"
                autocomplete="username"
            />
            <div class="mensajeCampo">{{ errores.correo }}</div>

            <label for="contrasena" class="visually-hidden">Contraseña</label>
            <CampoContrasena id="contrasena" v-model="contrasena" :invalido="Boolean(errores.contrasena)" />
            <div class="mensajeCampo">{{ errores.contrasena }}</div>

            <button class="btn botonPrincipal" type="submit" :disabled="enviando">
                <span v-if="enviando" class="spinner-border spinner-border-sm"></span>
                Inicio de sesión
            </button>
        </form>

        <RouterLink :to="{ name: 'registro' }" class="enlaceAuth">Registrarse</RouterLink>
        <RouterLink :to="{ name: 'recuperar' }" class="enlaceAuth">¿Olvidó su contraseña?</RouterLink>

        <p class="pruebaAuth">Usuario de prueba: bibliotecaria@liceofemenino.edu.co · Biblio12345</p>

        <AlertaBiblioteca
            v-if="error"
            flotante
            titulo="Credenciales incorrectas"
            :mensaje="error"
            @cerrar="error = ''"
        />
    </section>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AlertaBiblioteca from '../../components/AlertaBiblioteca.vue';
import CampoContrasena from '../../components/CampoContrasena.vue';
import { Api } from '../../services/api';
import { guardarSesion, cerrarSesion, ROLES_PANEL } from '../../services/sesion';
import { PATRON_CORREO } from '../../utils/formato';

const router = useRouter();
const route = useRoute();
const correo = ref('');
const contrasena = ref('');
const errores = reactive({ correo: '', contrasena: '' });
const error = ref('');
const enviando = ref(false);

// Mensaje que llega desde el Registro
const exito = ref(
    route.query.registro === 'ok'
        ? { titulo: 'Cuenta creada', mensaje: 'Su cuenta fue registrada. Ingrese con su correo y contraseña.' }
        : null
);

/** Valida los campos antes de enviar; devuelve true si son correctos. */
function validar() {
    errores.correo = !correo.value
        ? 'Ingrese el correo institucional.'
        : !PATRON_CORREO.test(correo.value)
          ? 'El correo no es válido.'
          : '';
    errores.contrasena = contrasena.value ? '' : 'Ingrese la contraseña.';
    return !errores.correo && !errores.contrasena;
}

async function iniciarSesion() {
    error.value = '';
    if (!validar()) {
        return;
    }
    enviando.value = true;
    try {
        const respuesta = await Api.post('/auth/login', { correo: correo.value, contrasena: contrasena.value });
        const usuario = respuesta.datos.usuario;
        // Este front-end es el panel de gestión: solo Bibliotecario y Administrador
        if (!ROLES_PANEL.includes(usuario.rol)) {
            cerrarSesion();
            error.value = 'Este módulo corresponde al panel del bibliotecario. Su rol es: ' + usuario.rol + '.';
            return;
        }
        guardarSesion(respuesta.datos.token, usuario);
        router.push({ name: 'dashboard' });
    } catch (e) {
        error.value = 'El correo institucional o la contraseña son incorrectos. Inténtelo nuevamente.';
        if (e.codigo && e.codigo !== 401) {
            error.value = e.message;
        }
    } finally {
        enviando.value = false;
    }
}
</script>
