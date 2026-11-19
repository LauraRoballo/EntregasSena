/**
 * Funciones de apoyo compartidas por todas las vistas del panel.
 */
const Utilidades = (function () {
    /**
     * Escapa texto para insertarlo en HTML sin riesgo (evita inyección de código).
     */
    function escapar(texto) {
        return String(texto === undefined || texto === null ? '' : texto)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Formatea una fecha ISO como dd/mm/aaaa.
     */
    function formatearFecha(fechaIso) {
        if (!fechaIso) {
            return '—';
        }
        return new Date(fechaIso).toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric' });
    }

    function formatearPesos(valor) {
        return '$' + Number(valor || 0).toLocaleString('es-CO');
    }

    /**
     * Devuelve el badge de color según el estado.
     */
    function etiquetaEstado(estado) {
        const clases = {
            Activo: 'estado-ok',
            Prestado: 'estado-ok',
            Devuelto: 'estado-neutro',
            Retrasado: 'estado-alerta',
            Inactivo: 'estado-neutro',
            Pendiente: 'estado-pendiente',
            Notificada: 'estado-ok',
            Atendida: 'estado-neutro',
            Cancelada: 'estado-neutro',
            Activa: 'estado-alerta',
            Pagada: 'estado-ok'
        };
        return '<span class="estado ' + (clases[estado] || 'estado-neutro') + '">' + escapar(estado) + '</span>';
    }

    /**
     * Muestra un mensaje flotante que desaparece solo.
     * @param {string} mensaje texto a mostrar.
     * @param {'exito'|'error'} tipo
     */
    function notificar(mensaje, tipo) {
        // Contenedor único para que los mensajes se apilen en vez de superponerse
        let contenedor = document.getElementById('contenedorAvisos');
        if (!contenedor) {
            contenedor = document.createElement('div');
            contenedor.id = 'contenedorAvisos';
            document.body.appendChild(contenedor);
        }
        const aviso = document.createElement('div');
        aviso.className = 'toast-biblioteca toast-' + (tipo || 'exito');
        aviso.innerHTML =
            '<i class="bi ' +
            (tipo === 'error' ? 'bi-exclamation-triangle' : 'bi-check-circle') +
            '"></i> ' +
            escapar(mensaje);
        contenedor.appendChild(aviso);
        setTimeout(() => aviso.remove(), 4500);
    }

    /**
     * Muestra el error de la API, incluyendo cada campo inválido si los hay.
     */
    function notificarError(error) {
        const detalle = (error.errores || []).map((e) => e.mensaje).join(' · ');
        notificar(detalle ? error.message + ': ' + detalle : error.message, 'error');
    }

    function htmlCargando() {
        return (
            '<div class="cargando"><div class="spinner-border text-secondary" ' +
            'role="status"></div><p>Cargando…</p></div>'
        );
    }

    /**
     * Pide confirmación al usuario antes de una acción (eliminar, cancelar...).
     */
    function confirmar(mensaje) {
        return window.confirm(mensaje);
    }

    return {
        escapar,
        formatearFecha,
        formatearPesos,
        etiquetaEstado,
        notificar,
        notificarError,
        htmlCargando,
        confirmar
    };
})();
