'use strict';

(function () {
    var formulario = document.getElementById('formulario-inicio');
    var campoNombre = document.getElementById('nombre');
    var campoNivel = document.getElementById('nivel');
    var errorNombre = document.getElementById('error-nombre');
    var errorNivel = document.getElementById('error-nivel');
    var estadoInicio = document.getElementById('estado-inicio');

    function mostrarError(campo, salida, mensaje) {
        salida.textContent = mensaje;
        if (mensaje) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
    }

    function validarInicio(evento) {
        var nombre = campoNombre.value.trim();
        var nivel = campoNivel.value;
        var nombreValido = nombre.length >= 3;
        var nivelValido = nivel === 'facil' || nivel === 'medio' || nivel === 'dificil';

        evento.preventDefault();
        estadoInicio.textContent = '';
        mostrarError(campoNombre, errorNombre, nombreValido ? '' : 'Ingresá un nombre de al menos 3 caracteres.');
        mostrarError(campoNivel, errorNivel, nivelValido ? '' : 'Elegí un nivel de dificultad.');

        if (!nombreValido) {
            campoNombre.focus();
        } else if (!nivelValido) {
            campoNivel.focus();
        } else {
            estadoInicio.textContent = 'Datos válidos, ' + nombre + '.';
        }
    }

    formulario.addEventListener('submit', validarInicio);
}());
