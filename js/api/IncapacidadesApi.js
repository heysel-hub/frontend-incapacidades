/** Peticiones a ms-incapacidades (puerto 8003). */
class IncapacidadesApi {
    #http = new ClienteHttp(Configuracion.urlIncapacidades);

    /** GET /incapacidades  -> filtros opcionales: { empleado_id, fecha, estado, tipo } */
    listar(filtros = {}) {
        return this.#http.get('', filtros);
    }

    /** GET /incapacidades/{id} */
    obtener(id) {
        return this.#http.get('/' + encodeURIComponent(id));
    }

    /** POST /incapacidades */
    crear(incapacidad) {
        return this.#http.post('', incapacidad);
    }

    /** PUT /incapacidades/{id}  -> fechas, observaciones y estado */
    modificar(id, cambios) {
        return this.#http.put('/' + encodeURIComponent(id), cambios);
    }

    /** PATCH /incapacidades/{id}/estado */
    cambiarEstado(id, estado) {
        return this.#http.patch('/' + encodeURIComponent(id) + '/estado', { estado: estado });
    }

    /** PATCH /incapacidades/{id}/finalizar */
    finalizar(id) {
        return this.#http.patch('/' + encodeURIComponent(id) + '/finalizar');
    }
}
