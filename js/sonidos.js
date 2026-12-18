'use strict';

var SonidosBanderas = (function prepararSonidos() {
    var boton = document.getElementById('alternar-sonidos');
    var activos = AlmacenamientoBanderas.obtenerSonidos();
    var contexto = null;
    var reanudando = false;

    function actualizarBoton() {
        boton.textContent = activos ? 'Sonidos: sí' : 'Sonidos: no';
        boton.setAttribute('aria-pressed', String(activos));
    }

    function obtenerContexto() {
        var Constructor = window.AudioContext || window.webkitAudioContext;

        if (!Constructor) {
            return null;
        }
        if (contexto === null || contexto.state === 'closed') {
            contexto = new Constructor();
        }
        return contexto;
    }

    function tono(audio, frecuencia, duracion, demora, tipo) {
        var oscilador;
        var volumen;
        var inicio;

        inicio = audio.currentTime + demora;
        oscilador = audio.createOscillator();
        volumen = audio.createGain();
        oscilador.type = tipo;
        oscilador.frequency.setValueAtTime(frecuencia, inicio);
        volumen.gain.setValueAtTime(0.0001, inicio);
        volumen.gain.exponentialRampToValueAtTime(0.09, inicio + 0.012);
        volumen.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
        oscilador.connect(volumen);
        volumen.connect(audio.destination);
        oscilador.start(inicio);
        oscilador.stop(inicio + duracion + 0.02);
    }

    function reproducirPatron(audio, tipo) {
        if (!activos) {
            return;
        }
        try {
            if (tipo === 'seleccion') {
                tono(audio, 440, 0.08, 0, 'sine');
            } else if (tipo === 'acierto') {
                tono(audio, 523.25, 0.13, 0, 'sine');
                tono(audio, 659.25, 0.16, 0.1, 'sine');
            } else if (tipo === 'error') {
                tono(audio, 246.94, 0.13, 0, 'triangle');
                tono(audio, 196, 0.18, 0.1, 'triangle');
            } else if (tipo === 'victoria') {
                tono(audio, 523.25, 0.15, 0, 'sine');
                tono(audio, 659.25, 0.15, 0.13, 'sine');
                tono(audio, 783.99, 0.28, 0.26, 'sine');
            }
        } catch (error) {
            // El audio es opcional y el próximo evento puede reintentarlo.
        }
    }

    function reproducir(tipo) {
        var audio;
        var reanudacion;

        if (!activos || reanudando) {
            return;
        }
        try {
            audio = obtenerContexto();
            if (!audio) {
                return;
            }
            if (audio.state === 'suspended' || audio.state === 'interrupted') {
                reanudacion = audio.resume();
                if (reanudacion && typeof reanudacion.then === 'function') {
                    reanudando = true;
                    reanudacion.then(function reproducirAlReanudar() {
                        reanudando = false;
                        reproducirPatron(audio, tipo);
                    }, function omitirAudioRechazado() {
                        reanudando = false;
                    });
                    return;
                }
            }
            reproducirPatron(audio, tipo);
        } catch (error) {
            reanudando = false;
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
