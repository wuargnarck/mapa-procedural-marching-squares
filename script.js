
// --- CONSTANTES Y CONFIGURACIÓN ---
const VIEW_WIDTH = 40; // Ancho de la vista en tiles
const VIEW_HEIGHT = 40; // Alto de la vista en tiles
const CHUNK_SIZE = 16; // Tamaño del chunk en tiles
const PIXEL = 8; // Tamaño de cada tile en píxeles
const TAMANO_IMAGEN = (VIEW_HEIGHT - 1) * PIXEL;

// Cámara (Posición superior izquierda de la vista)
let cameraX = 0;
let cameraY = 0;

// Datos del Mundo
const worldChunks = new Map(); // Almacena chunks generados. Clave: "cx,cy" -> Matriz[CHUNK_SIZE][CHUNK_SIZE]
const editedTiles = new Map(); // Almacena ediciones manuales. Clave: "wx,wy" -> valor
const riverCache = new Map(); // Almacena ubicaciones de ríos. Clave: "wx,wy" -> true
const generatedRegions = new Set(); // Rastrea regiones donde ya se generaron ríos. Clave: "rx,ry"

// Configuración de Regiones (para generación de ríos coherente)
const REGION_CHUNK_WIDTH = 4; // Ancho de la región en chunks (4 chunks = 64 tiles)
const REGION_SIZE = CHUNK_SIZE * REGION_CHUNK_WIDTH; // 64 tiles

// Configuración de Ruido (Generación de Terreno)
const SCALE = 20; // Escala del ruido (zoom)
const OCTAVES = 4; // Número de capas de ruido para detalle
const PERSISTENCE = 0.5; // Persistencia del ruido fractal

// Umbrales de Terreno (Determinan el tipo de tile según el valor de ruido)
const TH_AGUA_PROFUNDA = 0.30;
const TH_AGUA = 0.40;
const TH_ARENA = 0.50;
const TH_CESPE = 0.65;
const TH_TIERRA = 0.80;

// Probabilidades de Capas Decorativas (Overlays)
const PROB_OVERLAY_GRASS = 0.20;
const PROB_OVERLAY_SAND = 0.08;
const PROB_OVERLAY_DIRT = 0.12;
const PROB_OVERLAY_SNOW = 0.06;

// Definición de Colores (RGB)
const COLORS = {
    agua_profunda: [0, 180, 255],
    agua: [0, 255, 255],
    rio: [0, 255, 255],
    arena: [236, 226, 198],
    cespe: [9, 143, 57],
    tierra: [81, 58, 42],
    nieve: [255, 255, 255],
    planta_verde: [0, 230, 0],
    planta_opaca: [0, 150, 0],
    tronco: [110, 70, 40],
    palmera_hoja: [0, 180, 0],
    pino_hoja: [0, 120, 0]
};

