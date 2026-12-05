/**
 * Página incapacidades.html: listado, búsqueda y finalización de incapacidades.
 * La tabla junta datos de dos microservicios: la incapacidad viene de
 * ms-incapacidades y el nombre del empleado viene de ms-empleados.
 */
class PaginaIncapacidades {
    #empleadosApi = new EmpleadosApi();
    #incapacidadesApi = new IncapacidadesApi();
    #trazabilidad = new Trazabilidad();
    #mensaje = new Mensaje('mensaje');
    #filtros = document.getElementById('filtros');
    #conteo = document.getElementById('conteo');
    #contenedor = document.getElementById('tabla-incapacidades');
    #empleadosPorId = new Map();

    async iniciar() {
        if (!Sesion.exigir()) {
            return;
        }
        new Menu('barra').pintar('incapacidades.html');
        this.#mensaje.mostrarPendiente();      // "Incapacidad registrada correctamente", etc.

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

    /** Las listas de los filtros se arman desde JavaScript (formulario dinámico). */
    async #llenarFiltros() {
        const empleados = await this.#empleadosApi.listar();                 // GET ms-empleados
        this.#empleadosPorId = new Map(empleados.map((empleado) => [empleado.id, empleado]));

        const campos = this.#filtros.elements;
        Formulario.opciones(
            campos['empleado_id'],
            empleados.map((empleado) => [empleado.id, Formato.nombreCompleto(empleado)]),
            'Todos los empleados'
        );
        Formulario.opciones(
            campos['estado'],
            Formato.estadosIncapacidad.map((estado) => [estado, Formato.estado(estado)]),
            'Todos los estados'
        );
        Formulario.opciones(
            campos['tipo'],
            Formato.tiposIncapacidad.map((tipo) => [tipo, Formato.tipo(tipo)]),
            'Todos los tipos'
        );

        // Si se llega desde el panel con ?estado=aprobada, el filtro ya queda puesto
        const estado = new URLSearchParams(window.location.search).get('estado');
        if (Formato.estadosIncapacidad.includes(estado)) {
            campos['estado'].value = estado;
        }
    }

    /** GET /incapacidades?empleado_id=&fecha=&estado=&tipo= */
    async #cargar() {
        try {
            const filtros = Formulario.leer(this.#filtros, ['empleado_id', 'fecha', 'estado', 'tipo']);
            this.#pintar(await this.#incapacidadesApi.listar(filtros));      // GET ms-incapacidades
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    #pintar(incapacidades) {
        Dom.vaciar(this.#contenedor);
        this.#conteo.textContent = Formato.contar(incapacidades.length, 'incapacidad', 'incapacidades');

        if (incapacidades.length === 0) {
            const aviso = Dom.elemento('p', 'vacio', 'No hay incapacidades que cumplan con esa búsqueda.');
            this.#contenedor.appendChild(aviso);
            return;
        }

        const filas = incapacidades.map((incapacidad) => {
            // El id del empleado se cambia por su nombre, que está en ms-empleados
            const empleado = this.#empleadosPorId.get(incapacidad.empleado_id);
            const documento = empleado ? 'Doc. ' + empleado.documento : '';
            const hasta = 'hasta ' + Formato.fecha(incapacidad.fecha_fin);

            return [
                incapacidad.id,
                // true = el dato de abajo (documento, fecha) nunca se parte en dos renglones
                Dom.dosLineas(Formato.nombreCompleto(empleado), documento, true),
                Dom.dosLineas(Formato.tipo(incapacidad.tipo), incapacidad.entidad_medica),
                Dom.dosLineas(Formato.fecha(incapacidad.fecha_inicio), hasta, true),
                this.#crearDias(incapacidad),
                Estado.etiqueta(incapacidad.estado),
                this.#crearAcciones(incapacidad)
            ];
        });

        this.#contenedor.appendChild(Dom.tabla(
            ['N.º', 'Empleado', 'Tipo y entidad médica', 'Fechas', 'Días', 'Estado', 'Acciones'],
            filas
        ));
    }

    /** Cantidad de días (la calcula el microservicio) y su tira de cuadritos. */
    #crearDias(incapacidad) {
        const caja = Dom.elemento('div');
        caja.appendChild(Dom.elemento('span', 'dato-principal numero', Formato.dias(incapacidad.dias_incapacidad)));
        caja.appendChild(Estado.tiraDias(incapacidad.dias_incapacidad, incapacidad.estado));
        return caja;
    }

    #crearAcciones(incapacidad) {
        const acciones = Dom.elemento('div', 'acciones');
        const claseBoton = 'boton secundario pequeno';

        const seguimiento = 'seguimiento.html?incapacidad=' + incapacidad.id;
        acciones.appendChild(Dom.enlace('Seguimiento', seguimiento, 'boton texto pequeno'));

        // Una incapacidad finalizada ya no se edita ni se vuelve a finalizar
        if (incapacidad.estado !== 'finalizada') {
            const editar = 'formulario_incapacidad.html?id=' + incapacidad.id;
            acciones.appendChild(Dom.enlace('Editar', editar, claseBoton));
            acciones.appendChild(Dom.boton('Finalizar', 'boton pequeno', () => this.#finalizar(incapacidad)));
        }
        return acciones;
    }

    async #finalizar(incapacidad) {
        const empleado = this.#empleadosPorId.get(incapacidad.empleado_id);
        const pregunta = '¿Finalizar la incapacidad N.º ' + incapacidad.id + ' de ' + Formato.nombreCompleto(empleado)
            + '? Después de finalizada ya no se puede modificar.';
        if (!window.confirm(pregunta)) {
            return;
        }

        try {
            // PATCH en ms-incapacidades + POST en ms-seguimiento (ver js/Trazabilidad.js)
            const resultado = await this.#trazabilidad.finalizarIncapacidad(incapacidad.id);
            if (resultado.aviso === null) {
                this.#mensaje.ok('Incapacidad finalizada correctamente.');
            } else {
                this.#mensaje.aviso(resultado.aviso);
            }
            await this.#cargar();
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaIncapacidades().iniciar());
