// Generate all game assets as canvas textures (no external files needed)
// Tile size: 16x16 pixels
const TILE_SIZE = 16;

// Tile indices
const TILES = {
    FIELD_GRASS: 0,     // Light green cultivated field
    FOREST: 1,          // Dark green forest
    DENSE_FOREST: 2,    // Very dark green dense forest
    ROAD_PAVED: 3,      // Grey paved road
    ROAD_DIRT: 4,       // Light brown dirt/gravel road
    BUILDING_RED: 5,    // Red/brown Finnish building
    BUILDING_GREY: 6,   // Grey structure/barn
    WATER: 7,           // Blue stream/water
    CLEARED_LAND: 8,    // Reddish brown cleared/logged area
    YARD: 9,            // Light grey-brown yard/gravel
    GRASS_PLAIN: 10,    // Plain grass (lighter, open meadow)
    ORCHARD: 11,        // Orchard/garden pattern
    BUILDING_RED_ROOF: 12, // Red roof tile
    BUILDING_GREY_ROOF: 13, // Grey roof tile
    DOOR: 14,           // Door (passable)
    FOREST_EDGE: 15,    // Forest edge / scattered trees
};

function generateTileset() {
    const T = TILE_SIZE;
    const cols = 4;
    const rows = 4;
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

    // 3: Road paved - grey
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

    // 5: Building red - red/brown Finnish buildings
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

    // 8: Cleared/brown land - reddish brown logged area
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

    return canvas;
}

function generatePlayerSprite() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');

    // Simple colored square player character
    ctx.fillStyle = '#FF6F00';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#FF8F00';
    ctx.fillRect(3, 3, 10, 10);
    // Eyes
    ctx.fillStyle = '#FFF';
    ctx.fillRect(5, 5, 2, 2);
    ctx.fillRect(9, 5, 2, 2);
    ctx.fillStyle = '#000';
    ctx.fillRect(6, 6, 1, 1);
    ctx.fillRect(10, 6, 1, 1);

    return canvas;
}

window.generateTileset = generateTileset;
window.generatePlayerSprite = generatePlayerSprite;
window.TILE_SIZE = TILE_SIZE;
window.TILES = TILES;
