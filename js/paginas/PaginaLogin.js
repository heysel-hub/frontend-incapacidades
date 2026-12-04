/** Página index.html: inicio de sesión. */
class PaginaLogin {
    static #AVISOS = new Map([
        ['sesion', 'Tu sesión terminó. Inicia sesión de nuevo.'],
        ['salida', 'Cerraste la sesión correctamente.']
    ]);

    #authApi = new AuthApi();
    #mensaje = new Mensaje('mensaje');
    #formulario = document.getElementById('formulario');

    iniciar() {
        // Si ya hay una sesión guardada, entra directo al panel
        if (Sesion.activa) {
            window.location.replace('inicio.html');
            return;
        }

        this.#mostrarAvisoDeLaUrl();
        Formulario.limpiarAlCorregir(this.#formulario);
        this.#formulario.addEventListener('submit', (evento) => this.#ingresar(evento));
    }

    #mostrarAvisoDeLaUrl() {
        const clave = new URLSearchParams(window.location.search).get('aviso');
        const texto = PaginaLogin.#AVISOS.get(clave);
        if (texto) {
            this.#mensaje.aviso(texto);
        }
    }

    /** Validación básica en el cliente: los dos campos son obligatorios. */
    #validar(datos) {
        const errores = {};
        if (datos.usuario === '') {
            errores.usuario = 'Escribe tu usuario o tu correo.';
        }
        if (datos.contrasena === '') {
            errores.contrasena = 'Escribe tu contraseña.';
        }
        return errores;
    }

    async #ingresar(evento) {
        evento.preventDefault();
        this.#mensaje.limpiar();

        const campos = this.#formulario.elements;
        const datos = {
            usuario: campos['usuario'].value.trim(),
            contrasena: campos['contrasena'].value
        };

        const errores = this.#validar(datos);
        Formulario.mostrarErrores(this.#formulario, errores);
        if (Formulario.hayErrores(errores)) {
            return;
        }

        try {
            const respuesta = await this.#authApi.login(datos.usuario, datos.contrasena);
            Sesion.guardar(respuesta.token, respuesta.usuario);   // se almacena el token de sesión
            window.location.href = 'inicio.html';
        } catch (error) {
            Formulario.mostrarErrores(this.#formulario, error.errores);
            this.#mensaje.error(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaLogin().iniciar());
