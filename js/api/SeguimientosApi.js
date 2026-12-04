/** Peticiones a ms-seguimiento (puerto 8004). */
class SeguimientosApi {
    #http = new ClienteHttp(Configuracion.urlSeguimientos);

    /** GET /seguimientos  -> filtro opcional: { incapacidad_id } */
    listar(filtros = {}) {
        return this.#http.get('', filtros);
    }

    /** POST /seguimientos  -> { incapacidad_id, fecha, comentario, estado, usuario_responsable } */
    crear(seguimiento) {
        return this.#http.post('', seguimiento);
    }
}
