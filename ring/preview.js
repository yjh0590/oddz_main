import { engravingPaths } from './engravings.js';

export const materials = {
  gold: { label: '옐로 골드', shadow: [47, 32, 17], middle: [171, 131, 69], light: [255, 244, 199] },
  silver: { label: '실버', shadow: [43, 45, 47], middle: [150, 155, 158], light: [253, 252, 245] },
  rose: { label: '로즈 골드', shadow: [58, 35, 29], middle: [172, 113, 93], light: [255, 229, 211] },
};

const fullTurn = Math.PI * 2;
export const finishes = { polished: '유광', satin: '새틴 무광' };
const segments = 112;
const profileSteps = 40;
const profile = Array.from({ length: profileSteps }, (_, index) => {
  const angle = index * fullTurn / profileSteps;
  const curve = (value) => Math.sign(value) * Math.pow(Math.abs(value), 0.62);
  return [curve(Math.cos(angle)), curve(Math.sin(angle))];
});
const bandCanvas = document.createElement('canvas');
const bandContext = bandCanvas.getContext('2d');
const colorRamps = Object.fromEntries(Object.entries(materials).map(([name, material]) => [
  name, Array.from({ length: 256 }, (_, index) => {
    const intensity = index / 255;
    const lower = intensity < .5 ? material.shadow : material.middle;
    const upper = intensity < .5 ? material.middle : material.light;
    const mix = intensity < .5 ? intensity * 2 : (intensity - .5) * 2;
    return lower.map((value, channel) => Math.round(value + (upper[channel] - value) * mix));
  }),
]));

function ringPose(x, y, scale, tilt, roll, yaw) {
  const sinTilt = Math.sin(tilt);
  const cosTilt = Math.cos(tilt);
  const sinRoll = Math.sin(roll);
  const cosRoll = Math.cos(roll);
  const sinYaw = Math.sin(yaw);
  const cosYaw = Math.cos(yaw);

  function rotate(u, v, w) {
    const vertical = v * cosTilt - w * sinTilt;
    const depth = v * sinTilt + w * cosTilt;
    const horizontal = u * cosYaw + depth * sinYaw;
    return [horizontal * cosRoll - vertical * sinRoll, horizontal * sinRoll + vertical * cosRoll, depth * cosYaw - u * sinYaw];
  }

  return {
    rotate,
    project(u, v, w) {
      const [horizontal, vertical, depth] = rotate(u, v, w);
      return [x + scale * horizontal, y + scale * vertical, depth];
    },
  };
}

function intensityAt([x, y, z], angle, profileIndex, satin) {
  const reflectedX = 2 * z * x;
  const reflectedY = 2 * z * y;
  const reflectedZ = 2 * z * z - 1;
  const softbox = Math.exp(-(satin ? 5 : 12) * (reflectedX + .39) ** 2 - 2.5 * (reflectedY + .38) ** 2);
  const strip = Math.exp(-64 * (reflectedX - .57 + .2 * reflectedY) ** 2 - 1.5 * (reflectedY + .05) ** 2);
  const floor = .32 + .17 * reflectedZ - .12 * reflectedY;
  const brushed = .022 * Math.sin(profileIndex * 2.7) + .012 * Math.sin(profileIndex * 5.3 + 3 * angle);
  return 255 * Math.min(1, Math.max(0, satin
    ? .29 + .46 * floor + .35 * softbox + .09 * strip + brushed
    : floor + .65 * softbox + .64 * strip));
}

function drawShadow(context, x, y, width, depth, strength) {
  context.save();
  context.translate(x, y);
  context.scale(width, depth);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, `rgba(53, 38, 27, ${strength})`);
  gradient.addColorStop(0.48, `rgba(78, 58, 43, ${strength * .54})`);
  gradient.addColorStop(1, 'rgba(78, 58, 43, 0)');
  context.fillStyle = gradient;
  context.fillRect(-1, -1, 2, 2);
  context.restore();
}

