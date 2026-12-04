/**
 * Página formulario_empleado.html: sirve para CREAR y para EDITAR.
 * Si la URL trae ?id=3 es edición; si no trae id, es un empleado nuevo.
 */
class PaginaFormularioEmpleado {
    static #CAMPOS = ['nombres', 'apellidos', 'documento', 'correo', 'telefono', 'cargo', 'area', 'fecha_ingreso'];

    #empleadosApi = new EmpleadosApi();
    #mensaje = new Mensaje('mensaje');
    #formulario = document.getElementById('formulario');
    #idEmpleado = new URLSearchParams(window.location.search).get('id');   // null = modo crear

    async iniciar() {
        if (!Sesion.exigir()) {
            return;
        }
        new Menu('barra').pintar('empleados.html');

        this.#formulario.elements['fecha_ingreso'].max = Formato.hoy();    // el calendario no deja pasar de hoy
        Formulario.limpiarAlCorregir(this.#formulario);
        this.#formulario.addEventListener('submit', (evento) => this.#guardar(evento));

        try {
            if (this.#idEmpleado !== null) {
                await this.#prepararEdicion();
            }
            this.#formulario.classList.remove('oculto');
        } catch (error) {
            this.#mensaje.error(error.message);
        }
    }

    /** Formulario dinámico: en modo edición cambia el título, aparece el estado y se llenan los datos. */
    async #prepararEdicion() {
        const empleado = await this.#empleadosApi.obtener(this.#idEmpleado);   // GET /empleados/{id}

        document.getElementById('titulo-pagina').textContent = 'Editar empleado';
        document.getElementById('guardar').textContent = 'Guardar cambios';
        document.getElementById('campo-estado').classList.remove('oculto');

        Formulario.opciones(this.#formulario.elements['estado'], [
            ['activo', 'Activo'],
            ['inactivo', 'Inactivo']
        ]);
        Formulario.llenar(this.#formulario, empleado, PaginaFormularioEmpleado.#CAMPOS.concat(['estado']));
    }

    /** Validación básica en el cliente (el microservicio vuelve a validar todo). */
    #validar(datos) {
        const errores = {};

        for (const campo of PaginaFormularioEmpleado.#CAMPOS) {
            if (datos[campo] === '') {
                errores[campo] = 'Este campo es obligatorio.';
            }
        }
        if (!errores.documento && !/^[A-Za-z0-9]{5,30}$/.test(datos.documento)) {
            errores.documento = 'El documento solo lleva letras o números (mínimo 5), sin puntos ni espacios.';
        }
        if (!errores.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.correo)) {
            errores.correo = 'El correo electrónico no es válido.';
        }
        if (!errores.telefono && !/^[0-9+ ]{7,30}$/.test(datos.telefono)) {
            errores.telefono = 'El teléfono solo lleva números (mínimo 7).';
        }
        if (!errores.fecha_ingreso && datos.fecha_ingreso > Formato.hoy()) {
            errores.fecha_ingreso = 'La fecha de ingreso no puede ser una fecha futura.';
        }

        return errores;
    }

    async #guardar(evento) {
        evento.preventDefault();
        this.#mensaje.limpiar();

        const datos = Formulario.leer(this.#formulario, PaginaFormularioEmpleado.#CAMPOS);

        const errores = this.#validar(datos);
        Formulario.mostrarErrores(this.#formulario, errores);
        if (Formulario.hayErrores(errores)) {
            this.#mensaje.error('Revisa los campos marcados.');
            return;
        }

        try {
            if (this.#idEmpleado === null) {
                await this.#empleadosApi.crear(datos);                                // POST /empleados
                Mensaje.dejarParaLaSiguientePagina('ok', 'Empleado registrado correctamente.');
            } else {
                datos.estado = this.#formulario.elements['estado'].value;
                await this.#empleadosApi.modificar(this.#idEmpleado, datos);          // PUT /empleados/{id}
                Mensaje.dejarParaLaSiguientePagina('ok', 'Empleado actualizado correctamente.');
            }
            window.location.href = 'empleados.html';
        } catch (error) {
            // Errores que encontró el microservicio (por ejemplo, documento o correo duplicado)
            Formulario.mostrarErrores(this.#formulario, error.errores);
            this.#mensaje.error(error.message);
        }
    }
}

document.addEventListener('DOMContentLoaded', () => new PaginaFormularioEmpleado().iniciar());
