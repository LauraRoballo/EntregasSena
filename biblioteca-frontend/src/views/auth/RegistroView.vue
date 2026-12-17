<!--
    Prototipo "Registro" (Crear cuenta).
    Campos del prototipo: nombre, apellido, fecha de nacimiento, tipo de usuario,
    correo institucional y contraseña. Consume POST /api/auth/registro.
-->
<template>
    <section class="contenedorAuth">
        <div class="avatarRegistro"><i class="bi bi-person-fill"></i></div>
        <h2 class="tituloAuth">CREAR CUENTA</h2>

        <form class="formRegistro" novalidate @submit.prevent="registrar">
            <div class="row gx-5">
                <div class="col-md-4">
                    <label for="nombre">Ingrese su nombre</label>
                    <input id="nombre" v-model.trim="formulario.nombre" :class="clase('nombre')" placeholder="Nombre" />
                    <div class="mensajeCampo">{{ errores.nombre }}</div>

                    <label for="apellido">Ingrese su apellido</label>
                    <input
                        id="apellido"
                        v-model.trim="formulario.apellido"
                        :class="clase('apellido')"
                        placeholder="Apellido"
                    />
                    <div class="mensajeCampo">{{ errores.apellido }}</div>
                </div>
                <div class="col-md-4">
                    <label for="fechaNacimiento">Ingrese su fecha de nacimiento</label>
                    <input
                        id="fechaNacimiento"
                        v-model="formulario.fechaNacimiento"
                        type="date"
                        :max="hoy"
                        :class="clase('fechaNacimiento')"
                    />
                    <div class="mensajeCampo">{{ errores.fechaNacimiento }}</div>

                    <label for="rol">Seleccione el tipo de usuario</label>
                    <select
                        id="rol"
                        v-model="formulario.rol"
                        :class="['form-select', 'form-control', { 'is-invalid': errores.rol }]"
                    >
                        <option value="" disabled>Tipo de usuario</option>
                        <option value="Alumno">Alumno</option>
                        <option value="Docente">Docente</option>
                    </select>
                    <div class="mensajeCampo">{{ errores.rol }}</div>
                </div>
                <div class="col-md-4">
                    <label for="correoRegistro">Ingrese su Correo institucional</label>
                    <input
                        id="correoRegistro"
                        v-model.trim="formulario.correo"
                        type="email"
                        :class="clase('correo')"
                        placeholder="Correo institucional"
                        autocomplete="username"
                    />
                    <div class="mensajeCampo">{{ errores.correo }}</div>

                    <label for="contrasenaRegistro">Contraseña</label>
                    <CampoContrasena
                        id="contrasenaRegistro"
                        v-model="formulario.contrasena"
                        autocomplete="new-password"
                        :invalido="Boolean(errores.contrasena)"
                    />
                    <div class="mensajeCampo">{{ errores.contrasena }}</div>
                </div>
            </div>

            <div class="text-center">
                <button class="btn botonPrincipal" type="submit" :disabled="enviando">Registrarse</button>
                <RouterLink :to="{ name: 'login' }" class="enlaceAuth">¿Ya tiene cuenta? Inicie sesión</RouterLink>
            </div>
        </form>

        <AlertaBiblioteca
            v-if="error"
            flotante
            titulo="No se pudo crear la cuenta"
            :mensaje="error"
            @cerrar="error = ''"
        />
    </section>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import AlertaBiblioteca from '../../components/AlertaBiblioteca.vue';
import CampoContrasena from '../../components/CampoContrasena.vue';
import { Api } from '../../services/api';
import { PATRON_CORREO, contrasenaEsValida } from '../../utils/formato';

const router = useRouter();
const hoy = new Date().toISOString().slice(0, 10);
const formulario = reactive({ nombre: '', apellido: '', fechaNacimiento: '', rol: '', correo: '', contrasena: '' });
const errores = reactive({});
const error = ref('');
const enviando = ref(false);

const clase = (campo) => ['form-control', { 'is-invalid': errores[campo] }];

function validar() {
    errores.nombre = formulario.nombre ? '' : 'Ingrese su nombre.';
    errores.apellido = formulario.apellido ? '' : 'Ingrese su apellido.';
    errores.fechaNacimiento = formulario.fechaNacimiento ? '' : 'Ingrese su fecha de nacimiento.';
    errores.rol = formulario.rol ? '' : 'Seleccione el tipo de usuario.';
    errores.correo = PATRON_CORREO.test(formulario.correo) ? '' : 'Ingrese un correo institucional válido.';
    errores.contrasena = contrasenaEsValida(formulario.contrasena)
        ? ''
        : 'Mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial (!@#$%&).';
    return Object.values(errores).every((mensaje) => !mensaje);
}

async function registrar() {
    error.value = '';
    if (!validar()) {
        return;
    }
    enviando.value = true;
    try {
        await Api.post('/auth/registro', { ...formulario });
        router.push({ name: 'login', query: { registro: 'ok' } });
    } catch (e) {
        error.value = e.message;
    } finally {
        enviando.value = false;
    }
}
</script>
