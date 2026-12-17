<!--
    Campo de contraseña con el botón de "ojo" del prototipo para mostrar u ocultar el texto.
    Se usa con v-model.
-->
<template>
    <div class="campoContrasena">
        <input
            :id="id"
            :value="modelValue"
            :type="visible ? 'text' : 'password'"
            :placeholder="placeholder"
            :autocomplete="autocomplete"
            :class="['form-control', { 'is-invalid': invalido }]"
            @input="emit('update:modelValue', $event.target.value)"
        />
        <button
            type="button"
            class="botonOjo"
            :aria-label="visible ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            @click="visible = !visible"
        >
            <i :class="['bi', visible ? 'bi-eye' : 'bi-eye-slash']"></i>
        </button>
    </div>
</template>

<script setup>
import { ref } from 'vue';

defineProps({
    modelValue: { type: String, default: '' },
    id: { type: String, required: true },
    placeholder: { type: String, default: 'Contraseña' },
    autocomplete: { type: String, default: 'current-password' },
    invalido: { type: Boolean, default: false }
});
const emit = defineEmits(['update:modelValue']);
const visible = ref(false);
</script>