// Función auxiliar para formatear color CSS (para debug o UI si es necesario)
function rgb(c) {
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

// --- DATOS DE PLANTILLA (Patrones de 8x8 píxeles) ---
// Define la forma de los tiles y transiciones.
// 0: Color primario, 1: Color secundario/borde
const Plantilla = [
    [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],//0
    [[1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],//1
    [[0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],//2
    [[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],//3
    [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1]],//4
    [[1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 1], [0, 0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1]],//5
    [[0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1]],//6
    [[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 1, 1, 1], [0, 0, 0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 1, 1, 1]],//7
    [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0]],//8
    [[1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0]],//9
    [[0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1, 1, 1], [0, 0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 0, 0, 1], [1, 0, 0, 0, 0, 0, 0, 0], [1, 1, 0, 0, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0]],//10
    [[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 0, 0, 0], [1, 1, 1, 1, 0, 0, 0, 0]],//11
    [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]],//12
    [[1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 1, 1, 1, 0, 0, 0], [1, 1, 1, 1, 1, 1, 0, 0], [1, 1, 1, 1, 1, 1, 1, 0], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]],//13
    [[0, 0, 0, 0, 1, 1, 1, 1], [0, 0, 0, 1, 1, 1, 1, 1], [0, 0, 1, 1, 1, 1, 1, 1], [0, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]],//14
    [[1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1, 1, 1]],//15
    
    // Overlays Aleatorios (Indices 16-24 para decoración: plantas, piedras, etc.)
    [[0, 0, 1, 2, 1, 1, 0, 0], [0, 1, 1, 1, 1, 2, 1, 0], [1, 2, 1, 1, 2, 1, 1, 1], [1, 1, 1, 1, 1, 1, 2, 1], [1, 1, 2, 1, 1, 1, 1, 1], [2, 1, 1, 1, 1, 2, 1, 1], [0, 1, 1, 2, 1, 1, 1, 0], [0, 0, 1, 1, 1, 2, 0, 0]],
    [[0, 1, 1, 0, 0, 1, 1, 0], [1, 2, 1, 1, 1, 1, 2, 1], [1, 1, 2, 1, 2, 1, 1, 1], [0, 1, 1, 2, 1, 1, 1, 0], [0, 1, 1, 1, 2, 1, 1, 0], [1, 1, 2, 1, 1, 2, 1, 1], [1, 2, 1, 1, 1, 1, 2, 1], [0, 1, 1, 0, 0, 1, 1, 0]],
    [[0, 0, 1, 0, 0, 1, 0, 0], [0, 1, 2, 1, 1, 2, 1, 0], [1, 2, 1, 2, 1, 2, 1, 1], [0, 1, 2, 1, 2, 1, 2, 0], [0, 1, 1, 2, 1, 1, 1, 0], [1, 1, 2, 1, 1, 2, 1, 1], [0, 1, 2, 1, 2, 1, 2, 0], [0, 0, 1, 0, 0, 1, 0, 0]],
    [[0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 2, 2, 2, 2, 0, 0], [0, 0, 0, 2, 2, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],
    [[0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 2, 2, 2, 2, 0, 0], [0, 2, 2, 2, 2, 2, 2, 0], [0, 0, 0, 2, 2, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],
    [[0, 0, 0, 1, 1, 0, 0, 0], [0, 2, 0, 2, 2, 0, 2, 0], [0, 0, 2, 2, 2, 2, 0, 0], [0, 0, 0, 2, 2, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],
    [[0, 0, 0, 2, 2, 0, 0, 0], [0, 0, 2, 2, 2, 2, 0, 0], [0, 2, 2, 2, 2, 2, 2, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],
    [[0, 0, 0, 2, 2, 0, 0, 0], [0, 0, 2, 2, 2, 2, 0, 0], [0, 2, 2, 2, 2, 2, 2, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]],
    [[0, 0, 0, 2, 2, 0, 0, 0], [0, 0, 2, 2, 2, 2, 0, 0], [0, 2, 2, 2, 2, 2, 2, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0]]
];

// --- UTILIDADES Y RNG (Generador de Números Aleatorios) ---
class SimpleRandom {
    constructor(seed) {
        this.seed = seed;
    }
    
    // Retorna un número flotante pseudoaleatorio en [0, 1)
    random() {
        var x = Math.sin(this.seed++) * 10000;
        return x - Math.floor(x);
    }

    // Retorna un entero aleatorio entre min y max (ambos inclusivos)
    randint(min, max) {
        return Math.floor(this.random() * (max - min + 1)) + min;
    }

    // Retorna un flotante aleatorio en [min, max)
    uniform(min, max) {
        return this.random() * (max - min) + min;
    }

    // Selección ponderada de un array
    choices(population, weights) {
        let sum = weights.reduce((a, b) => a + b, 0);
        let r = this.random() * sum;
        for (let i = 0; i < population.length; i++) {
            r -= weights[i];
            if (r < 0) return population[i];
        }
        return population[population.length - 1];
    }
    
    // Retorna una sub-muestra aleatoria de k elementos
    sample(array, k) {
        // Algoritmo Fisher-Yates
        let shuffled = array.slice();
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(this.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled.slice(0, k);
    }
    
    // Mezcla el array in-place
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(this.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
}

// Instancia global de RNG (se reinicializa con la semilla)
let rng;

// --- FUNCIONES DE RUIDO (NOISE) ---
// Interpolación lineal
function lerp(a, b, t) {
    return a + t * (b - a);
}

// Suavizado de curva
function smoothstep(t) {
    return t * t * (3 - 2 * t);
}

// Generador de ruido pseudoaleatorio basado en coordenadas
function random2(x, y, seed) {
    let val = Math.sin(x * 12.9898 + y * 78.233 + seed) * 43758.5453;
    return val - Math.floor(val);
}

// Ruido de valor (Value Noise) 2D
function value_noise(x, y, scale, seed) {
    x /= scale;
    y /= scale;
    let x0 = Math.floor(x);
    let y0 = Math.floor(y);
    let x1 = x0 + 1;
    let y1 = y0 + 1;
    let sx = smoothstep(x - x0);
    let sy = smoothstep(y - y0);
    let n00 = random2(x0, y0, seed);
    let n10 = random2(x1, y0, seed);
    let n01 = random2(x0, y1, seed);
    let n11 = random2(x1, y1, seed);
    let ix0 = lerp(n00, n10, sx);
    let ix1 = lerp(n01, n11, sx);
    return lerp(ix0, ix1, sy);
}

// Ruido Fractal (Octavas de Value Noise superpuestas)
function fractal_value_noise(x, y, seed) {
    let total = 0;
    let freq = 1;
    let amp = 1;
    let max_val = 0;
    for (let i = 0; i < OCTAVES; i++) {
        total += value_noise(x * freq, y * freq, SCALE, seed) * amp;
        max_val += amp;
        amp *= PERSISTENCE;
        freq *= 2;
    }
    return total / max_val;
}

// --- LOGICA DEL MUNDO ---

// Obtiene el valor de un tile en coordenadas globales (wx, wy)
// Maneja la generación bajo demanda de chunks y regiones
function getTile(wx, wy) {
    // 1. Revisar ediciones manuales primero (prioridad máxima)
    const key = `${wx},${wy}`;
    if (editedTiles.has(key)) return editedTiles.get(key);

    // 2. Determinar en qué chunk está el tile
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cy = Math.floor(wy / CHUNK_SIZE);
    const chunkKey = `${cx},${cy}`;

    // 3. Generar el chunk si no existe
    if (!worldChunks.has(chunkKey)) {
        worldChunks.set(chunkKey, generateChunk(cx, cy));
    }

    const chunk = worldChunks.get(chunkKey);
    
    // 4. Calcular coordenadas locales dentro del chunk (con manejo de negativos)
    let lx = wx % CHUNK_SIZE;
    let ly = wy % CHUNK_SIZE;
    if (lx < 0) lx += CHUNK_SIZE;
    if (ly < 0) ly += CHUNK_SIZE;

    return chunk[ly][lx];
}

// Establece manualmente el valor de un tile (edición de usuario)
function setTile(wx, wy, val) {
    const key = `${wx},${wy}`;
    editedTiles.set(key, val);
}

// Genera un chunk nuevo de 16x16 tiles
function generateChunk(cx, cy) {
    // Asegurar que los ríos estén generados para la macro-región actual
    // Esto es necesario porque los ríos atraviesan múltiples chunks
    let rx = Math.floor(cx / REGION_CHUNK_WIDTH);
    let ry = Math.floor(cy / REGION_CHUNK_WIDTH);
    ensureRegionRivers(rx, ry);

    let matrix = [];
    let startX = cx * CHUNK_SIZE;
    let startY = cy * CHUNK_SIZE;

    for (let y = 0; y < CHUNK_SIZE; y++) {
        let row = [];
        for (let x = 0; x < CHUNK_SIZE; x++) {
            let wx = startX + x;
            let wy = startY + y;
            
            // Revisar caché de ríos (generados previamente por ensureRegionRivers)
            if (riverCache.has(`${wx},${wy}`)) {
                row.push(9); // 9 representa Río
                continue;
            }

            // Generar terreno base usando ruido fractal
            // Usar semilla global para mantener continuidad
            let v = fractal_value_noise(wx, wy, seed);
            
            let tileVal;
            if (v < TH_AGUA_PROFUNDA) tileVal = 0;
            else if (v < TH_AGUA) tileVal = 1;
            else if (v < TH_ARENA) tileVal = 2;
            else if (v < TH_CESPE) tileVal = 3;
            else if (v < TH_TIERRA) tileVal = 4;
            else tileVal = 5;
            
            row.push(tileVal);
        }
        matrix.push(row);
    }
    return matrix;
}

// Asegura que los ríos estén generados para una región de 4x4 chunks
function ensureRegionRivers(rx, ry) {
    const key = `${rx},${ry}`;
    if (generatedRegions.has(key)) return; // Ya generado
    
    // Generar terreno base temporal para toda la región (para cálculo de ríos)
    let regionMatrix = [];
    let startX = rx * REGION_SIZE;
    let startY = ry * REGION_SIZE;
    
    // Usar una semilla determinista específica para la región
    let regionSeed = seed + rx * 4567 + ry * 1234;
    let tempRng = new SimpleRandom(regionSeed);
    
    // 1. Generar Terreno Base de la Región
    for (let y = 0; y < REGION_SIZE; y++) {
        let row = [];
        for (let x = 0; x < REGION_SIZE; x++) {
            let wx = startX + x;
            let wy = startY + y;
            let v = fractal_value_noise(wx, wy, seed); // Misma función de ruido que el mundo
            
            let tileVal;
            if (v < TH_AGUA_PROFUNDA) tileVal = 0;
            else if (v < TH_AGUA) tileVal = 1;
            else if (v < TH_ARENA) tileVal = 2;
            else if (v < TH_CESPE) tileVal = 3;
            else if (v < TH_TIERRA) tileVal = 4;
            else tileVal = 5;
            row.push(tileVal);
        }
        regionMatrix.push(row);
    }
    
    // 2. Generar Ríos sobre este terreno
    // Guardamos el RNG global y usamos el temporal para determinismo regional
    let oldRng = rng;
    rng = tempRng;
    
    crear_rios(regionMatrix);
    
    rng = oldRng; // Restaurar RNG global
    
    // 3. Guardar resultados en caché global de ríos
    for (let y = 0; y < REGION_SIZE; y++) {
        for (let x = 0; x < REGION_SIZE; x++) {
            if (regionMatrix[y][x] === 9) { // Si es río
                let wx = startX + x;
                let wy = startY + y;
                riverCache.set(`${wx},${wy}`, true);
            }
        }
    }
    
    generatedRegions.add(key);
}

// --- RÍOS (Algoritmo A*) ---

// Estructura de Cola de Prioridad para optimizar A*
class PriorityQueue {
    constructor() {
        this.elements = [];
    }
    enqueue(element, priority) {
        this.elements.push({ element, priority });
        this.bubbleUp(this.elements.length - 1);
    }
    dequeue() {
        if (this.isEmpty()) return null;
        const min = this.elements[0];
        const end = this.elements.pop();
        if (this.elements.length > 0) {
            this.elements[0] = end;
            this.sinkDown(0);
        }
        return min.element;
    }
    isEmpty() {
        return this.elements.length === 0;
    }
    bubbleUp(n) {
        const element = this.elements[n];
        while (n > 0) {
            let parentN = Math.floor((n + 1) / 2) - 1;
            let parent = this.elements[parentN];
            if (element.priority >= parent.priority) break;
            this.elements[parentN] = element;
            this.elements[n] = parent;
            n = parentN;
        }
    }
    sinkDown(n) {
        const length = this.elements.length;
        const element = this.elements[n];
        while (true) {
            let child2N = (n + 1) * 2;
            let child1N = child2N - 1;
            let swap = null;
            if (child1N < length) {
                let child1 = this.elements[child1N];
                if (child1.priority < element.priority) swap = child1N;
            }
            if (child2N < length) {
                let child2 = this.elements[child2N];
                if (child2.priority < (swap === null ? element.priority : this.elements[child1N].priority)) swap = child2N;
            }
            if (swap === null) break;
            this.elements[n] = this.elements[swap];
            this.elements[swap] = element;
            n = swap;
        }
    }
}

// Función principal de creación de ríos
function crear_rios(matriz) {
    const NUM_CAMINOS_MIN = 2;
    const NUM_CAMINOS_MAX = 3;
    const RUIDO_TERRENO_MAX = 10.0;
    const PESO_HEURISTICA = 0.8;
    const MIN_DISTANCIA_INICIOS = 15;

    let h = matriz.length;
    let w = matriz[0].length;
    let candidatos_inicio = [];
    let candidatos_final = [];
    
    // Direcciones para chequear vecindad (incluye diagonales)
    let direcciones_diag = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]];
    
    // Identificar puntos de inicio (Césped -> Tierra) y fin (Arena -> Agua)
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            let val = matriz[y][x];
            if (val === 3) { // Césped (puede iniciar río si hay Tierra cerca)
                for (let d of direcciones_diag) {
                    let nx = x + d[0], ny = y + d[1];
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h && matriz[ny][nx] === 4) {
                        candidatos_inicio.push([x, y]);
                        break;
                    }
                }
            } else if (val === 2) { // Arena (puede terminar río si hay Agua cerca)
                for (let d of direcciones_diag) {
                    let nx = x + d[0], ny = y + d[1];
                    if (nx >= 0 && nx < w && ny >= 0 && ny < h && matriz[ny][nx] === 1) {
                        candidatos_final.push([nx, ny]);
                        break;
                    }
                }
            }
        }
    }
    
    if (candidatos_inicio.length === 0 || candidatos_final.length === 0) return matriz;

    // Implementación del algoritmo A* (Pathfinding)
    function astar(sx, sy, tx, ty) {
        let open_set = new PriorityQueue();
        let g_score = {};
        
        let ruido_inicial = rng.uniform(0, 5);
        let h0 = (Math.abs(tx - sx) + Math.abs(ty - sy)) * PESO_HEURISTICA + ruido_inicial;
        
        open_set.enqueue([sx, sy], h0);
        g_score[`${sx},${sy}`] = 0;
        
        let came = {};
        
        // Límite de seguridad para evitar congelamiento (Optimizado)
        let steps = 0;
        const MAX_STEPS = 50000; // Reducido de 100k para mejorar respuesta

        while (!open_set.isEmpty()) {
            if (steps++ > MAX_STEPS) {
                console.warn("A* search excedió el límite de pasos");
                return null;
            }
            let current = open_set.dequeue();
            let x = current[0], y = current[1];
            
            // Si llegamos al destino
            if (x === tx && y === ty) {
                let path = [];
                let curStr = `${x},${y}`;
                let safety = 0;
                // Límite de seguridad para reconstrucción de camino
                const MAX_PATH_LENGTH = 10000;
                
                while (came[curStr]) {
                    if (safety++ > MAX_PATH_LENGTH) {
                        console.warn("Reconstrucción de camino A* excedió límite. Retornando parcial.");
                        break;
                    }
                    path.push([parseInt(curStr.split(',')[0]), parseInt(curStr.split(',')[1])]);
                    curStr = came[curStr];
                }
                path.push([sx, sy]);
                return path.reverse();
            }
            
            let vecinos = [[1,0],[-1,0],[0,1],[0,-1]];
            rng.shuffle(vecinos); // Aleatoriedad para ríos más naturales
            
            for (let d of vecinos) {
                let nx = x + d[0], ny = y + d[1];
                
                if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                    if (matriz[ny][nx] > matriz[y][x]) continue; // El agua no puede subir terreno
                    
                    let isBlocked = matriz[ny][nx] === 0; // Agua profunda bloquea
                    if (!isBlocked || (nx === tx && ny === ty)) {
                        let costo_paso = 1 + rng.uniform(0, RUIDO_TERRENO_MAX);
                        let current_g = g_score[`${x},${y}`];
                        let new_g = current_g + costo_paso;
                        
                        if (new_g < (g_score[`${nx},${ny}`] || Infinity)) {
                            g_score[`${nx},${ny}`] = new_g;
                            let h_val = (Math.abs(tx - nx) + Math.abs(ty - ny)) * PESO_HEURISTICA;
                            let nf = new_g + h_val;
                            came[`${nx},${ny}`] = `${x},${y}`;
                            open_set.enqueue([nx, ny], nf);
                        }
                    }
                }
            }
        }
        return null;
    }

    // Mezclar candidatos para variedad
    rng.shuffle(candidatos_inicio);
    rng.shuffle(candidatos_final);
    
    let num_caminos_deseados = rng.randint(NUM_CAMINOS_MIN, NUM_CAMINOS_MAX);
    let caminos_hallados = 0;
    
    let set_inicios_usados = new Set();
    let set_finales_usados = new Set();
    
    let idx_inicio = 0;
    
    // Freno de emergencia global para generación de ríos
    let total_attempts = 0;
    const MAX_TOTAL_ATTEMPTS = 500;

    while (caminos_hallados < num_caminos_deseados && idx_inicio < candidatos_inicio.length) {
        if (total_attempts++ > MAX_TOTAL_ATTEMPTS) {
            console.warn("Generación de ríos detenida por exceso de intentos.");
            break;
        }

        let start = candidatos_inicio[idx_inicio];
        let sx = start[0], sy = start[1];
        idx_inicio++;
        
        if (set_inicios_usados.has(`${sx},${sy}`)) continue;
        
        // Evitar inicios muy cercanos
        let muy_cerca = false;
        for (let u of set_inicios_usados) {
            let coords = u.split(',').map(Number);
            if (Math.abs(sx - coords[0]) + Math.abs(sy - coords[1]) < MIN_DISTANCIA_INICIOS) {
                muy_cerca = true;
                break;
            }
        }
        if (muy_cerca) continue;
        
        // Probar con un subconjunto de finales
        let candidatos_locales = rng.sample(candidatos_final, Math.min(candidatos_final.length, 10));
        
        for (let target of candidatos_locales) {
            let tx = target[0], ty = target[1];
            if (set_finales_usados.has(`${tx},${ty}`)) continue;
            
            if (Math.abs(tx - sx) + Math.abs(ty - sy) < 5) continue; // Muy corto
            
            let path = astar(sx, sy, tx, ty);
            if (path) {
                caminos_hallados++;
                set_inicios_usados.add(`${sx},${sy}`);
                set_finales_usados.add(`${tx},${ty}`);
                
                // Marcar río en la matriz
                for (let p of path) {
                    let px = p[0];
                    let py = p[1];
                    
                    // Chequear alrededores para terminar si entra en cuerpo de agua grande
                    let waterCount = 0;
                    for (let dy = -1; dy <= 1; dy++) {
                        for (let dx = -1; dx <= 1; dx++) {
                            if (dx === 0 && dy === 0) continue;
                            let nx = px + dx;
                            let ny = py + dy;
                            if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
                                // Contar Agua (1) y Agua Profunda (0)
                                if (matriz[ny][nx] === 1 || matriz[ny][nx] === 0) {
                                    waterCount++;
                                }
                            }
                        }
                    }
                    
                    matriz[py][px] = 9; // Marcar como Río
                    
                    if (waterCount >= 4) {
                        break; // Terminar río aquí
                    }
                }
                break; // Río generado con éxito para este inicio
            }
        }
    }
    
    return matriz;
}

