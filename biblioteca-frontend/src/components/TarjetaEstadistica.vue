<!-- Tarjeta de indicador del dashboard (ícono, número y etiqueta). -->
<template>
    <div class="stat-card">
        <div class="stat-icono"><i :class="['bi', icono]"></i></div>
        <div>
            <p class="stat-numero">{{ numero }}</p>
            <p class="stat-label">{{ etiqueta }}</p>
        </div>
    </div>
</template>

<script setup>
defineProps({
    icono: { type: String, required: true },
    numero: { type: [Number, String], default: 0 },
    etiqueta: { type: String, required: true }
});
</script>
