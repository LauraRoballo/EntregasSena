/**
 * Lógica de la página de inicio de sesión.
 * Valida el formulario, consume POST /api/auth/login y redirige al panel.
 */
(function () {
    const formulario = document.getElementById('formLogin');
    const campoCorreo = document.getElementById('correoInstitucional');
    const campoContrasena = document.getElementById('contrasena');
    const alerta = document.getElementById('alertaError');
    const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    document.getElementById('anioActual').textContent = new Date().getFullYear();

    // Si ya hay sesión activa, va directo al panel
    if (Api.obtenerUsuario()) {
        window.location.href = 'panel.html#dashboard';
        return;
    }

    /**
     * Valida los campos antes de enviar; devuelve true si son correctos.
     */
    function validarFormulario() {
        let valido = true;
        document.getElementById('errorCorreo').textContent = '';
        document.getElementById('errorContrasena').textContent = '';

        if (!campoCorreo.value.trim()) {
            document.getElementById('errorCorreo').textContent = 'Ingrese el correo institucional.';
            valido = false;
        } else if (!patronCorreo.test(campoCorreo.value.trim())) {
            document.getElementById('errorCorreo').textContent = 'El correo no es válido.';
            valido = false;
        }
        if (!campoContrasena.value) {
            document.getElementById('errorContrasena').textContent = 'Ingrese la contraseña.';
            valido = false;
        }
        return valido;
    }

    function mostrarAlerta(mensaje) {
        document.getElementById('textoAlertaError').textContent = mensaje;
        alerta.classList.remove('d-none');
    }

    document.getElementById('cerrarAlerta').addEventListener('click', () => alerta.classList.add('d-none'));
    document.getElementById('linkRecuperar').addEventListener('click', (evento) => {
        evento.preventDefault();
        mostrarAlerta('Comuníquese con el administrador de la biblioteca para restablecer su contraseña.');
    });

    formulario.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        alerta.classList.add('d-none');
        if (!validarFormulario()) {
            return;
        }

        const boton = document.getElementById('botonIngresar');
        boton.disabled = true;
        try {
            const respuesta = await Api.post('/auth/login', {
                correo: campoCorreo.value.trim(),
                contrasena: campoContrasena.value
            });
            const usuario = respuesta.datos.usuario;

            // Este módulo es del panel de gestión: solo Bibliotecario y Administrador
            if (!['Bibliotecario', 'Administrador'].includes(usuario.rol)) {
                Api.cerrarSesion();
                mostrarAlerta('Este módulo corresponde al panel del bibliotecario. Su rol es: ' + usuario.rol + '.');
                return;
            }
            Api.guardarSesion(respuesta.datos.token, usuario);
            window.location.href = 'panel.html#dashboard';
        } catch (error) {
            mostrarAlerta(error.message);
        } finally {
            boton.disabled = false;
        }
    });
})();