// --- LÓGICA DE MARCHING SQUARES (Suavizado Visual) ---

function sumarVecinas(ArrIzq, ArrDer, AbaIzq, AbaDer) {
    let lista = [AbaDer, AbaIzq, ArrDer, ArrIzq];
    let color_0, color_1, plantilla_idx;

    // Ayudante para verificar si todos son iguales
    const allEqual = (val) => lista.every(v => v === val);

    if (allEqual(3)) { // Césped
        color_0 = COLORS.cespe;
        color_1 = COLORS.cespe;
        if (rng.random() < PROB_OVERLAY_GRASS) {
            plantilla_idx = rng.choices([16, 17, 18], [0.5, 0.25, 0.25]);
        } else {
            plantilla_idx = 15;
        }
        return [plantilla_idx, color_0, color_1];
    }
    if (allEqual(2)) { // Arena
        color_0 = COLORS.arena;
        color_1 = COLORS.arena;
        if (rng.random() < PROB_OVERLAY_SAND) {
            plantilla_idx = rng.choices([19, 20, 21], [0.5, 0.3, 0.2]);
        } else {
            plantilla_idx = 15;
        }
        return [plantilla_idx, color_0, color_1];
    }
    if (allEqual(4)) { // Tierra
        color_0 = COLORS.tierra;
        color_1 = COLORS.tierra;
        if (rng.random() < PROB_OVERLAY_DIRT) {
            plantilla_idx = rng.choices([22, 23, 24], [0.4, 0.3, 0.3]);
        } else {
            plantilla_idx = 15;
        }
        return [plantilla_idx, color_0, color_1];
    }
    if (allEqual(5)) { // Nieve
        color_0 = COLORS.nieve;
        color_1 = COLORS.nieve;
        if (rng.random() < PROB_OVERLAY_SNOW) {
            plantilla_idx = rng.choices([22, 23, 24], [0.4, 0.3, 0.3]);
        } else {
            plantilla_idx = 15;
        }
        return [plantilla_idx, color_0, color_1];
    }

    let cont = 0;
    
    // Prioridad de renderizado: Río > Agua Profunda > Agua > Arena > Césped > Tierra > Nieve
    
    if (lista.includes(9)) { // Río
        color_0 = COLORS.rio;
        let otros = lista.filter(v => v !== 9);
        if (otros.length === 0) return [15, COLORS.rio, COLORS.rio];
        
        let val_orilla = Math.max(...otros);
        if (val_orilla === 0) color_1 = COLORS.agua_profunda;
        else if (val_orilla === 1) color_1 = COLORS.agua;
        else if (val_orilla === 2) color_1 = COLORS.arena;
        else if (val_orilla === 3) color_1 = COLORS.cespe;
        else if (val_orilla === 4) color_1 = COLORS.tierra;
        else color_1 = COLORS.nieve;
        
        if (ArrIzq !== 9) cont += 1;
        if (ArrDer !== 9) cont += 2;
        if (AbaDer !== 9) cont += 4;
        if (AbaIzq !== 9) cont += 8;
        plantilla_idx = cont;
    } 
    else if (lista.includes(0)) { // Agua profunda
        color_0 = COLORS.agua_profunda;
        let umbral = lista.includes(1) ? 1 : 2;
        color_1 = umbral === 1 ? COLORS.agua : COLORS.arena;
        if (ArrIzq >= umbral) cont += 1;
        if (ArrDer >= umbral) cont += 2;
        if (AbaDer >= umbral) cont += 4;
        if (AbaIzq >= umbral) cont += 8;
        plantilla_idx = cont;
    }
    else if (lista.includes(1)) { // Agua
        color_0 = COLORS.agua;
        color_1 = COLORS.arena;
        if (ArrIzq >= 2) cont += 1;
        if (ArrDer >= 2) cont += 2;
        if (AbaDer >= 2) cont += 4;
        if (AbaIzq >= 2) cont += 8;
        plantilla_idx = cont;
    }
    else if (lista.includes(2)) { // Arena
        color_0 = COLORS.arena;
        color_1 = COLORS.cespe;
        if (ArrIzq >= 3) cont += 1;
        if (ArrDer >= 3) cont += 2;
        if (AbaDer >= 3) cont += 4;
        if (AbaIzq >= 3) cont += 8;
        plantilla_idx = cont;
    }
    else if (lista.includes(3)) { // Césped
        color_0 = COLORS.cespe;
        color_1 = COLORS.tierra;
        if (ArrIzq >= 4) cont += 1;
        if (ArrDer >= 4) cont += 2;
        if (AbaDer >= 4) cont += 4;
        if (AbaIzq >= 4) cont += 8;
        if (cont === 15) {
            plantilla_idx = rng.choices([15, 16], [0.7, 0.3]);
        } else {
            plantilla_idx = cont;
        }
    }
    else if (lista.includes(4)) { // Tierra
        color_0 = COLORS.tierra;
        color_1 = COLORS.nieve;
        if (ArrIzq >= 5) cont += 1;
        if (ArrDer >= 5) cont += 2;
        if (AbaDer >= 5) cont += 4;
        if (AbaIzq >= 5) cont += 8;
        plantilla_idx = cont;
    }
    else {
        cont = 15;
        color_0 = COLORS.nieve;
        color_1 = COLORS.nieve;
        plantilla_idx = cont;
    }
    
    return [plantilla_idx, color_0, color_1];
}

