/**
 * Página formulario_incapacidad.html: sirve para REGISTRAR y para EDITAR.
 * Si la URL trae ?id=3 es edición (solo fechas, observaciones y estado);
 * si no trae id, es una incapacidad nueva.
 */
class PaginaFormularioIncapacidad {
    // Datos que vienen de la incapacidad médica y no se cambian después de registrarla
    static #CAMPOS_FIJOS = ['empleado_id', 'tipo', 'entidad_medica', 'diagnostico_general'];
    static #CAMPOS_EDITABLES = ['fecha_inicio', 'fecha_fin', 'observaciones'];

    #empleadosApi = new EmpleadosApi();
    #incapacidadesApi = new IncapacidadesApi();
    #trazabilidad = new Trazabilidad();
    #mensaje = new Mensaje('mensaje');
    #formulario = document.getElementById('formulario');
    #idIncapacidad = new URLSearchParams(window.location.search).get('id');   // null = modo registrar
    #incapacidad = null;                                                      // la que se está editando

    async iniciar() {
        if (!Sesion.exigir()) {
            return;
        }
        new Menu('barra').pintar('incapacidades.html');

        const campos = this.#formulario.elements;
        Formulario.opciones(
            campos['tipo'],
            Formato.tiposIncapacidad.map((tipo) => [tipo, Formato.tipo(tipo)]),
            'Selecciona el tipo'
        );

        // Cada vez que cambia una fecha se recalculan los días que se muestran
        campos['fecha_inicio'].addEventListener('change', () => this.#actualizarDias());
        campos['fecha_fin'].addEventListener('change', () => this.#actualizarDias());
        Formulario.limpiarAlCorregir(this.#formulario);
        this.#formulario.addEventListener('submit', (evento) => this.#guardar(evento));

        try {
            const empleados = await this.#empleadosApi.listar();             // GET ms-empleados
            if (this.#idIncapacidad === null) {
                this.#prepararRegistro(empleados);
            } else {
                await this.#prepararEdicion(empleados);
            }
            this.#actualizarDias();
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    /** Modo registrar: la lista de empleados se llena con los empleados ACTIVOS de ms-empleados. */
    #prepararRegistro(empleados) {
        const activos = empleados.filter((empleado) => empleado.estado === 'activo');
        if (activos.length === 0) {
            this.#mensaje.aviso(
                'No hay empleados activos. Registra o activa un empleado antes de crear una incapacidad.'
            );
            return;
        }

        Formulario.opciones(
            this.#formulario.elements['empleado_id'],
            activos.map((empleado) => [empleado.id, Formato.empleadoConDocumento(empleado)]),
            'Selecciona el empleado'
        );
        this.#formulario.classList.remove('oculto');
    }

    /** Modo editar: se llenan los datos, se bloquean los que no cambian y aparece el estado. */
    async #prepararEdicion(empleados) {
        this.#incapacidad = await this.#incapacidadesApi.obtener(this.#idIncapacidad);   // GET ms-incapacidades

        document.getElementById('titulo-pagina').textContent = 'Editar incapacidad N.º ' + this.#incapacidad.id;
        document.getElementById('descripcion-pagina').textContent =
            'Solo se pueden cambiar las fechas, las observaciones y el estado.';
        document.getElementById('guardar').textContent = 'Guardar cambios';
        document.getElementById('campo-estado').classList.remove('oculto');

        const campos = this.#formulario.elements;
        Formulario.opciones(
            campos['empleado_id'],
            empleados.map((empleado) => [empleado.id, Formato.empleadoConDocumento(empleado)])
        );
        Formulario.opciones(
            campos['estado'],
            Formato.estadosIncapacidad.map((estado) => [estado, Formato.estado(estado)])
        );
        const todos = PaginaFormularioIncapacidad.#CAMPOS_FIJOS
            .concat(PaginaFormularioIncapacidad.#CAMPOS_EDITABLES, ['estado']);
        Formulario.llenar(this.#formulario, this.#incapacidad, todos);

        for (const nombre of PaginaFormularioIncapacidad.#CAMPOS_FIJOS) {
            campos[nombre].disabled = true;
        }

        // Regla de negocio: una incapacidad finalizada ya no admite cambios
        if (this.#incapacidad.estado === 'finalizada') {
            for (const campo of campos) {
                campo.disabled = true;
            }
            this.#mensaje.aviso('Esta incapacidad está finalizada y ya no admite cambios.');
        }

        this.#formulario.classList.remove('oculto');
    }

    /** Muestra los días calculados y limita el calendario de la fecha fin. */
    #actualizarDias() {
        const campos = this.#formulario.elements;
        const inicio = campos['fecha_inicio'].value;
        const fin = campos['fecha_fin'].value;
        campos['fecha_fin'].min = inicio;

        const dias = Formato.diasEntre(inicio, fin);
        const tira = document.getElementById('dias-tira');
        Dom.vaciar(tira);

        if (dias > 0) {
            document.getElementById('dias-texto').textContent = Formato.dias(dias);
            tira.appendChild(Estado.tiraDias(dias));
        } else {
            document.getElementById('dias-texto').textContent = 'elige las dos fechas';
        }
    }

    /** Validación básica en el cliente (el microservicio vuelve a validar todo). */
    #validar(datos) {
        const errores = {};

        if (this.#incapacidad === null) {
            if (datos.empleado_id === '') {
                errores.empleado_id = 'Selecciona el empleado.';
            }
            if (datos.tipo === '') {
                errores.tipo = 'Selecciona el tipo de incapacidad.';
            }
            if (datos.entidad_medica === '') {
                errores.entidad_medica = 'La entidad médica es obligatoria.';
            }
            if (datos.diagnostico_general === '') {
                errores.diagnostico_general = 'El diagnóstico general es obligatorio.';
            }
        }

        if (datos.fecha_inicio === '') {
            errores.fecha_inicio = 'Elige la fecha de inicio.';
        }
        if (datos.fecha_fin === '') {
            errores.fecha_fin = 'Elige la fecha de fin.';
        } else if (datos.fecha_inicio !== '' && datos.fecha_fin < datos.fecha_inicio) {
            errores.fecha_fin = 'La fecha de fin no puede ser menor que la fecha de inicio.';
        }

        return errores;
    }

    async #guardar(evento) {
        evento.preventDefault();
        this.#mensaje.limpiar();

        const datos = Formulario.leer(
            this.#formulario,
            PaginaFormularioIncapacidad.#CAMPOS_FIJOS.concat(PaginaFormularioIncapacidad.#CAMPOS_EDITABLES)
        );

        const errores = this.#validar(datos);
        Formulario.mostrarErrores(this.#formulario, errores);
        if (Formulario.hayErrores(errores)) {
            this.#mensaje.error('Revisa los campos marcados.');
            return;
        }

        try {
            let resultado;
            let texto;

            if (this.#incapacidad === null) {
                // POST en ms-incapacidades + POST en ms-seguimiento (ver js/Trazabilidad.js)
                datos.empleado_id = Number(datos.empleado_id);
                resultado = await this.#trazabilidad.registrarIncapacidad(datos);
                const dias = Formato.dias(resultado.incapacidad.dias_incapacidad);
                texto = 'Incapacidad registrada correctamente: ' + dias + '.';
            } else {
                // PUT en ms-incapacidades + POST en ms-seguimiento si algo cambió
                resultado = await this.#trazabilidad.modificarIncapacidad(this.#incapacidad, {
                    fecha_inicio: datos.fecha_inicio,
                    fecha_fin: datos.fecha_fin,
                    observaciones: datos.observaciones,
                    estado: this.#formulario.elements['estado'].value
                });
                texto = 'Incapacidad actualizada correctamente.';
            }

            if (resultado.aviso === null) {
                Mensaje.dejarParaLaSiguientePagina('ok', texto);
            } else {
                Mensaje.dejarParaLaSiguientePagina('aviso', resultado.aviso);
            }
            window.location.href = 'incapacidades.html';
        } catch (error) {
            // Errores del microservicio: empleado inexistente, fechas cruzadas con otra incapacidad, etc.
            Formulario.mostrarErrores(this.#formulario, error.errores);
            this.#mensaje.error(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaFormularioIncapacidad().iniciar());
