// Word Forge — everything the player sees, painted on one canvas. The layout is
// computed from the canvas size, so the same code fills a 1280×720 screenshot
// and a full desktop window. The hit-test rectangles live here too, so the
// main loop and the renderer can never disagree about where a tile is.
import { ROUND_SECONDS } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const INK = '#f5ead2';
const MUTED = '#b8a88f';
const AMBER = '#f2a33c';
const EMBER = '#e2603a';
const GOOD = '#8fce6e';
const BAD = '#e05a4e';
const TILE_BG = '#f5e6c8';
const TILE_INK = '#2a2118';
const PANEL = '#241c14';
const PANEL_EDGE = '#4a3a26';

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Arial, Helvetica, sans-serif";

/** Tile geometry for a canvas of `w` × `h`; two rows of five. */
export function trayLayout(w, h) {
  const tileW = Math.min(150, (w - 120) / 5 - 14);
  const tileH = 84;
  const gap = 14;
  const totalW = 5 * tileW + 4 * gap;
  const x0 = (w - totalW) / 2;
  const y0 = h * 0.26;
  return { tileW, tileH, gap, x0, y0 };
}

export function tileRect(index, w, h) {
  const L = trayLayout(w, h);
  const col = index % 5;
  const row = Math.floor(index / 5);
  return {
    x: L.x0 + col * (L.tileW + L.gap),
    y: L.y0 + row * (L.tileH + L.gap),
    w: L.tileW,
    h: L.tileH,
  };
}

export function forgeRect(w, h) {
  const L = trayLayout(w, h);
  return { x: w / 2 - 240, y: L.y0 + 2 * L.tileH + L.gap + 26, w: 220, h: 56 };
}

export function hintRect(w, h) {
  const L = trayLayout(w, h);
  return { x: w / 2 + 20, y: L.y0 + 2 * L.tileH + L.gap + 26, w: 220, h: 56 };
}

function centreButton(w, h, y, bw = 280, bh = 60) {
  return { x: (w - bw) / 2, y, w: bw, h: bh };
}

export function startRect(w, h) {
  return centreButton(w, h, h * 0.82);
}