// --- RENDERIZADO (OPTIMIZADO) ---
// Renderiza un tile 8x8 en el buffer ImageData
// startX, startY: Coordenadas del pixel en el canvas (no en tiles)
function renderTileToBuffer(imageData, startX, startY, width, tileData) {
    let plantilla_idx = tileData[0];
    let color_0 = tileData[1];
    let color_1 = tileData[2];
    
    // Verificación de seguridad
    if (plantilla_idx < 0 || plantilla_idx >= Plantilla.length) plantilla_idx = 15;
    
    let pattern = Plantilla[plantilla_idx];
    
    // Ayudante para comparar colores (inline para velocidad)
    const isColor = (c1, c2) => c1[0]===c2[0] && c1[1]===c2[1] && c1[2]===c2[2];
    
    // Obtener el buffer de datos
    const data = imageData.data;
    
    for (let x = 0; x < PIXEL; x++) { // Fila dentro del tile
        for (let y = 0; y < PIXEL; y++) { // Columna dentro del tile
            let val = pattern[x][y];
            let finalColor;
            
            if (plantilla_idx >= 16) {
                // Lógica de Overlay (Capas decorativas)
                if (isColor(color_0, COLORS.cespe)) {
                    if (val === 0) finalColor = COLORS.cespe;
                    else if (val === 1) finalColor = COLORS.planta_verde;
                    else finalColor = COLORS.planta_opaca;
                } else if (isColor(color_0, COLORS.arena)) {
                    if (val === 0) finalColor = COLORS.arena;
                    else if (val === 1) finalColor = COLORS.tronco;
                    else finalColor = COLORS.palmera_hoja;
                } else if (isColor(color_0, COLORS.tierra) || isColor(color_0, COLORS.nieve)) {
                    if (val === 0) finalColor = color_0;
                    else if (val === 1) finalColor = COLORS.tronco;
                    else finalColor = COLORS.pino_hoja;
                } else {
                     finalColor = val === 0 ? color_0 : color_1;
                }
            } else {
                if (val === 0) finalColor = color_0;
                else if (val === 1) finalColor = color_1;
                else finalColor = COLORS.tierra;
            }
            
            // Calcular índice en el array de pixeles
            // Coordenada global en el canvas
            let canvasX = startX + y;
            let canvasY = startY + x;
            
            let index = (canvasY * width + canvasX) * 4;
            
            // Asignar RGBA
            data[index] = finalColor[0];     // R
            data[index + 1] = finalColor[1]; // G
            data[index + 2] = finalColor[2]; // B
            data[index + 3] = 255;           // Alpha
        }
    }
}

