'use strict';

var PreferenciasBanderas = (function () {
    var botonTema = document.getElementById('alternar-tema');
    var tema = AlmacenamientoBanderas.obtenerTema();

    function aplicarTema(nuevoTema) {
        tema = nuevoTema === 'oscuro' ? 'oscuro' : 'claro';
        document.documentElement.setAttribute('data-tema', tema);
        if (botonTema) {
            botonTema.textContent = tema === 'oscuro' ? 'Modo claro' : 'Modo oscuro';
            botonTema.setAttribute('aria-pressed', String(tema === 'oscuro'));
        }
    }

    function alternarTema() {
        aplicarTema(tema === 'oscuro' ? 'claro' : 'oscuro');
        AlmacenamientoBanderas.guardarTema(tema);
    }

    aplicarTema(tema);
    if (botonTema) {
        botonTema.addEventListener('click', alternarTema);
    }

    return { aplicarTema: aplicarTema };
}());
