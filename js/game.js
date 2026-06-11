// ============================================================
// Tildan peli — Nurkkila, Salo
// 64x64 grid, 16x16 tiles
//
// Map modelled after the real Nurkkila countryside:
//  - Kemiöntie (tie 183) crossing the south part
//  - Nurkkilantie running north through the village
//  - Central farm cluster, greenhouses in the southwest,
//    big fields and forests all around
//  - Tilda's home in the big field (the map pin!)
// Buildings can be entered through their doors, and friendly
// NPCs (people and animals) live around the village.
// ============================================================
const MAP_COLS = 64;
const MAP_ROWS = 64;

const T = TILES; // alias for tile indices

// Tiles that block player movement
const COLLISION_TILES = new Set([
    T.FOREST, T.DENSE_FOREST, T.BUILDING_RED, T.BUILDING_GREY,
    T.WATER, T.BUILDING_RED_ROOF, T.BUILDING_GREY_ROOF, T.FOREST_EDGE,
    T.GREENHOUSE, T.WALL_LOG, T.TABLE, T.BED, T.STOVE, T.HAY,
]);

// Tilda's home — where the player starts
const HOME = { x: 13, y: 13 };

// Named places shown as a banner when Tilda walks in.
// Checked in order: first match wins.
const ZONES = [
    { name: 'Koti', x: 10, y: 10, w: 8, h: 6 },
    { name: 'Mansikkapelto', x: 25, y: 15, w: 10, h: 5 },
    { name: 'Nurkkilan tila', x: 19, y: 30, w: 25, h: 12 },
    { name: 'Kasvihuoneet', x: 3, y: 54, w: 12, h: 6 },
    { name: 'Nurkkilantie', x: 21, y: 5, w: 10, h: 44 },
    { name: 'Kemiöntie 183', x: 0, y: 49, w: 64, h: 5 },
];

// Collectible strawberries [gridX, gridY]
const STRAWBERRIES = [
    [27, 16], [30, 17], [32, 16], [28, 18], // mansikkapelto
    [8, 9],                                 // home field
    [45, 15],                               // NE plowed field
    [10, 27],                               // west plowed field
    [44, 35],                               // orchard by the farm
    [24, 45],                               // field south of the farm
    [6, 55],                                // greenhouse yard
];

// Road geometry shared by map building
// Kemiöntie climbs gently from SW to NE like on the real map
const kemiontieRow = (c) => (c <= 20 ? 52 : c <= 40 ? 51 : 50);
// Nurkkilantie runs north-south, swinging east near the farm
const nurkkilantieCol = (r) => (r < 22 ? 22 : r < 27 ? 22 + (r - 21) : 28);

