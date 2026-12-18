'use strict';

(function prepararInicio() {
    var formulario = document.getElementById('formulario-inicio');
    var nombre = document.getElementById('nombre');
    var modo = document.getElementById('modo');
    var nivel = document.getElementById('nivel');
    var errorNombre = document.getElementById('error-nombre');
    var errorModo = document.getElementById('error-modo');
    var errorNivel = document.getElementById('error-nivel');
    var estado = document.getElementById('estado-inicio');
    var inicio = document.getElementById('inicio');
    var seccionPartida = document.getElementById('partida');
    var tituloPartida = document.getElementById('titulo-partida');
    var volverInicio = document.getElementById('volver-inicio');
    var clavesProgresivas = ['facil', 'medio', 'dificil'];
    var serie = null;

    function mostrarError(campo, salida, mensaje) {
        salida.textContent = mensaje;

        if (mensaje) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
    }

    function actualizarModo() {
        var progresivo = modo.value === 'progresivo';

        mostrarError(modo, errorModo, '');
        nivel.disabled = progresivo;
        if (progresivo) {
            nivel.value = 'facil';
            mostrarError(nivel, errorNivel, '');
        }
    }

    function mostrarSeccionPartida() {
        inicio.hidden = true;
        seccionPartida.hidden = false;
        tituloPartida.focus();
    }

    function reiniciarSerie() {
        serie = {
            indice: 0,
            puntaje: 0,
            resultados: []
        };
        iniciarNivelProgresivo();
        mostrarSeccionPartida();
    }

    function avanzarNivel(resultado) {
        serie.resultados.push(resultado);
        serie.puntaje = resultado.puntajeTotal;
        serie.indice += 1;
        iniciarNivelProgresivo();
        tituloPartida.focus();
    }

    function iniciarNivelProgresivo() {
        var dificultad = MazoBanderas.obtenerNivel(clavesProgresivas[serie.indice]);

        TableroBanderas.mostrar(nombre.value.trim(), dificultad, {
            modo: 'progresivo',
            puntajeAcumulado: serie.puntaje,
            resultadosPrevios: serie.resultados.slice(),
            esUltimoNivel: serie.indice === clavesProgresivas.length - 1,
            alContinuar: avanzarNivel,
            alReiniciarSerie: reiniciarSerie
        });
    }

    function validarFormulario(evento) {
        var nombreJugador = nombre.value.trim();
        var esProgresivo = modo.value === 'progresivo';
        var esClasico = modo.value === 'clasico';
        var modoValido = esClasico || esProgresivo;
        var dificultad = esClasico ? MazoBanderas.obtenerNivel(nivel.value) : null;
        var nombreValido = nombreJugador.length >= 3;

        evento.preventDefault();
        estado.textContent = '';
        mostrarError(nombre, errorNombre, nombreValido ? '' : 'Ingresá un nombre de al menos 3 caracteres.');
        mostrarError(modo, errorModo, modoValido ? '' : 'Elegí un modo de juego válido.');
        mostrarError(nivel, errorNivel, esClasico && !dificultad ? 'Elegí una dificultad.' : '');

        if (!nombreValido) {
            nombre.focus();
        } else if (!modoValido) {
            modo.focus();
        } else if (esClasico && !dificultad) {
            nivel.focus();
        } else if (esProgresivo) {
            reiniciarSerie();
        } else if (!TableroBanderas.mostrar(nombreJugador, dificultad, { modo: 'clasico' })) {
            estado.textContent = 'No hay suficientes banderas para este nivel.';
        } else {
            mostrarSeccionPartida();
        }
    }

    function volverAlFormulario() {
        TableroBanderas.cerrar();
        serie = null;
        seccionPartida.hidden = true;
        inicio.hidden = false;
        nombre.focus();
    }

    modo.addEventListener('change', actualizarModo);
    formulario.addEventListener('submit', validarFormulario);
    volverInicio.addEventListener('click', volverAlFormulario);
    actualizarModo();
}());
