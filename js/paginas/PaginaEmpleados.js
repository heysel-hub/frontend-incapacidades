/** Página empleados.html: listado, búsqueda y cambio de estado de empleados. */
class PaginaEmpleados {
    #empleadosApi = new EmpleadosApi();
    #mensaje = new Mensaje('mensaje');
    #filtros = document.getElementById('filtros');
    #conteo = document.getElementById('conteo');
    #contenedor = document.getElementById('tabla-empleados');

    async iniciar() {
        if (!Sesion.exigir()) {
            return;
        }
        new Menu('barra').pintar('empleados.html');
        this.#mensaje.mostrarPendiente();      // "Empleado registrado correctamente", etc.

        this.#filtros.addEventListener('submit', (evento) => {
            evento.preventDefault();
            this.#cargar();
        });
        document.getElementById('limpiar').addEventListener('click', () => {
            this.#filtros.reset();
            this.#cargar();
        });

        try {
            await this.#llenarFiltros();
            await this.#cargar();
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    /** Las áreas del filtro salen de los empleados que ya existen (lista dinámica). */
    async #llenarFiltros() {
        const todos = await this.#empleadosApi.listar();
        const areas = Array.from(new Set(todos.map((empleado) => empleado.area))).sort();

        Formulario.opciones(this.#filtros.elements['area'], areas.map((area) => [area, area]), 'Todas las áreas');
        Formulario.opciones(this.#filtros.elements['estado'], [
            ['activo', 'Activo'],
            ['inactivo', 'Inactivo']
        ], 'Todos los estados');

        // Si se llega desde el buscador del panel con ?documento=1000, el filtro ya queda puesto
        const documento = new URLSearchParams(window.location.search).get('documento');
        if (documento !== null) {
            this.#filtros.elements['documento'].value = documento.trim();
        }
    }

    /** Pide los empleados a la API con los filtros escritos: GET /empleados?documento=&area=&estado= */
    async #cargar() {
        try {
            const filtros = Formulario.leer(this.#filtros, ['documento', 'area', 'estado']);
            this.#pintar(await this.#empleadosApi.listar(filtros));
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    #pintar(empleados) {
        Dom.vaciar(this.#contenedor);
        this.#conteo.textContent = Formato.contar(empleados.length, 'empleado', 'empleados');

        if (empleados.length === 0) {
            const aviso = Dom.elemento('p', 'vacio', 'No hay empleados que cumplan con esa búsqueda.');
            this.#contenedor.appendChild(aviso);
            return;
        }

        const filas = empleados.map((empleado) => [
            empleado.id,
            Dom.dosLineas(Formato.nombreCompleto(empleado), 'Doc. ' + empleado.documento, true),
            Dom.dosLineas(empleado.cargo, empleado.area),
            Dom.dosLineas(empleado.telefono, empleado.correo),
            Formato.fecha(empleado.fecha_ingreso),
            Estado.etiqueta(empleado.estado),
            this.#crearAcciones(empleado)
        ]);

        this.#contenedor.appendChild(Dom.tabla(
            ['N.º', 'Empleado', 'Cargo y área', 'Contacto', 'Fecha de ingreso', 'Estado', 'Acciones'],
            filas
        ));
    }

    #crearAcciones(empleado) {
        const acciones = Dom.elemento('div', 'acciones');

        const editar = 'formulario_empleado.html?id=' + empleado.id;
        acciones.appendChild(Dom.enlace('Editar', editar, 'boton secundario pequeno'));

        if (empleado.estado === 'activo') {
            const inactivar = () => this.#cambiarEstado(empleado, 'inactivo');
            acciones.appendChild(Dom.boton('Inactivar', 'boton peligro pequeno', inactivar));
        } else {
            const activar = () => this.#cambiarEstado(empleado, 'activo');
            acciones.appendChild(Dom.boton('Activar', 'boton secundario pequeno', activar));
        }
        return acciones;
    }

    async #cambiarEstado(empleado, estado) {
        const pregunta = estado === 'inactivo'
            ? '¿Inactivar a ' + Formato.nombreCompleto(empleado) + '? No se le podrán registrar incapacidades.'
            : '¿Activar de nuevo a ' + Formato.nombreCompleto(empleado) + '?';
        if (!window.confirm(pregunta)) {
            return;
        }

        try {
            await this.#empleadosApi.cambiarEstado(empleado.id, estado);     // PATCH /empleados/{id}/estado
            const accion = estado === 'activo' ? 'activado' : 'inactivado';
            this.#mensaje.ok('Empleado ' + accion + ' correctamente.');
            await this.#cargar();
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaEmpleados().iniciar());