// ============================================================
// PHASE 1: BASE TERRAIN LAYOUT
// ============================================================
function createGroundMap() {
    const m = Array.from({ length: MAP_ROWS }, () => new Array(MAP_COLS).fill(T.FIELD_GRASS));

    const fill = (x, y, w, h, t) => {
        for (let r = y; r < Math.min(y + h, MAP_ROWS); r++)
            for (let c = x; c < Math.min(x + w, MAP_COLS); c++)
                m[r][c] = t;
    };
    const set = (x, y, t) => {
        if (y >= 0 && y < MAP_ROWS && x >= 0 && x < MAP_COLS) m[y][x] = t;
    };

    // ==========================================================
    // FOREST FRAME (like the aerial photo: woods on every edge)
    // ==========================================================
    fill(0, 0, 64, 5, T.DENSE_FOREST);       // top edge
    fill(44, 0, 20, 10, T.DENSE_FOREST);     // deep NE corner woods
    fill(0, 5, 3, 55, T.DENSE_FOREST);       // west edge
    fill(56, 10, 8, 14, T.DENSE_FOREST);     // east edge upper
    fill(60, 24, 4, 36, T.DENSE_FOREST);     // east edge lower
    fill(0, 60, 64, 4, T.DENSE_FOREST);      // bottom edge

    // Transitions
    fill(3, 5, 41, 1, T.FOREST);
    fill(3, 6, 41, 1, T.FOREST_EDGE);
    fill(44, 10, 12, 1, T.FOREST);
    fill(44, 11, 12, 1, T.FOREST_EDGE);
    fill(3, 5, 1, 50, T.FOREST);
    fill(55, 12, 1, 12, T.FOREST);
    fill(59, 24, 1, 26, T.FOREST);
    fill(0, 59, 64, 1, T.FOREST);

    // ==========================================================
    // NORTH: big open field with Tilda's home (the map pin)
    // ==========================================================
    fill(4, 7, 31, 13, T.FIELD_GRASS);
    fill(8, 9, 16, 8, T.GRASS_PLAIN);
    fill(25, 15, 10, 5, T.GRASS_PLAIN);      // strawberry meadow

    // Tree line south of the home field (gap at cols 8-9, road carves its own)
    fill(4, 20, 4, 2, T.FOREST);
    fill(10, 20, 25, 2, T.FOREST);

    // ==========================================================
    // PLOWED FIELDS (the brown patches on the photo)
    // ==========================================================
    fill(40, 12, 15, 8, T.CLEARED_LAND);     // NE plowed field
    fill(5, 24, 14, 8, T.CLEARED_LAND);      // west plowed field
    fill(6, 32, 10, 2, T.CLEARED_LAND);

    // ==========================================================
    // MIDDLE: meadows and forest patches around the village
    // ==========================================================
    fill(36, 22, 14, 5, T.GRASS_PLAIN);
    fill(46, 28, 6, 4, T.FOREST);
    fill(12, 36, 5, 3, T.FOREST);
    fill(50, 32, 5, 5, T.FOREST);
    fill(54, 40, 6, 6, T.FOREST);
    fill(5, 38, 5, 4, T.FOREST);

    // Fields between the farm and Kemiöntie
    fill(8, 43, 14, 6, T.GRASS_PLAIN);

    // ==========================================================
    // SOUTH OF KEMIÖNTIE
    // ==========================================================
    fill(50, 53, 8, 5, T.GRASS_PLAIN);
    fill(16, 56, 6, 3, T.FOREST);
    fill(36, 57, 6, 2, T.FOREST);

    // ==========================================================
    // PHASE 2: ROAD NETWORK
    // ==========================================================

    // --- Kemiöntie (tie 183), paved, west to east ---
    for (let c = 0; c < MAP_COLS; c++) {
        const r = kemiontieRow(c);
        m[r][c] = T.ROAD_PAVED;
        m[r + 1][c] = T.ROAD_PAVED;
    }

    // --- Nurkkilantie, gravel, from Kemiöntie north through the village ---
    for (let r = 5; r <= 50; r++) {
        const c = nurkkilantieCol(r);
        m[r][c] = T.ROAD_DIRT;
        m[r][c + 1] = T.ROAD_DIRT;
    }

    // --- Driveway from Nurkkilantie to Tilda's home ---
    for (let c = 17; c <= 21; c++) m[14][c] = T.ROAD_DIRT;

    // --- Field track east to the NE farm, along the strawberry meadow ---
    for (let c = 24; c <= 47; c++) m[19][c] = T.ROAD_DIRT;

    // --- Greenhouse road south from Kemiöntie ---
    for (let r = 54; r <= 57; r++) m[r][14] = T.ROAD_DIRT;

    // --- Driveway to the house south of Kemiöntie ---
    m[52][47] = T.ROAD_DIRT;
    m[53][47] = T.ROAD_DIRT;

    // ==========================================================
    // PHASE 3: BUILDINGS & YARDS
    // ==========================================================

    // --- Tilda's home (the yellow pin on the map!) ---
    fill(12, 11, 3, 2, T.BUILDING_RED);
    fill(12, 10, 3, 1, T.BUILDING_RED_ROOF);
    set(13, 12, T.DOOR);
    fill(11, 13, 6, 2, T.YARD);

    // --- Nurkkila farm, west side: long machine hall ---
    fill(20, 36, 6, 2, T.BUILDING_GREY);
    fill(20, 35, 6, 1, T.BUILDING_GREY_ROOF);
    fill(20, 38, 8, 1, T.YARD);

    // --- Nurkkila farm, east side: farmhouse, barn, shed ---
    fill(32, 32, 4, 2, T.BUILDING_RED);
    fill(32, 31, 4, 1, T.BUILDING_RED_ROOF);
    set(33, 33, T.DOOR);
    fill(37, 31, 3, 3, T.BUILDING_GREY);
    fill(37, 30, 3, 1, T.BUILDING_GREY_ROOF);
    set(38, 33, T.DOOR);
    fill(30, 34, 9, 2, T.YARD);
    fill(33, 38, 3, 2, T.BUILDING_RED);
    fill(33, 37, 3, 1, T.BUILDING_RED_ROOF);
    set(34, 39, T.DOOR);

    // --- NE farm at the end of the field track ---
    fill(48, 16, 3, 2, T.BUILDING_RED);
    fill(48, 15, 3, 1, T.BUILDING_RED_ROOF);
    set(49, 17, T.DOOR);
    fill(47, 18, 5, 2, T.YARD);

    // --- Greenhouses (the long white buildings, SW corner) ---
    fill(4, 54, 9, 1, T.GREENHOUSE);
    fill(4, 55, 9, 1, T.YARD);
    fill(4, 56, 9, 1, T.GREENHOUSE);
    fill(4, 57, 9, 1, T.YARD);
    fill(4, 58, 8, 1, T.GREENHOUSE);
    fill(13, 54, 1, 5, T.YARD);

    // --- House south of Kemiöntie ---
    fill(44, 54, 3, 2, T.BUILDING_RED);
    fill(44, 53, 3, 1, T.BUILDING_RED_ROOF);
    set(45, 55, T.DOOR);
    fill(44, 56, 4, 1, T.YARD);
    set(47, 54, T.YARD);
    set(47, 55, T.YARD);

    // ==========================================================
    // PHASE 4: DETAILS & POLISH
    // ==========================================================

    // Orchard next to the farm
    fill(42, 33, 5, 4, T.ORCHARD);

    // Flowers around Tilda's home and in the meadows
    const flowerSpots = [
        [10, 12], [16, 12], [10, 14], [15, 12],
        [9, 11], [17, 13],
        [12, 16], [20, 12], [26, 17], [33, 18],
        [38, 24], [44, 24], [12, 45], [52, 54],
    ];
    for (const [fx, fy] of flowerSpots) {
        if (m[fy][fx] === T.FIELD_GRASS || m[fy][fx] === T.GRASS_PLAIN || m[fy][fx] === T.YARD) {
            set(fx, fy, T.FLOWERS);
        }
    }

    // Scattered single trees in open fields
    const treePlacements = [
        [6, 9], [20, 8], [30, 9], [34, 12],
        [42, 21], [52, 25], [36, 28], [20, 28],
        [10, 35], [46, 40], [28, 46], [16, 46],
        [34, 44], [50, 44], [24, 56], [32, 55],
        [54, 56], [42, 56],
    ];
    for (const [tc, tr] of treePlacements) {
        if (m[tr][tc] === T.FIELD_GRASS || m[tr][tc] === T.GRASS_PLAIN) {
            m[tr][tc] = T.FOREST_EDGE;
        }
    }

    return m;
}

