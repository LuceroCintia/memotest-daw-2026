# Memotest de Banderas

Proyecto final de Desarrollo y Arquitecturas Web. El juego propone encontrar pares de banderas de países.

## Inicio y tablero

Abrí `index.html` en un navegador. Ingresá un nombre de al menos tres caracteres, elegí una dificultad y presioná **Comenzar partida**. Si hay un dato inválido, el formulario muestra un mensaje junto al campo correspondiente. Con datos válidos se abre el tablero.

| Dificultad | Filas × columnas | Cartas | Parejas |
| --- | --- | ---: | ---: |
| Fácil | 4 × 4 | 16 | 8 |
| Medio | 4 × 5 | 20 | 10 |
| Difícil | 6 × 6 | 36 | 18 |

Cada partida crea dos cartas por país y las mezcla con Fisher–Yates. Las cartas comienzan boca abajo. Tocá una para ver su bandera y su nombre, o volvé a tocarla para taparla. Usá **Volver al inicio** para probar otro nivel o empezar otra partida con los mismos datos.

## Tecnologías

HTML5 semántico, CSS3 con Flexbox y JavaScript ES5 en modo estricto.
