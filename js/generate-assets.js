// Generate all game assets as canvas textures (no external files needed)
// Tile size: 16x16 pixels
const TILE_SIZE = 16;

// Tile indices
const TILES = {
    FIELD_GRASS: 0,     // Light green cultivated field
    FOREST: 1,          // Dark green forest
    DENSE_FOREST: 2,    // Very dark green dense forest
    ROAD_PAVED: 3,      // Grey paved road (Kemiöntie 183)
    ROAD_DIRT: 4,       // Light brown dirt/gravel road
    BUILDING_RED: 5,    // Red/brown Finnish building
    BUILDING_GREY: 6,   // Grey structure/barn
    WATER: 7,           // Blue stream/water
    CLEARED_LAND: 8,    // Reddish brown plowed field
    YARD: 9,            // Light grey-brown yard/gravel
    GRASS_PLAIN: 10,    // Plain grass (lighter, open meadow)
    ORCHARD: 11,        // Orchard/garden pattern
    BUILDING_RED_ROOF: 12, // Red roof tile
    BUILDING_GREY_ROOF: 13, // Grey roof tile
    DOOR: 14,           // Door (passable)
    FOREST_EDGE: 15,    // Forest edge / scattered trees
    GREENHOUSE: 16,     // White greenhouse (kasvihuone)
    FLOWERS: 17,        // Flower meadow
    FLOOR_WOOD: 18,     // Interior: wooden plank floor
    WALL_LOG: 19,       // Interior: log wall
    RUG: 20,            // Interior: striped rag rug (räsymatto)
    TABLE: 21,          // Interior: wooden table
    BED: 22,            // Interior: bed with blanket
    STOVE: 23,          // Interior: fireplace/stove
    EXIT_MAT: 24,       // Interior: doormat that leads outside (passable)
    HAY: 25,            // Interior: hay pile (barn)
};

