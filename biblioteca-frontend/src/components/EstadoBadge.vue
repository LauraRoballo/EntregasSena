<!--
    Etiqueta de color según el estado (préstamo, libro, reserva o sanción).
-->
<template>
    <span :class="['estado', clase]">{{ estado }}</span>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({ estado: { type: String, required: true } });
const CLASES = {
    Activo: 'estado-ok',
    Prestado: 'estado-ok',
    Devuelto: 'estado-neutro',
    Retrasado: 'estado-alerta',
    Inactivo: 'estado-neutro',
    Pendiente: 'estado-pendiente',
    Notificada: 'estado-ok',
    Atendida: 'estado-neutro',
    Cancelada: 'estado-neutro',
    Activa: 'estado-alerta',
    Pagada: 'estado-ok'
};
const clase = computed(() => CLASES[props.estado] || 'estado-neutro');
</script>
