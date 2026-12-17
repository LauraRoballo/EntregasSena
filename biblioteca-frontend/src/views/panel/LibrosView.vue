<!--
    Vista Consultar Libros (RF-004): búsqueda, registro, edición y eliminación.
    Consume GET/POST/PUT/DELETE /api/libros.
-->
<template>
    <TituloVista titulo="Consultar Libros" icono="bi-journal-bookmark">
        <button class="btn botonPrincipal" @click="abrirFormulario(null)">
            <i class="bi bi-plus-lg"></i> Registrar libro
        </button>
    </TituloVista>

    <div v-if="formularioVisible" ref="zonaFormulario" class="panel-card">
        <h5>{{ libroEnEdicion ? 'Editar libro' : 'Registrar libro' }}</h5>
        <form novalidate @submit.prevent="guardar">
            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="titulo">Título *</label>
                    <input id="titulo" v-model.trim="formulario.titulo" class="form-control" maxlength="200" />
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="autor">Autor *</label>
                    <input id="autor" v-model.trim="formulario.autor" class="form-control" />
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="categoria">Categoría *</label>
                    <input id="categoria" v-model.trim="formulario.categoria" class="form-control" />
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="editorial">Editorial</label>
                    <input id="editorial" v-model.trim="formulario.editorial" class="form-control" />
                </div>
                <div class="col-md-4">
                    <label class="form-label" for="isbn">ISBN</label>
                    <input id="isbn" v-model.trim="formulario.isbn" class="form-control" />
                </div>
                <div class="col-md-3">
                    <label class="form-label" for="anio">Año de publicación</label>
                    <input id="anio" v-model.number="formulario.anioPublicacion" type="number" class="form-control" />
                </div>
                <div class="col-md-3">
                    <label class="form-label" for="ejemplares">Ejemplares *</label>
                    <input
                        id="ejemplares"
                        v-model.number="formulario.ejemplaresTotales"
                        type="number"
                        min="1"
                        class="form-control"
                    />
                </div>
                <div class="col-md-3">
                    <label class="form-label" for="estadoLibro">Estado</label>
                    <select id="estadoLibro" v-model="formulario.estado" class="form-select">
                        <option>Activo</option>
                        <option>Inactivo</option>
                    </select>
                </div>
                <div class="col-12">
                    <label class="form-label" for="descripcion">Descripción</label>
                    <textarea
                        id="descripcion"
                        v-model.trim="formulario.descripcion"
                        class="form-control"
                        rows="2"
                    ></textarea>
                </div>
            </div>
            <div class="mt-3">
                <button type="submit" class="btn botonPrincipal"><i class="bi bi-check-lg"></i> Guardar</button>
                <button type="button" class="btn btn-outline-secondary ms-2" @click="formularioVisible = false">
                    Cancelar
                </button>
            </div>
        </form>
    </div>

    <div class="panel-card">
        <div class="filtros-tabla">
            <input
                v-model="busqueda"
                type="search"
                class="form-control panel-busqueda"
                placeholder="Buscar por título, autor o ISBN"
                @input="buscarConPausa"
            />
            <div class="form-check">
                <input
                    id="soloDisponibles"
                    v-model="soloDisponibles"
                    class="form-check-input"
                    type="checkbox"
                    @change="cargar"
                />
                <label class="form-check-label" for="soloDisponibles">Solo disponibles</label>
            </div>
        </div>
        <CargandoSpinner v-if="cargando" />
        <div v-else-if="errorCarga" class="alert alert-danger">{{ errorCarga }}</div>
        <div v-else class="table-responsive">
            <table class="table">
                <thead>
                    <tr>
                        <th>Título</th>
                        <th>Autor</th>
                        <th>Categoría</th>
                        <th>Disponibles</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="libro in libros" :key="libro._id">
                        <td>
                            <strong>{{ libro.titulo }}</strong><br />
                            <small class="text-muted">ISBN {{ libro.isbn || '—' }}</small>
                        </td>
                        <td>{{ libro.autor }}</td>
                        <td>{{ libro.categoria }}</td>
                        <td>{{ libro.ejemplaresDisponibles }} / {{ libro.ejemplaresTotales }}</td>
                        <td><EstadoBadge :estado="libro.estado" /></td>
                        <td class="acciones-tabla text-nowrap">
                            <button
                                class="btn btn-sm btn-outline-primary"
                                title="Editar"
                                @click="abrirFormulario(libro)"
                            >
                                <i class="bi bi-pencil"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" title="Eliminar" @click="eliminar(libro)">
                                <i class="bi bi-trash"></i>
                            </button>
                        </td>
                    </tr>
                    <tr v-if="!libros.length">
                        <td colspan="6" class="texto-vacio">No se encontraron libros</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script setup>