// --- ESTADO PRINCIPAL Y UI ---
let currentMatrix = [];
let seed = 0;

function init() {
    canvas = document.getElementById('mapCanvas');
    ctx = canvas.getContext('2d');
    
    canvas.width = VIEW_WIDTH * PIXEL;
    canvas.height = VIEW_HEIGHT * PIXEL;
    
    // Visualización y configuración de Semilla
    seed = Math.floor(Math.random() * 65536);
    document.getElementById('seedInput').value = seed;
    rng = new SimpleRandom(seed);
    
    // Renderizado Inicial
    updateView();
    
    // Escuchadores de Eventos (Botones)
    document.getElementById('regenerateBtn').addEventListener('click', () => {
        seed = Math.floor(Math.random() * 65536);
        document.getElementById('seedInput').value = seed;
        rng = new SimpleRandom(seed);
        
        // Limpiar cachés
        worldChunks.clear();
        editedTiles.clear();
        riverCache.clear();
        generatedRegions.clear();
        
        updateView();
    });

    // Botón "Aplicar" Semilla
    document.getElementById('setSeedBtn').addEventListener('click', () => {
        let val = parseInt(document.getElementById('seedInput').value);
        if (!isNaN(val)) {
            seed = val;
            rng = new SimpleRandom(seed);
            
            // Limpiar cachés
            worldChunks.clear();
            editedTiles.clear();
            riverCache.clear();
            generatedRegions.clear();
            
            updateView();
        }
    });

    // Movimiento con Teclado
    document.addEventListener('keydown', (e) => {
        // No mover si se está escribiendo en el input
        if (e.target.tagName === 'INPUT') return;

        let moved = false;
        const speed = 1; // Tiles por pulsación

        if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
            cameraY -= speed;
            moved = true;
        } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
            cameraY += speed;
            moved = true;
        } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
            cameraX -= speed;
            moved = true;
        } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
            cameraX += speed;
            moved = true;
        }

        if (moved) {
            updateView();
        }
    });
}

