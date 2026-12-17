<!--
    Alerta del prototipo. tipo="error" es la alerta roja (Credenciales incorrectas,
    Código incorrecto, Contraseña inválida...) y tipo="exito" la alerta verde
    (Contraseña restablecida). Emite "cerrar" al pulsar la X.
-->
<template>
    <div :class="['alertaPrototipo', 'alertaPrototipo-' + tipo, { flotante }]" role="alert">
        <i :class="['bi', 'alertaPrototipoIcono', tipo === 'exito' ? 'bi-check-circle' : 'bi-x-circle']"></i>
        <div class="flex-grow-1">
            <h5>{{ titulo }}</h5>
            <p v-if="mensaje">{{ mensaje }}</p>
            <slot />
        </div>
        <button type="button" class="alertaPrototipoCerrar" aria-label="Cerrar" @click="emit('cerrar')">
            <i class="bi bi-x-circle"></i>
        </button>
    </div>
</template>

<script setup>
defineProps({
    titulo: { type: String, required: true },
    mensaje: { type: String, default: '' },
    tipo: { type: String, default: 'error' },
    flotante: { type: Boolean, default: false }
});
const emit = defineEmits(['cerrar']);
</script>