export function againRect(w, h) {
  return centreButton(w, h, h * 0.80);
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function hitTest(screen, x, y, w, h, trayCount) {
  if (screen === SCREEN_TITLE) {
    if (inside(startRect(w, h), x, y)) return { kind: 'start' };
    return null;
  }
  if (screen === SCREEN_OVER) {
    if (inside(againRect(w, h), x, y)) return { kind: 'again' };
    return null;
  }
  if (screen !== SCREEN_PLAY) return null;
  for (let i = 0; i < trayCount; i += 1) {
    if (inside(tileRect(i, w, h), x, y)) return { kind: 'tile', index: i };
  }
  if (inside(forgeRect(w, h), x, y)) return { kind: 'forge' };
  if (inside(hintRect(w, h), x, y)) return { kind: 'hint' };
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitFont(ctx, text, maxWidth, startPx, family, weight = '') {
  let px = startPx;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > 10 && ctx.measureText(text).width > maxWidth) {
    px -= 1;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  return px;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function paintBackground(w, h) {
    const glow = ctx.createRadialGradient(w / 2, h * 0.32, 40, w / 2, h * 0.32, Math.max(w, h) * 0.75);
    glow.addColorStop(0, '#3a2a18');
    glow.addColorStop(0.55, '#1d1712');
    glow.addColorStop(1, '#120e0a');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    // faint anvil sparks: a few fixed dots, so the frame is never flat black
    ctx.fillStyle = 'rgba(242, 163, 60, 0.10)';
    for (const [sx, sy, sr] of [[0.08, 0.12, 3], [0.92, 0.2, 2], [0.85, 0.85, 3], [0.12, 0.8, 2], [0.5, 0.08, 2]]) {
      ctx.beginPath();
      ctx.arc(w * sx, h * sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paintHeader(state, w) {
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = AMBER;
    ctx.font = `bold 30px ${SERIF}`;
    ctx.textAlign = 'left';
    ctx.fillText('WORD FORGE', 28, 46);
    ctx.fillStyle = MUTED;
    ctx.font = `16px ${SANS}`;
    ctx.fillText('forge two halves into one word', 28, 70);

    ctx.textAlign = 'right';
    ctx.fillStyle = INK;
    ctx.font = `bold 30px ${SANS}`;
    ctx.fillText(`${state.score}`, w - 28, 46);
    ctx.fillStyle = MUTED;
    ctx.font = `15px ${SANS}`;
    ctx.fillText(`LEVEL ${state.level}  •  STREAK ×${state.streak}`, w - 28, 70);

    // The clock: a bar that drains, turning ember as it runs low.
    const barW = 320;
    const barX = w / 2 - barW / 2;
    const barY = 34;
    const frac = Math.max(0, state.timeLeft / ROUND_SECONDS);
    ctx.fillStyle = '#3a2f22';
    roundRect(ctx, barX, barY, barW, 16, 8);
    ctx.fill();
    ctx.fillStyle = frac < 0.25 ? EMBER : AMBER;
    if (frac > 0) {
      roundRect(ctx, barX, barY, barW * frac, 16, 8);
      ctx.fill();
    }
    ctx.fillStyle = INK;
    ctx.font = `bold 15px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.ceil(state.timeLeft)}s`, w / 2, barY + 34);
  }

  function paintTray(state, w, h, nowSeconds) {
    const L = trayLayout(w, h);
    const shakeAge = state.timeLeft - state.shakeAt;
    const shake = state.shakeAt > 0 && shakeAge < 0.4 ? Math.sin(shakeAge * 60) * 7 * (1 - shakeAge / 0.4) : 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < state.tray.length; i += 1) {
      const t = state.tray[i];
      const r = tileRect(i, w, h);
      const selected = state.selected.includes(t.id);
      const x = r.x + shake;
      ctx.fillStyle = selected ? AMBER : TILE_BG;
      roundRect(ctx, x, r.y, r.w, r.h, 12);
      ctx.fill();
      if (selected) {
        ctx.strokeStyle = '#fff2cf';
        ctx.lineWidth = 3;
        roundRect(ctx, x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
        ctx.stroke();
      }
      ctx.fillStyle = selected ? '#241708' : TILE_INK;
      const px = fitFont(ctx, t.half, r.w - 16, 30, SANS, 'bold');
      ctx.font = `bold ${px}px ${SANS}`;
      ctx.fillText(t.half, x + r.w / 2, r.y + r.h / 2 + 1);
      // The tile's number key, small in the corner.
      ctx.fillStyle = selected ? '#6b4a12' : '#8a7a5c';
      ctx.font = `12px ${SANS}`;
      ctx.textAlign = 'left';
      ctx.fillText(String((i + 1) % 10), x + 10, r.y + 14);
      ctx.textAlign = 'center';
    }
    ctx.fillStyle = MUTED;
    ctx.font = `15px ${SANS}`;
    ctx.fillText('click two halves — or press their number keys — then FORGE', w / 2, L.y0 - 24);
    void nowSeconds;
  }

  function paintButtons(state, w, h) {
    const f = forgeRect(w, h);
    const hb = hintRect(w, h);
    const ready = state.selected.length === 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ready ? AMBER : '#4a3a26';
    roundRect(ctx, f.x, f.y, f.w, f.h, 12);
    ctx.fill();
    ctx.fillStyle = ready ? '#241708' : MUTED;
    ctx.font = `bold 22px ${SANS}`;
    ctx.fillText('⚒ FORGE', f.x + f.w / 2, f.y + f.h / 2 + 1);

    ctx.fillStyle = PANEL;
    roundRect(ctx, hb.x, hb.y, hb.w, hb.h, 12);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    roundRect(ctx, hb.x, hb.y, hb.w, hb.h, 12);
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = `bold 18px ${SANS}`;
    ctx.fillText(`💡 HINT  (−${5})`, hb.x + hb.w / 2, hb.y + hb.h / 2 + 1);
  }

  function paintMessage(state, w, h) {
    const L = trayLayout(w, h);
    const y = L.y0 + 2 * L.tileH + L.gap + 26 + 56 + 34;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = state.messageKind === 'good' ? GOOD : state.messageKind === 'bad' ? BAD : MUTED;
    ctx.font = state.messageKind === 'info' ? `17px ${SANS}` : `bold 20px ${SANS}`;
    ctx.fillText(state.message, w / 2, y);
    if (state.hint) {
      ctx.fillStyle = AMBER;
      ctx.font = `italic 17px ${SERIF}`;
      ctx.fillText(state.hint, w / 2, y + 30);
    }
  }

  function paintForged(state, w, h) {
    const y = h - 64;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = MUTED;
    ctx.font = `bold 14px ${SANS}`;
    ctx.fillText('FORGED THIS ROUND', 28, y);
    ctx.font = `bold 17px ${SANS}`;
    let x = 28;
    const shown = state.forged.slice(0, 8);
    if (shown.length === 0) {
      ctx.fillStyle = '#6f6049';
      ctx.font = `italic 16px ${SERIF}`;
      ctx.fillText('— nothing yet. Your first word is one click away. —', 28, y + 26);
      return;
    }
    for (const c of shown) {
      const label = ` ${c.word} `;
      const tw = ctx.measureText(label).width + 18;
      if (x + tw > w - 28) break;
      ctx.fillStyle = '#2e2417';
      roundRect(ctx, x, y + 10, tw, 30, 15);
      ctx.fill();
      ctx.fillStyle = GOOD;
      ctx.fillText(label, x + 9, y + 26);
      x += tw + 8;
    }
  }

  function paintTitle(w, h, best) {
    const cx = w / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = AMBER;
    ctx.font = `bold 84px ${SERIF}`;
    ctx.fillText('WORD FORGE', cx, h * 0.16);
    ctx.fillStyle = INK;
    ctx.font = `italic 26px ${SERIF}`;
    ctx.fillText('Two halves. One word. Forge them.', cx, h * 0.16 + 58);

    // The how-to panel: rules, controls and the twist, all on one screen.
    const pw = 860;
    const ph = 300;
    const px = cx - pw / 2;
    const py = h * 0.30;
    ctx.fillStyle = PANEL;
    roundRect(ctx, px, py, pw, ph, 16);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    roundRect(ctx, px, py, pw, ph, 16);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = AMBER;
    ctx.font = `bold 20px ${SANS}`;
    ctx.fillText('HOW TO PLAY', px + 32, py + 36);
    ctx.fillStyle = INK;
    ctx.font = `19px ${SANS}`;
    const rules = [
      '1.  The tray holds word halves — SUN, FLOWER, FIRE, FLY …',
      '2.  Click two halves (or press their number keys), then FORGE.',
      '3.  A real compound word scores points; a dud costs 5.',
      '4.  Forged halves vanish and fresh ones drop in. Beat the 90s clock!',
    ];
    rules.forEach((line, i) => ctx.fillText(line, px + 32, py + 72 + i * 32));

    ctx.fillStyle = '#ffd98a';
    ctx.font = `italic 19px ${SERIF}`;
    ctx.fillText('The twist: some halves fit TWO words — FIRE makes FIREFLY and', px + 32, py + 212);
    ctx.fillText('FIREWORK. Spend a half on the wrong partner and its other half is stranded.', px + 32, py + 240);

    ctx.textAlign = 'center';
    ctx.fillStyle = MUTED;
    ctx.font = `17px ${SANS}`;
    ctx.fillText('Controls: mouse to click  •  1–0 pick halves  •  Enter forge  •  H hint (−5)  •  P pause', cx, py + ph + 34);

    const b = startRect(w, h);
    ctx.fillStyle = AMBER;
    roundRect(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fill();
    ctx.fillStyle = '#241708';
    ctx.font = `bold 24px ${SANS}`;
    ctx.fillText('▶  START FORGING', cx, b.y + b.h / 2 + 1);
    ctx.fillStyle = MUTED;
    ctx.font = `16px ${SANS}`;
    ctx.fillText(best > 0 ? `Best score: ${best}` : 'Your first round — good luck, smith!', cx, b.y + b.h + 28);
  }

  function paintPaused(w, h) {
    ctx.fillStyle = 'rgba(10, 8, 5, 0.72)';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.font = `bold 54px ${SERIF}`;
    ctx.fillText('Paused', w / 2, h / 2 - 30);
    ctx.fillStyle = MUTED;
    ctx.font = `20px ${SANS}`;
    ctx.fillText('Press P or Escape to keep forging', w / 2, h / 2 + 24);
  }

  function paintOver(state, w, h, best) {
    const cx = w / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = AMBER;
    ctx.font = `bold 64px ${SERIF}`;
    ctx.fillText("Time's up!", cx, h * 0.14);
    ctx.fillStyle = INK;
    ctx.font = `italic 24px ${SERIF}`;
    ctx.fillText('The forge cools. Here is what you made:', cx, h * 0.14 + 52);

    ctx.fillStyle = INK;
    ctx.font = `bold 92px ${SANS}`;
    ctx.fillText(`${state.score}`, cx, h * 0.36);
    ctx.fillStyle = MUTED;
    ctx.font = `18px ${SANS}`;
    ctx.fillText('POINTS', cx, h * 0.36 + 62);
    if (state.newBest && state.score > 0) {
      ctx.fillStyle = AMBER;
      ctx.font = `bold 22px ${SANS}`;
      ctx.fillText('★ NEW BEST SCORE ★', cx, h * 0.36 + 96);
    } else if (best > 0) {
      ctx.fillStyle = MUTED;
      ctx.font = `18px ${SANS}`;
      ctx.fillText(`Best: ${best}`, cx, h * 0.36 + 96);
    }

    const stats = [
      `${state.forgedCount} word${state.forgedCount === 1 ? '' : 's'} forged`,
      `best streak ×${state.bestStreak}`,
      `level ${state.level} reached`,
    ];
    ctx.fillStyle = INK;
    ctx.font = `20px ${SANS}`;
    ctx.fillText(stats.join('   •   '), cx, h * 0.55);

    ctx.fillStyle = MUTED;
    ctx.font = `bold 14px ${SANS}`;
    ctx.fillText('YOUR WORDS', cx, h * 0.62);
    const words = state.forged.map((c) => c.word).slice(0, 12);
    ctx.fillStyle = GOOD;
    ctx.font = `bold 19px ${SANS}`;
    // Wrap the word list over at most two centred lines.
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line === '' ? word : `${line}  •  ${word}`;
      if (ctx.measureText(next).width > 900 && line !== '') {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line !== '') lines.push(line);
    if (words.length === 0) {
      ctx.fillStyle = '#6f6049';
      ctx.font = `italic 18px ${SERIF}`;
      ctx.fillText('No words forged — the anvil is still warm. Try again!', cx, h * 0.66);
    } else {
      lines.slice(0, 2).forEach((text, i) => ctx.fillText(text, cx, h * 0.66 + i * 30));
    }

    const b = againRect(w, h);
    ctx.fillStyle = AMBER;
    roundRect(ctx, b.x, b.y, b.w, b.h, 14);
    ctx.fill();
    ctx.fillStyle = '#241708';
    ctx.font = `bold 24px ${SANS}`;
    ctx.fillText('↻  FORGE AGAIN', cx, b.y + b.h / 2 + 1);
    ctx.fillStyle = MUTED;
    ctx.font = `16px ${SANS}`;
    ctx.fillText('or press R', cx, b.y + b.h + 26);
  }

  function draw(state, screen, best) {
    const w = canvas.width;
    const h = canvas.height;
    paintBackground(w, h);
    if (screen === SCREEN_TITLE) {
      paintTitle(w, h, best);
      return;
    }
    if (screen === SCREEN_OVER) {
      // The round-over panel carries its own score and stats; the play header
      // (with its drained clock) would only crowd it.
      paintOver(state, w, h, best);
      return;
    }
    paintHeader(state, w);
    paintTray(state, w, h, 0);
    paintButtons(state, w, h);
    paintMessage(state, w, h);
    paintForged(state, w, h);
    if (screen === SCREEN_PAUSED) paintPaused(w, h);
  }

  return { draw };
}
