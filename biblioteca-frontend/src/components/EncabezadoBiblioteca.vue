<!--
    Encabezado institucional del prototipo: escudo a la izquierda y
    el nombre "BIBLIOTECA LICEISTA" centrado sobre fondo azul institucional.
-->
<template>
    <header class="encabezadoPrototipo">
        <RouterLink to="/" class="encabezadoLogo" aria-label="Inicio">
            <img :src="escudo" alt="Escudo del colegio" />
        </RouterLink>
        <h1 class="encabezadoTitulo">BIBLIOTECA LICEISTA</h1>
        <div class="encabezadoExtra"><slot /></div>
    </header>
</template>

<script setup>
import escudo from '../assets/img/Escudo.png';
</script>