function renderMatrixUI(viewMatrix) {
    const container = document.getElementById('matrixContainer');
    
    // Inicialización única del Grid (si está vacío)
    if (container.children.length === 0) {
        container.style.gridTemplateColumns = `repeat(${VIEW_WIDTH}, 1fr)`;
        const fragment = document.createDocumentFragment();
        
        for (let i = 0; i < VIEW_HEIGHT * VIEW_WIDTH; i++) {
            const input = document.createElement('input');
            input.type = 'text'; 
            
            // Interacción: Seleccionar todo al enfocar
            input.addEventListener('focus', function() { 
                this.select();
                
                // Actualizar Visor de Plantilla
                let wx = parseInt(this.dataset.wx);
                let wy = parseInt(this.dataset.wy);
                updateTemplateViewer(wx, wy);
            });
            
            // Evento de cambio (edición manual)
            input.addEventListener('change', (e) => {
                let newVal = parseInt(e.target.value);
                if (isNaN(newVal)) newVal = 0;
                
                let tileWx = parseInt(e.target.dataset.wx);
                let tileWy = parseInt(e.target.dataset.wy);

                // Actualizar matriz de ediciones
                setTile(tileWx, tileWy, newVal);
                
                // Actualizar color
                e.target.className = `matrix-cell cell-${newVal}`;
                
                // Actualizar vista
                updateView();
            });
            
            fragment.appendChild(input);
        }
        container.appendChild(fragment);
    }
    
    // Actualización de valores y clases (Reutilización del DOM)
    const inputs = container.children;
    let idx = 0;

    for (let y = 0; y < VIEW_HEIGHT; y++) {
        for (let x = 0; x < VIEW_WIDTH; x++) {
            let wx = cameraX + x;
            let wy = cameraY + y;
            
            // Si viewMatrix está disponible, úsala. Si no, obtén el tile.
            let val = viewMatrix ? viewMatrix[y][x] : getTile(wx, wy);

            const input = inputs[idx++];
            
            // Actualizar datos solo si es necesario para evitar reflows
            // Convertir val a string para asegurar que 0 se muestre (evitar bug "" == 0 es true)
            if (input.value !== String(val)) input.value = val;
            
            const className = `matrix-cell cell-${val}`;
            if (input.className !== className) input.className = className;
            
            // Actualizar coordenadas dataset siempre porque cambiamos de posición
            input.dataset.wx = wx;
            input.dataset.wy = wy;
        }
    }
}

