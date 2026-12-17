<!--
    Vista Notificaciones del bibliotecario (RF-010): préstamos vencidos, reservas listas
    para entregar y sanciones por cobrar (RN-05).
    Consume GET /api/prestamos, GET /api/reservas, GET /api/sanciones y PUT /api/sanciones/:id/pagar.
-->
<template>
    <TituloVista titulo="Notificaciones" icono="bi-bell" />
    <CargandoSpinner v-if="cargando" />
    <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
    <div v-else class="panel-card">
        <ul class="lista-notificaciones">
            <li v-for="p in retrasados" :key="'p' + p._id">
                <div class="noti-icono"><i class="bi bi-exclamation-triangle"></i></div>
                <div class="noti-texto flex-grow-1">
                    <p><strong>Préstamo vencido:</strong> {{ p.libro.titulo }} – {{ nombreCompleto(p.usuario) }}</p>
                    <small>Debía devolverse el {{ formatearFecha(p.fechaLimite) }}</small>
                </div>
            </li>
            <li v-for="r in reservas" :key="'r' + r._id">
                <div class="noti-icono"><i class="bi bi-bookmark-check"></i></div>
                <div class="noti-texto flex-grow-1">
                    <p>
                        <strong>Reserva lista para entregar:</strong> {{ r.libro.titulo }} –
                        {{ nombreCompleto(r.usuario) }}
                    </p>
                    <small>Reservado el {{ formatearFecha(r.fechaReserva) }}</small>
                </div>
            </li>
            <li v-for="s in sanciones" :key="'s' + s._id">
                <div class="noti-icono"><i class="bi bi-cash-coin"></i></div>
                <div class="noti-texto flex-grow-1">
                    <p>
                        <strong>Sanción activa:</strong> {{ nombreCompleto(s.usuario) }} – {{ formatearPesos(s.valor) }}
                    </p>
                    <small>{{ s.motivo }}</small>
                </div>
                <button class="btn btn-sm botonPrincipal align-self-center" @click="pagar(s)">Registrar pago</button>
            </li>
            <li v-if="!retrasados.length && !reservas.length && !sanciones.length" class="texto-vacio">
                No hay notificaciones pendientes
            </li>
        </ul>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import TituloVista from '../../components/TituloVista.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { notificar, notificarError } from '../../services/avisos';
import { formatearFecha, formatearPesos, nombreCompleto } from '../../utils/formato';

const retrasados = ref([]);
const reservas = ref([]);
const sanciones = ref([]);

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const [p, r, s] = await Promise.all([
        Api.get('/prestamos?estado=Retrasado'),
        Api.get('/reservas?estado=Notificada'),
        Api.get('/sanciones?estado=Activa')
    ]);
    retrasados.value = p.datos;
    reservas.value = r.datos;
    sanciones.value = s.datos;
});
onMounted(cargar);

async function pagar(sancion) {
    try {
        const respuesta = await Api.put('/sanciones/' + sancion._id + '/pagar');
        notificar(respuesta.mensaje);
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}
</script>
