'use strict';

(function () {
    var formulario = document.getElementById('formulario-inicio');
    var nombre = document.getElementById('nombre');
    var nivel = document.getElementById('nivel');
    var errorNombre = document.getElementById('error-nombre');
    var errorNivel = document.getElementById('error-nivel');
    var estado = document.getElementById('estado-inicio');

    function mostrarError(campo, salida, mensaje) {
        salida.textContent = mensaje;

        if (mensaje) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
    }

    function validarFormulario(evento) {
        var nombreJugador = nombre.value.trim();
        var dificultad = nivel.value;
        var nombreValido = nombreJugador.length >= 3;
        var nivelValido = dificultad === 'facil' || dificultad === 'medio' || dificultad === 'dificil';

        evento.preventDefault();
        estado.textContent = '';
        mostrarError(nombre, errorNombre, nombreValido ? '' : 'Ingresá un nombre de al menos 3 caracteres.');
        mostrarError(nivel, errorNivel, nivelValido ? '' : 'Elegí una dificultad.');

        if (!nombreValido) {
            nombre.focus();
        } else if (!nivelValido) {
            nivel.focus();
        } else {
            estado.textContent = 'Datos de partida validados.';
        }
    }

    function limpiarConfirmacion() {
        estado.textContent = '';
    }

    formulario.addEventListener('submit', validarFormulario);
    nombre.addEventListener('input', limpiarConfirmacion);
    nivel.addEventListener('change', limpiarConfirmacion);
}());
