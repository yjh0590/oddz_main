// 지금 화면의 만다라트를 PNG 한 장으로 그린다
function wrapText(ctx, text, max) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const last = lines.length - 1;
    const joined = lines[last] ? lines[last] + ' ' + word : word;
    if (ctx.measureText(joined).width <= max) { lines[last] = joined; continue; }
    if (lines[last]) lines.push('');
    for (const ch of word) { // 한 칸보다 긴 단어는 글자 단위로 끊는다
      if (ctx.measureText(lines.at(-1) + ch).width > max) lines.push('');
      lines[lines.length - 1] += ch;
    }
  }
  return lines;
}

async function drawPng(state, title) {
  const { family, scale } = FONTS[state.font];
  const hand = size => `700 ${Math.round(size * scale)}px ${family}`;
  try { await document.fonts.load(hand(32), title + state.goal + state.areas.join('') + state.acts.flat().join('')); } catch { /* 글꼴을 못 받으면 기본 글꼴 */ }

  const CELL = 184, GAP = 16, BLOCK = CELL * 3 + 2, PAD = 60, TOP = 200;
  const W = PAD * 2 + BLOCK * 3 + GAP * 2;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = TOP + BLOCK * 3 + GAP * 2 + 110;
  const ctx = canvas.getContext('2d');
  const color = a => getComputedStyle(document.querySelector(`.cell[data-color="${a}"]`)).getPropertyValue('--mark').trim();

  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, W, canvas.height);
  ctx.fillStyle = '#b3392b';
  ctx.fillRect(0, 0, W, 16);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1f2a2c';
  ctx.font = hand(68);
  ctx.fillText(title, W / 2, 108, W - PAD * 2);
  ctx.font = hand(30);
  ctx.fillStyle = '#5b6769';
  ctx.fillText('oddz.click', W / 2, canvas.height - 52);

  for (let b = 0; b < 9; b++) {
    const bx = PAD + (b % 3) * (BLOCK + GAP), by = TOP + Math.floor(b / 3) * (BLOCK + GAP);
    ctx.fillStyle = '#b9ccc6';
    ctx.fillRect(bx, by, BLOCK, BLOCK);
    for (let p = 0; p < 9; p++) {
      const slot = slotOf(b, p);
      const x = bx + (p % 3) * (CELL + 1), y = by + Math.floor(p / 3) * (CELL + 1);
      ctx.fillStyle = slot.type === 'goal' ? '#1f2a2c' : slot.type === 'area' ? color(slot.a) : '#fff';
      ctx.fillRect(x, y, CELL, CELL);

      const text = getValue(state, slot).trim();
      if (!text) continue;
      let size = 36, lines;
      do {
        ctx.font = hand(size -= 2);
        lines = wrapText(ctx, text, CELL - 20);
      } while (lines.length * size * scale * 1.1 > CELL - 20 && size > 18);
      ctx.fillStyle = slot.type === 'goal' ? '#fff' : slot.type === 'area' ? '#1f2a2c' : '#17357a';
      lines.forEach((line, i) => ctx.fillText(line, x + CELL / 2, y + CELL / 2 + (i - (lines.length - 1) / 2) * size * scale * 1.1));

      const count = slot.type === 'act' ? stampCount(state, `${slot.a}-${slot.i}`) : 0;
      if (count) {
        ctx.beginPath();
        ctx.arc(x + CELL - 24, y + 24, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#b3392b';
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = hand(22);
        ctx.fillText(count, x + CELL - 24, y + 25);
      }
    }
    ctx.strokeStyle = '#3d6b60';
    ctx.lineWidth = 4;
    ctx.strokeRect(bx, by, BLOCK, BLOCK);
  }
  return new Promise((resolve, reject) => canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('toBlob'))), 'image/png'));
}
