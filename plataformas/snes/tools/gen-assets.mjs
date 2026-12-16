import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__dirname, '../assets');
fs.mkdirSync(ASSETS_DIR, { recursive: true });

/**
 * Grava um arquivo BMP 4bpp (16 cores, sem compressão, bottom-up) compatível com gfx4snes.
 * @param {string} outPath
 * @param {number} width  (múltiplo de 8)
 * @param {number} height
 * @param {Array<[number, number, number]>} palette 16 cores [R, G, B]
 * @param {Uint8Array} pixels índices 0..15, tamanho width * height (top-down)
 */
function writeBmp4bpp(outPath, width, height, palette, pixels) {
  const rowBytes = Math.ceil(width / 2);
  const stride = (rowBytes + 3) & ~3;
  const imageSize = stride * height;
  const headerSize = 14 + 40 + 16 * 4;
  const fileSize = headerSize + imageSize;
  const buf = Buffer.alloc(fileSize);

  // BITMAPFILEHEADER (14 bytes)
  buf.write('BM', 0, 2, 'ascii');
  buf.writeUInt32LE(fileSize, 2);
  buf.writeUInt32LE(0, 6);
  buf.writeUInt32LE(headerSize, 10);

  // BITMAPINFOHEADER (40 bytes)
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26); // planes
  buf.writeUInt16LE(4, 28); // 4 bpp
  buf.writeUInt32LE(0, 30); // BI_RGB
  buf.writeUInt32LE(imageSize, 34);
  buf.writeInt32LE(2835, 38);
  buf.writeInt32LE(2835, 42);
  buf.writeUInt32LE(16, 46); // clrUsed
  buf.writeUInt32LE(16, 50); // clrImportant

  // Color table (16 * 4 bytes: B, G, R, 0)
  for (let i = 0; i < 16; i++) {
    const [r, g, b] = palette[i] || [0, 0, 0];
    const off = 54 + i * 4;
    buf[off] = b;
    buf[off + 1] = g;
    buf[off + 2] = r;
    buf[off + 3] = 0;
  }

  // Pixel data (bottom-up, 2 pixels per byte: high nibble = left, low nibble = right)
  for (let y = 0; y < height; y++) {
    const srcY = height - 1 - y;
    const dstRow = headerSize + y * stride;
    for (let x = 0; x < width; x += 2) {
      const p0 = pixels[srcY * width + x] & 0x0f;
      const p1 = (x + 1 < width ? pixels[srcY * width + x + 1] : 0) & 0x0f;
      buf[dstRow + (x >> 1)] = (p0 << 4) | p1;
    }
  }

  fs.writeFileSync(outPath, buf);
}

function makeCanvas(w, h, fill = 0) {
  const px = new Uint8Array(w * h);
  px.fill(fill);
  const set = (x, y, c) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix >= 0 && ix < w && iy >= 0 && iy < h) px[iy * w + ix] = c & 0x0f;
  };
  const rect = (x, y, rw, rh, c) => {
    for (let yy = y; yy < y + rh; yy++) {
      for (let xx = x; xx < x + rw; xx++) set(xx, yy, c);
    }
  };
  const circle = (cx, cy, r, c) => {
    for (let yy = -r; yy <= r; yy++) {
      for (let xx = -r; xx <= r; xx++) {
        if (xx * xx + yy * yy <= r * r) set(cx + xx, cy + yy, c);
      }
    }
  };
  return { w, h, px, set, rect, circle };
}