// ============================================================
// INTERIORS
// ============================================================

// Which world door leads to which interior ("x,y" of the DOOR tile)
const DOOR_LINKS = {
    '13,12': 'home',
    '33,33': 'farmhouse',
    '38,33': 'barn',
    '34,39': 'shed',
    '49,17': 'nefarm',
    '45,55': 'southhouse',
};

// Interior rooms: rects = [x, y, w, h, tile] furniture
const INTERIORS = {
    home: {
        name: 'Tildan koti', w: 13, h: 10,
        rects: [
            [1, 1, 2, 2, T.BED], [9, 1, 3, 1, T.STOVE],
            [5, 4, 3, 2, T.RUG], [6, 3, 2, 1, T.TABLE],
        ],
    },
    farmhouse: {
        name: 'Mummola', w: 13, h: 10,
        rects: [
            [1, 1, 2, 1, T.STOVE], [10, 1, 2, 2, T.BED],
            [5, 3, 3, 2, T.TABLE], [4, 5, 5, 2, T.RUG],
        ],
    },
    barn: {
        name: 'Navetta', w: 14, h: 9,
        rects: [
            [1, 1, 3, 2, T.HAY], [10, 1, 3, 2, T.HAY], [1, 6, 2, 1, T.HAY],
        ],
    },
    shed: {
        name: 'Vaja', w: 9, h: 7,
        rects: [
            [1, 1, 2, 1, T.HAY], [6, 4, 2, 1, T.HAY],
        ],
    },
    nefarm: {
        name: 'Antin tupa', w: 11, h: 8,
        rects: [
            [1, 1, 2, 2, T.BED], [7, 1, 3, 1, T.STOVE],
            [4, 3, 2, 1, T.TABLE], [3, 4, 4, 2, T.RUG],
        ],
    },
    southhouse: {
        name: 'Liisan talo', w: 11, h: 8,
        rects: [
            [8, 1, 2, 2, T.BED], [1, 1, 2, 1, T.STOVE],
            [4, 3, 3, 1, T.TABLE], [4, 4, 3, 2, T.RUG],
        ],
    },
};

function buildInterior(def) {
    const g = Array.from({ length: def.h }, () => new Array(def.w).fill(T.FLOOR_WOOD));
    for (let c = 0; c < def.w; c++) {
        g[0][c] = T.WALL_LOG;
        g[def.h - 1][c] = T.WALL_LOG;
    }
    for (let r = 0; r < def.h; r++) {
        g[r][0] = T.WALL_LOG;
        g[r][def.w - 1] = T.WALL_LOG;
    }
    for (const [x, y, w, h, t] of def.rects) {
        for (let r = y; r < y + h; r++)
            for (let c = x; c < x + w; c++)
                g[r][c] = t;
    }
    def.exitX = def.w >> 1;
    g[def.h - 1][def.exitX] = T.EXIT_MAT; // doormat back outside
    return g;
}

function createCollisionMap(ground, cols, rows) {
    const cm = Array.from({ length: rows }, () => new Array(cols).fill(0));
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            if (COLLISION_TILES.has(ground[r][c])) cm[r][c] = 1;
        }
    }
    return cm;
}

// Map registry: the world plus all interiors
const groundMap = createGroundMap();
const MAPS = {
    world: { ground: groundMap, cols: MAP_COLS, rows: MAP_ROWS, name: null },
};
for (const [key, def] of Object.entries(INTERIORS)) {
    MAPS[key] = { ground: buildInterior(def), cols: def.w, rows: def.h, name: def.name, def };
}
for (const M of Object.values(MAPS)) {
    M.collision = createCollisionMap(M.ground, M.cols, M.rows);
}

// Where stepping on an exit mat returns you: one tile below the world door
const RETURNS = {};
for (const [pos, interiorKey] of Object.entries(DOOR_LINKS)) {
    const [dx, dy] = pos.split(',').map(Number);
    RETURNS[interiorKey] = { x: dx, y: dy + 1 };
}

function zoneAt(x, y) {
    for (const z of ZONES) {
        if (x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) return z.name;
    }
    return null;
}