function rasterizeTriangle(image, depth, ramp, a, b, c) {
  const [ax, ay, az, lightA] = a;
  const [bx, by, bz, lightB] = b;
  const [cx, cy, cz, lightC] = c;
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(area) < .0001) return;
  const left = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
  const right = Math.min(image.width - 1, Math.floor(Math.max(ax, bx, cx)));
  const top = Math.max(0, Math.floor(Math.min(ay, by, cy)));
  const bottom = Math.min(image.height - 1, Math.floor(Math.max(ay, by, cy)));
  for (let y = top; y <= bottom; y += 1) {
    for (let x = left; x <= right; x += 1) {
      const dx = x + .5 - ax;
      const dy = y + .5 - ay;
      const alongB = (dx * (cy - ay) - dy * (cx - ax)) / area;
      const alongC = ((bx - ax) * dy - (by - ay) * dx) / area;
      if (alongB < 0 || alongC < 0 || alongB + alongC > 1) continue;
      const index = y * image.width + x;
      const z = az + alongB * (bz - az) + alongC * (cz - az);
      if (z <= depth[index]) continue;
      depth[index] = z;
      const light = Math.round(lightA + alongB * (lightB - lightA) + alongC * (lightC - lightA));
      const [red, green, blue] = ramp[light];
      const pixel = index * 4;
      image.data[pixel] = red;
      image.data[pixel + 1] = green;
      image.data[pixel + 2] = blue;
      image.data[pixel + 3] = 255;
    }
  }
}

function drawRing(context, ring, pose, scale) {
  const thickness = 0.085;
  const halfWidth = ring.width * 0.068;
  const satin = ring.finish === 'satin';
  const ramp = colorRamps[ring.material];
  const vertices = Array.from({ length: segments }, (_, index) => {
    const angle = fullTurn * index / segments;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return profile.map(([radial, axial], step) => {
      const radius = 1 + radial * thickness;
      const [fromRadius, fromHeight] = profile[(step + profileSteps - 1) % profileSteps];
      const following = (step + 1) % profileSteps;
      const [toRadius, toHeight] = profile[following];
      const normalR = (toHeight - fromHeight) * halfWidth;
      const normalZ = (fromRadius - toRadius) * thickness;
      const length = Math.hypot(normalR, normalZ);
      const normal = pose.rotate(normalR * cos / length, normalR * sin / length, normalZ / length);
      return [...pose.project(radius * cos, radius * sin, axial * halfWidth), intensityAt(normal, angle, step, satin), normal[2]];
    });
  });
  let left = Infinity;
  let right = -Infinity;
  let top = Infinity;
  let bottom = vertices[0][0];
  for (const row of vertices) {
    for (const point of row) {
      left = Math.min(left, point[0]);
      right = Math.max(right, point[0]);
      top = Math.min(top, point[1]);
      if (point[1] > bottom[1]) bottom = point;
    }
  }
  drawShadow(context, bottom[0] + scale * .13, bottom[1] - scale * .025, scale * 1.25, scale * .31, .34);
  drawShadow(context, bottom[0] + scale * .06, bottom[1], scale * .54, scale * .11, .45);

  // Shade the mesh continuously across triangles to keep the reflected light free of seams.
  const resolution = Math.max(1.6, context.getTransform().a);
  const pixelWidth = Math.ceil((right - left) * resolution);
  const pixelHeight = Math.ceil((bottom[1] - top) * resolution);
  bandCanvas.width = pixelWidth;
  bandCanvas.height = pixelHeight;
  const image = bandContext.createImageData(pixelWidth, pixelHeight);
  const depth = new Float32Array(pixelWidth * pixelHeight).fill(-Infinity);
  for (const row of vertices) {
    for (const point of row) {
      point[0] = (point[0] - left) * resolution;
      point[1] = (point[1] - top) * resolution;
    }
  }
  for (let index = 0; index < segments; index += 1) {
    const row = vertices[index];
    const next = vertices[(index + 1) % segments];
    for (let step = 0; step < profileSteps; step += 1) {
      const following = (step + 1) % profileSteps;
      const a = row[step];
      const b = next[step];
      const c = next[following];
      const d = row[following];
      if (Math.max(a[4], b[4], c[4], d[4]) <= 0) continue;
      rasterizeTriangle(image, depth, ramp, a, b, c);
      rasterizeTriangle(image, depth, ramp, a, c, d);
    }
  }
  bandContext.putImageData(image, 0, 0);
  context.drawImage(bandCanvas, left, top, pixelWidth / resolution, pixelHeight / resolution);

  drawPattern(context, ring, pose, scale, thickness, halfWidth);
  if (ring.inscription.trim()) drawInscription(context, ring.inscription, pose, scale, thickness);
}

