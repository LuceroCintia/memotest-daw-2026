'use strict';

var assert = require('node:assert/strict');
var fs = require('node:fs');
var path = require('node:path');
var test = require('node:test');
var vm = require('node:vm');
var raiz = path.join(__dirname, '..');
var html = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
var claveHistorial = 'memotestBanderas.historial';

function crearEntorno() {
    var elementos = {};
    var datos = {};
    var ahora = 1000;
    var secuencia = 0;
    var intervalos = {};
    var esperas = {};
    var fallas = { leer: false, guardar: false, borrar: false };
    var math = Object.create(Math);
    var documento = {
        activeElement: null,
        documentElement: crearElemento('html'),
        body: { classList: { add: function agregar() {}, remove: function quitar() {} } },
        eventos: {},
        addEventListener: agregarEvento,
        removeEventListener: quitarEvento,
        getElementById: buscar,
        createElement: crearElemento,
        createDocumentFragment: crearFragmento
    };
    var ventana = {
        eventos: {},
        addEventListener: agregarEvento,
        removeEventListener: quitarEvento,
        getComputedStyle: function obtenerEstilo() { return { visibility: 'visible' }; },
        setInterval: function programarIntervalo(fn) { secuencia += 1; intervalos[secuencia] = fn; return secuencia; },
        clearInterval: function cancelarIntervalo(id) { delete intervalos[id]; },
        setTimeout: function programarEspera(fn) { secuencia += 1; esperas[secuencia] = fn; return secuencia; },
        clearTimeout: function cancelarEspera(id) { delete esperas[id]; },
        localStorage: {
            getItem: function leer(clave) {
                if (fallas.leer) { throw new Error('Lectura rechazada'); }
                return Object.prototype.hasOwnProperty.call(datos, clave) ? datos[clave] : null;
            },
            setItem: function guardar(clave, valor) {
                if (fallas.guardar) { throw new Error('Escritura rechazada'); }
                datos[clave] = valor;
            },
            removeItem: function borrar(clave) {
                if (fallas.borrar) { throw new Error('Borrado rechazado'); }
                delete datos[clave];
            }
        }
    };
    var contexto = vm.createContext({ window: ventana, document: documento, Math: math, Date: Reloj });

    function Reloj(valor) {
        return new Date(arguments.length ? valor : ahora);
    }
    Reloj.now = function obtenerHora() { return ahora; };

    function agregarEvento(tipo, fn) { this.eventos[tipo] = fn; }
    function quitarEvento(tipo) { delete this.eventos[tipo]; }

    function crearElemento(etiqueta) {
        var texto = '';
        var elemento = {
            etiqueta: etiqueta,
            atributos: {},
            hijos: [],
            eventos: {},
            hidden: false,
            disabled: false,
            tabIndex: etiqueta === 'button' || etiqueta === 'select' ? 0 : -1,
            value: '',
            scrollLeft: 0,
            scrollWidth: 100,
            clientWidth: 100,
            addEventListener: agregarEvento,
            appendChild: function agregarHijo(hijo) {
                this.hijos = this.hijos.concat(hijo.fragmento ? hijo.hijos : [hijo]);
                return hijo;
            },
            setAttribute: function fijarAtributo(nombre, valor) { this.atributos[nombre] = String(valor); },
            getAttribute: function leerAtributo(nombre) { return this.atributos[nombre]; },
            removeAttribute: function quitarAtributo(nombre) { delete this.atributos[nombre]; },
            focus: function enfocar() { documento.activeElement = this; },
            getClientRects: function obtenerRectangulos() {
                return this.hidden || (this.padre && this.padre.hidden) ? [] : [{}];
            }
        };
        Object.defineProperty(elemento, 'textContent', {
            get: function leerTexto() { return texto; },
            set: function fijarTexto(valor) { texto = String(valor); this.hijos = []; }
        });
        return elemento;
    }

    function crearFragmento() {
        var fragmento = crearElemento();
        fragmento.fragmento = true;
        return fragmento;
    }

    function buscar(id) {
        assert.ok(elementos[id], 'Elemento inexistente: ' + id);
        return elementos[id];
    }

    function extraerElementos(marca) {
        var lista = [];
        var patronId = /<([a-z][a-z0-9]*)\b([^>]*\bid="([^"]+)"[^>]*)>/gi;
        var coincidencia;
        var indiceTab;
        var elemento;

        while ((coincidencia = patronId.exec(marca)) !== null) {
            elemento = elementos[coincidencia[3]] || crearElemento(coincidencia[1]);
            elementos[coincidencia[3]] = elemento;
            elemento.hidden = /\shidden(?:\s|$)/.test(coincidencia[2]);
            indiceTab = /\stabindex="(-?\d+)"/.exec(coincidencia[2]);
            if (indiceTab) { elemento.tabIndex = Number(indiceTab[1]); }
            lista.push(elemento);
        }
        return lista;
    }

    function vincularDialogo(id) {
        var inicio = html.indexOf('id="' + id + '"');
        var fin = html.indexOf('</section>', inicio);
        var controles = extraerElementos(html.slice(inicio, fin));

        buscar(id).querySelectorAll = function obtenerCandidatos() { return controles; };
    }

    function cargar(nombre) {
        var archivo = path.join(raiz, 'js', nombre + '.js');
        vm.runInContext(fs.readFileSync(archivo, 'utf8'), contexto, { filename: archivo });
    }

    function emitir(elemento, tipo, tecla, inverso) {
        var consumido = false;
        var evento = {
            key: tecla,
            shiftKey: inverso,
            currentTarget: elemento,
            preventDefault: function cancelar() { consumido = true; }
        };
        if (elemento.eventos[tipo]) { elemento.eventos[tipo](evento); }
        return consumido;
    }

    function completarEspera() {
        Object.keys(esperas).forEach(function ejecutar(id) {
            var fn = esperas[id];
            delete esperas[id];
            fn();
        });
    }

    extraerElementos(html);
    vincularDialogo('dialogo-ranking');
    vincularDialogo('dialogo-ayuda');
    buscar('confirmar-borrar').padre = buscar('confirmar-borrado');
    buscar('cancelar-borrar').padre = buscar('confirmar-borrado');
    buscar('orden-ranking').value = 'puntaje';
    buscar('modo').value = 'clasico';
    html.replace(/<script src="js\/([^"]+)\.js"><\/script>/g, function cargarScript(marca, nombre) {
        cargar(nombre);
        return marca;
    });

    return {
        contexto: contexto, elemento: buscar, documento: documento, ventana: ventana, datos: datos,
        fallas: fallas, intervalos: intervalos, esperas: esperas, math: math, emitir: emitir,
        clic: function pulsar(id) { emitir(buscar(id), 'click'); },
        avanzar: function avanzar(ms) { ahora += ms; },
        completarEspera: completarEspera
    };
}

