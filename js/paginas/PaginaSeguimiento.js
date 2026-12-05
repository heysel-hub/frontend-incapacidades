/**
 * Página seguimiento.html: historial completo de una incapacidad y registro
 * de nuevos seguimientos.
 * Es la página que más datos cruza: el historial viene de ms-seguimiento, la
 * incapacidad de ms-incapacidades y el empleado de ms-empleados.
 */
class PaginaSeguimiento {
    #empleadosApi = new EmpleadosApi();
    #incapacidadesApi = new IncapacidadesApi();
    #seguimientosApi = new SeguimientosApi();
    #trazabilidad = new Trazabilidad();
    #mensaje = new Mensaje('mensaje');
    #selector = document.getElementById('incapacidad');
    #detalle = document.getElementById('detalle');
    #formulario = document.getElementById('formulario');
    #empleadosPorId = new Map();
    #incapacidad = null;      // la incapacidad que se está viendo

    async iniciar() {
        if (!Sesion.exigir()) {
            return;
        }
        new Menu('barra').pintar('seguimiento.html');

        this.#selector.addEventListener('change', () => {
            this.#mensaje.limpiar();
            this.#elegir(this.#selector.value);
        });
        Formulario.limpiarAlCorregir(this.#formulario);
        this.#formulario.addEventListener('submit', (evento) => this.#guardar(evento));
        document.getElementById('ir-al-formulario').addEventListener('click', () => this.#irAlFormulario());

        try {
            const [empleados, incapacidades] = await Promise.all([
                this.#empleadosApi.listar(),          // GET ms-empleados
                this.#incapacidadesApi.listar()       // GET ms-incapacidades
            ]);
            this.#empleadosPorId = new Map(empleados.map((empleado) => [empleado.id, empleado]));
            this.#llenarSelector(incapacidades);

            // Si se llega desde el listado con ?incapacidad=3, se abre esa de una vez
            const pedida = new URLSearchParams(window.location.search).get('incapacidad');
            if (pedida !== null && incapacidades.some((incapacidad) => String(incapacidad.id) === pedida)) {
                this.#selector.value = pedida;
                await this.#elegir(pedida);
            }
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    #llenarSelector(incapacidades) {
        const opciones = incapacidades.map((incapacidad) => [
            incapacidad.id,
            'N.º ' + incapacidad.id + ': ' + this.#nombreEmpleado(incapacidad)
                + ', ' + Formato.rango(incapacidad.fecha_inicio, incapacidad.fecha_fin)
        ]);
        Formulario.opciones(this.#selector, opciones, 'Selecciona una incapacidad');
    }

    /** Botón "Registrar seguimiento" del encabezado: lleva al formulario de la incapacidad elegida. */
    #irAlFormulario() {
        if (this.#incapacidad === null) {
            this.#mensaje.aviso('Primero selecciona una incapacidad de la lista.');
            this.#selector.focus();
            return;
        }
        this.#formulario.elements['comentario'].focus();     // al recibir el foco, la página baja hasta el campo
    }

    #nombreEmpleado(incapacidad) {
        return Formato.nombreCompleto(this.#empleadosPorId.get(incapacidad.empleado_id));
    }

    /** Trae la incapacidad y su historial y los muestra. selloNuevo anima el sello cuando el estado cambió. */
    async #elegir(id, selloNuevo = false) {
        if (id === '') {
            this.#incapacidad = null;
            this.#detalle.classList.add('oculto');
            window.history.replaceState(null, '', 'seguimiento.html');
            return;
        }

        try {
            const [incapacidad, seguimientos] = await Promise.all([
                this.#incapacidadesApi.obtener(id),                          // GET ms-incapacidades
                this.#seguimientosApi.listar({ incapacidad_id: id })         // GET ms-seguimiento
            ]);

            this.#incapacidad = incapacidad;
            this.#pintarFicha(incapacidad, selloNuevo);
            this.#pintarHistorial(seguimientos);
            this.#prepararFormulario(incapacidad);
            this.#detalle.classList.remove('oculto');
            window.history.replaceState(null, '', 'seguimiento.html?incapacidad=' + incapacidad.id);
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    /** Ficha de la incapacidad con su sello de estado. */
    #pintarFicha(incapacidad, selloNuevo) {
        const ficha = document.getElementById('ficha');
        Dom.vaciar(ficha);

        const empleado = this.#empleadosPorId.get(incapacidad.empleado_id);

        const principal = Dom.elemento('div');
        const titulo = 'Incapacidad N.º ' + incapacidad.id + ' de ' + Formato.nombreCompleto(empleado);
        principal.appendChild(Dom.elemento('h2', 'ficha-titulo', titulo));
        if (empleado) {
            principal.appendChild(Dom.elemento('p', 'dato-secundario',
                'Documento ' + empleado.documento + ', ' + empleado.cargo + ' en ' + empleado.area));
        }

        const datos = Dom.elemento('dl', 'datos');
        datos.appendChild(this.#dato('Tipo', Formato.tipo(incapacidad.tipo)));
        datos.appendChild(this.#dato('Entidad médica', incapacidad.entidad_medica));
        datos.appendChild(this.#dato('Fechas', Formato.rango(incapacidad.fecha_inicio, incapacidad.fecha_fin)));
        datos.appendChild(this.#dato('Diagnóstico general', incapacidad.diagnostico_general, true));
        datos.appendChild(this.#dato('Observaciones', incapacidad.observaciones || 'Sin observaciones', true));
        principal.appendChild(datos);

        const lateral = Dom.elemento('div', 'ficha-lateral');
        const sello = Estado.sello(incapacidad.estado, true);
        if (selloNuevo) {
            sello.classList.add('recien-puesto');
        }
        lateral.appendChild(sello);

        const dias = Dom.elemento('div');
        dias.appendChild(Dom.elemento('span', 'dato-principal numero', Formato.dias(incapacidad.dias_incapacidad)));
        dias.appendChild(Estado.tiraDias(incapacidad.dias_incapacidad, incapacidad.estado));
        lateral.appendChild(dias);

        ficha.appendChild(principal);
        ficha.appendChild(lateral);
    }

    #dato(etiqueta, valor, completo = false) {
        const grupo = Dom.elemento('div', completo ? 'completo' : '');
        grupo.appendChild(Dom.elemento('dt', '', etiqueta));
        grupo.appendChild(Dom.elemento('dd', '', valor));
        return grupo;
    }

    /** Historial: un paso por cada seguimiento, del más antiguo al más reciente. */
    #pintarHistorial(seguimientos) {
        const historial = document.getElementById('historial');
        Dom.vaciar(historial);

        if (seguimientos.length === 0) {
            historial.appendChild(Dom.elemento('li', 'vacio', 'Esta incapacidad todavía no tiene seguimientos.'));
            return;
        }

        for (const seguimiento of seguimientos) {
            const paso = Dom.elemento('li', 'paso ' + seguimiento.estado);

            const encabezado = Dom.elemento('div', 'paso-encabezado');
            encabezado.appendChild(Dom.elemento('span', 'paso-fecha', Formato.fecha(seguimiento.fecha)));
            encabezado.appendChild(Estado.etiqueta(seguimiento.estado));
            paso.appendChild(encabezado);

            paso.appendChild(Dom.elemento('p', 'paso-comentario', seguimiento.comentario));
            const responsable = 'Responsable: ' + seguimiento.usuario_responsable;
            paso.appendChild(Dom.elemento('p', 'paso-responsable', responsable));

            historial.appendChild(paso);
        }
    }

    /** Formulario dinámico: fecha de hoy, estado actual ya elegido y usuario de la sesión. */
    #prepararFormulario(incapacidad) {
        const campos = this.#formulario.elements;
        Formulario.limpiarErrores(this.#formulario);

        Formulario.opciones(
            campos['estado'],
            Formato.estadosIncapacidad.map((estado) => [estado, Formato.estado(estado)])
        );
        campos['fecha'].value = Formato.hoy();
        campos['estado'].value = incapacidad.estado;
        campos['comentario'].value = '';
        campos['usuario_responsable'].value = Sesion.usuario ? Sesion.usuario.usuario : '';

        // Una incapacidad finalizada ya no cambia de estado: solo admite comentarios
        const finalizada = incapacidad.estado === 'finalizada';
        campos['estado'].disabled = finalizada;
        document.getElementById('aviso-finalizada').classList.toggle('oculto', !finalizada);
    }

    /** Validación básica en el cliente: no se permiten seguimientos vacíos. */
    #validar(datos) {
        const errores = {};
        if (datos.fecha === '') {
            errores.fecha = 'Elige la fecha del seguimiento.';
        }
        if (datos.comentario === '') {
            errores.comentario = 'Escribe un comentario: no se permiten seguimientos vacíos.';
        }
        return errores;
    }

    async #guardar(evento) {
        evento.preventDefault();
        this.#mensaje.limpiar();

        const datos = Formulario.leer(this.#formulario, ['fecha', 'estado', 'comentario']);

        const errores = this.#validar(datos);
        Formulario.mostrarErrores(this.#formulario, errores);
        if (Formulario.hayErrores(errores)) {
            return;
        }

        try {
            const estadoAnterior = this.#incapacidad.estado;

            // POST en ms-seguimiento + PATCH en ms-incapacidades si el estado cambió (ver js/Trazabilidad.js)
            const resultado = await this.#trazabilidad.registrarSeguimiento(this.#incapacidad, datos);
            const cambioEstado = resultado.incapacidad.estado !== estadoAnterior;

            await this.#elegir(String(this.#incapacidad.id), cambioEstado);

            if (resultado.aviso !== null) {
                this.#mensaje.aviso(resultado.aviso);
            } else if (cambioEstado) {
                const estado = Formato.estado(datos.estado);
                this.#mensaje.ok('Seguimiento registrado. La incapacidad pasó a estado ' + estado + '.');
            } else {
                this.#mensaje.ok('Seguimiento registrado correctamente.');
            }
        } catch (error) {
            Formulario.mostrarErrores(this.#formulario, error.errores);
            this.#mensaje.error(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaSeguimiento().iniciar());
