# Generador de Mapas Procedural (Marching Squares)

Generador y editor web de mapas isométricos procedurales. Utiliza el algoritmo **Marching Squares** para suavizar bordes de terreno en tiempo real. Cuenta con un editor de matriz numérica, sistema de semillas y un visor de plantillas 8x8 para inspeccionar la lógica de tiling. ¡Ideal para devs de RPG y pixel art!

🔗 **[Ver Demo Online](https://wuargnarck.github.io/mapa-procedural-marching-squares/)**

---

## 🛠️ Tecnologías Utilizadas

Este proyecto fue construido desde cero utilizando estándares web modernos, sin dependencias externas ni frameworks pesados:

*   **HTML5 / CSS3**: Estructura semántica y diseño responsivo con CSS Grid/Flexbox.
*   **JavaScript (ES6+)**: Lógica del núcleo, manipulación del DOM y algoritmos.
*   **Canvas API**: Renderizado de alto rendimiento pixel-perfect para el mapa isométrico.

## 🧠 Algoritmos y Lógica del Sistema

### 1. Algoritmo Marching Squares (Suavizado de Terreno)
El corazón del generador es una implementación personalizada del algoritmo **Marching Squares**. Este algoritmo convierte una cuadrícula de datos discretos (la matriz numérica) en formas orgánicas y suaves.

*   **El Problema**: Una matriz simple de 0s y 1s crea bordes "cuadrados" y duros.
*   **La Solución**: Analizamos cada celda en relación con sus 3 vecinas (derecha, abajo, diagonal). Esto nos da 4 bits de información, resultando en **16 combinaciones posibles** ($2^4 = 16$).
*   **Implementación**:
    *   Cada combinación (0 al 15) tiene asignada una **Plantilla (Template)** específica de 8x8 píxeles.
    *   Si la combinación es `1111` (caso 15), es terreno sólido.
    *   Si es `0011` (caso 3), es un borde horizontal.
    *   El sistema selecciona dinámicamente qué plantilla dibujar basándose en los vecinos, creando costas y bordes perfectos automáticamente.

### 2. Sistema de Plantillas (Bitmasking Visual)
En lugar de cargar cientos de imágenes `.png`, el proyecto utiliza **Plantillas Procedurales** definidas en código (`script.js`).

*   Cada plantilla es una matriz de 8x8 bits (0s y 1s).
*   El **Visor de Plantillas** (debajo del mapa) permite ver en tiempo real esta matriz binaria.
*   Los colores se aplican dinámicamente en tiempo de ejecución. Esto permite reutilizar la misma forma geométrica para diferentes biomas (ej: la misma forma de "esquina" sirve para costa de arena, borde de pasto o nieve).

### 3. Generación Procedural Pseudo-Aleatoria (PRNG)
Para asegurar que los mapas sean infinitos pero consistentes (que al volver a una coordenada se vea igual):
*   Se utiliza un **Generador de Números Pseudo-Aleatorios (LCG)** basado en una **Semilla (Seed)**.
*   Fórmula: `RNG = (Seed + CoordenadaX + CoordenadaY * Constante)`.
*   Esto permite navegar por un mundo virtualmente infinito sin guardar datos en el servidor.

---

## 🎮 Guía de Uso

1.  **Navegación**: Usa las flechas en pantalla para moverte por el mundo infinito.
2.  **Edición**:
    *   Haz clic en cualquier celda de la **Matriz Numérica** (izquierda).
    *   Escribe un número (0-9) para cambiar el terreno:
        *   `0`: Agua Profunda 🌊
        *   `1`: Agua Poco Profunda 💧
        *   `2`: Arena 🏖️
        *   `3`: Pasto 🌿
        *   `4`: Tierra 🟫
        *   `5`: Nieve ❄️
        *   `9`: Río 🟦
3.  **Inspección**: Al seleccionar una celda, observa el panel inferior para ver la **Plantilla 8x8** que el algoritmo eligió para esa posición específica.

## 📦 Instalación Local

Si deseas ejecutarlo en tu máquina:

1.  Clona el repositorio:
    ```bash
    git clone https://github.com/wuargnarck/mapa-procedural-marching-squares.git
    ```
2.  Abre el archivo `index.html` en tu navegador favorito.

## 📄 Licencia

Este proyecto está bajo la Licencia **MIT** - eres libre de usarlo, modificarlo y distribuirlo gratis, siempre que mantengas la atribución al autor original.