function registro(nombre, nivel, puntaje, duracion, fecha) {
    return { nombre: nombre, nivel: nivel, puntaje: puntaje, intentos: 8, errores: 0, duracion: duracion, fecha: fecha };
}

function verificarMazo(entorno, clave, cantidad) {
    var mazos = entorno.contexto.MazoBanderas;
    var llamadas = 0;
    var mazo;
    var conteos = {};

    entorno.math.random = function elegirCero() { llamadas += 1; return 0; };
    mazo = mazos.crearMazo(mazos.obtenerNivel(clave));
    assert.equal(mazo.length, cantidad);
    assert.equal(llamadas, cantidad - 1);
    assert.equal(mazo[0].pareja, mazo[mazo.length - 1].pareja);
    mazo.forEach(function contar(carta) { conteos[carta.pareja] = (conteos[carta.pareja] || 0) + 1; });
    assert.equal(Object.keys(conteos).length, cantidad / 2);
    Object.keys(conteos).forEach(function verificarPar(pais) { assert.equal(conteos[pais], 2); });
}

test('Fisher–Yates, cantidad y pares en los tres niveles', function probarMazos() {
    var entorno = crearEntorno();
    verificarMazo(entorno, 'facil', 16);
    verificarMazo(entorno, 'medio', 20);
    verificarMazo(entorno, 'dificil', 36);
    assert.equal(entorno.contexto.MazoBanderas.crearMazo({ filas: 1, columnas: 3 }), null);
    assert.equal(entorno.contexto.MazoBanderas.crearMazo({ filas: 10, columnas: 10 }), null);
});