function generateViewData() {
    // 1. Construir matriz visible
    let viewMatrix = [];
    for (let y = 0; y < VIEW_HEIGHT; y++) {
        let row = [];
        for (let x = 0; x < VIEW_WIDTH; x++) {
            let wx = cameraX + x;
            let wy = cameraY + y;
            row.push(getTile(wx, wy));
        }
        viewMatrix.push(row);
    }
    return viewMatrix;
}

function renderCanvas(viewMatrix) {
    const canvas = document.getElementById('mapCanvas');
    const ctx = canvas.getContext('2d');
    
    // Optimización: Usar ImageData para manipulación directa de píxeles
    const width = canvas.width;
    const height = canvas.height;
    const imageData = ctx.createImageData(width, height);
    
    // Renderizar
    for (let y = 0; y < VIEW_HEIGHT - 1; y++) {
        for (let x = 0; x < VIEW_WIDTH - 1; x++) {
            let wx = cameraX + x;
            let wy = cameraY + y;
            
            // Usar semilla estable basada en coordenadas para overlays consistentes
            let tileSeed = seed + wy * 10000 + wx;
            rng = new SimpleRandom(tileSeed);

            let val = viewMatrix[y][x];
            let val_right = viewMatrix[y][x+1];
            let val_down = viewMatrix[y+1][x];
            let val_diag = viewMatrix[y+1][x+1];
            
            let tileData = sumarVecinas(val, val_right, val_down, val_diag);
            
            // Renderizar al buffer
            renderTileToBuffer(imageData, x * PIXEL, y * PIXEL, width, tileData);
        }
    }
    
    // Dibujar el buffer completo una sola vez
    ctx.putImageData(imageData, 0, 0);
}

