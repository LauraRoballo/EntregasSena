<!--
    Contenedor de mensajes flotantes de éxito o error (se apilan y desaparecen solos).
-->
<template>
    <div id="contenedorAvisos" aria-live="polite">
        <TransitionGroup name="aviso">
            <div v-for="aviso in avisos" :key="aviso.id" :class="['toast-biblioteca', 'toast-' + aviso.tipo]">
                <i :class="['bi', aviso.tipo === 'error' ? 'bi-exclamation-triangle' : 'bi-check-circle']"></i>
                {{ aviso.mensaje }}
            </div>
        </TransitionGroup>
    </div>
</template>

<script setup>
import { avisos } from '../services/avisos';
</script>
