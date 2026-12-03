import { engravingPaths } from './engravings.js';

const palette = {
  silver: ['#695e55', '#afa59a', '#f6eee2'],
  gold: ['#74502b', '#b78245', '#f2dca3'],
  rose: ['#70473b', '#bc826b', '#f1c0a6'],
};

function path(context, points, color, width) {
  context.beginPath();
  context.moveTo(...points[0]);
  points.slice(1).forEach((point) => context.lineTo(...point));
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.stroke();
}

function box(context, x, y, width, height, radius, color) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fillStyle = color;
  context.fill();
}

function fillEllipse(context, x, y, radiusX, radiusY, color) {
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
}

function metal(context, y, depth, colors) {
  const gradient = context.createLinearGradient(0, y, 0, y + depth);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(.18, colors[2]);
  gradient.addColorStop(.49, colors[1]);
  gradient.addColorStop(.78, colors[0]);
  gradient.addColorStop(1, colors[1]);
  return gradient;
}

function drawBlank(context, ring, colors) {
  const { step, work } = ring;
  const stripHeight = 12 + ring.width * 8;
  const reaches = 590 + (ring.diameter - 16) * 12;
  const left = 680 - reaches / 1.7;
  const top = 300 - stripHeight / 2;
  if (step === 1) {
    context.beginPath();
    context.moveTo(515, 185);
    context.lineTo(814, 185);
    context.lineTo(794, 451);
    context.lineTo(708, 451);
    context.lineTo(680, 292);
    context.lineTo(629, 451);
    context.lineTo(538, 451);
    context.closePath();
    context.fillStyle = '#b27e52';
    context.fill();
    path(context, [[536, 208], [546, 431]], '#d5a479', 3);
    path(context, [[794, 208], [778, 431]], '#815333', 3);
  }
  const cut = step >= 2 || (step === 1 && work === 6);
  const end = cut ? 677 : 793;
  context.save();
  context.shadowColor = '#17100ae0';
  context.shadowBlur = 9;
  context.shadowOffsetX = 2;
  context.shadowOffsetY = 5;
  const finish = metal(context, top, stripHeight, colors);
  box(context, left, top, end - left, stripHeight, step === 2 && work === 4 ? 5 : 2, finish);
  if (cut && step === 1) box(context, 702, top + 8, 89, stripHeight, 3, finish);
  context.restore();
  path(context, [[left + 3, top + 1], [end - 3, top + 1]], '#fff0cb73', 1.5);
  if (step === 0 && work || step === 1 && !cut) {
    path(context, [[680, top + 1], [680, top + stripHeight - 1]], '#604337', 1.5 + work * 1.1);
  }

  if (step === 0) {
    for (let index = 0; index < 4; index += 1) {
      const x = 208 + 53 * index;
      const y = 207 + 16 * Math.sin(index);
      context.beginPath();
      context.ellipse(x, y, 26 + index * 2, 20 + index, -.36, 0, Math.PI * 2);
      context.strokeStyle = index === 2 ? '#e5c699' : '#bbb3a7';
      context.lineWidth = 5;
      context.stroke();
    }
  }
}

function drawBlock(context) {
  box(context, 257, 160, 485, 307, 19, '#332521a0');
  box(context, 258, 145, 480, 299, 15, '#b3a496');
  box(context, 264, 151, 467, 276, 12, '#c9bcae');
  for (let index = 0; index < 85; index += 1) {
    fillEllipse(context, 277 + index * 109 % 436, 164 + index * 31 % 251, 1 + index % 3, 1, '#72625466');
  }
}

function drawMandrel(context) {
  context.beginPath();
  context.moveTo(225, 284);
  context.lineTo(781, 258);
  context.lineTo(799, 335);
  context.lineTo(219, 314);
  context.closePath();
  context.fillStyle = metal(context, 258, 77, palette.silver);
  context.fill();
  for (let x = 280; x <= 750; x += 23) {
    const taper = (x - 220) * .068;
    path(context, [[x, 291 - taper / 2], [x + 2, 309 + taper / 2]], '#6d6259', 1.5);
  }
}

