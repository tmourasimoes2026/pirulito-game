// Gera miniaturas visuais ilustradas (96x96) para todos os itens das Lojas e da Mochila
const thumbCache = new Map();

function drawItemArt(ctx, id) {
  // Fundo radial estiloso de vitrine
  const bg = ctx.createRadialGradient(48, 44, 6, 48, 48, 52);
  bg.addColorStop(0, '#334155');
  bg.addColorStop(1, '#0f172a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 96, 96);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (id) {
    case 'revolver38': {
      // Cabo de madeira
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(22, 56); ctx.lineTo(36, 52); ctx.lineTo(32, 78); ctx.lineTo(18, 76); ctx.closePath();
      ctx.fill();
      // Tambor + corpo metálico
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(32, 34, 24, 20);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(36, 36, 16, 16);
      // Cano longo
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(54, 34, 28, 9);
      ctx.fillStyle = '#475569';
      ctx.fillRect(76, 31, 4, 4);
      // Gatilho
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(42, 58, 7, 0, Math.PI); ctx.stroke();
      break;
    }
    case 'baseballBat': {
      ctx.translate(48, 48); ctx.rotate(-0.65);
      const grad = ctx.createLinearGradient(-34, 0, 34, 0);
      grad.addColorStop(0, '#78350f'); grad.addColorStop(0.4, '#d97706'); grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-34, -4); ctx.lineTo(28, -11); ctx.quadraticCurveTo(36, 0, 28, 11); ctx.lineTo(-34, 4); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.fillRect(-36, -5, 14, 10);
      break;
    }
    case 'captainShield': {
      const rings = [[34, '#dc2626'], [26, '#f8fafc'], [18, '#dc2626'], [11, '#1d4ed8']];
      for (const [r, col] of rings) {
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(48, 48, r, 0, Math.PI * 2); ctx.fill();
      }
      // Estrela central
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a1 = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const a2 = a1 + Math.PI / 5;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](48 + Math.cos(a1) * 9, 48 + Math.sin(a1) * 9);
        ctx.lineTo(48 + Math.cos(a2) * 4, 48 + Math.sin(a2) * 4);
      }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'thorHammer': {
      // Cabo
      ctx.fillStyle = '#78350f';
      ctx.fillRect(43, 44, 10, 38);
      ctx.fillStyle = '#92400e';
      for (let y = 52; y < 78; y += 7) ctx.fillRect(42, y, 12, 3);
      // Cabeça metálica com brilho elétrico
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(20, 18, 56, 30);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.5;
      ctx.strokeRect(20, 18, 56, 30);
      // Raio azul
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(46, 22); ctx.lineTo(40, 33); ctx.lineTo(50, 33); ctx.lineTo(44, 44); ctx.stroke();
      break;
    }
    case 'natoSnack': {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(24, 18, 48, 60);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(24, 18, 48, 12);
      ctx.fillRect(24, 66, 48, 12);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 14px Segoe UI'; ctx.textAlign = 'center';
      ctx.fillText('NATO', 48, 50);
      ctx.font = '11px Segoe UI';
      ctx.fillText('SNACK', 48, 62);
      break;
    }
    case 'poolCue': {
      ctx.translate(48, 48); ctx.rotate(-0.68);
      ctx.fillStyle = '#111827'; ctx.fillRect(-40, -4, 26, 8);
      ctx.fillStyle = '#eab308'; ctx.fillRect(-14, -3.2, 48, 6.4);
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(34, -3, 6, 6);
      break;
    }
    case 'grenade': {
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.ellipse(48, 54, 22, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, 48); ctx.lineTo(68, 48); ctx.moveTo(28, 60); ctx.lineTo(68, 60); ctx.stroke();
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(41, 20, 14, 10);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(62, 24, 7, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'warTank': {
      ctx.fillStyle = '#1e293b'; ctx.fillRect(14, 58, 68, 16);
      ctx.fillStyle = '#3f6212'; ctx.fillRect(20, 44, 56, 18);
      ctx.fillStyle = '#4d7c0f'; ctx.fillRect(30, 30, 30, 16);
      ctx.fillStyle = '#65a30d'; ctx.fillRect(56, 34, 28, 7);
      break;
    }
    case 'heinekenBeer': {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(34, 34, 28, 46);
      ctx.fillRect(42, 16, 12, 20);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(36, 44, 24, 20);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(48, 54, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.fillRect(41, 14, 14, 4);
      break;
    }
    case 'weedJoint': {
      ctx.translate(48, 48); ctx.rotate(-0.45);
      ctx.fillStyle = '#78350f'; ctx.fillRect(-30, -7, 52, 14);
      ctx.fillStyle = '#f97316'; ctx.fillRect(22, -6, 8, 12);
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.arc(34, -12, 6, 0, Math.PI * 2); ctx.arc(38, -22, 8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'yellowCap': {
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(46, 52, 24, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#eab308';
      ctx.beginPath(); ctx.ellipse(58, 54, 26, 7, 0.1, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'sunglasses': {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(14, 38, 30, 20);
      ctx.fillRect(52, 38, 30, 20);
      ctx.fillRect(44, 42, 8, 5);
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
      ctx.strokeRect(14, 38, 30, 20); ctx.strokeRect(52, 38, 30, 20);
      break;
    }
    case 'hawaiianShirt': {
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(28, 22); ctx.lineTo(68, 22); ctx.lineTo(82, 42); ctx.lineTo(68, 48);
      ctx.lineTo(68, 78); ctx.lineTo(28, 78); ctx.lineTo(28, 48); ctx.lineTo(14, 42);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f43f5e';
      for (const [fx, fy] of [[38, 40], [58, 46], [42, 62], [58, 66]]) {
        ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'motoHelmet': {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(48, 48, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(42, 36, 30, 16);
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(48, 48, 28, -Math.PI * 0.75, -Math.PI * 0.2); ctx.stroke();
      break;
    }
    case 'rollerSkates': {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(28, 22, 24, 34);
      ctx.fillRect(28, 44, 42, 16);
      ctx.fillStyle = '#f43f5e';
      for (const wx of [34, 48, 62]) {
        ctx.beginPath(); ctx.arc(wx, 68, 7, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'electricScooter': {
      ctx.strokeStyle = '#f97316'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(24, 62); ctx.lineTo(66, 62); ctx.lineTo(60, 24); ctx.lineTo(72, 24); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(24, 68, 10, 0, Math.PI * 2); ctx.arc(70, 68, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.fillRect(58, 30, 10, 6);
      break;
    }
    default: {
      ctx.fillStyle = '#facc15';
      ctx.font = '38px Segoe UI'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('🎁', 48, 48);
    }
  }
  ctx.restore();
}

export function getItemThumbnail(id) {
  if (thumbCache.has(id)) return thumbCache.get(id);
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  drawItemArt(ctx, id);
  const url = canvas.toDataURL('image/png');
  thumbCache.set(id, url);
  return url;
}
