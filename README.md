# Generador de Mapas Procedural (Marching Squares)

Generador y editor web de mapas isométricos procedurales. Utiliza el algoritmo **Marching Squares** para suavizar bordes de terreno (agua, arena, tierra) en tiempo real. Cuenta con un editor de matriz numérica, sistema de semillas y un visor de plantillas 8x8 para inspeccionar la lógica de tiling. ¡Ideal para devs de RPG y pixel art!

## Características

- **Generación Procedural**: Crea mapas aleatorios basados en semillas (seeds).
- **Editor de Matriz**: Modifica directamente los valores de las celdas (0-9) para alterar el terreno.
  - 0: Agua Profunda
  - 1: Agua
  - 2: Arena
  - 3: Pasto
  - 4: Tierra
  - 5: Nieve
  - 9: Río
- **Visor de Plantillas (Template Viewer)**: Inspecciona la matriz de 8x8 píxeles utilizada para renderizar cada celda seleccionada, mostrando la lógica interna (0s y 1s).
- **Visualización en Canvas**: Renderizado en tiempo real pixel-perfect.

## Estructura del Proyecto

- `index.html`: Estructura principal de la interfaz.
- `style.css`: Estilos oscuros (Dark Mode) y diseño de grids.
- `script.js`: Lógica de generación, renderizado y manejo de eventos.

## Licencia

Este proyecto está bajo la Licencia **MIT** - eres libre de usarlo, modificarlo y distribuirlo gratis.

## Uso

1. Abre `index.html` en tu navegador web.
2. Usa las flechas para navegar por el mapa.
3. Haz clic en una celda de la matriz izquierda para editarla o ver su plantilla.