function drawBand(context, x, y, ring, colors) {
  const { step, work } = ring;
  const curve = step === 3 ? work / 4 : 1;
  const gap = step === 3 ? 5.5 - 5.4 * curve : (step < 5 || step === 5 && work < 4 ? .1 : 0);
  const radius = 143 + (ring.diameter - 16) * 6;
  const height = 110 + (ring.diameter - 16) * 4;
  const width = 11 + ring.width * 5;
  const mandrel = step === 7;
  const from = -Math.PI / 2 + gap / 2;
  const to = Math.PI * 1.5 - gap / 2;
  const centerY = y - (step === 3 ? (1 - curve) * 110 : 0);

  context.save();
  context.translate(x, centerY + 9);
  context.beginPath();
  context.ellipse(0, 0, mandrel ? radius * .5 : radius, height, 0, from, to);
  context.lineWidth = width + 7;
  context.lineCap = 'round';
  context.strokeStyle = '#281c1970';
  context.stroke();
  context.restore();

  context.beginPath();
  context.ellipse(x, centerY, mandrel ? radius * .5 : radius, height, 0, from, to);
  context.lineWidth = width;
  context.lineCap = step === 3 ? 'butt' : 'round';
  const heated = step === 5 && work > 0 && work < 4;
  context.strokeStyle = heated ? metal(context, y - height, height * 2, ['#7a3325', '#ac654c', '#fbc194'])
    : metal(context, y - height, height * 2, colors);
  context.stroke();
  const polished = step === 10 && ring.finish !== 'satin' && work > 0;
  context.lineWidth = polished ? 1.4 + work : 1.5;
  context.strokeStyle = polished ? '#fff7e5ad' : '#fff2dc40';
  context.stroke();
  if (step > 4 && step < 9 && (step !== 8 || !work)) {
    path(context, [[x, centerY - height - width * .38], [x, centerY - height + width * .38]], '#554238', 3);
  }
}

function drawBath(context, x, label, color) {
  fillEllipse(context, x + 6, 318, 125, 95, '#291e18a0');
  fillEllipse(context, x, 303, 124, 93, '#d4c5b4');
  fillEllipse(context, x, 303, 109, 78, '#8f8173');
  fillEllipse(context, x, 311, 104, 70, color);
  context.fillStyle = '#fff5e9';
  context.textAlign = 'center';
  context.font = 'bold 18px "Malgun Gothic", sans-serif';
  context.fillText(label, x, 432);
}

function drawTool(context, step, x, y, work, finish) {
  const [dark, mid, light] = palette.silver;
  context.save();
  context.translate(x, y);
  context.shadowColor = '#160f0b8c';
  context.shadowBlur = 6;
  context.shadowOffsetY = 3;
  const shade = metal(context, -24, 48, [dark, mid, light]);
  switch (step) {
    case 0:
      box(context, -225, -52, 314, 19, 4, shade);
      path(context, [[-214, -40], [-214, 27], [-188, 27]], '#dad0c3', 12);
      path(context, [[-8, -42], [-8, 27], [-34, 27]], '#b7ada1', 12);
      box(context, -33, -66, 66, 31, 6, '#413c37');
      for (let index = 1; index < 13; index += 1) path(context, [[-218 + index * 14, -52], [-218 + index * 14, -45]], '#6d6359', 1.7);
      break;
    case 1:
      path(context, [[0, -92], [0, 94]], '#e9dbca', 3);
      path(context, [[0, -92], [94, -91], [113, -70], [113, 65], [87, 94], [0, 94]], '#312e2a', 12);
      path(context, [[0, -95], [91, -94], [110, -70], [110, 64], [86, 91], [0, 91]], '#9b9185', 4);
      box(context, -9, 91, 23, 68, 7, '#543827');
      break;
    case 2:
    case 8:
      context.rotate(-.3);
      if (step === 8 && work > 0) {
        box(context, -35, -23, 136, 49, 5, '#51453e');
        for (let index = 0; index < 32; index += 1) fillEllipse(context, -27 + index * 37 % 121, -17 + index * 11 % 35, 1.3, 1.2, '#d7c0a2');
      } else {
        box(context, -25, -11, 174, 23, 5, shade);
        for (let index = 0; index < 31; index += 1) path(context, [[index * 5 - 20, -8], [index * 5 - 24, 8]], '#645953', 1);
        box(context, 141, -14, 72, 29, 8, '#754e38');
      }
      break;
    case 3:
    case 6:
      path(context, [[0, 0], [42, -27], [99, -34], [164, -79]], '#c9c0b4', 7);
      path(context, [[0, 16], [41, 24], [99, -34], [183, -24]], '#a49a8e', 7);
      fillEllipse(context, 99, -34, 9, 9, '#554b44');
      break;
    case 4:
      if (work === 0) {
        path(context, [[4, -2], [68, -44], [166, -100]], '#8c6142', 10);
        path(context, [[2, 0], [37, -21]], '#e7c89a', 8);
      } else {
        path(context, [[0, 0], [177, -84]], '#ddd5ca', 4);
        box(context, -8, -3, 12, 8, 1, '#efdec7');
      }
      break;
    case 5:
      context.rotate(-.39);
      box(context, 35, -14, 65, 30, 10, shade);
      box(context, 86, -24, 86, 51, 10, '#4d4c4d');
      box(context, 136, 18, 45, 77, 10, '#754e39');
      if (work < 4) {
        context.beginPath();
        context.moveTo(39, -10);
        context.quadraticCurveTo(17, -12, -24, 0);
        context.quadraticCurveTo(18, 16, 39, 10);
        context.fillStyle = '#b1d5e6';
        context.fill();
        path(context, [[39, 0], [1, 0]], '#fff2d8', 4);
      }
      break;
    case 7:
      context.rotate(-.52);
      box(context, 0, -16, 179, 26, 9, '#aa7c55');
      box(context, -36, -88, 78, 101, 12, '#dfc6a0');
      box(context, -40, -87, 85, 18, 6, '#f0dec2');
      box(context, -40, -2, 85, 18, 6, '#baa486');
      break;
    case 9:
      context.rotate(-.52);
      box(context, 6, -19, 142, 39, 14, '#37312f');
      path(context, [[-9, 0], [22, 0]], light, 7);
      box(context, 119, -13, 13, 27, 4, '#8d6454');
      break;
    case 10:
      if (finish === 'satin') {
        context.rotate(-.35);
        box(context, -25, -9, 125, 50, 9, '#55473d');
        box(context, -25, -19, 125, 47, 9, '#856f5c');
        for (let index = 0; index < 46; index += 1) {
          fillEllipse(context, -19 + index * 19 % 111, -14 + index * 13 % 38, 1.7, 1, '#e6ccb088');
        }
        break;
      }
      fillEllipse(context, 127, -42, 94, 31, '#4d3a35');
      box(context, 53, -92, 140, 66, 19, '#6e5145');
      fillEllipse(context, 34, -39, 48, 43, '#d1c3a8');
      fillEllipse(context, 27, -37, 36, 36, '#eee2c9');
      fillEllipse(context, 26, -37, 9, 9, '#8f7b67');
      break;
  }
  context.restore();
}

