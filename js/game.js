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
// ============================================================
const MAP_COLS = 64;
const MAP_ROWS = 64;

const T = TILES; // alias for tile indices

// Tiles that block player movement
const COLLISION_TILES = new Set([
    T.FOREST, T.DENSE_FOREST, T.BUILDING_RED, T.BUILDING_GREY,
    T.WATER, T.BUILDING_RED_ROOF, T.BUILDING_GREY_ROOF, T.FOREST_EDGE,
    T.GREENHOUSE,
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

function createCollisionMap(groundMap) {
    const cm = Array.from({ length: MAP_ROWS }, () => new Array(MAP_COLS).fill(0));
    for (let r = 0; r < MAP_ROWS; r++) {
        for (let c = 0; c < MAP_COLS; c++) {
            if (COLLISION_TILES.has(groundMap[r][c])) cm[r][c] = 1;
            if (groundMap[r][c] === T.DOOR) cm[r][c] = 0;
        }
    }
    return cm;
}

const groundMap = createGroundMap();
const collisionMap = createCollisionMap(groundMap);

function zoneAt(x, y) {
    for (const z of ZONES) {
        if (x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h) return z.name;
    }
    return null;
}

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

// ============================================================
// SCENES
// ============================================================

class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }

    preload() {
        this.textures.addCanvas('tiles', generateTileset());
        this.textures.addCanvas('strawberry', generateStrawberry());

        this.textures.addCanvas('player', generatePlayerSheet());
        const tex = this.textures.get('player');
        ['down', 'left', 'right', 'up'].forEach((d, i) => {
            tex.add(d + '0', 0, i * 32, 0, 16, 16);
            tex.add(d + '1', 0, i * 32 + 16, 0, 16, 16);
        });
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

        // Road name labels, like on the map app
        const labelStyle = {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '9px',
            color: '#FFFFFF',
        };
        this.add.text(30 * TS, 54 * TS, 'Kemiöntie 183', labelStyle)
            .setOrigin(0.5).setStroke('#37474F', 3).setDepth(5).setResolution(3);
        this.add.text(20.6 * TS, 12 * TS, 'Nurkkilantie', labelStyle)
            .setOrigin(0.5).setAngle(-90).setStroke('#37474F', 3).setDepth(5).setResolution(3);
        this.add.text(13.5 * TS, 9.3 * TS, 'Tildan koti', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '8px',
            color: '#FFF59D',
        }).setOrigin(0.5).setStroke('#5D4037', 3).setDepth(5).setResolution(3);

        // Strawberries
        this.berries = new Map();
        for (const [bx, by] of STRAWBERRIES) {
            const s = this.add.image(bx * TS + TS / 2, by * TS + TS / 2, 'strawberry').setDepth(8);
            this.tweens.add({
                targets: s, y: s.y - 2, duration: 600,
                yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
            });
            this.berries.set(bx + ',' + by, s);
        }

        // Walk animations
        for (const d of ['down', 'left', 'right', 'up']) {
            this.anims.create({
                key: 'walk-' + d,
                frames: [{ key: 'player', frame: d + '0' }, { key: 'player', frame: d + '1' }],
                frameRate: 8,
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

        // Camera: zoomed in so the world feels big
        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setBounds(0, 0, MAP_COLS * TS, MAP_ROWS * TS);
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

        this.currentZone = zoneAt(this.playerGridX, this.playerGridY);

        this.scene.launch('UIScene');
    }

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

        if (newX < 0 || newX >= MAP_COLS || newY < 0 || newY >= MAP_ROWS ||
            collisionMap[newY][newX] === 1) {
            // Blocked: just turn to face that way
            this.player.anims.stop();
            this.player.setFrame(this.facing + '0');
            return;
        }

        this.isMoving = true;
        this.playerGridX = newX;
        this.playerGridY = newY;
        this.player.anims.play('walk-' + this.facing, true);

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

        this.hint = this.add.text(512, 985, 'Liiku nuolinäppäimillä tai koskettamalla', {
            fontFamily: 'Verdana, sans-serif',
            fontSize: '20px',
            color: '#FFFFFF',
        }).setOrigin(0.5).setStroke('#000000', 4).setAlpha(0.9);
        this.time.delayedCall(7000, () => {
            this.tweens.add({ targets: this.hint, alpha: 0, duration: 800 });
        });

        this.game.events.on('berries', (n, total) => {
            this.berryText.setText('Mansikat: ' + n + '/' + total + ' 🍓');
            this.tweens.add({ targets: this.berryText, scale: 1.2, duration: 120, yoyo: true });
        });
        this.game.events.on('banner', (text, hold) => this.showBanner(text, hold));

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