// ============================================================
// NPCS
// ============================================================
const NPCS = [
    // --- Outside ---
    {
        id: 'heikki', name: 'Heikki', map: 'world', x: 31, y: 35,
        tex: 'npc-heikki', kind: 'human', voice: 'human', color: '#A5D6A7',
        wander: { x: 30, y: 34, w: 9, h: 2 },
        lines: [
            'Moi Tilda! Lehmät ovat laitumella.',
            'Traktori on taas vähän rikki...',
            'Mansikat kasvavat hyvin tänä kesänä! 🍓',
        ],
    },
    {
        id: 'pirkko', name: 'Pirkko', map: 'world', x: 8, y: 57,
        tex: 'npc-pirkko', kind: 'human', voice: 'human', color: '#FFCC80',
        wander: { x: 4, y: 55, w: 10, h: 3 },
        lines: [
            'Tervetuloa kasvihuoneille!',
            'Täällä kasvaa tomaatteja ja kurkkuja.',
            'Kastelen kukat joka aamu. 🌼',
        ],
    },
    {
        id: 'musti', name: 'Musti', map: 'world', x: 50, y: 18,
        tex: 'dog', kind: 'animal', voice: 'dog', color: '#BCAAA4',
        wander: { x: 47, y: 18, w: 5, h: 2 },
        lines: ['Hau hau!', 'Vuh vuh!', '*heiluttaa häntää* 🐾'],
    },
    {
        id: 'mansikki', name: 'Mansikki', map: 'world', x: 40, y: 24,
        tex: 'cow', kind: 'animal', voice: 'cow', color: '#F8BBD0',
        wander: { x: 37, y: 22, w: 12, h: 5 },
        lines: ['Ammuu!', 'Muu!'],
    },
    {
        id: 'heluna', name: 'Heluna', map: 'world', x: 44, y: 25,
        tex: 'cow', kind: 'animal', voice: 'cow', color: '#F8BBD0',
        wander: { x: 37, y: 22, w: 12, h: 5 },
        lines: ['Muu muu!', 'Ammuu! 🌸'],
    },
    // --- Tilda's home ---
    {
        id: 'aiti', name: 'Äiti', map: 'home', x: 8, y: 3,
        tex: 'npc-aiti', kind: 'human', voice: 'human', color: '#FFAB91',
        wander: { x: 6, y: 2, w: 5, h: 4 },
        lines: [
            'Hei kultaseni! ❤️',
            'Käy moikkaamassa mummoa, hän leipoi pullaa.',
            'Muista kerätä mansikoita! 🍓',
        ],
    },
    {
        id: 'mirri', name: 'Mirri', map: 'home', x: 4, y: 6,
        tex: 'cat', kind: 'animal', voice: 'cat', color: '#FFCC80',
        wander: { x: 2, y: 3, w: 8, h: 5 },
        lines: ['Miau!', 'Mirr mirr...', '*kehrää* 💕'],
    },
    // --- Farmhouse ---
    {
        id: 'mummo', name: 'Mummo', map: 'farmhouse', x: 6, y: 5,
        tex: 'npc-mummo', kind: 'human', voice: 'human', color: '#CE93D8',
        wander: { x: 4, y: 4, w: 5, h: 3 },
        lines: [
            'No mutta, Tilda! Tule halaamaan mummoa. ❤️',
            'Leivoin juuri korvapuusteja. Ota yksi!',
            'Terveisiä äidille!',
        ],
    },
    // --- Barn ---
    {
        id: 'muurikki', name: 'Muurikki', map: 'barn', x: 4, y: 4,
        tex: 'cow', kind: 'animal', voice: 'cow', color: '#F8BBD0',
        wander: { x: 1, y: 3, w: 12, h: 4 },
        lines: ['Ammuu!', 'Muu muu!'],
    },
    {
        id: 'mustikki', name: 'Mustikki', map: 'barn', x: 9, y: 5,
        tex: 'cow', kind: 'animal', voice: 'cow', color: '#F8BBD0',
        wander: { x: 1, y: 3, w: 12, h: 4 },
        lines: ['Muu!', 'Ammuu! 🌾'],
    },
    // --- Shed ---
    {
        id: 'pupu', name: 'Pupu', map: 'shed', x: 4, y: 3,
        tex: 'rabbit', kind: 'animal', voice: 'bunny', color: '#ECEFF1',
        wander: { x: 1, y: 1, w: 7, h: 5 },
        lines: ['*nuuhkii*', 'Pupu heiluttaa korviaan!', '*hyppii iloisesti* 🥕'],
    },
    // --- NE farm ---
    {
        id: 'antti', name: 'Antti', map: 'nefarm', x: 6, y: 4,
        tex: 'npc-antti', kind: 'human', voice: 'human', color: '#90CAF9',
        wander: { x: 4, y: 2, w: 5, h: 4 },
        lines: [
            'Päivää, naapurin tyttö!',
            'Musti vahtii pihaa. Käy silittämässä!',
            'Hyvää kesää, Tilda!',
        ],
    },
    // --- South house ---
    {
        id: 'liisa', name: 'Liisa', map: 'southhouse', x: 5, y: 4,
        tex: 'npc-liisa', kind: 'human', voice: 'human', color: '#80CBC4',
        wander: { x: 3, y: 2, w: 5, h: 4 },
        lines: [
            'Hei Tilda! Mukava nähdä sinua.',
            'Kävitkö jo mummolassa?',
            'Ole varovainen Kemiöntiellä!',
        ],
    },
];