export function drawBench(canvas, ring, points, pointer) {
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const context = canvas.getContext('2d');
  context.setTransform(canvas.width / 1000, 0, 0, canvas.height / 600, 0, 0);
  context.clearRect(0, 0, 1000, 600);

  const { step, work } = ring;
  const colors = palette[ring.material];
  if (step < 3 || step === 3 && !work) {
    if (step === 3) drawMandrel(context);
    drawBlank(context, ring, colors);
  } else if (step === 6) {
    drawBath(context, 300, '물', '#6b8583');
    drawBath(context, 700, '산세', '#947f68');
    context.save();
    const position = [500, 300, 700, 300][work];
    context.translate(position, work === 0 ? 180 : 305);
    context.scale(.52, .48);
    drawBand(context, 0, 0, ring, colors);
    context.restore();
  } else {
    if (step === 4 || step === 5) drawBlock(context);
    if (step === 3 || step === 7) drawMandrel(context);
    drawBand(context, 500, 305, ring, colors);
    const hasPattern = Boolean(ring.pattern && ring.pattern !== 'none');
    if (hasPattern && step >= 9) {
      const paths = engravingPaths(ring.pattern);
      const visible = step > 9 ? paths.length : Math.round(paths.length * Math.min(3, work) / 3);
      const radius = 143 + (ring.diameter - 16) * 6;
      const height = 110 + (ring.diameter - 16) * 4;
      for (const line of paths.slice(0, visible)) {
        const positions = line.map(([angle, offset]) => [500 + radius * Math.sin(angle), 305 + height * Math.cos(angle) + offset * 12]);
        path(context, positions, '#fbedd083', 3.8);
        path(context, positions, '#3f302b', 2);
      }
    }
    if (step >= 9 && (step > 9 || work >= (hasPattern ? 4 : 1))) {
      context.font = 'bold 17px "Malgun Gothic", sans-serif';
      context.textAlign = 'center';
      context.fillStyle = '#59413a';
      context.fillText(ring.inscription, 500, 320, 195);
    }
  }

  const next = points[Math.min(work, points.length - 1)];
  const [x, y] = pointer ?? (work === points.length ? [next[0] + .08, next[1] - .10] : next);
  drawTool(context, step, x * 1000, y * 600, work, ring.finish);
}
