/**
 * ÚNICO lugar donde están las direcciones (URL) de los microservicios.
 * Cada microservicio corre en su propio puerto. Si alguno cambia de puerto,
 * solo hay que cambiarlo aquí.
 */
class Configuracion {
    static #AUTH = 'http://localhost:8001/auth';
    static #EMPLEADOS = 'http://localhost:8002/empleados';
    static #INCAPACIDADES = 'http://localhost:8003/incapacidades';
    static #SEGUIMIENTOS = 'http://localhost:8004/seguimientos';

    static get urlAuth() {
        return Configuracion.#AUTH;
    }

    static get urlEmpleados() {
        return Configuracion.#EMPLEADOS;
    }

    static get urlIncapacidades() {
        return Configuracion.#INCAPACIDADES;
    }

    static get urlSeguimientos() {
        return Configuracion.#SEGUIMIENTOS;
    }
}
