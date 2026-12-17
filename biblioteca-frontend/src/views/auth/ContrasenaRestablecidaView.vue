<!--
    Prototipo "Contraseña correcta" (Contraseña restablecida): alerta verde de éxito
    y botón para volver a iniciar sesión.
-->
<template>
    <section class="contenedorAuth">
        <h2 class="tituloAuth">CONTRASEÑA RESTABLECIDA</h2>
        <div class="row align-items-center gy-4">
            <div class="col-md-4 text-center">
                <div class="iconoCandado iconoExito"><i class="bi bi-patch-check-fill"></i></div>
            </div>
            <div class="col-md-7 text-center">
                <AlertaBiblioteca
                    v-if="alertaVisible"
                    tipo="exito"
                    titulo="Contraseña restablecida"
                    mensaje="Se ha cambiado la contraseña. Ingrese nuevamente."
                    @cerrar="alertaVisible = false"
                />
                <RouterLink :to="{ name: 'login' }" class="btn botonPrincipal mt-4">Iniciar sesión</RouterLink>
            </div>
        </div>
    </section>
</template>

<script setup>
import { ref } from 'vue';
import AlertaBiblioteca from '../../components/AlertaBiblioteca.vue';

const alertaVisible = ref(true);
</script>