// Character looks (used by BootScene)
const CHARACTER_PALETTES = {
    'player': { hair: '#F9A825', shirt: '#EC407A', pants: '#5C6BC0', pigtails: true },
    'npc-aiti': { hair: '#F9A825', shirt: '#EF5350', dress: '#E53935', pigtails: false },
    'npc-mummo': { hair: '#ECEFF1', shirt: '#AB47BC', dress: '#8E24AA', pigtails: false },
    'npc-heikki': { hair: '#6D4C41', shirt: '#43A047', pants: '#5D4037', pigtails: false, hat: '#1565C0' },
    'npc-antti': { hair: '#9E9E9E', shirt: '#455A64', pants: '#3E2723', pigtails: false, hat: '#F57F17' },
    'npc-pirkko': { hair: '#D84315', shirt: '#FF9800', pants: '#33691E', pigtails: true },
    'npc-liisa': { hair: '#4E342E', shirt: '#26A69A', dress: '#00897B', pigtails: false },
};
const ANIMAL_TEXTURES = ['cat', 'dog', 'cow', 'rabbit'];

// ============================================================
// LITTLE SOUNDS (WebAudio, no asset files)
// ============================================================
let audioCtx = null;
function ensureAudio() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { /* sound is optional */ }
    return audioCtx;
}
function tone(freq, delay, dur, vol, type) {
    const a = ensureAudio();
    if (!a) return;
    try {
        const o = a.createOscillator();
        const g = a.createGain();
        o.type = type || 'sine';
        o.frequency.value = freq;
        const t0 = a.currentTime + delay;
        g.gain.setValueAtTime(vol || 0.12, t0);
        g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        o.connect(g);
        g.connect(a.destination);
        o.start(t0);
        o.stop(t0 + dur);
    } catch (e) { /* sound is optional */ }
}
function playPickup() {
    tone(880, 0, 0.12);
    tone(1318, 0.07, 0.18);
}
function playFanfare() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.15, 0.35, 0.15, 'triangle'));
}
function playDoor() {
    tone(330, 0, 0.1, 0.1, 'triangle');
    tone(440, 0.09, 0.12, 0.1, 'triangle');
}
function playVoice(kind) {
    if (kind === 'cat') {
        tone(1100, 0, 0.12, 0.1);
        tone(800, 0.1, 0.18, 0.1);
    } else if (kind === 'dog') {
        tone(260, 0, 0.07, 0.16, 'square');
        tone(300, 0.09, 0.07, 0.16, 'square');
    } else if (kind === 'cow') {
        tone(160, 0, 0.4, 0.15, 'sawtooth');
        tone(130, 0.25, 0.35, 0.12, 'sawtooth');
    } else if (kind === 'bunny') {
        tone(1400, 0, 0.06, 0.08);
        tone(1600, 0.07, 0.06, 0.08);
    } else {
        tone(520, 0, 0.06, 0.08, 'triangle');
        tone(660, 0.07, 0.06, 0.08, 'triangle');
    }
}

// ============================================================
// SCENES
// ============================================================

class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    preload() {
        this.textures.addCanvas('tiles', generateTileset());
        this.textures.addCanvas('strawberry', generateStrawberry());

        // Humans: 8-frame sheets with named direction frames
        for (const [key, palette] of Object.entries(CHARACTER_PALETTES)) {
            this.textures.addCanvas(key, generateCharacterSheet(palette));
            const tex = this.textures.get(key);
            ['down', 'left', 'right', 'up'].forEach((d, i) => {
                tex.add(d + '0', 0, i * 32, 0, 16, 16);
                tex.add(d + '1', 0, i * 32 + 16, 0, 16, 16);
            });
        }

