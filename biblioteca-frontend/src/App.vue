<!--
    Componente raíz: dibuja la vista de la ruta actual y el contenedor de avisos.
-->
<template>
    <RouterView />
    <AvisosToast />
</template>

<script setup>
import AvisosToast from './components/AvisosToast.vue';
</script>