test('parejas, bloqueo, penalización consecutiva y reloj', function probarTurno() {
    var partida = crearEntorno().contexto.PartidaBanderas;
    var estado = partida.crear([{ pareja: 'a' }, { pareja: 'a' }, { pareja: 'b' }, { pareja: 'b' }], 'Ana', { penalizacion: 20 });

    assert.equal(partida.obtenerSegundos(estado, 999), 0);
    assert.equal(partida.seleccionar(estado, 0, 1000).tipo, 'primera');
    assert.equal(partida.seleccionar(estado, 0, 1001), null);
    assert.equal(partida.seleccionar(estado, 2, 1002).tipo, 'error');
    assert.equal(partida.seleccionar(estado, 1, 1003), null);
    partida.ocultarError(estado);
    partida.seleccionar(estado, 0, 1010);
    partida.seleccionar(estado, 2, 1020);
    assert.equal(estado.penalizacionErrores, 60);
    partida.ocultarError(estado);
    partida.seleccionar(estado, 0, 1100);
    assert.equal(partida.seleccionar(estado, 1, 1200).tipo, 'acierto');
    assert.equal(partida.seleccionar(estado, 0, 1300), null);
    partida.seleccionar(estado, 2, 1900);
    assert.equal(partida.seleccionar(estado, 3, 3100).tipo, 'final');
    assert.equal(partida.obtenerSegundos(estado, 9000), 2);
    assert.equal(estado.bonusRacha, 60);
    assert.equal(estado.intentos, 4);
    assert.equal(estado.erroresConsecutivos, 0);
});

test('el puntaje aplica los topes y descuenta los intentos extra', function probarLimites() {
    var partida = crearEntorno().contexto.PartidaBanderas;
    var estado = partida.crear([{ pareja: 'a' }, { pareja: 'a' }], 'Ana', { penalizacion: 10 });
    var desglose = partida.obtenerDesglose(estado, 4000);

    assert.equal(desglose.penalizacionTiempo, 3600);
    assert.equal(desglose.ajusteLimite, 3600);
    assert.equal(desglose.total, 0);
    partida.seleccionar(estado, 0, 1000);
    partida.seleccionar(estado, 1, 2000);
    estado.intentos = 3;
    desglose = partida.obtenerDesglose(estado, 1);
    assert.equal(desglose.bonusEficiencia, 200);
    assert.equal(desglose.bonusRapidez, 22);
    estado.bonusRacha = 100000;
    desglose = partida.obtenerDesglose(estado, 1);
    assert.equal(desglose.total, 99999);
    assert.equal(desglose.subtotal + desglose.ajusteLimite, desglose.total);
});

function botonesPorPais(e) {
    var grupos = {};
    e.elemento('tablero').hijos.forEach(function agrupar(casilla) {
        var boton = casilla.hijos[0];
        var pais = boton.hijos[1].hijos[0].className;
        if (!grupos[pais]) { grupos[pais] = []; }
        grupos[pais].push(boton);
    });
    return Object.keys(grupos).map(function obtenerPareja(pais) { return grupos[pais]; });
}