        // Animals: 2-frame sheets
        const animalGen = {
            cat: generateCat, dog: generateDog,
            cow: generateCow, rabbit: generateRabbit,
        };
        for (const key of ANIMAL_TEXTURES) {
            this.textures.addCanvas(key, animalGen[key]());
            const tex = this.textures.get(key);
            tex.add('a', 0, 0, 0, 16, 16);
            tex.add('b', 0, 16, 0, 16, 16);
        }
    }

    create() { this.scene.start('GameScene'); }
}

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.playerGridX = HOME.x;
        this.playerGridY = HOME.y;
        this.isMoving = false;
        this.moveSpeed = 120;
        this.facing = 'down';
        this.berryCount = 0;
        this.currentZone = null;
        this.currentMap = 'world';
        this.npcs = [];
        this.talkCooldownUntil = 0;
    }

    create() {
        const TS = TILE_SIZE;

        // Map image; texture swapped when entering/leaving buildings
        this.mapImage = this.add.image(0, 0, this.renderMapTexture('world')).setOrigin(0, 0);

        // World-only decorations (hidden inside buildings)
        this.worldObjects = [];
        const labelStyle = {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '9px',
            color: '#FFFFFF',
        };
        this.worldObjects.push(
            this.add.text(30 * TS, 54 * TS, 'Kemiöntie 183', labelStyle)
                .setOrigin(0.5).setStroke('#37474F', 3).setDepth(5).setResolution(3),
            this.add.text(20.6 * TS, 12 * TS, 'Nurkkilantie', labelStyle)
                .setOrigin(0.5).setAngle(-90).setStroke('#37474F', 3).setDepth(5).setResolution(3),
            this.add.text(13.5 * TS, 9.3 * TS, 'Tildan koti', {
                fontFamily: 'Verdana, sans-serif',
                fontSize: '8px',
                color: '#FFF59D',
            }).setOrigin(0.5).setStroke('#5D4037', 3).setDepth(5).setResolution(3),
        );

        // Strawberries (world only)
        this.berries = new Map();
        for (const [bx, by] of STRAWBERRIES) {
            const s = this.add.image(bx * TS + TS / 2, by * TS + TS / 2, 'strawberry').setDepth(8);
            this.tweens.add({
                targets: s, y: s.y - 2, duration: 600,
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
            });
            this.berries.set(bx + ',' + by, s);
        }

        // Walk animations for every human character
        for (const key of Object.keys(CHARACTER_PALETTES)) {
            for (const d of ['down', 'left', 'right', 'up']) {
                this.anims.create({
                    key: key + '-walk-' + d,
                    frames: [{ key, frame: d + '0' }, { key, frame: d + '1' }],
                    frameRate: 8,
                    repeat: -1,
                });
            }
        }
        // Idle animations for animals
        for (const key of ANIMAL_TEXTURES) {
            this.anims.create({
                key: key + '-idle',
                frames: [{ key, frame: 'a' }, { key, frame: 'b' }],
                frameRate: 2,
                repeat: -1,
            });
        }

        // Player sprite (Tilda)
        this.player = this.add.sprite(
            this.playerGridX * TS + TS / 2,
            this.playerGridY * TS + TS / 2,
            'player', 'down0'
        );
        this.player.setDepth(10);

        this.cameras.main.setZoom(3);
        this.cameras.main.setRoundPixels(true);

        // WASD + Arrow key input
        this.keys = {
            W: this.input.keyboard.addKey('W'),
            A: this.input.keyboard.addKey('A'),
            S: this.input.keyboard.addKey('S'),
            D: this.input.keyboard.addKey('D'),
        };
        this.cursors = this.input.keyboard.createCursorKeys();

        // Unlock audio on first interaction
        this.input.once('pointerdown', ensureAudio);
        this.input.keyboard.once('keydown', ensureAudio);

        // NPC wandering
        this.time.addEvent({ delay: 700, loop: true, callback: () => this.wanderNpcs() });

        this.switchMap('world', HOME.x, HOME.y);

        this.scene.launch('UIScene');
    }

    // --------------------------------------------------------
    // Maps
    // --------------------------------------------------------
    renderMapTexture(key) {
        const texKey = 'map-' + key;
        if (this.textures.exists(texKey)) return texKey;

        const M = MAPS[key];
        const TS = TILE_SIZE;
        const canvas = this.textures.createCanvas(texKey, M.cols * TS, M.rows * TS);
        const ctx = canvas.getContext();
        const tilesImg = this.textures.get('tiles').getSourceImage();
        const tileCols = 4; // tiles per row in spritesheet

        for (let r = 0; r < M.rows; r++) {
            for (let c = 0; c < M.cols; c++) {
                const tileIdx = M.ground[r][c];
                const srcCol = tileIdx % tileCols;
                const srcRow = Math.floor(tileIdx / tileCols);
                ctx.drawImage(tilesImg, srcCol * TS, srcRow * TS, TS, TS, c * TS, r * TS, TS, TS);
            }
        }
        canvas.refresh();
        return texKey;
    }

    isWalkable(mapKey, x, y) {
        const M = MAPS[mapKey];
        return x >= 0 && x < M.cols && y >= 0 && y < M.rows && M.collision[y][x] === 0;
    }

    findFreeNear(mapKey, x, y) {
        const candidates = [[x, y], [x, y + 1], [x, y - 1], [x - 1, y], [x + 1, y],
                            [x - 1, y + 1], [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1]];
        for (const [cx, cy] of candidates) {
            if (this.isWalkable(mapKey, cx, cy) && !this.npcDefAt(mapKey, cx, cy)) {
                return { x: cx, y: cy };
            }
        }
        return { x, y };
    }

    npcDefAt(mapKey, x, y) {
        if (mapKey === this.currentMap) {
            return this.npcs.find((n) => n.gx === x && n.gy === y);
        }
        return NPCS.find((d) => d.map === mapKey && d.x === x && d.y === y);
    }

    switchMap(key, x, y) {
        this.currentMap = key;
        const M = MAPS[key];
        const TS = TILE_SIZE;
        const isWorld = key === 'world';

        this.mapImage.setTexture(this.renderMapTexture(key));
        for (const obj of this.worldObjects) obj.setVisible(isWorld);
        this.berries.forEach((s) => s.setVisible(isWorld));

        this.spawnNpcs(key);

        const pos = this.findFreeNear(key, x, y);
        this.playerGridX = pos.x;
        this.playerGridY = pos.y;
        this.isMoving = false;
        this.player.setPosition(pos.x * TS + TS / 2, pos.y * TS + TS / 2);
        this.player.anims.stop();
        this.player.setFrame(this.facing + '0');

        const cam = this.cameras.main;
        if (isWorld) {
            cam.setBackgroundColor('#1B5E20');
            cam.setBounds(0, 0, M.cols * TS, M.rows * TS);
            cam.startFollow(this.player, true, 0.1, 0.1);
        } else {
            cam.stopFollow();
            cam.removeBounds();
            cam.setBackgroundColor('#15120E');
            cam.centerOn(M.cols * TS / 2, M.rows * TS / 2);
        }

        this.currentZone = isWorld ? zoneAt(pos.x, pos.y) : null;
        if (M.name) this.game.events.emit('banner', M.name);
    }

    // --------------------------------------------------------
    // NPCs
    // --------------------------------------------------------
    spawnNpcs(mapKey) {
        for (const n of this.npcs) n.sprite.destroy();
        this.npcs = [];
        const TS = TILE_SIZE;

        for (const def of NPCS) {
            if (def.map !== mapKey) continue;
            const isAnimal = def.kind === 'animal';
            const sprite = this.add.sprite(
                def.x * TS + TS / 2, def.y * TS + TS / 2,
                def.tex, isAnimal ? 'a' : 'down0'
            ).setDepth(9);
            if (isAnimal) sprite.play(def.tex + '-idle');

            const npc = { def, sprite, gx: def.x, gy: def.y, lineIdx: 0, moving: false };
            sprite.setInteractive();
            sprite.on('pointerdown', () => {
                const dist = Math.abs(npc.gx - this.playerGridX) + Math.abs(npc.gy - this.playerGridY);
                if (dist <= 1) this.talkTo(npc);
            });
            this.npcs.push(npc);
        }
    }

    wanderNpcs() {
        const TS = TILE_SIZE;
        for (const npc of this.npcs) {
            const w = npc.def.wander;
            if (!w || npc.moving || Math.random() > 0.4) continue;

            const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
            const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
            const nx = npc.gx + dx, ny = npc.gy + dy;

            if (nx < w.x || nx >= w.x + w.w || ny < w.y || ny >= w.y + w.h) continue;
            if (!this.isWalkable(this.currentMap, nx, ny)) continue;
            const tile = MAPS[this.currentMap].ground[ny][nx];
            if (tile === T.DOOR || tile === T.EXIT_MAT) continue;
            if (nx === this.playerGridX && ny === this.playerGridY) continue;
            if (this.npcs.some((o) => o !== npc && o.gx === nx && o.gy === ny)) continue;

            npc.moving = true;
            npc.gx = nx;
            npc.gy = ny;

            if (npc.def.kind === 'human') {
                const dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
                npc.sprite.play(npc.def.tex + '-walk-' + dir, true);
                npc.dir = dir;
            } else if (dx !== 0) {
                npc.sprite.flipX = dx < 0; // animals are drawn facing right
            }

            this.tweens.add({
                targets: npc.sprite,
                x: nx * TS + TS / 2,
                y: ny * TS + TS / 2,
                duration: 280,
                ease: 'Linear',
                onComplete: () => {
                    npc.moving = false;
                    if (npc.def.kind === 'human') {
                        npc.sprite.anims.stop();
                        npc.sprite.setFrame((npc.dir || 'down') + '0');
                    }
                },
            });
        }
    }

    talkTo(npc) {
        const now = this.time.now;
        if (now < this.talkCooldownUntil) return;
        this.talkCooldownUntil = now + 700;

        const def = npc.def;
        const line = def.lines[npc.lineIdx % def.lines.length];
        npc.lineIdx++;

        // Face each other
        const ddx = npc.gx - this.playerGridX;
        const ddy = npc.gy - this.playerGridY;
        if (ddx !== 0 || ddy !== 0) {
            this.facing = ddx > 0 ? 'right' : ddx < 0 ? 'left' : ddy > 0 ? 'down' : 'up';
            this.player.anims.stop();
            this.player.setFrame(this.facing + '0');
        }
        if (def.kind === 'human') {
            const npcDir = ddx > 0 ? 'left' : ddx < 0 ? 'right' : ddy > 0 ? 'up' : 'down';
            npc.sprite.anims.stop();
            npc.sprite.setFrame(npcDir + '0');
        } else if (ddx !== 0) {
            npc.sprite.flipX = ddx > 0; // look toward the player
        }

        playVoice(def.voice);
        this.game.events.emit('dialog', { name: def.name, color: def.color, text: line });
    }

    // --------------------------------------------------------
    // Movement
    // --------------------------------------------------------
    update() {
        if (this.isMoving) return;

        let dx = 0, dy = 0;

        if (this.keys.A.isDown || this.cursors.left.isDown) dx = -1;
        else if (this.keys.D.isDown || this.cursors.right.isDown) dx = 1;
        else if (this.keys.W.isDown || this.cursors.up.isDown) dy = -1;
        else if (this.keys.S.isDown || this.cursors.down.isDown) dy = 1;

        // Touch / mouse: hold to walk toward the pointer
        if (dx === 0 && dy === 0 && this.input.activePointer.isDown) {
            const p = this.input.activePointer.positionToCamera(this.cameras.main);
            const ddx = p.x - this.player.x;
            const ddy = p.y - this.player.y;
            if (Math.abs(ddx) > 10 || Math.abs(ddy) > 10) {
                if (Math.abs(ddx) > Math.abs(ddy)) dx = Math.sign(ddx);
                else dy = Math.sign(ddy);
            }
        }

        if (dx !== 0 || dy !== 0) {
            this.tryMove(dx, dy);
        } else if (this.player.anims.isPlaying) {
            this.player.anims.stop();
            this.player.setFrame(this.facing + '0');
        }
    }

    tryMove(dx, dy) {
        this.facing = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';

        const newX = this.playerGridX + dx;
        const newY = this.playerGridY + dy;

        // Bumping into a friend starts a chat
        const npc = this.npcs.find((n) => n.gx === newX && n.gy === newY);
        if (npc) {
            this.player.anims.stop();
            this.player.setFrame(this.facing + '0');
            this.talkTo(npc);
            return;
        }

        if (!this.isWalkable(this.currentMap, newX, newY)) {
            // Blocked: just turn to face that way
            this.player.anims.stop();
            this.player.setFrame(this.facing + '0');
            return;
        }

        this.isMoving = true;
        this.playerGridX = newX;
        this.playerGridY = newY;
        this.player.anims.play('player-walk-' + this.facing, true);

        const TS = TILE_SIZE;
        this.tweens.add({
            targets: this.player,
            x: newX * TS + TS / 2,
            y: newY * TS + TS / 2,
            duration: this.moveSpeed,
            ease: 'Linear',
            onComplete: () => {
                this.isMoving = false;
                this.onArrive(newX, newY);
            }
        });
    }

    onArrive(x, y) {
        const M = MAPS[this.currentMap];
        const tile = M.ground[y][x];

        // Doors lead inside, doormats lead back out
        if (this.currentMap === 'world' && tile === T.DOOR) {
            const interiorKey = DOOR_LINKS[x + ',' + y];
            if (interiorKey) {
                playDoor();
                const def = MAPS[interiorKey].def;
                this.facing = 'up';
                this.switchMap(interiorKey, def.exitX, def.h - 2);
                return;
            }
        }
        if (this.currentMap !== 'world' && tile === T.EXIT_MAT) {
            const ret = RETURNS[this.currentMap];
            playDoor();
            this.facing = 'down';
            this.switchMap('world', ret.x, ret.y);
            return;
        }

        if (this.currentMap !== 'world') return;

        // Strawberry pickup
        const key = x + ',' + y;
        const berry = this.berries.get(key);
        if (berry) {
            this.berries.delete(key);
            this.tweens.add({
                targets: berry, y: berry.y - 10, alpha: 0, scale: 1.5,
                duration: 250, onComplete: () => berry.destroy(),
            });
            this.berryCount++;
            playPickup();
            this.game.events.emit('berries', this.berryCount, STRAWBERRIES.length);
            if (this.berryCount === STRAWBERRIES.length) {
                playFanfare();
                this.game.events.emit('banner', 'Hienoa, Tilda!\nLöysit kaikki mansikat! 🍓🎉', 6000);
            }
        }

        // Place name banners
        const zone = zoneAt(x, y);
        if (zone && zone !== this.currentZone) {
            this.game.events.emit('banner', zone);
        }
        this.currentZone = zone;
    }
}

