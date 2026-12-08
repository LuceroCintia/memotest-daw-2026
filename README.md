# Memotest de Banderas

Proyecto final de Desarrollo y Arquitecturas Web. El juego propone encontrar pares de banderas de países.

## Inicio y tablero

Abrí `index.html` en un navegador. Ingresá un nombre de al menos tres caracteres, elegí una dificultad y presioná **Comenzar partida**.

| Dificultad | Filas × columnas | Cartas | Parejas |
| --- | --- | ---: | ---: |
| Fácil | 4 × 4 | 16 | 8 |
| Medio | 4 × 5 | 20 | 10 |
| Difícil | 6 × 6 | 36 | 18 |

Cada partida crea dos cartas por país y las ordena con la mezcla Fisher–Yates. Las cartas arrancan boca abajo. En este avance, cada carta se puede destapar y volver a tapar individualmente. Usá **Volver al inicio** para elegir otro nivel o generar un mazo nuevo con los mismos datos. La comparación de parejas se incorporará en la siguiente etapa.

## Tecnologías

HTML5 semántico, CSS3 con Flexbox y JavaScript ES5 en modo estricto.
