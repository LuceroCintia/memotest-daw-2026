'use strict';

var SonidosBanderas = (function () {
    var boton = document.getElementById('alternar-sonidos');
    var activos = AlmacenamientoBanderas.obtenerSonidos();
    var contexto = null;

    function actualizarBoton() {
        boton.textContent = activos ? 'Sonidos: sí' : 'Sonidos: no';
        boton.setAttribute('aria-pressed', String(activos));
    }

    function obtenerContexto() {
        var Constructor = window.AudioContext || window.webkitAudioContext;

        if (!Constructor) {
            return null;
        }
        if (contexto === null) {
            contexto = new Constructor();
        }
        if (contexto.state === 'suspended') {
            contexto.resume();
        }
        return contexto;
    }

    function tono(frecuencia, duracion, demora, tipo) {
        var audio = obtenerContexto();
        var oscilador;
        var volumen;
        var inicio;

        if (!audio) {
            return;
        }
        inicio = audio.currentTime + demora;
        oscilador = audio.createOscillator();
        volumen = audio.createGain();
        oscilador.type = tipo || 'sine';
        oscilador.frequency.setValueAtTime(frecuencia, inicio);
        volumen.gain.setValueAtTime(0.0001, inicio);
        volumen.gain.exponentialRampToValueAtTime(0.09, inicio + 0.012);
        volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        oscilador.connect(volumen);
        volumen.connect(audio.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion + 0.02);
    }

    function reproducir(tipo) {
        if (!activos) {
            return;
        }
        if (tipo === 'seleccion') {
            tono(440, 0.08, 0, 'sine');
        } else if (tipo === 'acierto') {
            tono(523.25, 0.13, 0, 'sine');
            tono(659.25, 0.16, 0.1, 'sine');
        } else if (tipo === 'error') {
            tono(246.94, 0.13, 0, 'triangle');
            tono(196, 0.18, 0.1, 'triangle');
        } else if (tipo === 'victoria') {
            tono(523.25, 0.15, 0, 'sine');
            tono(659.25, 0.15, 0.13, 'sine');
            tono(783.99, 0.28, 0.26, 'sine');
        }
    }

    function alternar() {
        activos = !activos;
        AlmacenamientoBanderas.guardarSonidos(activos);
        actualizarBoton();
        if (activos) {
            reproducir('seleccion');
        }
    }

    boton.addEventListener('click', alternar);
    actualizarBoton();

    return { reproducir: reproducir };
}());
