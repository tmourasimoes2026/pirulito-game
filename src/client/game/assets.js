/**
 * Carregador de Assets Cartoon 2D estáticos (Casa Oficial do Condomínio com chroma-key
 * automático e Panorama de Céu + Mata em parallax).
 */
export class GameAssets {
  constructor() {
    this.sprites = new Map();
    this.loadChromaSprite('houseOfficial', './imagens/house-official.jpg');
    this.loadChromaSprite('portaria', './imagens/portaria.jpg');
    this.loadChromaSprite('kayakHull', './imagens/kayak-hull.jpg');
    this.loadChromaSprite('alligator', './imagens/alligator.jpg');
    this.loadChromaSprite('riverRock', './imagens/river-rock.jpg');
    this.loadChromaSprite('riverDuck', './imagens/river-duck.jpg');
    this.loadChromaSprite('forestOwl', './imagens/forest-owl.jpg');
    this.loadChromaSprite('forestDiamond', './imagens/forest-diamond.jpg');
    this.loadChromaSprite('forestRat', './imagens/forest-rat.jpg');
    this.loadChromaSprite('messCan', './imagens/mess-can.jpg');
    this.loadChromaSprite('messChips', './imagens/mess-chips.jpg');
    this.loadChromaSprite('messBucket', './imagens/mess-bucket.jpg');
    this.loadChromaSprite('sewerFrog', './imagens/sewer-frog.jpg');
    this.loadChromaSprite('barMazolaFacade', './imagens/bar-mazola-facade.jpg');
    this.loadChromaSprite('itemBluePotion', './imagens/item-blue-potion.jpg');
    this.loadChromaSprite('itemHeineken', './imagens/item-heineken.jpg');
    this.loadChromaSprite('itemCaptainShield', './imagens/item-captain-shield.jpg');
    this.loadChromaSprite('itemThorHammer', './imagens/item-thor-hammer.jpg');
    this.loadChromaSprite('itemBazooka', './imagens/item-bazooka.jpg');
    this.loadChromaSprite('itemWeedJoint', './imagens/item-weed-joint.jpg');
    this.loadChromaSprite('itemNatoSnack', './imagens/item-nato-snack.jpg');
    this.loadChromaSprite('itemGuinaCan', './imagens/item-guina-can.jpg');
    this.loadChromaSprite('itemWitchBroom', './imagens/item-witch-broom.jpg');
    this.loadChromaSprite('itemVanishWand', './imagens/item-vanish-wand.jpg');
    this.loadChromaSprite('itemWarTank', './imagens/item-war-tank.jpg');
    this.loadChromaSprite('itemPoolCue', './imagens/item-pool-cue.jpg');
    this.loadChromaSprite('itemYellowCap', './imagens/item-yellow-cap.jpg');
    this.loadChromaSprite('itemRevolver38', './imagens/item-revolver38.jpg');
    this.loadChromaSprite('itemBaseballBat', './imagens/item-baseball-bat.jpg');
    this.loadChromaSprite('itemAk47', './imagens/item-ak47.jpg');
    this.loadChromaSprite('itemGrenade', './imagens/item-grenade.jpg');
    this.loadChromaSprite('itemCoxinhaCoca', './imagens/item-coxinha-coca.jpg');
    this.loadChromaSprite('guinaFusca', './imagens/guina-fusca.jpg');
    this.loadChromaSprite('skyAirplane', './imagens/sky-airplane.jpg');
    this.loadChromaSprite('itemHawaiianShirt', './imagens/item-hawaiian-shirt.jpg');
    this.loadChromaSprite('itemSunglasses', './imagens/item-sunglasses.jpg');
    this.loadChromaSprite('itemJeansPants', './imagens/item-jeans-pants.jpg');
    this.loadChromaSprite('itemJeansShorts', './imagens/item-jeans-shorts.jpg');
    this.loadChromaSprite('itemBlackSneaker', './imagens/item-black-sneaker.jpg');
    this.loadChromaSprite('itemMotoHelmet', './imagens/item-moto-helmet.jpg');
    this.loadChromaSprite('itemRollerSkates', './imagens/item-roller-skates.jpg');
    this.loadChromaSprite('itemElectricScooter', './imagens/item-electric-scooter.jpg');
    this.loadChromaSprite('kidsTrikeMoto', './imagens/kids-trike-moto.jpg');
    this.loadChromaSprite('chimneyBird', './imagens/chimney-bird.jpg');
    this.loadImage('condoBackdrop', './imagens/condo-backdrop.jpg');
    this.loadImage('riverBackdrop', './imagens/river-backdrop.jpg');
    this.loadImage('forestBackdrop', './imagens/forest-backdrop.jpg');
    this.loadImage('houseInteriorBackdrop', './imagens/house-interior-backdrop.jpg');
    this.loadImage('houseInteriorCleanBackdrop', './imagens/house-interior-clean-backdrop.jpg');
    this.loadImage('barMazolaInterior', './imagens/bar-mazola-interior.jpg');
    this.loadImage('luizHouseBackdrop', './imagens/luiz-house-backdrop.jpg');
    this.loadImage('poolPumpRoomBackdrop', './imagens/pool-pump-room-backdrop.jpg');
    this.loadImage('bossPartyHall', './imagens/boss-party-hall.jpg');
    this.loadImage('bossPool', './imagens/boss-pool.jpg');
    this.loadImage('bossCave', './imagens/boss-cave.jpg');
    this.loadImage('bossSewer', './imagens/boss-sewer.jpg');
    this.loadImage('bossOffice', './imagens/boss-office.jpg');
    this.loadImage('mingal_idle', './sprites/mingal/idle.png');
    this.loadImage('mingal_walk', './sprites/mingal/walk.png');
    this.loadImage('mingal_jump', './sprites/mingal/jump.png');
    this.loadImage('mingal_capoeira', './sprites/mingal/capoeira.png');
    this.loadImage('mingal_punch', './sprites/mingal/punch.png');
    this.loadImage('mingal_combo', './sprites/mingal/combo.png');
    this.loadImage('mingal_hurt', './sprites/mingal/hurt.png');
    this.loadImage('mingal_defeat', './sprites/mingal/defeat.png');
    this.loadImage('mingal_victory', './sprites/mingal/victory.png');
  }

