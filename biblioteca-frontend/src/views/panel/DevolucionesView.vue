<!--
    Vista Devoluciones (RF-006): registra la devolución de un préstamo activo.
    La API calcula los días de retraso, la multa y la sanción (RN-05) y avisa a la
    primera reserva en cola (RN-08). Consume GET /api/prestamos y PUT /api/prestamos/:id/devolucion.
-->
<template>
    <TituloVista titulo="Devoluciones" icono="bi-arrow-return-left" />

    <div v-if="seleccionado" ref="zonaDevolucion" class="panel-card">
        <h5>Registrar devolución</h5>
        <p class="mb-3">
            <strong>{{ nombreCompleto(seleccionado.usuario) }}</strong> · {{ seleccionado.libro.titulo }}<br />
            <small class="text-muted">
                Prestado el {{ formatearFecha(seleccionado.fechaPrestamo) }} · fecha límite
                {{ formatearFecha(seleccionado.fechaLimite) }}
            </small>
        </p>
        <form @submit.prevent="confirmar">
            <label class="form-label" for="observaciones">Observaciones</label>
            <textarea
                id="observaciones"
                v-model.trim="observaciones"
                class="form-control"
                maxlength="300"
                rows="2"
                placeholder="Estado del libro, novedades..."
            ></textarea>
            <div class="mt-3">
                <button type="submit" class="btn botonPrincipal">
                    <i class="bi bi-check-lg"></i> Confirmar devolución
                </button>
                <button type="button" class="btn btn-outline-secondary ms-2" @click="seleccionado = null">
                    Cancelar
                </button>
            </div>
        </form>
    </div>

    <CargandoSpinner v-if="cargando" />
    <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
    <template v-else>
        <div class="panel-card">
            <h5>Préstamos pendientes por devolver</h5>
            <div class="filtros-tabla">
                <input
                    v-model="busqueda"
                    type="search"
                    class="form-control panel-busqueda"
                    placeholder="Buscar por usuario o libro"
                />
            </div>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Libro</th>
                            <th>Fecha límite</th>
                            <th>Estado</th>
                            <th>Acción</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="p in activosFiltrados" :key="p._id">
                            <td>{{ nombreCompleto(p.usuario) }}</td>
                            <td>{{ p.libro.titulo }}</td>
                            <td :class="{ 'text-danger fw-semibold': new Date(p.fechaLimite) < new Date() }">
                                {{ formatearFecha(p.fechaLimite) }}
                            </td>
                            <td><EstadoBadge :estado="p.estado" /></td>
                            <td>
                                <button class="btn btn-sm botonPrincipal" @click="seleccionar(p)">
                                    Registrar devolución
                                </button>
                            </td>
                        </tr>
                        <tr v-if="!activosFiltrados.length">
                            <td colspan="5" class="texto-vacio">No hay préstamos pendientes</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="panel-card">
            <h5>Últimas devoluciones</h5>
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Usuario</th>
                            <th>Libro</th>
                            <th>Devuelto</th>
                            <th>Días retraso</th>
                            <th>Multa</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="p in devueltos" :key="p._id">
                            <td>{{ nombreCompleto(p.usuario) }}</td>
                            <td>{{ p.libro.titulo }}</td>
                            <td>{{ formatearFecha(p.fechaDevolucion) }}</td>
                            <td>{{ p.diasRetraso || 0 }}</td>
                            <td>{{ formatearPesos(p.multa) }}</td>
                        </tr>
                        <tr v-if="!devueltos.length">
                            <td colspan="5" class="texto-vacio">Aún no hay devoluciones</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </template>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import TituloVista from '../../components/TituloVista.vue';
import EstadoBadge from '../../components/EstadoBadge.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { notificar, notificarError } from '../../services/avisos';
import { formatearFecha, formatearPesos, nombreCompleto } from '../../utils/formato';

const route = useRoute();
const router = useRouter();
const activos = ref([]);
const devueltos = ref([]);
const busqueda = ref('');
const seleccionado = ref(null);
const observaciones = ref('');
const zonaDevolucion = ref(null);

const activosFiltrados = computed(() => {
    const filtro = busqueda.value.trim().toLowerCase();
    return activos.value.filter(
        (p) => !filtro || (nombreCompleto(p.usuario) + ' ' + p.libro.titulo).toLowerCase().includes(filtro)
    );
});

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const respuesta = await Api.get('/prestamos');
    activos.value = respuesta.datos.filter((p) => p.estado !== 'Devuelto');
    devueltos.value = respuesta.datos.filter((p) => p.estado === 'Devuelto').slice(0, 10);
});

onMounted(async () => {
    await cargar();
    // Si se llegó desde el botón "Devolver" de la vista Préstamos, abre ese préstamo
    if (route.params.prestamoId) {
        const prestamo = activos.value.find((p) => p._id === route.params.prestamoId);
        if (prestamo) {
            seleccionar(prestamo);
        }
    }
});

async function seleccionar(prestamo) {
    seleccionado.value = prestamo;
    observaciones.value = '';
    await nextTick();
    zonaDevolucion.value.scrollIntoView({ behavior: 'smooth' });
}

async function confirmar() {
    try {
        const respuesta = await Api.put(
            '/prestamos/' + seleccionado.value._id + '/devolucion',
            observaciones.value ? { observaciones: observaciones.value } : {}
        );
        notificar(
            respuesta.mensaje + (respuesta.datos.reservaNotificada ? ' · Se notificó la siguiente reserva.' : '')
        );
        seleccionado.value = null;
        router.replace({ name: 'devoluciones' });
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}
</script>
