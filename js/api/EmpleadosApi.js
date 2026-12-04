/** Peticiones a ms-empleados (puerto 8002). */
class EmpleadosApi {
    #http = new ClienteHttp(Configuracion.urlEmpleados);

    /** GET /empleados  -> filtros opcionales: { documento, area, estado } */
    listar(filtros = {}) {
        return this.#http.get('', filtros);
    }

    /** GET /empleados/{id} */
    obtener(id) {
        return this.#http.get('/' + encodeURIComponent(id));
    }

    /** POST /empleados */
    crear(empleado) {
        return this.#http.post('', empleado);
    }

    /** PUT /empleados/{id} */
    modificar(id, empleado) {
        return this.#http.put('/' + encodeURIComponent(id), empleado);
    }

    /** PATCH /empleados/{id}/estado  -> estado: 'activo' | 'inactivo' */
    cambiarEstado(id, estado) {
        return this.#http.patch('/' + encodeURIComponent(id) + '/estado', { estado: estado });
    }
}