  get(key) {
    return this.sprites.get(key) || null;
  }

  loadImage(key, src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.sprites.set(key, img);
    };
    img.src = src;
  }

  loadChromaSprite(key, src) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const processed = this.processChromaKey(img);
        if (processed) {
          this.sprites.set(key, processed);
        }
      } catch {
        // Mantém fallback vetorial caso falhe o processamento
      }
    };
    img.src = src;
  }

  processChromaKey(img) {
    const maxDim = 560;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);

    const imgData = ctx.getImageData(0, 0, w, h);
    const data = imgData.data;

    // Amostra a cor de fundo nos 4 cantos (magenta #FF00FF)
    const corners = [
      0,
      (w - 1) * 4,
      (h - 1) * w * 4,
      ((h - 1) * w + (w - 1)) * 4
    ];
    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    for (const idx of corners) {
      bgR += data[idx];
      bgG += data[idx + 1];
      bgB += data[idx + 2];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;

    const isBgColor = (r, g, b) => {
      const dr = r - bgR;
      const dg = g - bgG;
      const db = b - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      const isMagentaLike = r > 150 && b > 140 && g < 125 && r - g > 55 && b - g > 45;
      return dist < 92 || isMagentaLike;
    };

    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const tryEnqueue = (x, y) => {
      const p = y * w + x;
      if (visited[p]) return;
      const idx = p * 4;
      if (isBgColor(data[idx], data[idx + 1], data[idx + 2])) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    };

    for (let x = 0; x < w; x += 1) {
      tryEnqueue(x, 0);
      tryEnqueue(x, h - 1);
    }
    for (let y = 0; y < h; y += 1) {
      tryEnqueue(0, y);
      tryEnqueue(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      const x = p % w;
      const y = (p - x) / w;
      data[p * 4 + 3] = 0;

      if (x > 0) tryEnqueue(x - 1, y);
      if (x < w - 1) tryEnqueue(x + 1, y);
      if (y > 0) tryEnqueue(x, y - 1);
      if (y < h - 1) tryEnqueue(x, y + 1);
    }

    // Remove também ilhas internas de magenta puro (ex.: vãos entre as barras do pergolado)
    for (let p = 0; p < w * h; p += 1) {
      const idx = p * 4;
      if (data[idx + 3] === 0) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      if (r > 165 && b > 155 && g < 110 && r - g > 70 && b - g > 60) {
        data[idx + 3] = 0;
      }
    }

    // Remove halo magenta residual nas bordas externas
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const p = y * w + x;
        const idx = p * 4;
        if (data[idx + 3] === 0) continue;
        const touchesBg =
          data[(p - 1) * 4 + 3] === 0 ||
          data[(p + 1) * 4 + 3] === 0 ||
          data[(p - w) * 4 + 3] === 0 ||
          data[(p + w) * 4 + 3] === 0;
        if (touchesBg) {
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];
          if (r > g + 25 && b > g + 25) {
            data[idx + 3] = 0;
          }
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    let minX = w;
    let minY = h;
    let maxX = 0;
    let maxY = 0;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (data[(y * w + x) * 4 + 3] > 20) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX <= minX || maxY <= minY) return null;

    const cropW = maxX - minX + 1;
    const cropH = maxY - minY + 1;
    const out = document.createElement('canvas');
    out.width = cropW;
    out.height = cropH;
    const outCtx = out.getContext('2d');
    outCtx.drawImage(canvas, minX, minY, cropW, cropH, 0, 0, cropW, cropH);
    return out;
  }
}
