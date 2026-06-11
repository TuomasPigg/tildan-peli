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
};

function generateTileset() {
    const T = TILE_SIZE;
    const cols = 4;
    const rows = 5;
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

    return canvas;
}

// Tilda - a girl with pigtails. 8 frames of 16x16:
// down0, down1, left0, left1, right0, right1, up0, up1
function generatePlayerSheet() {
    const F = 16;
    const canvas = document.createElement('canvas');
    canvas.width = F * 8;
    canvas.height = F;
    const ctx = canvas.getContext('2d');

    const HAIR = '#F9A825', SKIN = '#FFE0BD', SHIRT = '#EC407A',
          PANTS = '#5C6BC0', SHOE = '#4E342E', EYE = '#3E2723',
          MOUTH = '#E57373';

    function px(ox, x, y, w, h, col) {
        ctx.fillStyle = col;
        ctx.fillRect(ox + x, y, w, h);
    }

    function body(ox) {
        px(ox, 4, 8, 8, 4, SHIRT);
        px(ox, 3, 8, 1, 3, SKIN);
        px(ox, 12, 8, 1, 3, SKIN);
    }

    function legs(ox, step) {
        if (step === 0) {
            px(ox, 5, 12, 2, 2, PANTS); px(ox, 9, 12, 2, 2, PANTS);
            px(ox, 5, 14, 2, 1, SHOE);  px(ox, 9, 14, 2, 1, SHOE);
        } else {
            px(ox, 4, 12, 2, 2, PANTS); px(ox, 10, 12, 2, 2, PANTS);
            px(ox, 4, 14, 2, 1, SHOE);  px(ox, 10, 14, 2, 1, SHOE);
        }
    }

    function drawDown(ox, step) {
        px(ox, 2, 4, 2, 4, HAIR); px(ox, 12, 4, 2, 4, HAIR); // pigtails
        px(ox, 4, 1, 8, 2, HAIR); px(ox, 3, 3, 10, 1, HAIR); // hair + fringe
        px(ox, 5, 4, 6, 4, SKIN);                            // face
        px(ox, 6, 5, 1, 1, EYE); px(ox, 9, 5, 1, 1, EYE);
        px(ox, 7, 7, 2, 1, MOUTH);
        body(ox);
        legs(ox, step);
    }

    function drawUp(ox, step) {
        px(ox, 2, 4, 2, 4, HAIR); px(ox, 12, 4, 2, 4, HAIR);
        px(ox, 4, 1, 8, 2, HAIR); px(ox, 3, 3, 10, 5, HAIR); // back of head
        body(ox);
        legs(ox, step);
    }

    function drawSide(ox, step, flip) {
        // flip = false faces left, true faces right
        const fx = (x, w) => flip ? 16 - x - w : x;
        px(ox, fx(4, 8), 1, 8, 2, HAIR);
        px(ox, fx(3, 10), 3, 10, 1, HAIR);
        px(ox, fx(9, 4), 4, 4, 4, HAIR);   // back of head
        px(ox, fx(11, 2), 5, 2, 4, HAIR);  // pigtail
        px(ox, fx(4, 5), 4, 5, 4, SKIN);   // face
        px(ox, fx(5, 1), 5, 1, 1, EYE);
        body(ox);
        if (step === 0) {
            legs(ox, 0);
        } else {
            px(ox, fx(4, 2), 12, 2, 2, PANTS); px(ox, fx(8, 2), 12, 2, 2, PANTS);
            px(ox, fx(4, 2), 14, 2, 1, SHOE);  px(ox, fx(8, 2), 14, 2, 1, SHOE);
        }
    }

    drawDown(0, 0);  drawDown(16, 1);
    drawSide(32, 0, false); drawSide(48, 1, false);
    drawSide(64, 0, true);  drawSide(80, 1, true);
    drawUp(96, 0);   drawUp(112, 1);

    return canvas;
}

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
window.generatePlayerSheet = generatePlayerSheet;
window.generateStrawberry = generateStrawberry;
window.TILE_SIZE = TILE_SIZE;
window.TILES = TILES;
