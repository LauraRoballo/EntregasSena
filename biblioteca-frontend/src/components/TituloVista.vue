<!-- Título de cada vista del panel con su ícono y una zona para botones de acción. -->
<template>
    <div class="panel-titulo">
        <h2><i :class="['bi', icono]"></i> {{ titulo }}</h2>
        <slot />
    </div>
</template>

<script setup>
defineProps({ titulo: { type: String, required: true }, icono: { type: String, required: true } });
</script>
