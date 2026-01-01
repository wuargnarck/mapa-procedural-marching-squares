# Cómo publicar tu Generador de Mapas en Internet

Dado que **Git no está instalado** en tu computadora, usaremos el método más sencillo: la carga manual a través de la web de GitHub. Esto te permitirá compartir tu proyecto con el mundo.

## Paso 1: Crear el Repositorio
1. Ve a [github.com](https://github.com/) e inicia sesión (o crea una cuenta gratuita).
2. Haz clic en el botón **New** (o el signo `+` arriba a la derecha -> **New repository**).
3. **Repository name**: Ponle un nombre, ej: `generador-mapas-isometricos`.
4. **Public/Private**: Elige **Public** (para que otros puedan verlo).
5. **Importante**: NO marques ninguna casilla de "Initialize this repository with..." (ni README, ni .gitignore, ni License), ya que ya los creamos en tu carpeta.
6. Haz clic en **Create repository**.

## Paso 2: Subir los Archivos
1. En la pantalla siguiente, busca la sección que dice "…or create a new repository on the command line" y **IGNÓRALA**.
2. Busca el enlace pequeño que dice: **uploading an existing file**.
3. Abre tu carpeta en Windows: `c:\Users\WuarG\OneDrive\Escritorio\vercion 4\vs6\web`.
4. Selecciona **TODOS** los archivos (`index.html`, `script.js`, `style.css`, `README.md`, etc.) y arrástralos al recuadro gris en la web de GitHub.
5. Espera a que se carguen.
6. Abajo, donde dice "Commit changes", escribe: "Versión inicial del generador".
7. Haz clic en el botón verde **Commit changes**.

## Paso 3: ¡Hacerlo una Página Web Jugable! (GitHub Pages)
Para que la gente pueda usarlo sin descargar nada:
1. En tu nuevo repositorio en GitHub, ve a la pestaña **Settings** (arriba).
2. En el menú de la izquierda, baja hasta encontrar la sección **Pages**.
3. En **Source**, cambia "None" por **main** (o master).
4. Haz clic en **Save**.
5. Espera unos minutos (1-2 min). Actualiza la página.
6. Verás un mensaje arriba: "Your site is live at...".
7. **¡Ese es el enlace público!** Copialo y compártelo con tus amigos.