import { nextTick, onMounted, reactive, ref } from 'vue';
import TituloVista from '../../components/TituloVista.vue';
import EstadoBadge from '../../components/EstadoBadge.vue';
import CargandoSpinner from '../../components/CargandoSpinner.vue';
import { Api } from '../../services/api';
import { useCarga } from '../../services/carga';
import { notificar, notificarError } from '../../services/avisos';

const libros = ref([]);
const busqueda = ref('');
const soloDisponibles = ref(false);
const formularioVisible = ref(false);
const libroEnEdicion = ref(null);
const zonaFormulario = ref(null);
const VACIO = {
    titulo: '',
    autor: '',
    categoria: '',
    editorial: '',
    isbn: '',
    anioPublicacion: '',
    ejemplaresTotales: 1,
    estado: 'Activo',
    descripcion: ''
};
const formulario = reactive({ ...VACIO });

const { cargando, errorCarga, cargar } = useCarga(async () => {
    const parametros = new URLSearchParams();
    if (busqueda.value.trim()) {
        parametros.set('buscar', busqueda.value.trim());
    }
    if (soloDisponibles.value) {
        parametros.set('disponibles', 'true');
    }
    const respuesta = await Api.get('/libros' + (parametros.toString() ? '?' + parametros : ''));
    libros.value = respuesta.datos;
});
onMounted(cargar);

let temporizador = null;
function buscarConPausa() {
    clearTimeout(temporizador);
    temporizador = setTimeout(cargar, 300);
}

async function abrirFormulario(libro) {
    libroEnEdicion.value = libro;
    Object.assign(formulario, VACIO, libro || {});
    formularioVisible.value = true;
    await nextTick();
    zonaFormulario.value.scrollIntoView({ behavior: 'smooth' });
}

/** Arma el objeto a enviar sin los campos vacíos ni los campos internos de la API. */
function datosLibro() {
    const campos = Object.keys(VACIO);
    const libro = {};
    campos.forEach((campo) => {
        if (formulario[campo] !== '' && formulario[campo] !== null && formulario[campo] !== undefined) {
            libro[campo] = formulario[campo];
        }
    });
    return libro;
}

async function guardar() {
    const libro = datosLibro();
    if (!libro.titulo || !libro.autor || !libro.categoria || !(libro.ejemplaresTotales > 0)) {
        notificar('Complete los campos obligatorios (*)', 'error');
        return;
    }
    try {
        const respuesta = libroEnEdicion.value
            ? await Api.put('/libros/' + libroEnEdicion.value._id, libro)
            : await Api.post('/libros', libro);
        notificar(respuesta.mensaje);
        formularioVisible.value = false;
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}

async function eliminar(libro) {
    if (!window.confirm('¿Desea eliminar "' + libro.titulo + '" del catálogo?')) {
        return;
    }
    try {
        const respuesta = await Api.eliminar('/libros/' + libro._id);
        notificar(respuesta.mensaje);
        await cargar();
    } catch (error) {
        notificarError(error);
    }
}
</script>