test('serie progresiva completa, puntaje documentado y reinicio sin recarga', function probarProgresion() {
    var e = crearEntorno();
    var total = 0;
    var acumulado;
    var pares;
    var cartaAnterior;
    var historial;

    e.elemento('nombre').value = 'Ana';
    e.elemento('modo').value = 'progresivo';
    e.emitir(e.elemento('modo'), 'change');
    e.emitir(e.elemento('formulario-inicio'), 'submit');
    pares = botonesPorPais(e);
    cartaAnterior = pares[0][0];
    e.emitir(cartaAnterior, 'click');
    e.emitir(pares[1][0], 'click');
    assert.equal(Object.keys(e.esperas).length, 1);
    e.emitir(pares[2][0], 'click');
    assert.match(pares[2][0].getAttribute('aria-label'), /boca abajo/);
    e.completarEspera();
    assert.match(cartaAnterior.getAttribute('aria-label'), /boca abajo/);
    e.emitir(cartaAnterior, 'click');
    e.emitir(pares[1][0], 'click');
    e.clic('reiniciar-partida');
    assert.notEqual(botonesPorPais(e)[0][0], cartaAnterior);
    assert.equal(Object.keys(e.intervalos).length, 0);
    assert.equal(Object.keys(e.esperas).length, 0);
    assert.equal(e.elemento('tiempo').textContent, '00:00');
    [16, 20, 36].forEach(function completarNivel(cantidad) {
        assert.equal(e.elemento('tablero').hijos.length, cantidad);
        assert.equal(Number(e.elemento('puntaje-acumulado').textContent), total);
        botonesPorPais(e).forEach(function acertar(par, indice) {
            e.emitir(par[0], 'click');
            if (cantidad === 16 && indice === 7) { e.avanzar(60000); }
            e.emitir(par[1], 'click');
        });
        if (cantidad === 16) {
            assert.equal(e.elemento('resultado-puntaje').textContent, '1962');
            assert.equal(e.elemento('desglose-racha').textContent, '+600');
            assert.equal(e.elemento('desglose-rapidez').textContent, '+72');
            assert.equal(e.elemento('desglose-eficiencia').textContent, '+250');
        }
        total += Number(e.elemento('resultado-puntaje').textContent);
        acumulado = Number(e.elemento('resultado-acumulado').textContent);
        assert.equal(acumulado, total);
        if (cantidad !== 36) {
            assert.equal(e.contexto.AlmacenamientoBanderas.obtenerHistorial().length, 0);
            e.clic('continuar-nivel');
        }
    });
    historial = e.contexto.AlmacenamientoBanderas.obtenerHistorial();
    assert.equal(historial.length, 1);
    assert.equal(historial[0].nivel, 'Progresivo');
    assert.equal(historial[0].puntaje, total);
    assert.equal(e.elemento('niveles-completados').hijos.length, 3);
    e.clic('jugar-otra-vez');
    assert.equal(e.elemento('tablero').hijos.length, 16);
    assert.equal(e.elemento('puntaje-acumulado').textContent, '0');
});

test('ranking combina filtros con los cuatro órdenes y conserva los datos', function probarRanking() {
    var e = crearEntorno();
    var ranking = e.contexto.RankingBanderas;
    var antes;

    function nombres() {
        return e.elemento('cuerpo-ranking').hijos.map(function leerFila(fila) { return fila.hijos[1].textContent; }).join('');
    }
    ranking.registrar(registro('A', 'Fácil', 100, 60, '2026-01-03'));
    ranking.registrar(registro('B', 'Fácil', 400, 30, '2026-01-01'));
    ranking.registrar(registro('C', 'Fácil', 200, 10, '2026-01-02'));
    ranking.registrar(registro('D', 'Progresivo', 900, 120, '2026-01-02'));
    antes = e.datos[claveHistorial];
    e.clic('abrir-ranking');
    assert.equal(nombres(), 'DBCA');
    e.elemento('filtro-ranking').value = 'Fácil';
    e.emitir(e.elemento('filtro-ranking'), 'change');
    [['puntaje', 'BCA'], ['fecha', 'ACB'], ['duracion', 'CBA'], ['nivel', 'BCA']].forEach(function ordenar(caso) {
        e.elemento('orden-ranking').value = caso[0];
        e.emitir(e.elemento('orden-ranking'), 'change');
        assert.equal(nombres(), caso[1]);
    });
    e.elemento('filtro-ranking').value = 'Medio';
    e.emitir(e.elemento('filtro-ranking'), 'change');
    assert.equal(nombres(), '');
    assert.match(e.elemento('ranking-vacio').textContent, /nivel o modo seleccionado/);
    assert.equal(e.elemento('borrar-historial').disabled, false);
    e.elemento('filtro-ranking').value = 'Progresivo';
    e.emitir(e.elemento('filtro-ranking'), 'change');
    assert.equal(nombres(), 'D');
    assert.equal(e.datos[claveHistorial], antes);
});

