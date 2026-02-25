// ============================================================
// Finnish Countryside Map - 64x64 grid, 16x16 tiles
// ============================================================
const MAP_COLS = 64;
const MAP_ROWS = 64;

const T = TILES; // alias for tile indices

// Tiles that block player movement
const COLLISION_TILES = new Set([
    T.FOREST, T.DENSE_FOREST, T.BUILDING_RED, T.BUILDING_GREY,
    T.WATER, T.BUILDING_RED_ROOF, T.BUILDING_GREY_ROOF, T.FOREST_EDGE
]);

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
    // TOP SECTION (rows 0-20)
    // ==========================================================

    // Top-left quadrant: forest patches + large open fields (Lehtimäki area)
    // Dense forest along top and left edges
    fill(0, 0, 64, 2, T.DENSE_FOREST);
    fill(0, 0, 2, 22, T.DENSE_FOREST);
    fill(60, 0, 4, 20, T.DENSE_FOREST);

    // Forest edge transitions
    fill(2, 2, 1, 18, T.FOREST_EDGE);
    fill(59, 2, 1, 18, T.FOREST_EDGE);
    fill(2, 2, 58, 1, T.FOREST_EDGE);

    // Large open cultivated fields top-left (Lehtimäki)
    fill(4, 4, 24, 16, T.FIELD_GRASS);

    // Open meadow patches in upper-left
    fill(6, 5, 8, 4, T.GRASS_PLAIN);
    fill(18, 6, 8, 5, T.GRASS_PLAIN);

    // Forest patches within upper-left area
    fill(3, 10, 3, 5, T.FOREST);
    fill(14, 3, 3, 4, T.FOREST);

    // Top-right quadrant: mix of forest and fields (Uusitalo area)
    // Dense forest along right edge
    fill(55, 3, 4, 18, T.DENSE_FOREST);
    fill(52, 3, 3, 8, T.FOREST);

    // Open fields upper-right
    fill(35, 4, 16, 12, T.FIELD_GRASS);
    fill(38, 5, 10, 6, T.GRASS_PLAIN);

    // Forest band separating upper quadrants
    fill(28, 3, 6, 14, T.FOREST);
    fill(27, 5, 2, 10, T.FOREST_EDGE);
    fill(34, 5, 2, 10, T.FOREST_EDGE);

    // More forest patches upper-right
    fill(48, 4, 4, 6, T.FOREST);
    fill(45, 10, 6, 5, T.FOREST);
    fill(51, 8, 3, 5, T.DENSE_FOREST);

    // ==========================================================
    // MIDDLE SECTION (rows 20-44)
    // ==========================================================

    // Center-left: Large brownish cleared/logged area (Kuusela hatched zone)
    fill(6, 22, 18, 18, T.CLEARED_LAND);
    // Irregular edges
    fill(5, 24, 1, 14, T.CLEARED_LAND);
    fill(4, 26, 1, 10, T.CLEARED_LAND);
    fill(24, 24, 2, 14, T.CLEARED_LAND);
    fill(8, 20, 14, 2, T.CLEARED_LAND);
    fill(8, 40, 12, 2, T.CLEARED_LAND);

    // Forest west of cleared area
    fill(2, 20, 4, 20, T.FOREST);
    fill(0, 20, 2, 22, T.DENSE_FOREST);
    fill(2, 40, 3, 5, T.FOREST_EDGE);

    // Orchard/garden near Kuusela (hatched area on topo map)
    fill(10, 34, 6, 4, T.ORCHARD);

    // Center: Building cluster area (Leppälä) - open yard/fields
    fill(26, 24, 12, 10, T.GRASS_PLAIN);
    fill(26, 34, 10, 8, T.FIELD_GRASS);

    // Center-right: Open fields and scattered forest
    fill(40, 20, 20, 12, T.FIELD_GRASS);
    fill(42, 22, 8, 6, T.GRASS_PLAIN);
    fill(52, 22, 6, 8, T.FIELD_GRASS);

    // Forest patches middle section
    fill(38, 20, 3, 4, T.FOREST);
    fill(50, 20, 4, 3, T.FOREST);
    fill(56, 20, 4, 10, T.DENSE_FOREST);
    fill(60, 20, 4, 24, T.DENSE_FOREST);

    // Lower middle forests
    fill(40, 32, 4, 4, T.FOREST);
    fill(50, 28, 5, 5, T.FOREST);
    fill(46, 34, 3, 4, T.FOREST_EDGE);

    // Right side transition
    fill(55, 30, 5, 14, T.FOREST);
    fill(58, 26, 2, 8, T.DENSE_FOREST);

    // ==========================================================
    // BOTTOM SECTION (rows 44-64)
    // ==========================================================

    // Large open fields bottom-left
    fill(2, 44, 16, 8, T.FIELD_GRASS);
    fill(4, 46, 10, 5, T.GRASS_PLAIN);

    // Large open fields bottom-right
    fill(42, 46, 16, 10, T.FIELD_GRASS);
    fill(44, 48, 10, 6, T.GRASS_PLAIN);

    // Bottom center - mixed fields
    fill(20, 44, 20, 6, T.GRASS_PLAIN);
    fill(22, 56, 14, 5, T.FIELD_GRASS);

    // Forest patches bottom section
    fill(0, 42, 2, 22, T.DENSE_FOREST);
    fill(2, 44, 2, 4, T.FOREST);
    fill(60, 44, 4, 20, T.DENSE_FOREST);
    fill(56, 44, 4, 10, T.FOREST);
    fill(18, 56, 4, 4, T.FOREST);
    fill(38, 56, 4, 4, T.FOREST);

    // Dense forest bottom edges
    fill(0, 60, 64, 4, T.DENSE_FOREST);
    fill(0, 58, 6, 2, T.DENSE_FOREST);
    fill(58, 58, 6, 2, T.DENSE_FOREST);

    // Bottom edge forest transitions
    fill(6, 58, 52, 2, T.FOREST);
    fill(2, 56, 4, 2, T.FOREST_EDGE);
    fill(56, 56, 4, 2, T.FOREST_EDGE);

    // Scattered forest in lower middle
    fill(14, 48, 4, 3, T.FOREST_EDGE);
    fill(34, 50, 4, 3, T.FOREST);

    // ==========================================================
    // PHASE 2: ROAD NETWORK
    // ==========================================================

    // --- Main road "Skotlannintie" running east-west around rows 52-53 ---
    for (let c = 8; c < 56; c++) {
        // Slight curve: dips south around col 30-40
        let r = 52;
        if (c >= 20 && c <= 24) r = 52;
        else if (c >= 25 && c <= 35) r = 53;
        else if (c >= 36 && c <= 42) r = 52;
        m[r][c] = T.ROAD_PAVED;
        m[r + 1][c] = T.ROAD_PAVED;
    }

    // --- Secondary road going north from Skotlannintie intersection ---
    // Goes north from around col 24-25, row 52 up through center to Lehtimäki/Uusitalo
    for (let r = 3; r < 53; r++) {
        // Slight curve: weaves through terrain
        let c = 24;
        if (r < 10) c = 26;
        else if (r < 15) c = 25;
        else if (r < 25) c = 24;
        else if (r < 35) c = 25;
        else if (r < 45) c = 24;
        else c = 24;
        m[r][c] = T.ROAD_PAVED;
        m[r][c + 1] = T.ROAD_PAVED;
    }

    // --- Minor road branching east to building clusters (Tapiola area) ---
    for (let c = 26; c < 42; c++) {
        let r = 40;
        m[r][c] = T.ROAD_DIRT;
    }

    // --- Minor road branching west to Kuusela/Leppälä (location 3) ---
    for (let c = 14; c < 25; c++) {
        m[38][c] = T.ROAD_DIRT;
    }

    // --- Minor road to Lehtimäki farm (location 5) at top ---
    for (let c = 12; c < 27; c++) {
        m[6][c] = T.ROAD_DIRT;
    }

    // --- Minor road NE to Uusitalo (location 4) ---
    for (let r = 4; r < 12; r++) {
        let c = Math.round(26 + (55 - 26) * (12 - r) / 12);
        c = Math.min(c, 55);
        m[r][c] = T.ROAD_DIRT;
        // Road is only 1 tile wide for minor
    }
    // Extend E-W portion near location 4
    for (let c = 48; c < 56; c++) {
        m[6][c] = T.ROAD_DIRT;
    }

    // --- Access road to buildings south of Skotlannintie ---
    // Small spur south from Skotlannintie to location 1
    for (let r = 54; r < 58; r++) {
        m[r][30] = T.ROAD_DIRT;
    }

    // --- Minor road west from junction to Alastalo area ---
    for (let c = 8; c < 20; c++) {
        m[48][c] = T.ROAD_DIRT;
    }

    // --- Small spur to location 8 (larger barn) ---
    for (let r = 46; r < 52; r++) {
        m[r][40] = T.ROAD_DIRT;
    }

    // ==========================================================
    // PHASE 3: BUILDINGS & STRUCTURES
    // ==========================================================

    // --- Location 1 (~col 30, row 55): Buildings near Skotlannintie, south side ---
    fill(29, 55, 3, 2, T.BUILDING_RED);
    fill(29, 54, 3, 1, T.BUILDING_RED_ROOF);
    set(30, 57, T.YARD);
    fill(33, 55, 2, 2, T.BUILDING_GREY);
    fill(33, 54, 2, 1, T.BUILDING_GREY_ROOF);
    fill(29, 57, 6, 1, T.YARD);

    // --- Location 2 (~col 28, row 44): Small buildings along the road ---
    fill(27, 44, 2, 2, T.BUILDING_RED);
    fill(27, 43, 2, 1, T.BUILDING_RED_ROOF);
    set(28, 46, T.DOOR);
    fill(27, 46, 3, 1, T.YARD);

    // --- Location 3 (~col 18, row 38): Red building cluster (Kuusela/Leppälä) ---
    // Main farmhouse
    fill(16, 37, 4, 3, T.BUILDING_RED);
    fill(16, 36, 4, 1, T.BUILDING_RED_ROOF);
    set(18, 40, T.DOOR);
    // Barn
    fill(21, 37, 3, 2, T.BUILDING_RED);
    fill(21, 36, 3, 1, T.BUILDING_RED_ROOF);
    // Yard
    fill(16, 40, 8, 1, T.YARD);
    fill(20, 38, 1, 2, T.YARD);

    // --- Location 4 (~col 55, row 8): Buildings at northeast edge (Uusitalo) ---
    fill(53, 7, 3, 2, T.BUILDING_RED);
    fill(53, 6, 3, 1, T.BUILDING_RED_ROOF);
    fill(53, 9, 4, 1, T.YARD);
    fill(57, 7, 2, 2, T.BUILDING_GREY);
    fill(57, 6, 2, 1, T.BUILDING_GREY_ROOF);

    // --- Location 5 (~col 16, row 4): Farm buildings at top (Lehtimäki) ---
    fill(14, 4, 3, 2, T.BUILDING_RED);
    fill(14, 3, 3, 1, T.BUILDING_RED_ROOF);
    fill(18, 4, 2, 2, T.BUILDING_GREY);
    fill(18, 3, 2, 1, T.BUILDING_GREY_ROOF);
    fill(14, 6, 7, 1, T.YARD);

    // --- Location 6 (~col 14, row 18): Structure in fields, top-left area ---
    fill(13, 17, 2, 2, T.BUILDING_RED);
    fill(13, 16, 2, 1, T.BUILDING_RED_ROOF);
    fill(13, 19, 3, 1, T.YARD);

    // --- Location 7 (~col 30, row 52): Near the road ---
    fill(29, 50, 2, 2, T.BUILDING_RED);
    fill(29, 49, 2, 1, T.BUILDING_RED_ROOF);
    fill(29, 52, 3, 1, T.YARD);

    // --- Location 8 (~col 40, row 48): Larger structure/hall (grey building) ---
    fill(38, 47, 5, 3, T.BUILDING_GREY);
    fill(38, 46, 5, 1, T.BUILDING_GREY_ROOF);
    set(40, 50, T.DOOR);
    fill(38, 50, 5, 1, T.YARD);

    // --- Location 9 (~col 38, row 52): Near Skotlannintie (player start) ---
    fill(37, 51, 3, 2, T.BUILDING_RED);
    fill(37, 50, 3, 1, T.BUILDING_RED_ROOF);
    fill(37, 53, 3, 1, T.YARD);

    // --- Location 10 (~col 32, row 40): Buildings with yard area ---
    fill(31, 39, 3, 2, T.BUILDING_RED);
    fill(31, 38, 3, 1, T.BUILDING_RED_ROOF);
    fill(35, 39, 2, 2, T.BUILDING_GREY);
    fill(35, 38, 2, 1, T.BUILDING_GREY_ROOF);
    fill(31, 41, 6, 2, T.YARD);

    // ==========================================================
    // PHASE 4: DETAILS & POLISH
    // ==========================================================

    // --- Stream/water along western edge ---
    for (let r = 8; r < 50; r++) {
        let c = 3;
        if (r >= 15 && r <= 25) c = 4;
        if (r >= 30 && r <= 38) c = 3;
        if (r >= 42) c = 4;
        // Only place water where there isn't a building or road
        if (m[r][c] === T.FIELD_GRASS || m[r][c] === T.GRASS_PLAIN ||
            m[r][c] === T.FOREST || m[r][c] === T.FOREST_EDGE ||
            m[r][c] === T.DENSE_FOREST) {
            m[r][c] = T.WATER;
        }
    }

    // --- Tree clusters along field boundaries ---
    // North field boundaries
    for (let c = 8; c < 24; c += 3) {
        if (m[20][c] === T.FIELD_GRASS || m[20][c] === T.GRASS_PLAIN)
            set(c, 20, T.FOREST_EDGE);
    }
    // East field boundary mid section
    for (let r = 22; r < 40; r += 3) {
        if (m[r][38] === T.FIELD_GRASS || m[r][38] === T.GRASS_PLAIN)
            set(38, r, T.FOREST_EDGE);
    }
    // Scattered trees along Skotlannintie
    for (let c = 10; c < 50; c += 5) {
        if (m[51][c] === T.FIELD_GRASS || m[51][c] === T.GRASS_PLAIN)
            set(c, 51, T.FOREST_EDGE);
        if (m[55][c] === T.FIELD_GRASS || m[55][c] === T.GRASS_PLAIN)
            set(c, 55, T.FOREST_EDGE);
    }

    // --- Additional scattered trees in open fields ---
    const treePlacements = [
        [8, 8], [12, 12], [20, 10], [10, 15], [22, 14],
        [36, 6], [42, 8], [46, 14], [44, 26], [48, 36],
        [32, 48], [16, 50], [8, 52], [46, 52], [52, 48],
        [10, 44], [36, 44], [28, 48], [50, 42], [42, 56],
    ];
    for (const [tc, tr] of treePlacements) {
        if (tr < MAP_ROWS && tc < MAP_COLS &&
            (m[tr][tc] === T.FIELD_GRASS || m[tr][tc] === T.GRASS_PLAIN)) {
            m[tr][tc] = T.FOREST_EDGE;
        }
    }

    return m;
}