function drawPattern(context, ring, pose, scale, thickness, halfWidth) {
  const paths = engravingPaths(ring.pattern);
  if (!paths.length) return;
  context.save();
  context.lineCap = 'round';
  context.lineJoin = 'round';
  function trace(verticalOffset) {
    context.beginPath();
    for (const path of paths) {
      const points = path.map(([position, height]) => {
        const angle = Math.PI / 2 - position;
        const axial = height * .62;
        const radius = 1 + thickness * (1 - Math.abs(axial) ** (2 / .62)) ** (.62 / 2);
        const [x, y] = pose.project(radius * Math.cos(angle), radius * Math.sin(angle), -axial * halfWidth);
        const [, , facing] = pose.rotate(Math.cos(angle), Math.sin(angle), 0);
        return [x, y + verticalOffset, facing - .045];
      });
      for (let index = 1; index < points.length; index += 1) {
        const [x, y, facing] = points[index - 1];
        const [nextX, nextY, nextFacing] = points[index];
        if (facing <= 0 && nextFacing <= 0) continue;
        const edge = facing / (facing - nextFacing);
        const start = facing > 0 ? 0 : edge;
        const end = nextFacing > 0 ? 1 : edge;
        context.moveTo(x + (nextX - x) * start, y + (nextY - y) * start);
        context.lineTo(x + (nextX - x) * end, y + (nextY - y) * end);
      }
    }
  }

  const cutWidth = Math.max(.68, scale * .014);
  trace(Math.max(.35, scale * .008));
  context.lineWidth = cutWidth + .6;
  context.strokeStyle = 'rgba(253, 241, 218, 0.48)';
  context.stroke();
  trace(0);
  context.lineWidth = cutWidth;
  context.strokeStyle = ring.material === 'silver' ? 'rgba(35, 34, 36, .88)' : 'rgba(56, 28, 17, .88)';
  context.stroke();
  context.restore();
}

function drawInscription(context, inscription, pose, scale, thickness) {
  const characters = Array.from(inscription.trim());
  const size = scale * 0.11;
  const radius = 1 - thickness;
  const spacing = 0.083;
  context.save();
  context.font = `600 ${size}px "Malgun Gothic", sans-serif`;
  context.fillStyle = '#40271fb9';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  characters.forEach((character, index) => {
    const angle = Math.PI * 1.5 + (index - (characters.length - 1) / 2) * spacing;
    const [, , facing] = pose.rotate(-Math.cos(angle), -Math.sin(angle), 0);
    if (facing < .1) return;
    const [x, y] = pose.project(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    const [dx, dy] = pose.rotate(-Math.sin(angle), Math.cos(angle), 0);
    context.save();
    context.translate(x, y);
    context.rotate(Math.atan2(dy, dx));
    context.scale(Math.hypot(dx, dy), 0.72);
    context.fillText(character, 0, 0);
    context.restore();
  });
  context.restore();
}

export function renderPreview(canvas, rings, view, detailPose, orbit = { tilt: 0, yaw: 0 }) {
  const context = canvas.getContext('2d');
  const { width, height } = canvas.getBoundingClientRect();
  if (!context || width === 0 || height === 0) return;

  const isDetail = view === 'detail';
  const pixelRatio = isDetail ? 2 : Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * pixelRatio);
  const pixelHeight = Math.round(height * pixelRatio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
  context.clearRect(0, 0, width, height);

  const isPair = view === 'pair';
  const scale = isDetail ? Math.min(width * .425, height * .56)
    : Math.min(width * (isPair ? .201 : .30), height * (isPair ? .33 : .38));
  const center = height * 0.475;
  const items = isPair
    ? [
        { ring: rings.second, x: width * .706, y: center - scale * .22, size: scale * 1.02, tilt: 1.03, roll: .15 },
        { ring: rings.first, x: width * .284, y: center + scale * .17, size: scale * .95, tilt: .88, roll: -.23 },
      ]
    : [{
        ring: rings[isDetail ? 'first' : view], x: width * .5, y: center, size: scale,
        tilt: detailPose?.tilt ?? .93, roll: detailPose?.roll ?? (view === 'first' ? -.38 : .38),
      }];

  for (const item of items) {
    if (item.ring.diameter) item.size *= item.ring.diameter / (isPair ? 19 : 18);
    const { x, y, size, tilt, roll, ring } = item;
    drawRing(context, ring, ringPose(x, y, size, tilt + orbit.tilt, roll, orbit.yaw), size);
  }
}
