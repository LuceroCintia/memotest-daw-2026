'use strict';

var TableroBanderas = (function prepararTablero() {
    var tablero = document.getElementById('tablero');
    var datosPartida = document.getElementById('datos-partida');
    var intentos = document.getElementById('intentos');
    var errores = document.getElementById('errores');
    var parejas = document.getElementById('parejas');
    var puntaje = document.getElementById('puntaje');
    var bloqueAcumulado = document.getElementById('bloque-puntaje-acumulado');
    var acumuladoVisible = document.getElementById('puntaje-acumulado');
    var bloqueResultadoAcumulado = document.getElementById('bloque-resultado-acumulado');
    var resultadoAcumulado = document.getElementById('resultado-acumulado');
    var racha = document.getElementById('racha');
    var tiempo = document.getElementById('tiempo');
    var estadoTurno = document.getElementById('estado-turno');
    var detallePuntaje = document.getElementById('puntaje-detalle');
    var tituloPartida = document.getElementById('titulo-partida');
    var botonReiniciar = document.getElementById('reiniciar-partida');
    var botonJugarOtraVez = document.getElementById('jugar-otra-vez');
    var botonContinuar = document.getElementById('continuar-nivel');
    var resultadoFinal = document.getElementById('resultado-final');
    var tituloResultado = document.getElementById('titulo-resultado');
    var mensajeProgreso = document.getElementById('mensaje-progreso');
    var resumenProgresivo = document.getElementById('resumen-progresivo');
    var nivelesCompletados = document.getElementById('niveles-completados');
    var resumen = {
        jugador: document.getElementById('resultado-jugador'),
        nivel: document.getElementById('resultado-nivel'),
        intentos: document.getElementById('resultado-intentos'),
        errores: document.getElementById('resultado-errores'),
        tiempo: document.getElementById('resultado-tiempo'),
        puntaje: document.getElementById('resultado-puntaje')
    };
    var resumenDesglose = {
        base: document.getElementById('desglose-base'),
        bonusRacha: document.getElementById('desglose-racha'),
        penalizacionErrores: document.getElementById('desglose-errores'),
        penalizacionTiempo: document.getElementById('desglose-tiempo'),
        bonusFinal: document.getElementById('desglose-final'),
        bonusRapidez: document.getElementById('desglose-rapidez'),
        bonusEficiencia: document.getElementById('desglose-eficiencia'),
        subtotal: document.getElementById('desglose-subtotal'),
        ajusteLimite: document.getElementById('desglose-limite')
    };
    var partida = null;
    var configuracion = null;
    var ultimoResultado = null;
    var vistas = [];
    var espera = null;
    var reloj = null;

    function formatearTiempo(segundos) {
        var minutos = Math.floor(segundos / 60);
        var resto = segundos % 60;

        return (minutos < 10 ? '0' : '') + minutos + ':' + (resto < 10 ? '0' : '') + resto;
    }

    function puntajeAcumulado() {
        return configuracion && configuracion.modo === 'progresivo' ? configuracion.puntajeAcumulado : 0;
    }

    function actualizarContadores() {
        intentos.textContent = partida.intentos;
        errores.textContent = partida.errores;
        parejas.textContent = partida.parejas + ' / ' + (partida.cartas.length / 2);
        racha.textContent = partida.rachaAciertos;
    }

    function actualizarTiempoYPuntaje() {
        var segundos = PartidaBanderas.obtenerSegundos(partida, Date.now());
        var desglose = PartidaBanderas.obtenerDesglose(partida, segundos);
        var previo = puntajeAcumulado();
        var total = previo + desglose.total;

        tiempo.textContent = formatearTiempo(segundos);
        puntaje.textContent = desglose.total;
        acumuladoVisible.textContent = total;
        detallePuntaje.textContent = 'Parejas ' + desglose.base + ' + rachas ' + desglose.bonusRacha +
            ' + finalización ' + desglose.bonusFinal + ' + rapidez ' + desglose.bonusRapidez +
            ' + eficiencia ' + desglose.bonusEficiencia + ' − errores ' + desglose.penalizacionErrores +
            ' − tiempo ' + desglose.penalizacionTiempo + ' (máx. 3600) = ' + desglose.subtotal +
            '. Ajuste por límite (0 a 99999): ' + formatearAjuste(desglose.ajusteLimite) +
            '. Puntaje del nivel: ' + desglose.total + '.' +
            (configuracion.modo === 'progresivo' ?
                ' Niveles anteriores ' + previo + ' + nivel actual ' + desglose.total + ' = ' + total + '.' : '');
        return { segundos: segundos, desglose: desglose, total: total };
    }

    function formatearAjuste(puntos) {
        return puntos < 0 ? '−' + Math.abs(puntos) : '+' + puntos;
    }

    function detenerReloj() {
        if (reloj !== null) {
            window.clearInterval(reloj);
            reloj = null;
        }
    }

    function mostrarDesglose(desglose) {
        resumenDesglose.base.textContent = '+' + desglose.base;
        resumenDesglose.bonusRacha.textContent = '+' + desglose.bonusRacha;
        resumenDesglose.penalizacionErrores.textContent = '−' + desglose.penalizacionErrores;
        resumenDesglose.penalizacionTiempo.textContent = '−' + desglose.penalizacionTiempo;
        resumenDesglose.bonusFinal.textContent = '+' + desglose.bonusFinal;
        resumenDesglose.bonusRapidez.textContent = '+' + desglose.bonusRapidez;
        resumenDesglose.bonusEficiencia.textContent = '+' + desglose.bonusEficiencia;
        resumenDesglose.subtotal.textContent = desglose.subtotal;
        resumenDesglose.ajusteLimite.textContent = formatearAjuste(desglose.ajusteLimite);
    }

    function crearResumenNivel(resultado) {
        var tarjeta = document.createElement('article');
        var titulo = document.createElement('h5');
        var texto = document.createElement('p');

        tarjeta.className = 'resumen-nivel';
        titulo.textContent = resultado.nivel;
        texto.textContent = resultado.puntajeNivel + ' puntos · ' + resultado.intentos + ' intentos · ' +
            resultado.errores + ' errores · ' + formatearTiempo(resultado.duracion);
        tarjeta.appendChild(titulo);
        tarjeta.appendChild(texto);
        return tarjeta;
    }

    function mostrarResumenGeneral(resultados) {
        var fragmento = document.createDocumentFragment();
        var indice;
        var intentosTotales = 0;
        var erroresTotales = 0;
        var duracionTotal = 0;

        nivelesCompletados.textContent = '';
        for (indice = 0; indice < resultados.length; indice += 1) {
            intentosTotales += resultados[indice].intentos;
            erroresTotales += resultados[indice].errores;
            duracionTotal += resultados[indice].duracion;
            fragmento.appendChild(crearResumenNivel(resultados[indice]));
        }
        nivelesCompletados.appendChild(fragmento);
        resumenProgresivo.hidden = false;
        registrarResultado({
            nombre: partida.jugador,
            puntaje: ultimoResultado.puntajeTotal,
            nivel: 'Progresivo',
            intentos: intentosTotales,
            errores: erroresTotales,
            fecha: new Date().toISOString(),
            duracion: duracionTotal
        });
    }

    function registrarResultado(registro) {
        var aviso = RankingBanderas.registrar(registro);

        if (aviso) {
            estadoTurno.textContent += ' ' + aviso;
        }
    }

    function mostrarResultado() {
        var actualizacion = actualizarTiempoYPuntaje();
        var resultados;

        detenerReloj();
        ultimoResultado = {
            jugador: partida.jugador,
            nivel: partida.nivel.nombre,
            intentos: partida.intentos,
            errores: partida.errores,
            duracion: actualizacion.segundos,
            puntajeNivel: actualizacion.desglose.total,
            puntajeTotal: actualizacion.total
        };
        resumen.jugador.textContent = partida.jugador;
        resumen.nivel.textContent = partida.nivel.nombre;
        resumen.intentos.textContent = partida.intentos;
        resumen.errores.textContent = partida.errores;
        resumen.tiempo.textContent = formatearTiempo(actualizacion.segundos);
        resumen.puntaje.textContent = actualizacion.desglose.total;
        resultadoAcumulado.textContent = actualizacion.total;
        mostrarDesglose(actualizacion.desglose);
        estadoTurno.textContent = 'Encontraste todas las parejas.';
        botonReiniciar.hidden = true;
        resultadoFinal.hidden = false;
        botonContinuar.hidden = true;
        botonJugarOtraVez.hidden = false;
        mensajeProgreso.textContent = '';

        if (configuracion.modo === 'progresivo') {
            if (configuracion.esUltimoNivel) {
                resultados = configuracion.resultadosPrevios.concat([ultimoResultado]);
                mensajeProgreso.textContent = 'Completaste los tres niveles. Este es tu resultado general.';
                botonJugarOtraVez.textContent = 'Jugar el modo progresivo otra vez';
                mostrarResumenGeneral(resultados);
            } else {
                mensajeProgreso.textContent = 'Nivel completado. Tu puntaje se conservará al avanzar.';
                botonContinuar.hidden = false;
                botonJugarOtraVez.hidden = true;
            }
        } else {
            botonJugarOtraVez.textContent = 'Jugar otra vez';
            registrarResultado({
                nombre: partida.jugador,
                puntaje: ultimoResultado.puntajeTotal,
                nivel: partida.nivel.nombre,
                intentos: partida.intentos,
                errores: partida.errores,
                fecha: new Date().toISOString(),
                duracion: actualizacion.segundos
            });
        }
        SonidosBanderas.reproducir('victoria');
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
                etiqueta += ', seleccionada';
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
            SonidosBanderas.reproducir('seleccion');
            if (reloj === null) {
                reloj = window.setInterval(actualizarTiempoYPuntaje, 1000);
            }
            estadoTurno.textContent = 'Elegí la segunda carta.';
        } else if (resultado.tipo === 'acierto') {
            SonidosBanderas.reproducir('acierto');
            estadoTurno.textContent = 'Pareja encontrada. Racha de ' + partida.rachaAciertos + '.';
        } else {
            SonidosBanderas.reproducir('error');
            estadoTurno.textContent = 'Las banderas no coinciden. La penalización aumenta si volvés a errar.';
            vistas[resultado.indices[0]].boton.className += ' carta-incorrecta';
            vistas[resultado.indices[1]].boton.className += ' carta-incorrecta';
            vistas[resultado.indices[0]].boton.setAttribute('aria-label', vistas[resultado.indices[0]].boton.getAttribute('aria-label') + ', no coincide');
            vistas[resultado.indices[1]].boton.setAttribute('aria-label', vistas[resultado.indices[1]].boton.getAttribute('aria-label') + ', no coincide');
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

    function limpiarPartida() {
        var campos = Object.keys(resumen);
        var indice;

        detenerReloj();
        if (espera !== null) {
            window.clearTimeout(espera);
            espera = null;
        }
        partida = null;
        ultimoResultado = null;
        vistas = [];
        tablero.textContent = '';
        resultadoFinal.hidden = true;
        resumenProgresivo.hidden = true;
        nivelesCompletados.textContent = '';
        detallePuntaje.textContent = '';
        for (indice = 0; indice < campos.length; indice += 1) {
            resumen[campos[indice]].textContent = '';
        }
    }

    function cerrar() {
        limpiarPartida();
        configuracion = null;
    }

    function mostrar(jugador, nivel, opciones) {
        var cartas = MazoBanderas.crearMazo(nivel);
        var fragmento = document.createDocumentFragment();
        var indice;

        if (!cartas) {
            return false;
        }

        limpiarPartida();
        configuracion = opciones || { modo: 'clasico' };
        configuracion.puntajeAcumulado = configuracion.puntajeAcumulado || 0;
        configuracion.resultadosPrevios = configuracion.resultadosPrevios || [];
        bloqueAcumulado.hidden = configuracion.modo !== 'progresivo';
        bloqueResultadoAcumulado.hidden = bloqueAcumulado.hidden;
        partida = PartidaBanderas.crear(cartas, jugador, nivel);

        for (indice = 0; indice < cartas.length; indice += 1) {
            fragmento.appendChild(crearCarta(cartas[indice], indice));
        }

        tablero.className = 'tablero columnas-' + nivel.columnas;
        tablero.appendChild(fragmento);
        datosPartida.textContent = jugador + ' · ' + nivel.nombre + ' · ' + cartas.length + ' cartas' +
            (configuracion.modo === 'progresivo' ? ' · Modo progresivo' : '');
        botonReiniciar.hidden = false;
        botonContinuar.hidden = true;
        botonJugarOtraVez.hidden = true;
        estadoTurno.textContent = 'Elegí la primera carta.';
        actualizarContadores();
        actualizarTiempoYPuntaje();
        return true;
    }

    function reiniciarNivel() {
        var opciones = configuracion;

        if (partida && mostrar(partida.jugador, partida.nivel, opciones)) {
            tituloPartida.focus();
        }
    }

    function jugarOtraVez() {
        if (configuracion.modo === 'progresivo' && configuracion.esUltimoNivel && configuracion.alReiniciarSerie) {
            configuracion.alReiniciarSerie();
        } else {
            reiniciarNivel();
        }
    }

    function continuarNivel() {
        if (ultimoResultado && configuracion.alContinuar) {
            configuracion.alContinuar(ultimoResultado);
        }
    }

    botonReiniciar.addEventListener('click', reiniciarNivel);
    botonJugarOtraVez.addEventListener('click', jugarOtraVez);
    botonContinuar.addEventListener('click', continuarNivel);

    return { mostrar: mostrar, cerrar: cerrar };
}());