function generateBackground() {
  const W = 512;
  const H = 256;
  const palette = [
    [72, 168, 248],  // 0: Céu azul
    [120, 200, 255], // 1: Céu claro
    [248, 248, 248], // 2: Branco
    [200, 216, 232], // 3: Cinza nuvem
    [216, 72, 48],   // 4: Telhado terracota
    [152, 40, 24],   // 5: Telhado sombra
    [248, 224, 168], // 6: Parede creme
    [200, 152, 88],  // 7: Parede ocre / porta
    [48, 120, 200],  // 8: Vidro janela
    [72, 200, 72],   // 9: Verde grama claro
    [32, 136, 48],   // 10: Verde escuro
    [120, 72, 32],   // 11: Marrom tronco
    [184, 184, 192], // 12: Calçada cinza
    [96, 104, 120],  // 13: Rua paralelepípedo
    [64, 72, 88],    // 14: Rua sombra
    [248, 216, 48],  // 15: Amarelo sol/faixa
  ];

  const c = makeCanvas(W, H, 0);

  // Degradê simples do céu
  c.rect(0, 0, W, 32, 0);
  c.rect(0, 32, W, 64, 1);
  c.rect(0, 96, W, 52, 1);

  // Sol no canto direito
  c.circle(440, 46, 14, 15);

  // Nuvens fofinhas
  const drawCloud = (x, y) => {
    c.circle(x, y, 10, 2);
    c.circle(x + 12, y - 4, 12, 2);
    c.circle(x + 26, y, 10, 2);
    c.rect(x - 6, y + 3, 38, 7, 2);
    c.rect(x - 4, y + 8, 34, 3, 3);
  };
  drawCloud(40, 44);
  drawCloud(190, 38);
  drawCloud(330, 50);

  // Montanhas / arbustos ao fundo
  for (let x = 0; x < W; x += 32) {
    c.circle(x + 16, 142, 22, 10);
  }

  // 4 Casas do Condomínio Carpe Diem
  const drawHouse = (x, wallColor, roofColor, roofShadow) => {
    // Corpo da casa
    c.rect(x + 8, 96, 80, 52, wallColor);
    c.rect(x + 8, 144, 80, 4, 3);

    // Telhado triangular escalonado
    for (let row = 0; row < 24; row++) {
      const inset = 24 - row;
      c.rect(x + inset, 72 + row, 96 - inset * 2, 1, row % 4 === 0 ? roofShadow : roofColor);
    }
    c.rect(x + 4, 95, 88, 3, roofShadow);

    // Porta central
    c.rect(x + 40, 118, 16, 30, 11);
    c.rect(x + 42, 120, 12, 26, 7);
    c.rect(x + 51, 132, 2, 2, 15);

    // Janelas esquerda e direita
    for (const wx of [x + 16, x + 64]) {
      c.rect(wx, 108, 16, 16, 2);
      c.rect(wx + 2, 110, 12, 12, 8);
      c.rect(wx + 7, 110, 2, 12, 2);
      c.rect(wx + 2, 115, 12, 2, 2);
    }
  };

  drawHouse(16, 6, 4, 5);
  drawHouse(144, 2, 4, 5);
  drawHouse(272, 6, 4, 5);
  drawHouse(400, 2, 4, 5);

  // Árvores entre as casas
  for (const tx of [124, 252, 380, 500]) {
    c.rect(tx - 3, 118, 6, 30, 11);
    c.circle(tx, 110, 14, 10);
    c.circle(tx - 4, 106, 10, 9);
  }

  // Gramado do condomínio
  c.rect(0, 148, W, 20, 9);
  for (let x = 0; x < W; x += 16) {
    c.rect(x, 148, 8, 2, 10);
    c.rect(x + 4, 156, 4, 2, 10);
    if (x % 48 === 0) {
      c.rect(x + 10, 154, 2, 2, 15);
      c.rect(x + 26, 160, 2, 2, 2);
    }
  }

  // Calçada
  c.rect(0, 168, W, 12, 12);
  c.rect(0, 168, W, 2, 2);
  c.rect(0, 178, W, 2, 14);
  for (let x = 0; x < W; x += 16) {
    c.rect(x, 170, 1, 8, 3);
  }

  // Rua de paralelepípedos
  c.rect(0, 180, W, 76, 13);
  for (let y = 184; y < 256; y += 8) {
    const offset = ((y - 184) / 8) % 2 === 0 ? 0 : 8;
    for (let x = 0; x < W; x += 16) {
      c.rect((x + offset) % W, y, 14, 1, 14);
      c.rect((x + offset) % W, y, 1, 6, 14);
    }
  }
  // Faixa tracejada amarela no centro da rua
  for (let x = 8; x < W; x += 32) {
    c.rect(x, 200, 16, 3, 15);
  }

  writeBmp4bpp(path.join(ASSETS_DIR, 'bg_condo.bmp'), W, H, palette, c.px);
}

