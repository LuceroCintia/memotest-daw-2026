'use strict';

var TableroBanderas = (function () {
    var tablero = document.getElementById('tablero');
    var datosPartida = document.getElementById('datos-partida');
    var intentos = document.getElementById('intentos');
    var errores = document.getElementById('errores');
    var parejas = document.getElementById('parejas');
    var puntaje = document.getElementById('puntaje');
    var tiempo = document.getElementById('tiempo');
    var estadoTurno = document.getElementById('estado-turno');
    var tituloPartida = document.getElementById('titulo-partida');
    var botonReiniciar = document.getElementById('reiniciar-partida');
    var botonJugarOtraVez = document.getElementById('jugar-otra-vez');
    var resultadoFinal = document.getElementById('resultado-final');
    var tituloResultado = document.getElementById('titulo-resultado');
    var resumen = {
        jugador: document.getElementById('resultado-jugador'),
        nivel: document.getElementById('resultado-nivel'),
        intentos: document.getElementById('resultado-intentos'),
        errores: document.getElementById('resultado-errores'),
        tiempo: document.getElementById('resultado-tiempo'),
        puntaje: document.getElementById('resultado-puntaje')
    };
    var partida = null;
    var vistas = [];
    var espera = null;
    var reloj = null;

    function actualizarContadores() {
        intentos.textContent = partida.intentos;
        errores.textContent = partida.errores;
        parejas.textContent = partida.parejas + ' / ' + (partida.cartas.length / 2);
    }

    function formatearTiempo(segundos) {
        var minutos = Math.floor(segundos / 60);
        var resto = segundos % 60;

        return (minutos < 10 ? '0' : '') + minutos + ':' + (resto < 10 ? '0' : '') + resto;
    }

    function actualizarTiempoYPuntaje() {
        var segundos = PartidaBanderas.obtenerSegundos(partida, Date.now());

        tiempo.textContent = formatearTiempo(segundos);
        puntaje.textContent = PartidaBanderas.calcularPuntaje(partida, segundos);
    }

    function detenerReloj() {
        if (reloj !== null) {
            window.clearInterval(reloj);
            reloj = null;
        }
    }

    function mostrarResultado() {
        var segundos = PartidaBanderas.obtenerSegundos(partida, Date.now());
        var puntajeFinal = PartidaBanderas.calcularPuntaje(partida, segundos);

        detenerReloj();
        resumen.jugador.textContent = partida.jugador;
        resumen.nivel.textContent = partida.nivel.nombre;
        resumen.intentos.textContent = partida.intentos;
        resumen.errores.textContent = partida.errores;
        resumen.tiempo.textContent = tiempo.textContent;
        resumen.puntaje.textContent = puntajeFinal;
        puntaje.textContent = puntajeFinal;
        estadoTurno.textContent = 'Encontraste todas las parejas.';
        botonReiniciar.hidden = true;
        resultadoFinal.hidden = false;
        RankingBanderas.registrar({
            nombre: partida.jugador,
            puntaje: puntajeFinal,
            nivel: partida.nivel.nombre,
            intentos: partida.intentos,
            errores: partida.errores,
            fecha: new Date().toISOString(),
            duracion: segundos
        });
        tituloResultado.focus();
    }

    function actualizarCartas(indices) {
        var posicion;
        var indice;
        var carta;
        var vista;
        var oculta;
        var emparejada;
        var etiqueta;

        for (posicion = 0; posicion < indices.length; posicion += 1) {
            indice = indices[posicion];
            carta = partida.cartas[indice];
            vista = vistas[indice];
            oculta = carta.estado === 'oculta';
            emparejada = carta.estado === 'emparejada';
            etiqueta = 'Carta ' + (indice + 1) + ', ' + (oculta ? 'boca abajo' : carta.pais);

            vista.cara.hidden = oculta;
            vista.reverso.hidden = !oculta;
            vista.boton.className = oculta ? 'carta' : 'carta carta-descubierta';
            vista.boton.setAttribute('aria-disabled', String(!oculta));
            vista.boton.tabIndex = emparejada ? -1 : 0;

            if (emparejada) {
                vista.boton.className += ' carta-emparejada';
                etiqueta += ', pareja encontrada';
            } else if (!oculta) {
                vista.boton.className += ' carta-seleccionada';
            }

            vista.boton.setAttribute('aria-label', etiqueta);
        }
    }

    function ocultarCartasIncorrectas() {
        espera = null;
        actualizarCartas(PartidaBanderas.ocultarError(partida));
        estadoTurno.textContent = 'Elegí la primera carta.';
    }

    function seleccionarCarta(evento) {
        var indice = Number(evento.currentTarget.getAttribute('data-indice'));
        var resultado = PartidaBanderas.seleccionar(partida, indice, Date.now());

        if (!resultado) {
            return;
        }

        actualizarCartas(resultado.indices);
        actualizarContadores();
        actualizarTiempoYPuntaje();

        if (resultado.tipo === 'final') {
            mostrarResultado();
        } else if (resultado.tipo === 'primera') {
            if (reloj === null) {
                reloj = window.setInterval(actualizarTiempoYPuntaje, 1000);
            }
            estadoTurno.textContent = 'Elegí la segunda carta.';
        } else if (resultado.tipo === 'acierto') {
            estadoTurno.textContent = 'Pareja encontrada.';
        } else {
            estadoTurno.textContent = 'Las banderas no coinciden.';
            vistas[resultado.indices[0]].boton.className += ' carta-incorrecta';
            vistas[resultado.indices[1]].boton.className += ' carta-incorrecta';
            espera = window.setTimeout(ocultarCartasIncorrectas, 850);
        }
    }

    function crearCarta(carta, indice) {
        var casilla = document.createElement('li');
        var boton = document.createElement('button');
        var reverso = document.createElement('span');
        var cara = document.createElement('span');
        var bandera = document.createElement('span');
        var nombre = document.createElement('span');

        casilla.className = 'casilla';
        boton.className = 'carta';
        boton.type = 'button';
        boton.setAttribute('aria-label', 'Carta ' + (indice + 1) + ', boca abajo');
        boton.setAttribute('data-indice', indice);
        reverso.textContent = '?';
        cara.className = 'cara-carta';
        cara.hidden = true;
        bandera.className = 'bandera bandera-' + carta.pareja;
        bandera.setAttribute('aria-hidden', 'true');
        nombre.textContent = carta.pais;

        cara.appendChild(bandera);
        cara.appendChild(nombre);
        boton.appendChild(reverso);
        boton.appendChild(cara);
        boton.addEventListener('click', seleccionarCarta);
        casilla.appendChild(boton);
        vistas.push({ boton: boton, cara: cara, reverso: reverso });

        return casilla;
    }

    function cerrar() {
        var campos = Object.keys(resumen);
        var indice;

        detenerReloj();
        if (espera !== null) {
            window.clearTimeout(espera);
            espera = null;
        }

        partida = null;
        vistas = [];
        tablero.textContent = '';
        resultadoFinal.hidden = true;
        for (indice = 0; indice < campos.length; indice += 1) {
            resumen[campos[indice]].textContent = '';
        }
    }

    function mostrar(jugador, nivel) {
        var cartas = MazoBanderas.crearMazo(nivel);
        var fragmento = document.createDocumentFragment();
        var indice;

        if (!cartas) {
            return false;
        }

        cerrar();
        partida = PartidaBanderas.crear(cartas, jugador, nivel);

        for (indice = 0; indice < cartas.length; indice += 1) {
            fragmento.appendChild(crearCarta(cartas[indice], indice));
        }

        tablero.className = 'tablero columnas-' + nivel.columnas;
        tablero.appendChild(fragmento);
        datosPartida.textContent = jugador + ' · ' + nivel.nombre + ' · ' + cartas.length + ' cartas';
        botonReiniciar.hidden = false;
        estadoTurno.textContent = 'Elegí la primera carta.';
        actualizarContadores();
        actualizarTiempoYPuntaje();
        return true;
    }

    function reiniciar() {
        if (partida && mostrar(partida.jugador, partida.nivel)) {
            tituloPartida.focus();
        }
    }

    botonReiniciar.addEventListener('click', reiniciar);
    botonJugarOtraVez.addEventListener('click', reiniciar);

    return { mostrar: mostrar, cerrar: cerrar };
}());
