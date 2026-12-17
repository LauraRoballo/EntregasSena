<!--
    Vista Préstamos (RF-005, RF-011): registrar préstamos y consultarlos por estado.
    Muestra el límite de libros y días según el rol (RN-01, RN-02) y solo ofrece libros disponibles (RN-03).
    Consume GET /api/usuarios, GET /api/libros, GET/POST /api/prestamos.
-->
<template>
    <TituloVista titulo="Préstamos" icono="bi-arrow-left-right">
        <button class="btn botonPrincipal" @click="abrirFormulario">
            <i class="bi bi-plus-lg"></i> Registrar Préstamo
        </button>
    </TituloVista>

    <div v-if="formularioVisible" class="panel-card">
        <h5>Registrar préstamo</h5>
        <form novalidate @submit.prevent="guardar">
            <div class="row g-3">
                <div class="col-md-5">
                    <label class="form-label" for="usuarioPrestamo">Usuario (alumno o docente) *</label>
                    <select id="usuarioPrestamo" v-model="formulario.usuarioId" class="form-select">
                        <option value="">Seleccione...</option>
                        <option v-for="u in prestatarios" :key="u._id" :value="u._id">
                            {{ nombreCompleto(u) }} – {{ u.rol }}
                        </option>
                    </select>
                    <small v-if="politicaUsuario" class="text-muted d-block mt-1">{{ politicaUsuario }}</small>
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="libroPrestamo">Libro disponible *</label>
                    <select id="libroPrestamo" v-model="formulario.libroId" class="form-select">
                        <option value="">Seleccione...</option>
                        <option v-for="l in librosDisponibles" :key="l._id" :value="l._id">
                            {{ l.titulo }} ({{ l.ejemplaresDisponibles }} disp.)
                        </option>
                    </select>
                </div>
                <div class="col-md-3">
                    <label class="form-label" for="fechaLimite">Fecha límite</label>
                    <input id="fechaLimite" v-model="formulario.fechaLimite" type="date" class="form-control" />
                    <small class="text-muted">Vacía = máximo del rol</small>
                </div>
            </div>
            <div class="mt-3">
                <button type="submit" class="btn botonPrincipal">
                    <i class="bi bi-check-lg"></i> Guardar préstamo
                </button>
                <button type="button" class="btn btn-outline-secondary ms-2" @click="formularioVisible = false">
                    Cancelar
                </button>
            </div>
        </form>
    </div>

    <div class="panel-card">
        <div class="filtros-tabla">
            <label for="filtroEstado" class="mb-0">Estado:</label>
            <select id="filtroEstado" v-model="filtroEstado" class="form-select w-auto" @change="cargar">
                <option value="">Todos</option>
                <option>Prestado</option>
                <option>Retrasado</option>
                <option>Devuelto</option>
            </select>
        </div>
        <CargandoSpinner v-if="cargando" />
        <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
        <div v-else class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Usuario</th>
                        <th>Libro</th>
                        <th>Préstamo</th>
                        <th>Fecha límite</th>
                        <th>Estado</th>
                        <th>Acción</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="p in prestamos" :key="p._id">
                        <td>
                            {{ nombreCompleto(p.usuario) }}<br /><small class="text-muted">{{ p.usuario.rol }}</small>
                        </td>
                        <td>{{ p.libro.titulo }}</td>
                        <td>{{ formatearFecha(p.fechaPrestamo) }}</td>
                        <td>{{ formatearFecha(p.fechaLimite) }}</td>
                        <td><EstadoBadge :estado="p.estado" /></td>
                        <td>
                            <span v-if="p.estado === 'Devuelto'">—</span>
                            <RouterLink
                                v-else
                                class="btn btn-sm btn-outline-primary"
                                :to="{ name: 'devoluciones', params: { prestamoId: p._id } }"
                            >
                                <i class="bi bi-arrow-return-left"></i> Devolver
                            </RouterLink>
                        </td>
                    </tr>
                    <tr v-if="!prestamos.length">
                        <td colspan="6" class="texto-vacio">No hay préstamos con ese estado</td>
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

// Mismas políticas que la API (RN-01 y RN-02), solo para orientar al bibliotecario
const POLITICAS = { Alumno: { libros: 3, dias: 8 }, Docente: { libros: 5, dias: 15 } };

const prestamos = ref([]);
const filtroEstado = ref('');
const formularioVisible = ref(false);
const prestatarios = ref([]);
const librosDisponibles = ref([]);
const formulario = reactive({ usuarioId: '', libroId: '', fechaLimite: '' });

const politicaUsuario = computed(() => {
    const usuario = prestatarios.value.find((u) => u._id === formulario.usuarioId);
    if (!usuario) {
        return '';
    }
    const politica = POLITICAS[usuario.rol];
    return usuario.rol + ': máximo ' + politica.libros + ' libro(s) a la vez y ' + politica.dias + ' días de préstamo.';
});

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const respuesta = await Api.get('/prestamos' + (filtroEstado.value ? '?estado=' + filtroEstado.value : ''));
    prestamos.value = respuesta.datos;
});
onMounted(cargar);

async function abrirFormulario() {
    try {
        const [usuarios, libros] = await Promise.all([Api.get('/usuarios'), Api.get('/libros?disponibles=true')]);
        prestatarios.value = usuarios.datos.filter((u) => ['Alumno', 'Docente'].includes(u.rol));
        librosDisponibles.value = libros.datos;
        Object.assign(formulario, { usuarioId: '', libroId: '', fechaLimite: '' });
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
    const datos = { usuarioId: formulario.usuarioId, libroId: formulario.libroId };
    if (formulario.fechaLimite) {
        datos.fechaLimite = formulario.fechaLimite;
    }
    try {
        const respuesta = await Api.post('/prestamos', datos);
        notificar(respuesta.mensaje + ' · Devolver antes del ' + formatearFecha(respuesta.datos.fechaLimite));
        formularioVisible.value = false;
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}
</script>
