/**
 * SESIÓN del usuario en el navegador.
 * El token que entrega ms-auth se guarda en localStorage para que siga
 * disponible al cambiar de página o recargar. Se borra al cerrar sesión.
 */
class Sesion {
    static #CLAVE_TOKEN = 'incapacidades_token';
    static #CLAVE_USUARIO = 'incapacidades_usuario';

    /** Se llama después de un login correcto. */
    static guardar(token, usuario) {
        localStorage.setItem(Sesion.#CLAVE_TOKEN, token);
        localStorage.setItem(Sesion.#CLAVE_USUARIO, JSON.stringify(usuario));
    }

    static get token() {
        return localStorage.getItem(Sesion.#CLAVE_TOKEN);
    }

    /** Datos del usuario que inició sesión: { id, nombre, correo, usuario, rol } */
    static get usuario() {
        try {
            return JSON.parse(localStorage.getItem(Sesion.#CLAVE_USUARIO));
        } catch (error) {
            return null;
        }
    }

    static get activa() {
        return Sesion.token !== null;
    }

    static borrar() {
        localStorage.removeItem(Sesion.#CLAVE_TOKEN);
        localStorage.removeItem(Sesion.#CLAVE_USUARIO);
    }

    /** Páginas protegidas: si no hay token guardado, manda al inicio de sesión. */
    static exigir() {
        if (!Sesion.activa) {
            window.location.replace('index.html');
            return false;
        }
        return true;
    }

    /** Un microservicio respondió 401: el token ya no sirve, hay que volver a entrar. */
    static expirar() {
        Sesion.borrar();
        window.location.replace('index.html?aviso=sesion');
    }
}
