<!--
    Vista Dashboard (RF-009): indicadores generales, préstamos recientes y libros más prestados.
    Consume GET /api/estadisticas y GET /api/prestamos.
-->
<template>
    <TituloVista titulo="Dashboard" icono="bi-speedometer2" />
    <CargandoSpinner v-if="cargando" />
    <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
    <template v-else>
        <div class="stats-grid">
            <TarjetaEstadistica
                icono="bi-arrow-left-right"
                :numero="totales.prestamosActivos"
                etiqueta="Préstamos activos"
            />
            <TarjetaEstadistica
                icono="bi-exclamation-triangle"
                :numero="totales.prestamosRetrasados"
                etiqueta="Préstamos retrasados"
            />
            <TarjetaEstadistica
                icono="bi-calendar-check"
                :numero="totales.reservasPendientes"
                etiqueta="Reservas pendientes"
            />
            <TarjetaEstadistica
                icono="bi-journal-bookmark"
                :numero="totales.totalLibros"
                etiqueta="Libros en catálogo"
            />
        </div>
        <div class="row g-4">
            <div class="col-lg-8">
                <div class="panel-card">
                    <h5>Préstamos recientes</h5>
                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Fecha</th>
                                    <th>Usuario</th>
                                    <th>Libro</th>
                                    <th>Fecha límite</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="prestamo in recientes" :key="prestamo._id">
                                    <td>{{ formatearFecha(prestamo.fechaPrestamo) }}</td>
                                    <td>{{ nombreCompleto(prestamo.usuario) }}</td>
                                    <td>{{ prestamo.libro.titulo }}</td>
                                    <td>{{ formatearFecha(prestamo.fechaLimite) }}</td>
                                    <td><EstadoBadge :estado="prestamo.estado" /></td>
                                </tr>
                                <tr v-if="!recientes.length">
                                    <td colspan="5" class="texto-vacio">No hay préstamos registrados</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            <div class="col-lg-4">
                <div class="panel-card">
                    <h5>Libros más prestados</h5>
                    <ul class="list-unstyled mb-0">
                        <li
                            v-for="libro in masPrestados"
                            :key="libro.titulo"
                            class="d-flex justify-content-between py-1"
                        >
                            <span>{{ libro.titulo }}</span><strong>{{ libro.totalPrestamos }}</strong>
                        </li>
                        <li v-if="!masPrestados.length" class="texto-vacio">Sin datos</li>
                    </ul>
                    <RouterLink :to="{ name: 'prestamos' }" class="btn botonPrincipal btn-sm mt-3">
                        <i class="bi bi-plus-lg"></i> Registrar préstamo
                    </RouterLink>
                </div>
            </div>
        </div>
    </template>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import TituloVista from '../../components/TituloVista.vue';
import TarjetaEstadistica from '../../components/TarjetaEstadistica.vue';
import EstadoBadge from '../../components/EstadoBadge.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { formatearFecha, nombreCompleto } from '../../utils/formato';

const totales = ref({});
const recientes = ref([]);
const masPrestados = ref([]);

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const [estadisticas, prestamos] = await Promise.all([Api.get('/estadisticas'), Api.get('/prestamos')]);
    totales.value = estadisticas.datos.totales;
    masPrestados.value = estadisticas.datos.librosMasPrestados;
    recientes.value = prestamos.datos.slice(0, 6);
});
onMounted(cargar);
</script>
