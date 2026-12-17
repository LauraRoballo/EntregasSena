<!--
    Vista Gestionar Reservas (RF-007): cola de reservas por turno (RN-09), registro y cancelación.
    Consume GET/POST /api/reservas y PUT /api/reservas/:id/cancelar.
-->
<template>
    <TituloVista titulo="Gestionar Reservas" icono="bi-calendar-check">
        <button class="btn botonPrincipal" @click="abrirFormulario">
            <i class="bi bi-plus-lg"></i> Registrar reserva
        </button>
    </TituloVista>

    <div v-if="formularioVisible" class="panel-card">
        <h5>Registrar reserva</h5>
        <form @submit.prevent="guardar">
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="usuarioReserva">Usuario *</label>
                    <select id="usuarioReserva" v-model="formulario.usuarioId" class="form-select">
                        <option value="">Seleccione...</option>
                        <option v-for="u in prestatarios" :key="u._id" :value="u._id">
                            {{ nombreCompleto(u) }} – {{ u.rol }}
                        </option>
                    </select>
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="libroReserva">Libro prestado *</label>
                    <select id="libroReserva" v-model="formulario.libroId" class="form-select">
                        <option value="">Seleccione...</option>
                        <option v-for="l in agotados" :key="l._id" :value="l._id">{{ l.titulo }}</option>
                    </select>
                    <small class="text-muted">Solo aparecen libros sin ejemplares disponibles.</small>
                </div>
            </div>
            <div class="mt-3">
                <button type="submit" class="btn botonPrincipal"><i class="bi bi-check-lg"></i> Guardar reserva</button>
                <button type="button" class="btn btn-outline-secondary ms-2" @click="formularioVisible = false">
                    Cancelar
                </button>
            </div>
        </form>
    </div>

    <div class="panel-card">
        <div class="filtros-tabla">
            <label for="filtroReserva" class="mb-0">Estado:</label>
            <select id="filtroReserva" v-model="filtroEstado" class="form-select w-auto" @change="cargar">
                <option value="">Todas</option>
                <option>Pendiente</option>
                <option>Notificada</option>
                <option>Atendida</option>
                <option>Cancelada</option>
            </select>
        </div>
        <CargandoSpinner v-if="cargando" />
        <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
        <div v-else class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Turno</th>
                        <th>Usuario</th>
                        <th>Libro</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="r in reservasConTurno" :key="r._id">
                        <td>{{ r.turno || '—' }}</td>
                        <td>{{ nombreCompleto(r.usuario) }}</td>
                        <td>{{ r.libro ? r.libro.titulo : '(libro eliminado)' }}</td>
                        <td>{{ formatearFecha(r.fechaReserva) }}</td>
                        <td><EstadoBadge :estado="r.estado" /></td>
                        <td>
                            <button
                                v-if="['Pendiente', 'Notificada'].includes(r.estado)"
                                class="btn btn-sm btn-outline-danger"
                                @click="cancelar(r)"
                            >
                                <i class="bi bi-x-lg"></i> Cancelar
                            </button>
                            <span v-else>—</span>
                        </td>
                    </tr>
                    <tr v-if="!reservasConTurno.length">
                        <td colspan="6" class="texto-vacio">No hay reservas</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import TituloVista from '../../components/TituloVista.vue';
import EstadoBadge from '../../components/EstadoBadge.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { notificar, notificarError } from '../../services/avisos';
import { formatearFecha, nombreCompleto } from '../../utils/formato';

const reservas = ref([]);
const filtroEstado = ref('');
const formularioVisible = ref(false);
const prestatarios = ref([]);
const agotados = ref([]);
const formulario = reactive({ usuarioId: '', libroId: '' });

/** Posición en la cola de cada libro (RN-09: orden de solicitud). */
const reservasConTurno = computed(() => {
    const contador = {};
    return reservas.value.map((reserva) => {
        const idLibro = reserva.libro ? reserva.libro._id : '';
        let turno = null;
        if (reserva.estado === 'Pendiente') {
            contador[idLibro] = (contador[idLibro] || 0) + 1;
            turno = contador[idLibro];
        }
        return { ...reserva, turno };
    });
});

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const respuesta = await Api.get('/reservas' + (filtroEstado.value ? '?estado=' + filtroEstado.value : ''));
    reservas.value = respuesta.datos;
});
onMounted(cargar);

async function abrirFormulario() {
    try {
        const [usuarios, libros] = await Promise.all([Api.get('/usuarios'), Api.get('/libros')]);
        prestatarios.value = usuarios.datos.filter((u) => ['Alumno', 'Docente'].includes(u.rol));
        // Solo se reservan libros activos sin ejemplares disponibles (RF-007)
        agotados.value = libros.datos.filter((l) => l.estado === 'Activo' && l.ejemplaresDisponibles === 0);
        Object.assign(formulario, { usuarioId: '', libroId: '' });
        formularioVisible.value = true;
    } catch (error) {
        notificarError(error);
    }
}

async function guardar() {
    if (!formulario.usuarioId || !formulario.libroId) {
        notificar('Seleccione el usuario y el libro', 'error');
        return;
    }
    try {
        const respuesta = await Api.post('/reservas', { ...formulario });
        notificar(respuesta.mensaje);
        formularioVisible.value = false;
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}

async function cancelar(reserva) {
    if (!window.confirm('¿Desea cancelar esta reserva?')) {
        return;
    }
    try {
        const respuesta = await Api.put('/reservas/' + reserva._id + '/cancelar');
        notificar(respuesta.mensaje);
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}
</script>
