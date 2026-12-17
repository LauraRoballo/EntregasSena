<!--
    Plantilla de las pantallas de cuenta (prototipos Login, Registro, Olvidó su contraseña,
    Validar código, Cambiar contraseña y Contraseña restablecida):
    encabezado azul, contenido sobre fondo gris claro y pie de página institucional.
-->
<template>
    <div class="layoutAuth">
        <EncabezadoBiblioteca />
        <main class="paginaAuth">
            <RouterView />
        </main>
        <PieBiblioteca />
    </div>
</template>

<script setup>
import EncabezadoBiblioteca from '../components/EncabezadoBiblioteca.vue';
import PieBiblioteca from '../components/PieBiblioteca.vue';
</script>
