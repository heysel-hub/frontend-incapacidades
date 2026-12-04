/** Peticiones a ms-auth (puerto 8001). */
class AuthApi {
    #http = new ClienteHttp(Configuracion.urlAuth);

    /** POST /auth/login  -> devuelve { token, usuario } */
    login(usuario, contrasena) {
        return this.#http.post('/login', { usuario: usuario, contrasena: contrasena });
    }

    /** POST /auth/logout  -> invalida el token en la base de datos */
    logout() {
        return this.#http.post('/logout');
    }

    /** GET /auth/sesion  -> confirma que el token sigue activo */
    sesion() {
        return this.#http.get('/sesion');
    }
}