function generateSprites() {
  const W = 128;
  const H = 64;
  const palette = [
    [255, 0, 255],   // 0: Transparente
    [16, 16, 24],    // 1: Contorno preto
    [248, 248, 248], // 2: Branco
    [248, 200, 152], // 3: Pele clara
    [216, 152, 104], // 4: Pele sombra
    [72, 40, 24],    // 5: Cabelo / Marrom escuro
    [40, 120, 248],  // 6: Azul camisa Pirulito
    [24, 72, 168],   // 7: Azul sombra
    [232, 48, 48],   // 8: Vermelho boné/tênis
    [168, 104, 56],  // 9: Capivara marrom
    [208, 152, 96],  // 10: Capivara claro
    [88, 232, 72],   // 11: Verde claro (lixeira/pum)
    [32, 152, 40],   // 12: Verde escuro
    [248, 216, 48],  // 13: Amarelo ouro/porrete/auréola
    [136, 144, 160], // 14: Cinza/prata
    [104, 56, 152],  // 15: Roxo ladrão
  ];

  const c = makeCanvas(W, H, 0);

  const drawGrid = (col, row, lines) => {
    const ox = col * 16;
    const oy = row * 16;
    const map = {
      '.': 0, 'K': 1, 'W': 2, 'S': 3, 's': 4, 'H': 5,
      'B': 6, 'b': 7, 'R': 8, 'C': 9, 'c': 10,
      'G': 11, 'g': 12, 'Y': 13, 'A': 14, 'P': 15,
    };
    for (let y = 0; y < 16; y++) {
      const line = lines[y] || '................';
      for (let x = 0; x < 16; x++) {
        const ch = line[x] || '.';
        if (map[ch] !== undefined) c.set(ox + x, oy + y, map[ch]);
      }
    }
  };

  // (0,0) Pirulito parado
  drawGrid(0, 0, [
    '.....KKKKKK.....',
    '....KRRRRRRK....',
    '...KRRRRRRRRKK..',
    '....KHHHHHHK....',
    '....KSSWKSSK....',
    '....KSSKKSSK....',
    '.....KSSSSK.....',
    '....KBBBBBBK....',
    '...KSBBBBBBsK...',
    '...KSBBBBBBsK...',
    '....KbbbbbbK....',
    '....KbbKKbbK....',
    '....KbbKKbbK....',
    '....KbbKKbbK....',
    '...KRRRK.KRRK...',
    '...KKKK..KKKK...',
  ]);

  // (1,0) Pirulito andando 1
  drawGrid(1, 0, [
    '.....KKKKKK.....',
    '....KRRRRRRK....',
    '...KRRRRRRRRKK..',
    '....KHHHHHHK....',
    '....KSSWKSSK....',
    '....KSSKKSSK....',
    '.....KSSSSK.....',
    '....KBBBBBBK....',
    '...KSBBBBBBK....',
    '....KBBBBBBsK...',
    '....KbbbbbbK....',
    '...KbbbKKbbK....',
    '..KbbbK..KbbK...',
    '..KRRK....KRRK..',
    '..KKKK....KKKK..',
    '................',
  ]);

  // (2,0) Pirulito andando 2
  drawGrid(2, 0, [
    '.....KKKKKK.....',
    '....KRRRRRRK....',
    '...KRRRRRRRRKK..',
    '....KHHHHHHK....',
    '....KSSWKSSK....',
    '....KSSKKSSK....',
    '.....KSSSSK.....',
    '....KBBBBBBK....',
    '....KBBBBBBsK...',
    '...KSBBBBBBK....',
    '....KbbbbbbK....',
    '....KbbKKbbbK...',
    '...KbbK..KbbbK..',
    '...KRRK...KRRK..',
    '...KKKK...KKKK..',
    '................',
  ]);

  // (3,0) Pirulito pulando
  drawGrid(3, 0, [
    '.....KKKKKK.....',
    '....KRRRRRRK....',
    '...KRRRRRRRRKK..',
    '....KHHHHHHK....',
    '....KSSWKSSK....',
    '..KSKSSKKSSKSK..',
    '..KS.KSSSSK.SK..',
    '...KKBBBBBBKK...',
    '....KBBBBBBK....',
    '....KbbbbbbK....',
    '...KbbbKKbbbK...',
    '..KRRRK..KRRRK..',
    '..KKKK....KKKK..',
    '................',
    '................',
    '................',
  ]);

  // (4,0) Pirulito chutando
  drawGrid(4, 0, [
    '....KKKKKK......',
    '...KRRRRRRK.....',
    '..KRRRRRRRRKK...',
    '...KHHHHHHK.....',
    '...KSSWKSSK.....',
    '...KSSKKSSK.....',
    '....KSSSSK......',
    '...KBBBBBBK.....',
    '..KSBBBBBBK.....',
    '...KbbbbbbKKYY..',
    '...KbbKbbbbKRY..',
    '...KbbK.KKRRRY..',
    '...KbbK...KKYY..',
    '..KRRRK.........',
    '..KKKK..........',
    '................',
  ]);

  // (5,0) Pirulito com porrete
  drawGrid(5, 0, [
    '....KKKKKK..KK..',
    '...KRRRRRRKKYYK.',
    '..KRRRRRRRRKYYK.',
    '...KHHHHHHKKYYK.',
    '...KSSWKSSK.KYK.',
    '...KSSKKSSK.KYK.',
    '....KSSSSK..KYK.',
    '...KBBBBBBKKSSK.',
    '..KSBBBBBBKKK...',
    '...KBBBBBBK.....',
    '...KbbbbbbK.....',
    '...KbbKKbbK.....',
    '...KbbKKbbK.....',
    '..KRRRK.KRRK....',
    '..KKKK..KKKK....',
    '................',
  ]);

  // (6,0) Pirulito soltando Pum (L+R)
  drawGrid(6, 0, [
    '................',
    '.....KKKKKK.....',
    '....KRRRRRRK....',
    '...KRRRRRRRRKK..',
    '....KHHHHHHK....',
    '....KSSKKSSK....',
    '.....KSSSSK.....',
    '.GG.KBBBBBBK....',
    'GGgKSBBBBBBsK...',
    '.GG.KbbbbbbK....',
    '...KbbbKKbbbK...',
    '...KbbK..KbbK...',
    '..KRRRK..KRRRK..',
    '..KKKK....KKKK..',
    '................',
    '................',
  ]);

  // (7,0) Nuvem verde de Pum (L+R)
  drawGrid(7, 0, [
    '....KKKKKK......',
    '..KKGGGGGGKK....',
    '.KGGWWGGGGGGK...',
    'KGGWGGGGGGgGGK..',
    'KGGGGGGGGgggGGK.',
    'KGGgGGGGggggGGK.',
    'KGGggGGggggggGK.',
    'KGGggggggggggGK.',
    '.KGGgggggggggK..',
    '..KGGgggggggK...',
    '.KGGggggggggK...',
    'KGGGggggggGGK...',
    '.KGGggggggGK....',
    '..KKgggggKK.....',
    '....KKKKK.......',
    '................',
  ]);

  // (0,1) Capivara andando 1
  drawGrid(0, 1, [
    '................',
    '................',
    '................',
    '..........KKKK..',
    '.........KccccK.',
    '....KKKKKKccWKcK',
    '..KKCCCCCCccKKcK',
    '.KCCCCCCCCcccccK',
    'KCCCCCCCCCCcccK.',
    'KCCCCCCCCCCCcK..',
    'KCCCCCCCCCCCK...',
    '.KCCCCKKCCCK....',
    '.KHHK...KHHK....',
    '.KHHK...KHHK....',
    '.KKKK...KKKK....',
    '................',
  ]);

  // (1,1) Capivara andando 2
  drawGrid(1, 1, [
    '................',
    '................',
    '................',
    '..........KKKK..',
    '.........KccccK.',
    '....KKKKKKccWKcK',
    '..KKCCCCCCccKKcK',
    '.KCCCCCCCCcccccK',
    'KCCCCCCCCCCcccK.',
    'KCCCCCCCCCCCcK..',
    'KCCCCCCCCCCCK...',
    '.KCCCCKKCCCK....',
    '..KHHK.KHHK.....',
    '..KHHK.KHHK.....',
    '..KKKK.KKKK.....',
    '................',
  ]);

  // (2,1) Capivara Anjo (chutada voando pro céu!)
  drawGrid(2, 1, [
    '.......YYYY.....',
    '......Y....Y....',
    '.......YYYY.....',
    '..WW......KKKK..',
    '.WWWW....KccccK.',
    'WWWWWKKKKKccWKcK',
    '.WWWWCCCCCccKKcK',
    '..KCCCCCCCCcccK.',
    '.KCCCCCCCCCCcK..',
    '.KCCCCCCCCCCK...',
    '..KCCCKKCCCK....',
    '..KHHK..KHHK....',
    '..KKKK..KKKK....',
    '................',
    '................',
    '................',
  ]);

  // (3,1) Ladrão de Carteira 1
  drawGrid(3, 1, [
    '.....KKKKKK.....',
    '....KPPPPPPK....',
    '....KPPPPPPK....',
    '....KKKKKKKK....',
    '....KKSWKSKK....',
    '.....KSSSSK.....',
    '....KPPPPPPK....',
    '...KPPPPPPPPK...',
    '..KYKPPPPPPPK...',
    '..KYYKPPPPPK....',
    '...KKKPPPPPK....',
    '....KPPKKPPK....',
    '...KPPK..KPPK...',
    '..KKKK....KKKK..',
    '................',
    '................',
  ]);

  // (4,1) Ladrão de Carteira 2
  drawGrid(4, 1, [
    '.....KKKKKK.....',
    '....KPPPPPPK....',
    '....KPPPPPPK....',
    '....KKKKKKKK....',
    '....KKSWKSKK....',
    '.....KSSSSK.....',
    '....KPPPPPPK....',
    '...KPPPPPPPPK...',
    '..KYKPPPPPPPK...',
    '..KYYKPPPPPK....',
    '...KKKPPPPPK....',
    '....KPPKKPPK....',
    '....KPPKKPPK....',
    '...KKKK..KKKK...',
    '................',
    '................',
  ]);

  // (5,1) Lixeira Cheia
  drawGrid(5, 1, [
    '.....KKKKKK.....',
    '....KAAAAAAK....',
    '...KAAAWAAAAK...',
    '..KKKKKKKKKKKK..',
    '..KGGGGGGGGGGK..',
    '..KKKKKKKKKKKK..',
    '...KGGgGGgGGK...',
    '...KGGgGGgGGK...',
    '...KGGgGGgGGK...',
    '...KGGgGGgGGK...',
    '...KGGgGGgGGK...',
    '...KGGgGGgGGK...',
    '...KGGgGGgGGK...',
    '...KggggggggK...',
    '...KKKKKKKKKK...',
    '................',
  ]);

  // (6,1) Lixeira Vazia / Coletada
  drawGrid(6, 1, [
    '................',
    '................',
    '................',
    '..KKKKKKKKKKKK..',
    '..KAAAAAAAAAAK..',
    '..KKKKKKKKKKKK..',
    '...KAAKAAKAAK...',
    '...KAAKAAKAAK...',
    '...KAAKAAKAAK...',
    '...KAAKAAKAAK...',
    '...KAAKAAKAAK...',
    '...KAAKAAKAAK...',
    '...KAAKAAKAAK...',
    '...KAAAAAAAAK...',
    '...KKKKKKKKKK...',
    '................',
  ]);

  // (7,1) Estrela / Brilho de Pontos
  drawGrid(7, 1, [
    '.......KK.......',
    '......KYYK......',
    '......KYYK......',
    '.....KYYYYK.....',
    '.KKKKYYYYYYKKKK.',
    'KYYYYWWYYYYYYYYK',
    '.KKYYYYYYYYYYKK.',
    '...KYYYYYYYYK...',
    '...KYYYYYYYYK...',
    '..KYYYYKKYYYYK..',
    '..KYYYKKKKYYYK..',
    '.KYYKK....KKYYK.',
    '.KKK........KKK.',
    '................',
    '................',
    '................',
  ]);

  writeBmp4bpp(path.join(ASSETS_DIR, 'sprites.bmp'), W, H, palette, c.px);
}

generateBackground();
generateSprites();
console.log('[SNES] Assets 4bpp gerados em:', ASSETS_DIR);
