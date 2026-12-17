<!--
    Vista Perfil: datos del usuario autenticado (GET /api/auth/perfil).
-->
<template>
    <TituloVista titulo="Perfil" icono="bi-person-circle" />
    <CargandoSpinner v-if="cargando" />
    <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
    <div v-else class="panel-card">
        <div class="d-flex align-items-center gap-3 mb-4">
            <img :src="imagenUsuario" alt="Usuario" width="70" height="70" />
            <div>
                <h5 class="mb-0">{{ nombreCompleto(usuario) }}</h5>
                <small class="text-muted">{{ usuario.rol }}</small>
            </div>
        </div>
        <table class="table">
            <tbody>
                <tr>
                    <th class="w-25">Correo institucional</th>
                    <td>{{ usuario.correo }}</td>
                </tr>
                <tr>
                    <th>Teléfono</th>
                    <td>{{ usuario.telefono || '—' }}</td>
                </tr>
                <tr>
                    <th>Rol</th>
                    <td>{{ usuario.rol }}</td>
                </tr>
                <tr>
                    <th>Registrado el</th>
                    <td>{{ formatearFecha(usuario.fechaRegistro) }}</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import TituloVista from '../../components/TituloVista.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import imagenUsuario from '../../assets/img/usuario.png';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { formatearFecha, nombreCompleto } from '../../utils/formato';

const usuario = ref({});
const { cargando, errorCarga, cargar } = useCarga(async () => {
    usuario.value = (await Api.get('/auth/perfil')).datos;
});
onMounted(cargar);
</script>
