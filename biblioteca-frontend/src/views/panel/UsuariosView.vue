<!--
    Vista Consultar Usuarios (RF-008; solo consulta para el bibliotecario: RN-06).
    Consume GET /api/usuarios?rol=&buscar=.
-->
<template>
    <TituloVista titulo="Consultar Usuarios" icono="bi-people" />
    <div class="panel-card">
        <div class="filtros-tabla">
            <input
                v-model="busqueda"
                type="search"
                class="form-control panel-busqueda"
                placeholder="Buscar por nombre o correo"
                @input="buscarConPausa"
            />
            <select v-model="rol" class="form-select w-auto" @change="cargar">
                <option value="">Todos los roles</option>
                <option>Alumno</option>
                <option>Docente</option>
                <option>Bibliotecario</option>
                <option>Administrador</option>
            </select>
        </div>
        <CargandoSpinner v-if="cargando" />
        <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
        <div v-else class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Nombre</th>
                        <th>Correo institucional</th>
                        <th>Teléfono</th>
                        <th>Rol</th>
                        <th>Estado</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="u in usuarios" :key="u._id">
                        <td>{{ nombreCompleto(u) }}</td>
                        <td>{{ u.correo }}</td>
                        <td>{{ u.telefono || '—' }}</td>
                        <td>{{ u.rol }}</td>
                        <td><EstadoBadge :estado="u.activo ? 'Activo' : 'Inactivo'" /></td>
                    </tr>
                    <tr v-if="!usuarios.length">
                        <td colspan="5" class="texto-vacio">No se encontraron usuarios</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import TituloVista from '../../components/TituloVista.vue';
import EstadoBadge from '../../components/EstadoBadge.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { nombreCompleto } from '../../utils/formato';

const usuarios = ref([]);
const busqueda = ref('');
const rol = ref('');

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const parametros = new URLSearchParams();
    if (rol.value) {
        parametros.set('rol', rol.value);
    }
    if (busqueda.value.trim()) {
        parametros.set('buscar', busqueda.value.trim());
    }
    const respuesta = await Api.get('/usuarios' + (parametros.toString() ? '?' + parametros : ''));
    usuarios.value = respuesta.datos;
});
onMounted(cargar);

let temporizador = null;
function buscarConPausa() {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargar, 300);
}
</script>
