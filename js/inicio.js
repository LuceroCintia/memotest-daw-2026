'use strict';

(function () {
    var formulario = document.getElementById('formulario-inicio');
    var nombre = document.getElementById('nombre');
    var nivel = document.getElementById('nivel');
    var errorNombre = document.getElementById('error-nombre');
    var errorNivel = document.getElementById('error-nivel');
    var estado = document.getElementById('estado-inicio');
    var inicio = document.getElementById('inicio');
    var partida = document.getElementById('partida');
    var tituloPartida = document.getElementById('titulo-partida');
    var volverInicio = document.getElementById('volver-inicio');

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
        var dificultad = MazoBanderas.obtenerNivel(nivel.value);
        var nombreValido = nombreJugador.length >= 3;

        evento.preventDefault();
        estado.textContent = '';
        mostrarError(nombre, errorNombre, nombreValido ? '' : 'Ingresá un nombre de al menos 3 caracteres.');
        mostrarError(nivel, errorNivel, dificultad ? '' : 'Elegí una dificultad.');

        if (!nombreValido) {
            nombre.focus();
        } else if (!dificultad) {
            nivel.focus();
        } else if (!TableroBanderas.mostrar(nombreJugador, dificultad)) {
            estado.textContent = 'No hay suficientes banderas para este nivel.';
        } else {
            inicio.hidden = true;
            partida.hidden = false;
            tituloPartida.focus();
        }
    }

    function volverAlFormulario() {
        TableroBanderas.cerrar();
        partida.hidden = true;
        inicio.hidden = false;
        nombre.focus();
    }

    formulario.addEventListener('submit', validarFormulario);
    volverInicio.addEventListener('click', volverAlFormulario);
}());