test('ranking tolera LocalStorage dañado y fallas parciales o totales', function probarAlmacenamiento() {
    var e = crearEntorno();
    var almacen = e.contexto.AlmacenamientoBanderas;
    var partida = registro('Ana', 'Medio', 200, 50, '2026-01-01');

    e.datos[claveHistorial] = '{roto';
    assert.equal(almacen.obtenerHistorial().length, 0);
    assert.equal(almacen.guardarPartida(partida), 'persistente');
    e.fallas.guardar = true;
    assert.equal(almacen.guardarPartida(partida), 'sesion');
    assert.equal(almacen.obtenerHistorial().length, 2);
    e.fallas.leer = true;
    assert.equal(almacen.guardarPartida(partida), 'sesion');
    assert.equal(almacen.obtenerHistorial().length, 3);
    e.fallas.borrar = true;
    e.clic('abrir-ranking');
    e.clic('borrar-historial');
    e.clic('confirmar-borrar');
    assert.match(e.elemento('estado-ranking').textContent, /No se pudo borrar/);
    assert.equal(almacen.obtenerHistorial().length, 3);
    e.fallas.borrar = false;
    assert.equal(almacen.borrarHistorial(), true);
    assert.equal(almacen.obtenerHistorial().length, 0);
    partida.errores = 9;
    assert.equal(almacen.guardarPartida(partida), 'invalido');
});

test('ayuda y ranking son excluyentes y conservan el foco y Escape', function probarDialogos() {
    var e = crearEntorno();
    var ranking = e.contexto.RankingBanderas;
    var tabla = e.elemento('tabla-ranking');

    ranking.registrar(registro('Ana', 'Fácil', 100, 30, '2026-01-01'));
    e.clic('abrir-ayuda');
    assert.equal(e.documento.activeElement, e.elemento('dialogo-ayuda'));
    e.clic('abrir-ranking');
    assert.equal(e.elemento('modal-ranking').hidden, true);
    assert.equal(e.emitir(e.documento, 'keydown', 'Tab', true), true);
    assert.equal(e.documento.activeElement, e.elemento('cerrar-ayuda'));
    assert.equal(e.emitir(e.documento, 'keydown', 'Tab'), true);
    assert.equal(e.documento.activeElement, e.elemento('dialogo-ayuda'));
    e.emitir(e.documento, 'keydown', 'Escape');
    assert.equal(e.documento.activeElement, e.elemento('abrir-ayuda'));
    e.clic('abrir-ayuda');
    e.clic('cerrar-ayuda');
    assert.equal(e.documento.activeElement, e.elemento('abrir-ayuda'));
    e.clic('abrir-ranking');
    assert.equal(e.elemento('modal-ayuda').hidden, true);
    e.elemento('filtro-ranking').focus();
    assert.equal(e.emitir(e.documento, 'keydown', 'Tab', true), false);
    tabla.scrollWidth = 240;
    e.emitir(e.ventana, 'resize');
    assert.equal(tabla.tabIndex, 0);
    tabla.focus();
    assert.equal(e.emitir(tabla, 'keydown', 'ArrowRight'), true);
    assert.equal(tabla.scrollLeft, 48);
    e.elemento('borrar-historial').focus();
    assert.equal(e.emitir(e.documento, 'keydown', 'Tab'), true);
    assert.equal(e.documento.activeElement, e.elemento('cerrar-ranking'));
    e.emitir(e.documento, 'keydown', 'Escape');
    assert.equal(e.documento.activeElement, e.elemento('abrir-ranking'));
});