function updateView() {
    let viewMatrix = generateViewData();
    renderMatrixUI(viewMatrix);
    renderCanvas(viewMatrix);
}

// Función para actualizar el visor de plantilla 8x8
function updateTemplateViewer(wx, wy) {
    const viewerSection = document.getElementById('templateViewerSection');
    const gridContainer = document.getElementById('templateGrid');
    const infoText = document.getElementById('templateInfo');
    
    viewerSection.style.display = 'block';
    gridContainer.innerHTML = '';
    
    // Obtener los 4 tiles vecinos para calcular la plantilla
    // Usamos getTile directamente para soportar bordes fuera de viewMatrix
    let val = getTile(wx, wy);
    let val_right = getTile(wx + 1, wy);
    let val_down = getTile(wx, wy + 1);
    let val_diag = getTile(wx + 1, wy + 1);
    
    // Restaurar RNG para consistencia con el renderizado del mapa
    let tileSeed = seed + wy * 10000 + wx;
    rng = new SimpleRandom(tileSeed);
    
    let tileData = sumarVecinas(val, val_right, val_down, val_diag);
    let plantilla_idx = tileData[0];
    let color_0 = tileData[1];
    let color_1 = tileData[2];
    
    // Información de depuración
    infoText.innerText = `Plantilla ID: ${plantilla_idx} | Tiles: [${val}, ${val_right}, ${val_down}, ${val_diag}] | Coords: (${wx}, ${wy})`;
    
    // Obtener la matriz de la plantilla
    if (plantilla_idx < 0 || plantilla_idx >= Plantilla.length) plantilla_idx = 15;
    let pattern = Plantilla[plantilla_idx];
    
    // Ayudante para comparar colores (inline)
    const isColor = (c1, c2) => c1[0]===c2[0] && c1[1]===c2[1] && c1[2]===c2[2];
    
    // Renderizar la grilla 8x8
    const fragment = document.createDocumentFragment();
    
    for (let x = 0; x < 8; x++) { // Filas
        for (let y = 0; y < 8; y++) { // Columnas
            let pixelVal = pattern[x][y];
            let finalColor;
            
            // Lógica de color idéntica a renderTileToBuffer
            if (plantilla_idx >= 16) {
                if (isColor(color_0, COLORS.cespe)) {
                    if (pixelVal === 0) finalColor = COLORS.cespe;
                    else if (pixelVal === 1) finalColor = COLORS.planta_verde;
                    else finalColor = COLORS.planta_opaca;
                } else if (isColor(color_0, COLORS.arena)) {
                    if (pixelVal === 0) finalColor = COLORS.arena;
                    else if (pixelVal === 1) finalColor = COLORS.tronco;
                    else finalColor = COLORS.palmera_hoja;
                } else if (isColor(color_0, COLORS.tierra) || isColor(color_0, COLORS.nieve)) {
                    if (pixelVal === 0) finalColor = color_0;
                    else if (pixelVal === 1) finalColor = COLORS.tronco;
                    else finalColor = COLORS.pino_hoja;
                } else {
                        finalColor = pixelVal === 0 ? color_0 : color_1;
                }
            } else {
                if (pixelVal === 0) finalColor = color_0;
                else if (pixelVal === 1) finalColor = color_1;
                else finalColor = COLORS.tierra;
            }
            
            const div = document.createElement('div');
            div.className = 'template-pixel';
            div.style.backgroundColor = rgb(finalColor);
            div.innerText = pixelVal; // Mostrar 0 o 1
            fragment.appendChild(div);
        }
    }
    
    gridContainer.appendChild(fragment);
}

window.onload = init;