class UIScene extends Phaser.Scene {
    constructor() { super({ key: 'UIScene' }); }

    create() {
        this.berryText = this.add.text(14, 12, 'Mansikat: 0/' + STRAWBERRIES.length + ' 🍓', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '26px',
            color: '#FFFFFF',
        }).setStroke('#33691E', 6);

        this.banner = this.add.text(512, 120, '', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '34px',
            color: '#FFF8E1',
            align: 'center',
        }).setOrigin(0.5).setStroke('#33691E', 8).setAlpha(0);

        // Speech bubble
        this.dialogBg = this.add.rectangle(512, 880, 880, 130, 0x1B2A14, 0.85)
            .setStrokeStyle(4, 0xFFF8E1, 0.9).setVisible(false);
        this.dialogName = this.add.text(92, 830, '', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '24px',
            fontStyle: 'bold',
            color: '#FFFFFF',
        }).setVisible(false);
        this.dialogText = this.add.text(92, 865, '', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '26px',
            color: '#FFF8E1',
            wordWrap: { width: 840 },
        }).setVisible(false);

        this.hint = this.add.text(512, 985, 'Liiku nuolilla tai koskettamalla • Juttele törmäämällä ystävään', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '20px',
            color: '#FFFFFF',
        }).setOrigin(0.5).setStroke('#000000', 4).setAlpha(0.9);
        this.time.delayedCall(9000, () => {
            this.tweens.add({ targets: this.hint, alpha: 0, duration: 800 });
        });

        this.game.events.on('berries', (n, total) => {
            this.berryText.setText('Mansikat: ' + n + '/' + total + ' 🍓');
            this.tweens.add({ targets: this.berryText, scale: 1.2, duration: 120, yoyo: true });
        });
        this.game.events.on('banner', (text, hold) => this.showBanner(text, hold));
        this.game.events.on('dialog', (d) => this.showDialog(d));

        this.showBanner('Tervetuloa Nurkkilaan, Tilda! 🌼', 3500);
    }

    showBanner(text, hold) {
        if (this.bannerTween) this.bannerTween.stop();
        this.banner.setText(text).setAlpha(0);
        this.bannerTween = this.tweens.add({
            targets: this.banner,
            alpha: 1,
            duration: 350,
            hold: hold || 2200,
            yoyo: true,
        });
    }

    showDialog({ name, color, text }) {
        this.dialogName.setText(name).setColor(color || '#FFFFFF').setVisible(true);
        this.dialogText.setText(text).setVisible(true);
        this.dialogBg.setVisible(true);
        if (this.dialogTimer) this.dialogTimer.remove();
        this.dialogTimer = this.time.delayedCall(4500, () => {
            this.dialogBg.setVisible(false);
            this.dialogName.setVisible(false);
            this.dialogText.setVisible(false);
        });
    }
}

// ============================================================
// CONFIG
// ============================================================
const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 1024,
    pixelArt: true,
    backgroundColor: '#1B5E20',
    scene: [BootScene, GameScene, UIScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    }
};

const game = new Phaser.Game(config);
