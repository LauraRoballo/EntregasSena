<!--
    Lista de requisitos de la contraseña del prototipo "Cambiar contraseña".
    Cada requisito se marca en verde cuando la contraseña escrita lo cumple.
-->
<template>
    <div class="reglasContrasena">
        <p class="mb-2">La contraseña debe contener:</p>
        <ul>
            <li v-for="regla in REGLAS_CONTRASENA" :key="regla.texto" :class="{ cumple: regla.cumple(contrasena) }">
                <i :class="['bi', regla.cumple(contrasena) ? 'bi-check-circle-fill' : 'bi-dot']"></i>
                {{ regla.texto }}
            </li>
        </ul>
    </div>
</template>

<script setup>
import { REGLAS_CONTRASENA } from '../utils/formato';

defineProps({ contrasena: { type: String, default: '' } });
</script>