function generateTileset() {
    const T = TILE_SIZE;
    const cols = 4;
    const rows = 7;
    const canvas = document.createElement('canvas');
    canvas.width = cols * T;
    canvas.height = rows * T;
    const ctx = canvas.getContext('2d');

    function drawTile(index, drawFn) {
        const col = index % cols;
        const row = Math.floor(index / cols);
        ctx.save();
        ctx.translate(col * T, row * T);
        drawFn(ctx);
        ctx.restore();
    }

    // 0: Field/grass - light green with subtle stripe pattern
    drawTile(0, (c) => {
        c.fillStyle = '#7CB342';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#72A83B';
        for (let i = 0; i < T; i += 4) {
            c.fillRect(0, i, T, 1);
        }
        c.fillStyle = '#85BD4A';
        for (let i = 2; i < T; i += 4) {
            c.fillRect(0, i, T, 1);
        }
    });

    // 1: Forest - dark green with texture
    drawTile(1, (c) => {
        c.fillStyle = '#2E7D32';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#256628';
        c.beginPath(); c.arc(4, 4, 4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(12, 10, 4, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#358438';
        c.beginPath(); c.arc(8, 7, 3, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(3, 13, 3, 0, Math.PI * 2); c.fill();
    });

    // 2: Dense forest - very dark green
    drawTile(2, (c) => {
        c.fillStyle = '#1B5E20';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#144D18';
        c.beginPath(); c.arc(3, 3, 5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(11, 5, 5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(6, 12, 5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(14, 13, 4, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#1A5520';
        c.beginPath(); c.arc(8, 8, 3, 0, Math.PI * 2); c.fill();
    });

    // 3: Road paved - grey asphalt
    drawTile(3, (c) => {
        c.fillStyle = '#9E9E9E';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#8E8E8E';
        for (let i = 0; i < 4; i++) {
            const x = (i * 5 + 2) % T;
            const y = (i * 7 + 1) % T;
            c.fillRect(x, y, 2, 1);
        }
        c.fillStyle = '#ABABAB';
        c.fillRect(0, 0, T, 1);
    });

    // 4: Road dirt/gravel - light brown
    drawTile(4, (c) => {
        c.fillStyle = '#A1887F';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#8D7B74';
        for (let i = 0; i < 6; i++) {
            const x = (i * 3 + 1) % T;
            const y = (i * 5 + 2) % T;
            c.fillRect(x, y, 2, 1);
        }
        c.fillStyle = '#B09A92';
        for (let i = 0; i < 3; i++) {
            const x = (i * 7 + 4) % T;
            const y = (i * 3 + 5) % T;
            c.fillRect(x, y, 1, 1);
        }
    });

    // 5: Building red - red/brown Finnish buildings (punainen tupa)
    drawTile(5, (c) => {
        c.fillStyle = '#C62828';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#A52020';
        for (let i = 0; i < 4; i++) c.fillRect(0, i * 4, T, 1);
        c.fillStyle = '#D43030';
        c.fillRect(0, 2, T, 1);
        c.fillRect(0, 6, T, 1);
        c.fillRect(0, 10, T, 1);
        c.fillRect(0, 14, T, 1);
    });

    // 6: Building grey - larger structures/barns
    drawTile(6, (c) => {
        c.fillStyle = '#616161';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#555555';
        for (let i = 0; i < 4; i++) c.fillRect(0, i * 4, T, 1);
        c.fillStyle = '#6E6E6E';
        c.fillRect(0, 2, T, 1);
        c.fillRect(0, 6, T, 1);
    });

    // 7: Water/stream - blue
    drawTile(7, (c) => {
        c.fillStyle = '#42A5F5';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#5AB4FF';
        for (let i = 0; i < 3; i++) {
            c.fillRect(1 + i * 5, 4 + (i % 2) * 4, 4, 1);
        }
        c.fillStyle = '#2196F3';
        for (let i = 0; i < 2; i++) {
            c.fillRect(2 + i * 6, 10 + (i % 2) * 2, 3, 1);
        }
    });

    // 8: Plowed field - reddish brown soil
    drawTile(8, (c) => {
        c.fillStyle = '#8D6E63';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#7B5D52';
        for (let i = 0; i < 5; i++) {
            const x = (i * 4 + 1) % T;
            const y = (i * 5 + 2) % T;
            c.fillRect(x, y, 3, 2);
        }
        c.fillStyle = '#9A7E73';
        for (let i = 0; i < 3; i++) {
            const x = (i * 6 + 3) % T;
            const y = (i * 4 + 1) % T;
            c.fillRect(x, y, 2, 1);
        }
    });

    // 9: Yard/gravel area - light grey-brown
    drawTile(9, (c) => {
        c.fillStyle = '#BCAAA4';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#AE9E98';
        for (let i = 0; i < 5; i++) {
            const x = (i * 4 + 2) % T;
            const y = (i * 3 + 1) % T;
            c.fillRect(x, y, 2, 1);
        }
    });

    // 10: Plain grass (open meadow, lighter)
    drawTile(10, (c) => {
        c.fillStyle = '#8BC34A';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#7DB43F';
        for (let i = 0; i < 6; i++) {
            const x = (i * 3 + 1) % T;
            const y = (i * 5 + 2) % T;
            c.fillRect(x, y, 1, 2);
        }
    });

    // 11: Orchard / garden (hatched green pattern)
    drawTile(11, (c) => {
        c.fillStyle = '#66BB6A';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#43A047';
        // Grid pattern for orchard rows
        for (let i = 0; i < T; i += 4) {
            c.fillRect(i, 0, 1, T);
            c.fillRect(0, i, T, 1);
        }
        c.fillStyle = '#2E7D32';
        // Dot pattern for trees
        for (let x = 2; x < T; x += 4) {
            for (let y = 2; y < T; y += 4) {
                c.beginPath();
                c.arc(x, y, 1.5, 0, Math.PI * 2);
                c.fill();
            }
        }
    });

    // 12: Red roof tile
    drawTile(12, (c) => {
        c.fillStyle = '#B71C1C';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#C62828';
        for (let i = 0; i < 4; i++) {
            c.fillRect(0, i * 4 + 1, T, 2);
        }
        c.fillStyle = '#9B1515';
        c.fillRect(0, 0, T, 1);
    });

    // 13: Grey roof tile
    drawTile(13, (c) => {
        c.fillStyle = '#505050';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#5A5A5A';
        for (let i = 0; i < 4; i++) {
            c.fillRect(0, i * 4 + 1, T, 2);
        }
        c.fillStyle = '#454545';
        c.fillRect(0, 0, T, 1);
    });

    // 14: Door (passable)
    drawTile(14, (c) => {
        c.fillStyle = '#C62828';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#5D4037';
        c.fillRect(3, 1, 10, 14);
        c.fillStyle = '#4E342E';
        c.fillRect(4, 2, 8, 12);
        c.fillStyle = '#FFD54F';
        c.fillRect(9, 8, 2, 2);
    });

    // 15: Forest edge / scattered trees
    drawTile(15, (c) => {
        c.fillStyle = '#66BB6A';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#2E7D32';
        c.beginPath(); c.arc(4, 5, 4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(12, 11, 4, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#388E3C';
        c.beginPath(); c.arc(4, 4, 2.5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(11, 10, 2.5, 0, Math.PI * 2); c.fill();
    });

    // 16: Greenhouse - white panel roof with glass ribs (kasvihuone)
    drawTile(16, (c) => {
        c.fillStyle = '#CFD8DC';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#E8F4FA';
        c.fillRect(0, 1, T, 14);
        c.fillStyle = '#B8DEF0';
        for (let x = 2; x < T; x += 4) {
            c.fillRect(x, 1, 1, 14);
        }
        c.fillStyle = '#FFFFFF';
        c.fillRect(0, 6, T, 2);
        c.fillStyle = '#90A4AE';
        c.fillRect(0, 15, T, 1);
        c.fillRect(0, 0, T, 1);
    });

    // 17: Flower meadow - grass with colorful flowers
    drawTile(17, (c) => {
        c.fillStyle = '#8BC34A';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#7DB43F';
        for (let i = 0; i < 4; i++) {
            c.fillRect((i * 5 + 2) % T, (i * 3 + 6) % T, 1, 2);
        }
        const flowers = [
            [3, 3, '#FFFFFF'], [10, 5, '#F06292'], [6, 9, '#FFEB3B'],
            [12, 11, '#FFFFFF'], [3, 12, '#F06292'],
        ];
        for (const [x, y, col] of flowers) {
            c.fillStyle = col;
            c.fillRect(x - 1, y, 3, 1);
            c.fillRect(x, y - 1, 1, 3);
            c.fillStyle = '#FBC02D';
            c.fillRect(x, y, 1, 1);
        }
    });

    // 18: Wooden plank floor (interior)
    drawTile(18, (c) => {
        c.fillStyle = '#C49A6C';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#A87E50';
        for (let y = 3; y < T; y += 4) c.fillRect(0, y, T, 1);
        c.fillStyle = '#B08A5C';
        c.fillRect(5, 0, 1, 3);
        c.fillRect(11, 4, 1, 3);
        c.fillRect(3, 8, 1, 3);
        c.fillRect(9, 12, 1, 3);
        c.fillStyle = '#D2AB7C';
        c.fillRect(0, 0, T, 1);
    });

    // 19: Log wall (interior)
    drawTile(19, (c) => {
        c.fillStyle = '#8D6E63';
        c.fillRect(0, 0, T, T);
        for (let y = 0; y < T; y += 4) {
            c.fillStyle = '#A1887F';
            c.fillRect(0, y + 1, T, 1);
            c.fillStyle = '#5D4037';
            c.fillRect(0, y + 3, T, 1);
        }
    });

    // 20: Rag rug (räsymatto) - colorful stripes
    drawTile(20, (c) => {
        const stripes = ['#E57373', '#FFF176', '#64B5F6', '#FFFFFF', '#F06292', '#81C784'];
        for (let y = 0; y < T; y += 3) {
            c.fillStyle = stripes[(y / 3) % stripes.length];
            c.fillRect(0, y, T, 3);
        }
        c.fillStyle = '#FFF8E1';
        c.fillRect(0, 0, 1, T);
        c.fillRect(15, 0, 1, T);
    });

    // 21: Wooden table with a plate of strawberries
    drawTile(21, (c) => {
        c.fillStyle = '#5D3A1F';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#8D5B3C';
        c.fillRect(1, 1, 14, 14);
        c.fillStyle = '#9A6844';
        for (let y = 2; y < 15; y += 4) c.fillRect(1, y, 14, 1);
        c.fillStyle = '#ECEFF1';
        c.beginPath(); c.arc(8, 8, 4, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#E53935';
        c.fillRect(6, 7, 2, 2);
        c.fillRect(9, 8, 2, 2);
    });

    // 22: Bed - pillow and striped blanket
    drawTile(22, (c) => {
        c.fillStyle = '#7B4F2E';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#FAFAFA';
        c.fillRect(1, 1, 14, 5);
        c.fillStyle = '#E0E0E0';
        c.fillRect(1, 5, 14, 1);
        c.fillStyle = '#5C6BC0';
        c.fillRect(1, 6, 14, 9);
        c.fillStyle = '#7986CB';
        c.fillRect(1, 8, 14, 2);
        c.fillRect(1, 12, 14, 2);
    });

    // 23: Stove/fireplace with a warm fire
    drawTile(23, (c) => {
        c.fillStyle = '#78909C';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#607D8B';
        for (let y = 0; y < T; y += 4)
            for (let x = (y / 4) % 2 ? 0 : 3; x < T; x += 6)
                c.fillRect(x, y, 4, 3);
        c.fillStyle = '#263238';
        c.fillRect(4, 8, 8, 7);
        c.fillStyle = '#FF7043';
        c.fillRect(6, 10, 4, 4);
        c.fillStyle = '#FFCA28';
        c.fillRect(7, 12, 2, 2);
    });

    // 24: Exit doormat with arrow (passable, leads outside)
    drawTile(24, (c) => {
        c.fillStyle = '#4E342E';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#8D6E63';
        c.fillRect(1, 1, 14, 14);
        c.fillStyle = '#6D4C41';
        for (let y = 2; y < 15; y += 3) c.fillRect(2, y, 12, 1);
        c.fillStyle = '#FFD54F';
        c.fillRect(7, 4, 2, 5);
        c.fillRect(5, 8, 6, 1);
        c.fillRect(6, 9, 4, 1);
        c.fillRect(7, 10, 2, 1);
    });

    // 25: Hay pile (barn)
    drawTile(25, (c) => {
        c.fillStyle = '#FBC02D';
        c.fillRect(0, 0, T, T);
        c.fillStyle = '#F57F17';
        for (let i = 0; i < 8; i++) {
            c.fillRect((i * 5 + 1) % T, (i * 3 + 2) % T, 3, 1);
        }
        c.fillStyle = '#FFE082';
        for (let i = 0; i < 6; i++) {
            c.fillRect((i * 7 + 3) % T, (i * 5 + 1) % T, 2, 1);
        }
    });

    return canvas;
}

// Character spritesheet: 8 frames of 16x16
// down0, down1, left0, left1, right0, right1, up0, up1
// opts: hair, skin, shirt, pants, shoe, dress (skirt color, replaces
// pants), pigtails (bool), hat (cap color)
function generateCharacterSheet(opts) {
    const o = Object.assign({
        hair: '#F9A825', skin: '#FFE0BD', shirt: '#EC407A',
        pants: '#5C6BC0', shoe: '#4E342E', dress: null,
        pigtails: true, hat: null,
    }, opts);
    const EYE = '#3E2723', MOUTH = '#E57373';

    const canvas = document.createElement('canvas');
    canvas.width = 16 * 8;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    function px(ox, x, y, w, h, col) {
        ctx.fillStyle = col;
        ctx.fillRect(ox + x, y, w, h);
    }

    function body(ox) {
        px(ox, 4, 8, 8, o.dress ? 3 : 4, o.shirt);
        px(ox, 3, 8, 1, 3, o.skin);
        px(ox, 12, 8, 1, 3, o.skin);
        if (o.dress) px(ox, 3, 11, 10, 2, o.dress);
    }

    function legs(ox, step) {
        if (o.dress) {
            const l = step === 0 ? 5 : 4, r = step === 0 ? 9 : 10;
            px(ox, l, 13, 2, 1, o.skin); px(ox, r, 13, 2, 1, o.skin);
            px(ox, l, 14, 2, 1, o.shoe); px(ox, r, 14, 2, 1, o.shoe);
        } else {
            const l = step === 0 ? 5 : 4, r = step === 0 ? 9 : 10;
            px(ox, l, 12, 2, 2, o.pants); px(ox, r, 12, 2, 2, o.pants);
            px(ox, l, 14, 2, 1, o.shoe);  px(ox, r, 14, 2, 1, o.shoe);
        }
    }

    function pigtails(ox) {
        if (!o.pigtails) return;
        px(ox, 2, 4, 2, 4, o.hair);
        px(ox, 12, 4, 2, 4, o.hair);
    }

    function drawDown(ox, step) {
        pigtails(ox);
        px(ox, 4, 1, 8, 2, o.hat || o.hair);   // hair top / cap
        if (o.hat) px(ox, 3, 2, 10, 1, o.hat); // cap brim
        px(ox, 3, 3, 10, 1, o.hair);           // fringe
        px(ox, 5, 4, 6, 4, o.skin);            // face
        px(ox, 6, 5, 1, 1, EYE); px(ox, 9, 5, 1, 1, EYE);
        px(ox, 7, 7, 2, 1, MOUTH);
        body(ox);
        legs(ox, step);
    }

    function drawUp(ox, step) {
        pigtails(ox);
        px(ox, 4, 1, 8, 2, o.hat || o.hair);
        px(ox, 3, 3, 10, 5, o.hair);           // back of head
        body(ox);
        legs(ox, step);
    }

    function drawSide(ox, step, flip) {
        // flip = false faces left, true faces right
        const fx = (x, w) => flip ? 16 - x - w : x;
        px(ox, fx(4, 8), 1, 8, 2, o.hat || o.hair);
        if (o.hat) px(ox, fx(2, 5), 2, 5, 1, o.hat);
        px(ox, fx(3, 10), 3, 10, 1, o.hair);
        px(ox, fx(9, 4), 4, 4, 4, o.hair);     // back of head
        if (o.pigtails) px(ox, fx(11, 2), 5, 2, 4, o.hair);
        px(ox, fx(4, 5), 4, 5, 4, o.skin);     // face
        px(ox, fx(5, 1), 5, 1, 1, EYE);
        body(ox);
        if (step === 0) {
            legs(ox, 0);
        } else if (o.dress) {
            px(ox, fx(4, 2), 13, 2, 1, o.skin); px(ox, fx(8, 2), 13, 2, 1, o.skin);
            px(ox, fx(4, 2), 14, 2, 1, o.shoe); px(ox, fx(8, 2), 14, 2, 1, o.shoe);
        } else {
            px(ox, fx(4, 2), 12, 2, 2, o.pants); px(ox, fx(8, 2), 12, 2, 2, o.pants);
            px(ox, fx(4, 2), 14, 2, 1, o.shoe);  px(ox, fx(8, 2), 14, 2, 1, o.shoe);
        }
    }

    drawDown(0, 0);  drawDown(16, 1);
    drawSide(32, 0, false); drawSide(48, 1, false);
    drawSide(64, 0, true);  drawSide(80, 1, true);
    drawUp(96, 0);   drawUp(112, 1);

    return canvas;
}

// Animal sprites: 2 frames of 16x16 (drawn facing right, flipX for left)
function makeAnimalCanvas(drawFrame) {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    const px = (ox, x, y, w, h, col) => {
        ctx.fillStyle = col;
        ctx.fillRect(ox + x, y, w, h);
    };
    drawFrame(px, 0, 0);
    drawFrame(px, 16, 1);
    return canvas;
}

function generateCat() {
    const BODY = '#FB8C00', DARK = '#EF6C00';
    return makeAnimalCanvas((px, ox, f) => {
        px(ox, 3, 8, 9, 4, BODY);                 // body
        px(ox, 10, 4, 5, 4, BODY);                // head
        px(ox, 10, 3, 1, 2, BODY);                // ears
        px(ox, 14, 3, 1, 2, BODY);
        px(ox, 13, 5, 1, 1, '#3E2723');           // eye
        px(ox, 14, 6, 1, 1, '#F8BBD0');           // nose
        px(ox, 5, 8, 1, 3, DARK);                 // stripes
        px(ox, 8, 8, 1, 3, DARK);
        px(ox, 4, 12, 2, 2, BODY);                // legs
        px(ox, 9, 12, 2, 2, BODY);
        if (f === 0) {                            // tail up
            px(ox, 1, 4, 2, 1, BODY);
            px(ox, 2, 5, 1, 4, BODY);
        } else {                                  // tail down
            px(ox, 0, 8, 3, 1, BODY);
            px(ox, 2, 7, 1, 2, BODY);
        }
    });
}

function generateDog() {
    const BODY = '#8D6E63', DARK = '#6D4C41';
    return makeAnimalCanvas((px, ox, f) => {
        px(ox, 3, 7, 9, 5, BODY);                 // body
        px(ox, 10, 3, 5, 5, BODY);                // head
        px(ox, 10, 3, 2, 4, DARK);                // floppy ear
        px(ox, 13, 4, 1, 1, '#3E2723');           // eye
        px(ox, 14, 6, 1, 1, '#263238');           // nose
        px(ox, 4, 12, 2, 3, BODY);                // legs
        px(ox, 9, 12, 2, 3, BODY);
        if (f === 0) {                            // tail up
            px(ox, 1, 4, 1, 3, BODY);
            px(ox, 2, 6, 1, 2, BODY);
        } else {                                  // tail wag + tongue
            px(ox, 0, 6, 2, 1, BODY);
            px(ox, 2, 6, 1, 2, BODY);
            px(ox, 14, 7, 1, 2, '#EF9A9A');
        }
    });
}

function generateCow() {
    const WHITE = '#FAFAFA', BLACK = '#37474F', PINK = '#F8BBD0';
    return makeAnimalCanvas((px, ox, f) => {
        const hy = 2 + f;                         // head bobs up/down
        px(ox, 2, 6, 11, 6, WHITE);               // body
        px(ox, 4, 7, 3, 3, BLACK);                // patches
        px(ox, 9, 9, 3, 2, BLACK);
        px(ox, 11, hy, 4, 5, WHITE);              // head
        px(ox, 11, hy - 1, 1, 1, '#FFE082');      // horns
        px(ox, 14, hy - 1, 1, 1, '#FFE082');
        px(ox, 12, hy + 1, 1, 1, '#263238');      // eye
        px(ox, 12, hy + 3, 3, 2, PINK);           // muzzle
        px(ox, 3, 12, 2, 3, WHITE);               // legs
        px(ox, 7, 12, 2, 3, WHITE);
        px(ox, 10, 12, 2, 3, WHITE);
        px(ox, 3, 14, 2, 1, BLACK);               // hooves
        px(ox, 7, 14, 2, 1, BLACK);
        px(ox, 10, 14, 2, 1, BLACK);
        px(ox, 6, 11, 3, 1, PINK);                // udder
        px(ox, 1, 7, 1, 4, WHITE);                // tail
        px(ox, 1, 11, 1, 1, BLACK);
    });
}

function generateRabbit() {
    const BODY = '#ECEFF1', DARK = '#CFD8DC';
    return makeAnimalCanvas((px, ox, f) => {
        const ey = f === 0 ? 2 : 3;               // ears twitch
        px(ox, 5, 8, 7, 5, BODY);                 // body
        px(ox, 10, 5, 4, 4, BODY);                // head
        px(ox, 10, ey, 1, 4, BODY);               // ears
        px(ox, 13, ey, 1, 4, BODY);
        px(ox, 10, ey + 1, 1, 2, '#F8BBD0');      // inner ear
        px(ox, 12, 6, 1, 1, '#3E2723');           // eye
        px(ox, 13, 7, 1, 1, '#F8BBD0');           // nose
        px(ox, 4, 8, 2, 2, BODY);                 // tail puff
        px(ox, 6, 13, 2, 2, DARK);                // feet
        px(ox, 10, 13, 2, 2, DARK);
    });
}

window.generateCharacterSheet = generateCharacterSheet;
window.generateCat = generateCat;
window.generateDog = generateDog;
window.generateCow = generateCow;
window.generateRabbit = generateRabbit;

// Collectible strawberry (Salo is strawberry country!)
function generateStrawberry() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const c = canvas.getContext('2d');

    // Berry body
    c.fillStyle = '#E53935';
    c.fillRect(5, 6, 6, 5);
    c.fillRect(4, 7, 8, 3);
    c.fillRect(6, 11, 4, 2);
    c.fillRect(7, 13, 2, 1);
    // Highlight
    c.fillStyle = '#EF5350';
    c.fillRect(5, 7, 2, 2);
    // Seeds
    c.fillStyle = '#FFEB3B';
    c.fillRect(6, 8, 1, 1);
    c.fillRect(9, 9, 1, 1);
    c.fillRect(7, 11, 1, 1);
    // Leaves + stem
    c.fillStyle = '#43A047';
    c.fillRect(6, 4, 4, 2);
    c.fillRect(4, 5, 8, 1);
    c.fillStyle = '#2E7D32';
    c.fillRect(7, 2, 2, 2);

    return canvas;
}

window.generateTileset = generateTileset;
window.generateStrawberry = generateStrawberry;
window.TILE_SIZE = TILE_SIZE;
window.TILES = TILES;
