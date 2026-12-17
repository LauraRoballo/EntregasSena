<!--
    Plantilla del panel del Bibliotecario: mismo encabezado y pie del prototipo,
    menú lateral con las opciones del rol y barra superior con el usuario.
    Cada opción del menú es una ruta hija de /panel (Vue Router).
-->
<template>
    <div class="layoutPanel">
        <EncabezadoBiblioteca />
        <div :class="['panel-layout', claseRol]">
            <aside :class="['panel-sidebar', { oculto: menuOculto }]">
                <div class="panel-sidebar-header">
                    <i class="bi bi-person-badge rol-icono"></i>
                    <div>
                        <h5>{{ usuario.rol }}</h5>
                        <small>Panel de gestión</small>
                    </div>
                    <button class="btn btn-sm btn-light ms-auto boton-menu" aria-label="Menú" @click="alternarMenu">
                        <i class="bi bi-list"></i>
                    </button>
                </div>
                <ul class="panel-sidebar-nav">
                    <li v-for="opcion in opcionesMenu" :key="opcion.ruta">
                        <RouterLink :to="opcion.ruta" active-class="activo" @click="menuOculto = true">
                            <i :class="['bi', opcion.icono]"></i> {{ opcion.texto }}
                        </RouterLink>
                    </li>
                </ul>
            </aside>

            <div class="panel-content">
                <div class="panel-topbar">
                    <span class="rol-pill"><i class="bi bi-person-badge"></i> {{ usuario.rol }}</span>
                    <div class="panel-topbar-acciones">
                        <span><i class="bi bi-person"></i> {{ nombreCompleto(usuario) }}</span>
                        <a href="#" @click.prevent="salir"><i class="bi bi-box-arrow-right"></i> Cerrar sesión</a>
                    </div>
                </div>

                <div v-if="sesion.modoDemo" class="banner-demo">
                    <i class="bi bi-info-circle"></i> Modo demostración: la API no está encendida, se muestran datos de
                    ejemplo guardados en este navegador.
                </div>

                <main>
                    <RouterView :key="$route.name" />
                </main>
            </div>
        </div>
        <PieBiblioteca />
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import EncabezadoBiblioteca from '../components/EncabezadoBiblioteca.vue';
import PieBiblioteca from '../components/PieBiblioteca.vue';
import { sesion, cerrarSesion } from '../services/sesion';
import { nombreCompleto } from '../utils/formato';

const router = useRouter();
const menuOculto = ref(true);
const usuario = computed(() => sesion.usuario || { rol: '', nombre: '', apellido: '' });
const claseRol = computed(() => (usuario.value.rol === 'Administrador' ? 'rol-admin' : 'rol-bibliotecario'));

/** Opciones del menú: una por caso de uso del actor Bibliotecario. */
const opcionesMenu = [
    { ruta: '/panel/dashboard', icono: 'bi-speedometer2', texto: 'Dashboard' },
    { ruta: '/panel/libros', icono: 'bi-journal-bookmark', texto: 'Consultar Libros' },
    { ruta: '/panel/prestamos', icono: 'bi-arrow-left-right', texto: 'Préstamos' },
    { ruta: '/panel/devoluciones', icono: 'bi-arrow-return-left', texto: 'Devoluciones' },
    { ruta: '/panel/reservas', icono: 'bi-calendar-check', texto: 'Gestionar Reservas' },
    { ruta: '/panel/usuarios', icono: 'bi-people', texto: 'Consultar Usuarios' },
    { ruta: '/panel/notificaciones', icono: 'bi-bell', texto: 'Notificaciones' },
    { ruta: '/panel/perfil', icono: 'bi-person-circle', texto: 'Perfil' }
];

function alternarMenu() {
    menuOculto.value = !menuOculto.value;
}

function salir() {
    cerrarSesion();
    router.push({ name: 'login' });
}
</script>