function createCollisionMap(groundMap) {
    const cm = Array.from({ length: MAP_ROWS }, () => new Array(MAP_COLS).fill(0));
    for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
            if (COLLISION_TILES.has(groundMap[r][c])) {
                cm[r][c] = 1;
            }
        }
    }
    // Doors are passable
    for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
            if (groundMap[r][c] === T.DOOR) cm[r][c] = 0;
        }
    }
    return cm;
}

const groundMap = createGroundMap();
const collisionMap = createCollisionMap(groundMap);

// ============================================================
// SCENES
// ============================================================

class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    preload() {
        this.textures.addCanvas('tiles', generateTileset());
        this.textures.addCanvas('player', generatePlayerSprite());
    }

    create() { this.scene.start('GameScene'); }
}

class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        // Player starts at Skotlannintie (near location 9)
        this.playerGridX = 38;
        this.playerGridY = 54;
        this.isMoving = false;
        this.moveSpeed = 120;
    }

    create() {
        const TS = TILE_SIZE;

        // Render full map to a canvas texture
        const mapCanvas = this.textures.createCanvas('mapCanvas', MAP_COLS * TS, MAP_ROWS * TS);
        const mapCtx = mapCanvas.getContext();
        const tilesImg = this.textures.get('tiles').getSourceImage();
        const tileCols = 4; // tiles per row in spritesheet

        for (let r = 0; r < MAP_ROWS; r++) {
            for (let c = 0; c < MAP_COLS; c++) {
                const tileIdx = groundMap[r][c];
                const srcCol = tileIdx % tileCols;
                const srcRow = Math.floor(tileIdx / tileCols);
                mapCtx.drawImage(tilesImg, srcCol * TS, srcRow * TS, TS, TS, c * TS, r * TS, TS, TS);
            }
        }
        mapCanvas.refresh();
        this.add.image(0, 0, 'mapCanvas').setOrigin(0, 0);

        // Player sprite
        this.player = this.add.image(
            this.playerGridX * TS + TS / 2,
            this.playerGridY * TS + TS / 2,
            'player'
        );
        this.player.setDepth(10);

        // Camera
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setBounds(0, 0, MAP_COLS * TS, MAP_ROWS * TS);

        // WASD + Arrow key input
        this.keys = {
            W: this.input.keyboard.addKey('W'),
            A: this.input.keyboard.addKey('A'),
            S: this.input.keyboard.addKey('S'),
            D: this.input.keyboard.addKey('D'),
        };
        this.cursors = this.input.keyboard.createCursorKeys();
    }

    update() {
        if (this.isMoving) return;

        let dx = 0, dy = 0;

        if (this.keys.A.isDown || this.cursors.left.isDown) dx = -1;
        else if (this.keys.D.isDown || this.cursors.right.isDown) dx = 1;
        else if (this.keys.W.isDown || this.cursors.up.isDown) dy = -1;
        else if (this.keys.S.isDown || this.cursors.down.isDown) dy = 1;

        if (dx !== 0 || dy !== 0) {
            const newX = this.playerGridX + dx;
            const newY = this.playerGridY + dy;

            if (newX < 0 || newX >= MAP_COLS || newY < 0 || newY >= MAP_ROWS ||
                collisionMap[newY][newX] === 1) {
                return;
            }

            this.isMoving = true;
            this.playerGridX = newX;
            this.playerGridY = newY;

            const TS = TILE_SIZE;
            this.tweens.add({
                targets: this.player,
                x: newX * TS + TS / 2,
                y: newY * TS + TS / 2,
                duration: this.moveSpeed,
                ease: 'Linear',
                onComplete: () => {
                    this.isMoving = false;
                }
            });
        }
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
    scene: [BootScene, GameScene],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    }
};

const game = new Phaser.Game(config);
