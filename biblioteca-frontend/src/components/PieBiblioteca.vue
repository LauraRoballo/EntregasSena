<!--
    Pie de página del prototipo: enlaces a los módulos (Catálogo de libros,
    Préstamos, Reservas y Devoluciones), redes sociales, escudo y nombre del colegio.
-->
<template>
    <footer class="piePrototipo">
        <div class="container-fluid px-4">
            <div class="row align-items-start gy-4">
                <nav class="col-md-4 pieEnlaces" aria-label="Módulos">
                    <RouterLink to="/panel/libros">Catálogo de libros</RouterLink>
                    <RouterLink to="/panel/prestamos">Préstamos</RouterLink>
                    <RouterLink to="/panel/reservas">Reservas</RouterLink>
                    <RouterLink to="/panel/devoluciones">Devoluciones</RouterLink>
                </nav>
                <div class="col-md-2 pieRedes">
                    <a :href="redes.facebook" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                        <i class="bi bi-facebook"></i>
                    </a>
                    <a :href="redes.instagram" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                        <i class="bi bi-instagram"></i>
                    </a>
                    <a :href="redes.ubicacion" target="_blank" rel="noopener noreferrer" aria-label="Ubicación">
                        <i class="bi bi-geo-alt-fill"></i>
                    </a>
                </div>
                <div class="col-md-6 pieColegio">
                    <img :src="escudo" alt="Escudo del colegio" />
                    <div>
                        <h5>COLEGIO LICEO FEMENINO MERCEDES NARIÑO</h5>
                        <small>&copy; {{ anio }} Biblioteca Liceísta</small>
                    </div>
                </div>
            </div>
        </div>
    </footer>
</template>

<script setup>
import escudo from '../assets/img/Escudo.png';

const anio = new Date().getFullYear();
const redes = {
    facebook: 'https://www.facebook.com/liceofemenino.mercedesnarino.1/?locale=es_LA',
    instagram: 'https://www.instagram.com/colegiolfcmn5/?hl=es',
    ubicacion:
        'https://www.waze.com/es-419/live-map/directions/colegio-liceo-femenino-mercedes-narino-av.-caracas-greater-norte-23-54-bogota?to=place.w.187367470.1873674698.957925'
};
</script>
