(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const VOID = '#070713';
  const WHITE = '#fff0fa';
  const HUES = [
    ['#ff578e', '#63ebde', '#542044'],
    ['#ffc375', '#fb6582', '#64304a'],
    ['#c29bff', '#50f5e4', '#393461'],
    ['#ff889e', '#ffcf8d', '#542745'],
    ['#a4acff', '#f768ab', '#28234c'],
    ['#ff8548', '#ffd05b', '#58313c'],
    ['#b5e995', '#68dba9', '#45666b'],
    ['#5df7ff', '#8298ff', '#233451'],
    ['#fa53b7', '#55e1ce', '#334662'],
    ['#ff4d69', '#ffd278', '#33152d'],
  ];
  const FRAMES = [
    { x: 1.86, y: 1.86, crown: 187, shadow: 136 },
    { x: 1.81, y: 2.22, crown: 160, shadow: 146 },
    { x: 1.77, y: 1.64, crown: 266, shadow: 113 },
    { x: 1.84, y: 1.81, crown: 220, shadow: 128 },
    { x: 1.84, y: 1.66, crown: 272, shadow: 137 },
    { x: 1.82, y: 1.88, crown: 201, shadow: 149 },
    { x: 1.85, y: 2.20, crown: 174, shadow: 144 },
    { x: 1.78, y: 1.67, crown: 243, shadow: 131 },
    { x: 1.63, y: 2.06, crown: 181, shadow: 159 },
    { x: 1.84, y: 1.80, crown: 239, shadow: 152 },
  ];
  const PATTERNS = {
    anchorSlam: 'anchor', chainSweep: 'chain', crossfire: 'fan', highNoon: 'beam',
    mirrorStep: 'mirror', glassRain: 'glass', gravityPalm: 'vortex', shockwave: 'wave',
    laserGrid: 'grid', corePulse: 'pulse', charge: 'rush', leap: 'jump',
    sweep: 'cleave', burst: 'implosion',
    anchorHook: 'hook', abyssFlood: 'flood', ricochet: 'rebound', railSalvo: 'salvo',
    prismCross: 'prism', mirrorEcho: 'echo', orbitWell: 'well', skyAxe: 'meteor',
    nullLattice: 'lattice', eventHorizon: 'horizon',
    furnaceJet: 'forge', slagCrater: 'slag', boneWheel: 'wheel', bonePincer: 'pincer',
    phaseArc: 'fork', relayZap: 'relay', trenchBreach: 'breach', pressureWake: 'wake',
    umbraCage: 'umbra', eclipseScythe: 'scythe',
    undertowGrasp: 'undertow', deadManCurve: 'reaper', reflectiveTwin: 'twins',
    weightlessSeal: 'weightless', kernelCollapse: 'kernel', moltenSpine: 'spine',
    marrowVault: 'marrow', forkedBarrage: 'barrage', currentSink: 'sink', eclipseCrown: 'crown',
  };
  const STAGED = new Set(['glass', 'grid', 'lattice', 'flood', 'echo', 'well', 'meteor', 'slag', 'relay', 'breach', 'umbra', 'undertow', 'weightless', 'kernel', 'spine', 'marrow', 'sink', 'crown']);
  const COLUMNS = new Set(['glass', 'grid', 'lattice', 'relay', 'umbra', 'kernel', 'crown']);
  const VOLLEYS = new Set(['hook', 'rebound', 'salvo', 'horizon', 'forge', 'wake', 'scythe', 'reaper', 'barrage']);

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const smooth = (value) => value * value * (3 - 2 * value);

  function poly(ctx, points, fill, stroke, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    paint(ctx, fill, stroke, weight);
  }

  function paint(ctx, fill, stroke, weight = 1) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke, weight) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    paint(ctx, fill, stroke, weight);
  }

  function segment(ctx, x0, y0, x1, y1, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  function grad(ctx, y0, y1, light, dark = VOID) {
    const gradient = ctx.createLinearGradient(0, y0, 0, y1);
    gradient.addColorStop(0, light);
    gradient.addColorStop(1, dark);
    return gradient;
  }

  function light(ctx, x, y, radius, color, level = 0.5) {
    if (radius <= 0) return;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha *= level;
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function eye(ctx, x, y, width, height, color, pupil = 0) {
    const iris = Math.max(height, 1);
    ellipse(ctx, x, y, width, iris, '#210d2a', color, 1.4);
    ellipse(ctx, x + pupil, y, Math.max(iris * 0.57, 0.6), iris * 0.82, color);
    ellipse(ctx, x + pupil, y, Math.max(iris * 0.22, 0.35), iris * 0.64, VOID);
    ellipse(ctx, x + pupil - iris * 0.2, y - iris * 0.3, Math.max(0.55, iris * 0.12), Math.max(0.55, iris * 0.13), WHITE);
  }

  function ritual(ctx, radius, phase, color, dots = 12) {
    ctx.save();
    ctx.rotate(phase);
    ellipse(ctx, 0, 0, radius, radius, null, color + '95', 0.85);
    ellipse(ctx, 0, 0, radius - 4, radius - 4, null, color + '4f', 0.75);
    for (let i = 0; i < dots; i++) {
      const angle = TAU * i / dots;
      const x = Math.cos(angle);
      const y = Math.sin(angle);
      const outer = radius + (i % 3 === 0 ? 9 : 5);
      segment(ctx, x * (radius - 4), y * (radius - 4), x * outer, y * outer, color, i % 3 === 0 ? 1.3 : 0.65);
    }
    ctx.restore();
  }

  function arc(ctx, x, y, rx, ry, start, end, color, weight = 1, tilt = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), tilt, start, end);
    paint(ctx, null, color, weight);
  }

  function diamond(ctx, x, y, w, h, fill, stroke) {
    poly(ctx, [[x, y - h], [x + w, y], [x, y + h], [x - w, y]], fill, stroke, 1.2);
  }

  function fracture(ctx, x, y, distance, height, color, index = 0) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let i = 1; i <= 6; i++) {
      const drift = Math.sin(i * 2.54 + index * 3.14) * distance * 0.11;
      ctx.lineTo(x + distance * i / 6 + drift, y + height * i / 6 + Math.sin(i * 2.1 + index) * 8);
    }
    paint(ctx, null, color, 1.45);
  }

  const abyss = window.NeonAbyssArt?.({ poly, ellipse, segment, paint, grad, light, arc, eye, diamond, fracture, ritual });

  function sequence(ctx, cue, { ground, stage, time, reduced }) {
    const [primary, secondary] = HUES[stage] || HUES[0];
    const progress = 1 - clamp(cue.life / cue.duration, 0, 1);
    const rise = smooth(clamp(progress / 0.19, 0, 1));
    const fade = 1 - smooth(clamp((progress - 0.3) / 0.7, 0, 1));
    const intensity = cue.kind === 'cast' ? 0.34 : 0.78;
    const origin = cue.x;
    ctx.save();
    ctx.globalAlpha *= rise * fade * intensity * (reduced ? 0.48 : 1);
    ctx.translate(origin, ground);
    if (cue.kind === 'counter') {
      for (const side of [-1, 1]) {
        const x = side * (86 + progress * 64);
        arc(ctx, x, -54, 61, 38 + progress * 29, -1.8, 1.49, side === -1 ? primary : secondary, 2.35, side * 0.45);
        diamond(ctx, x * 1.19, -77 + progress * 24, 10, 22, primary + '4a', secondary);
      }
      ellipse(ctx, 0, 3, 110 + progress * 91, 9, primary + '29', secondary + '82', 1.15);
      ctx.restore();
      return;
    }
    if (cue.kind === 'collapse') {
      const size = 81 + progress * 197;
      light(ctx, 0, -104, size * 1.41, primary, 0.55);
      const count = reduced ? 7 : 15;
      for (let i = 0; i < count; i++) {
        const a = i * 2.399 + stage * 0.81;
        const x = Math.cos(a) * size * (0.53 + (i % 4) * 0.15);
        const y = -103 + Math.sin(a) * size * 0.58;
        const width = (1 - progress * 0.7) * (11 + i % 5 * 4);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + progress * 1.1);
        poly(ctx, [[-width, 2], [-width * 0.15, -width * 1.81], [width * 0.8, 0], [width * 0.18, width]], primary + '65', i % 2 ? secondary : WHITE, 1.35);
        ctx.restore();
      }
      for (let i = 0; i < 3; i++) {
        const radius = size + i * 21;
        arc(ctx, 0, 9 + i * 8, radius, 8 + i * 7, 0, TAU, i % 2 ? primary : secondary, 2.7 - i * 0.38);
      }
      ctx.restore();
      return;
    }
    if (cue.kind === 'cast') {
      const castColor = cue.color || primary;
      for (const target of cue.targets || []) {
        const shift = target - origin;
        ellipse(ctx, shift, 3, 37 + progress * 39, 4 + progress * 3, castColor + '43');
        light(ctx, shift, 5, 77, castColor, 0.22);
      }
      const radius = (cue.attackKind === 'eventHorizon' ? 85 : 58) + progress * 106;
      arc(ctx, 0, -9, radius, 12, 0.12, Math.PI - 0.12, castColor, 1.4);
      ctx.restore();
      return;
    }
    const overdrive = cue.kind === 'overdrive';
    const speed = 0.28 + progress * 0.82;
    const radius = (overdrive ? 229 : 179) * speed;
    light(ctx, 0, -68, 260, primary, 0.32);
    ellipse(ctx, 0, 1, 113 + radius, 11 + progress * 7, primary + '38');
    if (overdrive) {
      for (let i = 0; i < 3; i++) {
        const ring = radius * (0.63 + i * 0.31);
        arc(ctx, 0, -13 - 19 * i, ring, 6 + radius * 0.07 + i * 11, 0.15, TAU - 0.24, i % 2 ? primary : secondary, 1.4 + i * 0.38, (i - 1) * 0.06);
      }
      for (const side of [-1, 1]) fracture(ctx, side * radius * 0.53, -7, side * radius * 0.38, -92 - progress * 54, secondary + 'b3', side * 1.7 + time);
    }
    if (stage >= 5 && abyss) {
      abyss.sequence(ctx, stage, { primary, secondary, radius, speed, progress, time });
    } else if (stage === 0) {
      for (let i = 0; i < 4; i++) {
        const r = radius + 12 + i * 23;
        arc(ctx, 0, -5 + i * 4, r, r * 0.15, Math.PI * 0.06, Math.PI * 0.94, i % 2 ? secondary : primary, 1.8);
        arc(ctx, 0, -12 - i * 12, r * 0.92, r * 0.54, Math.PI * 1.12, Math.PI * 1.88, primary + '84', 1.4);
        for (const side of [-1, 1]) {
          const x = side * (113 + i * 26) * speed;
          const lift = 64 + Math.sin(time * 2.2 + i) * 14 + i * 10;
          fracture(ctx, x, 1, side * (35 + i * 5), -lift, secondary + 'cc', i);
        }
      }
    } else if (stage === 1) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 7; i++) {
          const x = side * (i + 2) * radius * 0.23;
          const y = -10 + i * 1.3;
          segment(ctx, x * 0.76, y, x, y - 5, i % 2 ? primary : secondary, 2 + fade);
          diamond(ctx, x, -43 - (7 - i) * 12 * speed, 5, 11, primary + '91', secondary);
        }
        fracture(ctx, 0, -4, side * radius * 1.8, 7, secondary, side);
      }
    } else if (stage === 2) {
      for (let i = 0; i < 9; i++) {
        const angle = i * TAU / 9 + progress * 0.8;
        const x = Math.cos(angle) * (radius + 66);
        const y = -128 + Math.sin(angle) * (radius * 0.7 + 47);
        poly(ctx, [[x, y - 22], [x + 14, y + 8], [x - 9, y + 17]], primary + '39', i % 2 ? primary : secondary, 1.55);
        segment(ctx, x, y - 22, x + 3, y + 3, WHITE + '95', 0.9);
      }
      arc(ctx, 0, -139, radius + 62, radius * 0.56 + 21, 0.07, TAU - 0.23, secondary, 1.4, -0.21);
    } else if (stage === 3) {
      for (let i = 0; i < 4; i++) {
        const y = -21 - (i + 1) * 31 - progress * 39;
        const ring = radius * (1.15 - i * 0.18) + 32;
        arc(ctx, 0, y, ring, 10 + ring * 0.11, 0, TAU, i % 2 ? secondary : primary, 1.6);
        if (i < 3) segment(ctx, ring * 0.9, y, ring * 0.79, y - 32, WHITE + '7a', 1);
      }
      segment(ctx, 0, -20, 0, -262, secondary + '5c', 1.4);
    } else {
      const aperture = radius * 0.77 + 28;
      ctx.translate(0, -169);
      ellipse(ctx, 0, 0, aperture, aperture * 0.72, '#080413ad', primary + 'b5', 1.35);
      for (let i = 0; i < 3; i++) {
        arc(ctx, 0, 0, aperture + 24 * i, aperture * (0.32 + 0.11 * i), 0.17, TAU - 0.1, i % 2 ? secondary : primary, 1.45, 0.31 * (i - 1));
      }
      for (let i = 0; i < 12; i++) {
        const a = i * TAU / 12 + progress * 0.17;
        const x = Math.cos(a) * (aperture + 28);
        const y = Math.sin(a) * (aperture * 0.73 + 18);
        segment(ctx, x, y, x * 1.25, y * 1.28, i % 2 ? primary : secondary, 1.55);
      }
    }
    ctx.restore();
  }

  function tentacle(ctx, x, y, reach, rise, bend, width, skin, rim, veins) {
    const midX = x + reach * 0.54;
    const midY = y + 42 + bend;
    const endX = x + reach;
    const endY = y + rise;
    ctx.beginPath();
    ctx.moveTo(x - width * 0.43, y);
    ctx.bezierCurveTo(x - width * 0.28, y + 57, midX - width, midY + 35, endX, endY);
    ctx.bezierCurveTo(endX - reach * 0.22, endY + 36, midX + width, midY - 3, x + width * 0.57, y - 6);
    ctx.closePath();
    paint(ctx, skin, rim, 1.8);
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.bezierCurveTo(x + reach * 0.16, y + 38, midX, midY + 20, endX - reach * 0.11, endY + 13);
    paint(ctx, null, veins + 'b3', 1.1);
    for (let i = 0; i < 4; i++) {
      const f = 0.13 + i * 0.12;
      ellipse(ctx, x + reach * f * f, y + f * 77, width * (0.15 - i * 0.016), 2, VOID, veins + 'b0', 0.9);
    }
  }

  function kraken(ctx, frame) {
    const { time, peak, push, primary, secondary, shell, action, pattern } = frame;
    const hood = grad(ctx, -182, -58, shell);
    const flesh = grad(ctx, -140, -9, '#53243e', '#170e29');
    for (let i = 0; i < 6; i++) {
      const sway = Math.sin(time * 2.7 + i * 1.12) * 11;
      const spread = i < 3 ? -1 : 1;
      const extended = pattern === 'chainSweep' || pattern === 'anchorHook';
      const length = 49 + (i % 3) * 17 + (spread > 0 ? push * 24 + peak * (extended ? 49 : 16) : 0);
      const tighten = (pattern === 'anchorSlam' || pattern === 'anchorHook') && i === 5 ? peak * 82 : 0;
      tentacle(ctx, (i - 2.5) * 17, -77 + (i % 3) * 2, spread * length, 51 + (i % 3) * 7 + sway - tighten, 6 + sway * 0.47, 20 - (i % 3) * 2, flesh, primary + 'aa', i % 2 ? secondary : primary);
    }
    ctx.beginPath();
    ctx.moveTo(-66, -96);
    ctx.bezierCurveTo(-72, -151, -35, -199, 2, -184);
    ctx.bezierCurveTo(38, -188, 72, -156, 76, -102);
    ctx.quadraticCurveTo(53, -70, 17, -63);
    ctx.quadraticCurveTo(-20, -63, -66, -96);
    ctx.closePath();
    paint(ctx, hood, primary, 2.4);
    ctx.beginPath();
    ctx.moveTo(-54, -110);
    ctx.bezierCurveTo(-44, -161, -6, -178, 14, -169);
    ctx.bezierCurveTo(46, -164, 62, -135, 65, -106);
    ctx.quadraticCurveTo(24, -127, -6, -108);
    paint(ctx, null, secondary + 'bd', 1.6);
    poly(ctx, [[-32, -174], [-13, -182], [16, -183], [9, -172], [3, -148], [-5, -135], [-4, -161]], '#130b25', primary + 'a1');
    light(ctx, 13, -110, 79, primary, 0.12 + peak * 0.17);
    for (let i = 0; i < 5; i++) {
      const x = -42 + i * 23;
      const y = -102 - (2 - Math.abs(i - 2)) * 7;
      const blink = clamp(0.85 + Math.sin(time * 2.1 + i) * 0.4, 0.35, 1);
      eye(ctx, x, y, i === 2 ? 17 : 11, (i === 2 ? 6.7 : 4.6) * blink + peak * 3, i % 2 ? secondary : primary, 1.5);
    }
    ctx.beginPath();
    ctx.moveTo(-32, -86);
    ctx.quadraticCurveTo(6, -63 + peak * 12, 43, -86);
    ctx.quadraticCurveTo(8, -69, -32, -86);
    paint(ctx, VOID, primary, 1.2);
    for (let i = 0; i < 8; i++) {
      const x = -23 + i * 7.8;
      const y = -82 + (3.5 - Math.abs(i - 3.5)) * 1.2;
      poly(ctx, [[x, y], [x + 4, y + 1], [x + 1, y + 6 + peak * 3]], '#c4adc2');
    }
    if (action === 'windup') {
      const x = 45 + peak * 37;
      const y = -28 - peak * 50;
      light(ctx, x, y, 44, secondary, 0.48);
      ellipse(ctx, x, y, 7 + peak * 6, 4 + peak * 4, '#18253b', secondary, 1.6);
    }
  }

  function worm(ctx, frame) {
    const { time, peak, push, primary, secondary, shell, pattern } = frame;
    for (let i = 8; i >= 0; i--) {
      const f = i / 8;
      const x = 13 - i * (14 + push * 2.5);
      const y = -70 + f * 37 + Math.sin(time * 4.2 - i * 0.72) * (3 + f * 10);
      const size = 27 - f * 13;
      const foot = x - 17 - f * 5;
      poly(ctx, [[x - size * 0.42, y], [x - size - 8, y + 21], [foot - 9, -2], [foot + 4, -6], [x - 6, y + 15]], '#2a182b', primary + '9a', 1.2);
      poly(ctx, [[x + 3, y - size], [x - size * 0.25, y - size - 13], [x - size - 3, y - size * 0.24], [x - size, y + 13], [x + 8, y + size * 0.85], [x + size, y + 3]], grad(ctx, y - size, y + size, shell), primary + 'b6', 1.65);
      segment(ctx, x - 8, y - size + 4, x - size + 6, y + 7, secondary + 'aa', 1.6);
      if (i % 2 === 0) eye(ctx, x - 3, y + 1, 6.6, 3.3, secondary, 0);
    }
    ctx.save();
    ctx.translate(33 + push * 23, -86 - peak * 10 + Math.sin(time * 4) * 3);
    ctx.rotate(-0.17 - peak * 0.13);
    const rx = 43 + peak * 9;
    const ry = 43 + peak * (pattern === 'highNoon' || pattern === 'railSalvo' ? -14 : 12);
    ellipse(ctx, 0, 0, rx + 8, ry + 7, grad(ctx, -55, 50, '#77434d'), primary, 2.75);
    ellipse(ctx, 4, 0, rx - 7, ry - 8, '#0d0a15', secondary, 2);
    ellipse(ctx, 7, 0, rx - 13, ry - 14, '#261026', primary + 'b6', 1.3);
    light(ctx, 13, 1, 37, secondary, peak * 0.49 + 0.15);
    for (let i = 0; i < 14; i++) {
      const a = TAU * i / 14;
      const vx = Math.cos(a);
      const vy = Math.sin(a);
      const len = i % 2 ? 14 : 21;
      poly(ctx, [[4 + vx * (rx - 7) - vy * 4, vy * (ry - 8) + vx * 4], [4 + vx * (rx - 8) + vy * 4, vy * (ry - 8) - vx * 4], [8 + vx * (rx - 8 - len), vy * (ry - 8 - len)]], i % 3 ? '#efc4ad' : primary, '#87465b', 0.85);
    }
    const split = 18 + peak * 16;
    poly(ctx, [[-30, -22], [-45, -42], [-21, -63], [22, -62], [53, -35 - peak * 13], [68, -split], [45, -35], [18, -45], [-16, -39]], '#3a243b', primary, 1.9);
    poly(ctx, [[-21, 31], [11, 45], [34, 42], [59, split + 3], [48, 52], [16, 60], [-34, 44]], '#34213b', secondary, 1.5);
    eye(ctx, -24, -42, 8, 4, secondary, 1);
    eye(ctx, -11, -48, 6, 3, primary, 0);
    ctx.restore();
  }

  function mirror(ctx, frame) {
    const { time, peak, push, primary, secondary, shell, phase, pattern } = frame;
    const y = -117 + Math.sin(time * 2.9) * 8;
    ctx.save();
    ctx.translate(0, y);
    light(ctx, 0, 0, 140, secondary, 0.16 + peak * 0.14);
    for (let i = 0; i < 6; i++) {
      const throwShards = pattern === 'glassRain' || pattern === 'prismCross';
      const a = (i / 6) * TAU + Math.sin(time * 1.32) * 0.12 + (throwShards ? peak * 0.8 : 0);
      const lift = Math.sin(time * 2.6 + i) * 8;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(48 + lift + peak * 19, 0);
      poly(ctx, [[-6, -12], [23, -31], [63 + (i % 2) * 11 + push * 27, -9], [45, 16], [16, 24], [-8, 9]], grad(ctx, -35, 20, '#3c3a69', '#171d3b'), primary, 1.55);
      poly(ctx, [[-4, -10], [22, -29], [24, -9], [14, 13]], primary + '62');
      poly(ctx, [[24, -8], [63 + (i % 2) * 11 + push * 27, -9], [44, 14], [17, 21]], '#304c66', secondary + '9a');
      segment(ctx, 18, -2, 46, -6, WHITE + 'bf', 1.2);
      if (i % 2 === 0) eye(ctx, 30, 1, 8, 4.3 + peak * 1.6, secondary, 0);
      ctx.restore();
    }
    poly(ctx, [[-64, -5], [-42, -38], [-3, -49], [39, -42], [64, -1], [41, 37], [1, 47], [-38, 36]], grad(ctx, -47, 44, shell), secondary, 2.2);
    poly(ctx, [[-64, -7], [-40, -37], [-2, -48], [37, -43], [7, -23], [-30, -18]], '#645886', primary, 1.1);
    poly(ctx, [[-60, -1], [-40, -21], [2, -25], [42, -20], [62, 0], [31, 20], [4, 28], [-34, 20]], '#100d25', primary, 2.3);
    light(ctx, 4, 2, 44, primary, 0.54);
    eye(ctx, 4, 1, 42, 16 + peak * 7, secondary, 4 + push * 8);
    segment(ctx, -35, 0, -21, -3, WHITE, 1.1);
    segment(ctx, 26, -7, 41, -3, WHITE, 1.1);
    if (phase > 1 || peak > 0.3) {
      ritual(ctx, 67, -time * 0.9, primary, 12);
    }
    ctx.restore();
  }

  function cocoon(ctx, frame) {
    const { time, peak, push, primary, secondary, phase, shell, pattern } = frame;
    const y = -102 + Math.sin(time * 3.16) * 6;
    const aperture = 17 + peak * (pattern === 'orbitWell' ? 68 : 48) + push * 35;
    ctx.save();
    ctx.translate(0, y);
    light(ctx, 0, -1, 155, primary, 0.17 + peak * 0.25);
    ctx.save();
    ctx.scale(1.3, 0.88);
    ritual(ctx, 70, time * 0.24, secondary, 15);
    if (phase > 1 || peak > 0.2) ritual(ctx, 80, -time * 0.56, primary, 12);
    ctx.restore();
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.scale(side, 1);
      const sway = Math.sin(time * 2.7 + side) * 10;
      poly(ctx, [[6, -87], [28, -66], [51 + aperture, -42], [31 + aperture, -2], [71 + aperture * 0.43, 49 + sway], [38, 30], [22, 61], [17, 11]], grad(ctx, -80, 61, '#652f50', '#1a1030'), secondary + 'bc', 1.65);
      poly(ctx, [[27, -64], [45 + aperture, -42], [31 + aperture, -13], [36, 10], [22, 24], [16, -10]], primary + '29', primary + '86', 1.15);
      segment(ctx, 42, -37, 32 + aperture, -40, WHITE + 'ad', 1.15);
      for (let i = 0; i < 3; i++) {
        const x = 28 + i * (9 + aperture * 0.22);
        const joint = 47 + i * 20 + aperture * 0.37;
        const base = 90 - i * 7;
        poly(ctx, [[x - 4, 16 + i * 5], [joint - 2, 39 + i * 4], [joint + 20, base + sway * 0.47], [joint + 9, base - 3], [joint - 9, 49 + i * 4]], '#342038', primary + '8a', 1.1);
      }
      ctx.restore();
    }
    poly(ctx, [[0, -108], [29, -77], [33, -47], [23, -13], [19, 28], [0, 71], [-21, 27], [-21, -14], [-32, -46], [-26, -80]], grad(ctx, -90, 60, shell), primary, 2.2);
    poly(ctx, [[0, -107], [13, -74], [7, -47], [13, -18], [0, 6], [-12, -18], [-5, -53], [-13, -74]], '#211536', secondary + 'ad', 1.1);
    for (let i = 0; i < 6; i++) {
      const segmentY = 5 + i * 8;
      ctx.beginPath();
      ctx.moveTo(-17 + i * 2, segmentY - 7);
      ctx.quadraticCurveTo(0, segmentY + 9, 17 - i * 2, segmentY - 7);
      paint(ctx, null, secondary + 'a4', 1.1);
    }
    light(ctx, 0, -42, 47, secondary, 0.36 + peak * 0.17);
    eye(ctx, 0, -42, 15 + 3 * peak, 8 + 2 * peak, secondary, 0);
    segment(ctx, 0, -35, 0, -14, primary, 1.6);
    ctx.restore();
  }

  function singularity(ctx, frame) {
    const { time, peak, push, primary, secondary, shell, phase, pattern } = frame;
    const y = -116 + Math.sin(time * 2.2) * 7;
    const outside = 73 + peak * (pattern === 'eventHorizon' ? 23 : 10);
    const flare = phase > 1 ? 24 : 0;
    ctx.save();
    ctx.translate(0, y);
    light(ctx, 0, 1, 153, primary, 0.24 + peak * 0.2);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + time * (phase > 1 ? 0.21 : 0.12);
      const size = outside + (i % 2 ? 22 : 36) + push * 22 + flare + Math.sin(time * 2.5 + i * 2) * 10;
      ctx.save();
      ctx.rotate(a);
      poly(ctx, [[25, -15], [62, -27], [size, 10], [68, 4], [size - 17, 27], [54, 22], [26, 26]], grad(ctx, -29, 28, shell), i % 2 ? primary : secondary, 1.6);
      poly(ctx, [[59, -21], [size, 10], [64, 1], [44, -7]], primary + '6e');
      poly(ctx, [[54, 12], [size - 17, 27], [56, 22], [34, 16]], secondary + '40');
      segment(ctx, 55, -10, size - 7, 7, WHITE + '92', 1.05);
      ctx.restore();
    }
    ritual(ctx, outside + 12, -time * 0.32, secondary, 24);
    ritual(ctx, outside - 5, time * 0.63, primary, 18);
    ellipse(ctx, 0, 0, 56, 56, grad(ctx, -55, 55, '#3e2c64', '#110e2c'), '#8d8add', 2.2);
    ellipse(ctx, 0, 0, 44, 44, '#070612', secondary, 2.25);
    ellipse(ctx, 0, 0, 38, 38, '#050611', primary + 'a1', 1.1);
    const lens = 5 + peak * 13 + push * 4;
    ctx.save();
    ctx.rotate(time * 0.11);
    ctx.beginPath();
    ctx.moveTo(-46, 0);
    ctx.bezierCurveTo(-25, -lens, 24, -lens, 46, 0);
    ctx.bezierCurveTo(24, lens, -25, lens, -46, 0);
    ctx.closePath();
    paint(ctx, '#1c1635', secondary, 1.9);
    ellipse(ctx, 0, 0, 5 + peak * 4, 4 + peak * 5, primary, WHITE, 1.1);
    segment(ctx, -48, 0, -16, 0, WHITE + 'aa', 1.2);
    ctx.restore();
    ctx.restore();
  }

  const silhouettes = [kraken, worm, mirror, cocoon, singularity, ...(abyss?.silhouettes || [])];

  function draw(ctx, enemy, { ground, stage, time, entrance, reduced }) {
    const scale = window.NeonContent?.bossScale ?? 1;
    const [primary, secondary, shell] = HUES[stage] || HUES[0];
    const framing = FRAMES[stage] || FRAMES[0];
    const elapsed = 1 - clamp(enemy.actionTime / (enemy.actionDuration || 1), 0, 1);
    const peak = enemy.action === 'windup' ? elapsed : 0;
    const attack = ['shoot', 'attack'].includes(enemy.action);
    const push = attack ? Math.sin(Math.max(elapsed, 0.06) * Math.PI) : 0;
    const fallen = enemy.hp <= 0;
    const facing = enemy.facing || 1;
    const shock = clamp((enemy.hitFlash || 0) / 0.22, 0, 1);
    ctx.save();
    ctx.globalAlpha *= fallen ? (1 - elapsed) * 0.87 : 1;
    const gap = Math.max(0, ground - enemy.y);
    const shadow = Math.max(35, framing.shadow * scale - gap * 0.29);
    const center = enemy.x - (stage === 1 ? facing * 23 : 0);
    ellipse(ctx, center, ground + 3, shadow, 10.5, '#050414c7');
    ellipse(ctx, center, ground + 6, shadow * 0.77, 5.5, primary + '21');
    light(ctx, center, ground, shadow * 0.82, primary, 0.2 + peak * 0.16);
    if (enemy.action === 'retreat' && !reduced) {
      const heading = Math.sign(enemy.vx || -facing);
      for (let i = 1; i <= 4; i++) {
        arc(ctx, enemy.x - heading * (i * 28), ground - 16 - i * 13, 115 - i * 12, 8 + i * 3, 0.14, Math.PI * 1.86, (i % 2 ? secondary : primary) + '94', 2.12 - i * 0.26, heading * 0.16);
      }
    }
    if (enemy.arc && !reduced) {
      const path = enemy.arc;
      const at = clamp(path.elapsed / path.duration, 0, 1);
      for (let i = 1; i <= 5; i++) {
        const behind = Math.max(0, at - i * 0.065);
        const x = path.from + (path.to - path.from) * behind;
        const y = ground - (path.height ?? 153) * Math.sin(behind * Math.PI);
        ctx.save();
        ctx.globalAlpha *= 0.33 * (1 - i / 6);
        if (path.height === 0) {
          arc(ctx, x, y - 93, 82 - i * 5, 81 - i * 6, 0.27, TAU - 0.41, secondary, 2.2);
        } else if (path.height < 0) {
          arc(ctx, x, ground - 3 - i * 2, 104 - i * 8, 6 + (at - behind) * 7, 0.21, TAU - 0.22, secondary, 2.15);
        } else {
          arc(ctx, x, y - 86, 79 - i * 8, 16 + i * 5, 0.19, TAU - 0.44, secondary, 1.9, -i * 0.11);
        }
        ctx.restore();
      }
    }
    if (enemy.arc?.height < 0) {
      ctx.beginPath();
      ctx.rect(enemy.x - 370, -80, 740, ground + 82);
      ctx.clip();
    }
    ctx.translate(enemy.x, enemy.y);
    ctx.scale(facing * framing.x * scale, framing.y * scale);
    if (entrance) {
      const reveal = smooth(clamp((1 - entrance.life / entrance.duration) * 2.65, 0, 1));
      const anchored = stage < 2 || stage === 5 || stage === 6 || stage === 8;
      ctx.translate(0, (anchored ? 37 : -42) * (1 - reveal));
      ctx.scale(0.83 + reveal * 0.17, 0.89 + reveal * 0.11);
      ctx.globalAlpha *= 0.57 + reveal * 0.43;
    }
    if (fallen) {
      ctx.translate(0, elapsed * 26);
      ctx.rotate(-elapsed * 0.72);
      ctx.scale(1 - elapsed * 0.25, 1 - elapsed * 0.39);
    } else if (shock > 0) {
      ctx.translate(Math.sin(time * 64) * 3, 0);
      light(ctx, 0, -91, 122, WHITE, shock * 0.43);
      if (shock > 0.53) arc(ctx, 0, -77, 68, 89, -0.91, 1.21, WHITE + 'b4', 1.8, 0.16);
    }
    const pattern = enemy.telegraph?.kind || enemy.attackKind;
    if (peak > 0) {
      ctx.translate(-peak * 8, stage < 2 ? peak * 7 : -peak * 8);
      ctx.scale(1 - peak * 0.064, 1 + peak * 0.063);
    } else if (attack) {
      ctx.translate(push * 7, 0);
    }
    const frame = {
      time, phase: enemy.phase, action: enemy.action, pattern, peak, push,
      primary: shock >= 0.5 ? WHITE : primary,
      secondary: shock >= 0.72 ? primary : secondary,
      shell, travel: elapsed,
    };
    (silhouettes[stage] || silhouettes[0])(ctx, frame);
    ctx.restore();
  }

  function column(ctx, x, ground, half, color, progress, pattern) {
    const wide = pattern === 'lattice' || pattern === 'umbra' || pattern === 'crown' || pattern === 'kernel';
    const h = wide ? ground : pattern === 'grid' || pattern === 'relay' ? 238 : 185;
    const fill = ctx.createLinearGradient(0, ground - h, 0, ground + 10);
    fill.addColorStop(0, 'transparent');
    fill.addColorStop(1, color + '83');
    const left = x - half;
    const right = x + half;
    poly(ctx, [[left, ground - h], [right, ground - h], [right, ground + 9], [left, ground + 9]], fill);
    segment(ctx, left, ground - h * 0.72, left, ground + 5, color + 'a0', 1.1);
    segment(ctx, right, ground - h * 0.72, right, ground + 5, color + 'a0', 1.1);
    segment(ctx, left, ground + 10, left + half * 2 * progress, ground + 10, color, 2.5);
    poly(ctx, [[x - 9, ground - h + 7], [x, ground - h + 21], [x + 9, ground - h + 7], [x, ground - h + 25]], color, color, 1);
    ellipse(ctx, x, ground + 1, half, 7, null, color, 1.25);
  }

  function stagedMark(ctx, x, ground, half, color, progress, pattern, time) {
    if (COLUMNS.has(pattern)) {
      column(ctx, x, ground, half, color, progress, pattern);
      if (pattern === 'crown') {
        const radius = Math.max(18, half * 0.77);
        const y = ground - 159;
        ellipse(ctx, x, y, radius, radius * 0.75, '#12081c9c', '#ffd278cb', 2.05);
        arc(ctx, x, y, radius + 12, radius * 0.86 + 8, 0.6 + time * 0.5, Math.PI * 1.9 + time * 0.5, color, 1.6, -0.3);
      }
      if (pattern === 'relay') {
        const y = ground - 179;
        diamond(ctx, x, y, 11, 19, color + '3a', color);
        fracture(ctx, x, y + 22, half * 0.13, 90 + progress * 45, color + 'b9', time * 0.9);
      }
      if (pattern === 'lattice' || pattern === 'umbra') {
        const edgeColor = pattern === 'umbra' ? '#ffd278a6' : color + '9e';
        for (const side of [-1, 1]) {
          const edge = x + side * half;
          segment(ctx, edge, 15, edge, ground + 8, color + '72', 1.2);
          for (let y = 82; y < ground; y += 84) {
            segment(ctx, edge, y - 11, edge - 14 * side, y, edgeColor, 1.7);
          }
        }
      }
      return;
    }
    groundTarget(ctx, x, ground, half, color, progress, pattern === 'well' ? 'vortex' : pattern, time);
    if (pattern === 'well') {
      const lift = ground - 53;
      const radius = 13 + progress * 12;
      light(ctx, x, lift, 48 + progress * 27, color, 0.44);
      ellipse(ctx, x, lift, radius, radius * 0.86, VOID, color, 1.9);
      arc(ctx, x, lift, radius * 1.75, radius * 0.46, 0.05, TAU - 0.1, WHITE + 'ce', 1.5, -0.35);
    } else if (pattern === 'flood' || pattern === 'breach') {
      for (let i = 0; i < 3; i++) {
        const width = half * (0.32 + i * 0.22);
        arc(ctx, x, ground - 6 - i * 7, width, 4 + i * 3, Math.PI * 1.12, Math.PI * 1.88, pattern === 'breach' ? '#55e1ceb9' : color + 'cb', 1.22);
      }
    } else if (pattern === 'slag') {
      for (const side of [-1, 1]) fracture(ctx, x, ground - 3, side * (half - 7), 6, '#ffd05bb0', side);
      light(ctx, x, ground - 2, half, color, 0.21 + progress * 0.11);
    } else if (pattern === 'undertow' || pattern === 'sink') {
      for (let i = 0; i < 3; i++) {
        const size = half * (0.51 + i * 0.17);
        arc(ctx, x, ground - 4 - i * 6, size, 6 + i * 3, time * 0.69 + i, 3.1 + time * 0.69 + i, i % 2 ? color : '#63fff1ca', 1.7);
      }
      light(ctx, x, ground - 2, half * 1.17, '#54ded1', 0.26);
    } else if (pattern === 'weightless') {
      for (let i = 0; i < 3; i++) {
        arc(ctx, x, ground - 29 - i * 23, half * (0.34 + i * 0.22), 7 + i * 3, 0.14, TAU - 0.12, i % 2 ? color : '#ffd48ad5', 1.5);
      }
      diamond(ctx, x, ground - 84, 9, 23, color + '49', '#ffd48a');
    } else if (pattern === 'spine' || pattern === 'marrow' || pattern === 'kernelLow') {
      const accent = pattern === 'spine' ? '#ffd05b' : pattern === 'marrow' ? '#e4f5ca' : '#fa8be3';
      for (const side of [-1, 1]) fracture(ctx, x, ground - 8, side * half * 0.94, 4, accent + 'b4', side + time);
      diamond(ctx, x, ground - 55, 10, 19, color + '4e', accent);
    } else if (pattern === 'echo') {
      ctx.save();
      ctx.globalAlpha *= 0.43 + progress * 0.34;
      diamond(ctx, x, ground - 48, half * 0.31, 25, color + '36', color);
      segment(ctx, x - half * 0.43, ground - 22, x + half * 0.43, ground - 72, WHITE, 1.34);
      ctx.restore();
    } else if (pattern === 'meteor') {
      const y = ground - 112;
      diamond(ctx, x, y, 14, 45, color + '4e', color);
      segment(ctx, x, y + 11, x, ground - 23, WHITE + 'a0', 1.2);
    }
  }

  function groundTarget(ctx, x, ground, half, color, progress, pattern, time) {
    const underline = ctx.createLinearGradient(0, ground - 26, 0, ground + 12);
    underline.addColorStop(0, 'transparent');
    underline.addColorStop(1, color + '65');
    const left = x - half;
    const right = x + half;
    poly(ctx, [[left + 10, ground - 23], [right - 10, ground - 23], [right, ground + 11], [left, ground + 11]], underline, color + '9a', 1);
    ellipse(ctx, x, ground - 3, Math.max(4, half - 10), 12, null, color, 1);
    segment(ctx, left, ground + 14, left + half * 2 * progress, ground + 14, color, 2.75);
    if (pattern === 'vortex') {
      ctx.save();
      ctx.translate(x, ground - 9);
      ctx.scale(1, 0.34);
      ritual(ctx, Math.max(14, half - 9), time * -1.1, color, 15);
      ctx.restore();
    } else {
      poly(ctx, [[x - 10, ground - 42], [x, ground - 29], [x + 10, ground - 42], [x, ground - 25]], color);
    }
  }

  function ray(ctx, x, y, range, angle, color, progress, width = 1.7) {
    const px = x + Math.cos(angle) * range;
    const py = y + Math.sin(angle) * range;
    ctx.save();
    ctx.globalAlpha *= 0.39 + progress * 0.47;
    ctx.setLineDash([14, 8]);
    segment(ctx, x, y, px, py, color, width);
    ctx.setLineDash([]);
    ctx.restore();
  }

  function telegraph(ctx, enemy, ground, time, stage, arena) {
    const tell = enemy.telegraph;
    const pattern = PATTERNS[tell?.kind];
    if (!pattern || enemy.kind !== 'boss' || enemy.action !== 'windup') return false;
    const progress = 1 - clamp(enemy.actionTime / (tell.duration || 1), 0, 1);
    const facing = tell.facing || enemy.facing || 1;
    const color = tell.color || enemy.color || '#ff6799';
    const x = Number.isFinite(tell.x) ? tell.x : enemy.x;
    const half = tell.width || 52;
    const targets = tell.targets?.length > 0 ? tell.targets : [x];
    const range = tell.range || 460;
    const direction = facing === 1 ? 0 : Math.PI;
    const origin = (enemy.hurtbox?.radius || 55) * 0.64;
    ctx.save();
    if (STAGED.has(pattern)) {
      for (let i = 0; i < targets.length; i++) {
        const variant = pattern === 'kernel' && i % 2 === 0 ? 'kernelLow' : pattern;
        stagedMark(ctx, targets[i], ground, half, color, progress, variant, time);
        if (['flood', 'echo', 'kernel', 'spine', 'marrow'].includes(pattern)) {
          for (let slot = 0; slot <= i; slot++) {
            const x = targets[i] + (slot - i / 2) * 8;
            ellipse(ctx, x, ground + 20, 2, 2, color, null);
          }
        }
      }
      if (pattern === 'meteor' || pattern === 'breach' || pattern === 'marrow') {
        const destination = Number.isFinite(tell.destination) ? tell.destination : targets[0];
        const diving = pattern === 'breach';
        ctx.beginPath();
        ctx.moveTo(enemy.x, ground - (diving ? 7 : 53));
        const crest = diving ? 66 : pattern === 'marrow' ? -344 : -290;
        ctx.quadraticCurveTo((enemy.x + destination) * 0.5, ground + crest, destination, ground - (diving ? 7 : 47));
        ctx.setLineDash([13, 9]);
        paint(ctx, null, color + 'cb', 2);
        ctx.setLineDash([]);
      }
      if ((pattern === 'lattice' || pattern === 'umbra') && targets.length === 2) {
        const left = Math.min(...targets) + half + 2;
        const right = Math.max(...targets) - half - 2;
        if (right > left) {
          segment(ctx, left, ground + 12, right, ground + 12, '#7affd5a1', 2);
          segment(ctx, left, ground + 4, left, ground + 12, '#7affd5a1', 1.2);
          segment(ctx, right, ground + 4, right, ground + 12, '#7affd5a1', 1.2);
        }
      }
    } else if (pattern === 'wheel' || pattern === 'fork') {
      const destination = Number.isFinite(tell.destination) ? tell.destination : targets[0];
      const center = (enemy.x + destination) * 0.5;
      groundTarget(ctx, center, ground, Math.abs(destination - enemy.x) * 0.5 + half, color, progress, pattern, time);
      if (pattern === 'wheel') {
        arc(ctx, destination, ground - 40, 34, 34, 0.15, TAU - 0.13, color + 'c2', 2);
        for (let i = 0; i < 4; i++) {
          const x = enemy.x + (destination - enemy.x) * (i + 1) / 5;
          diamond(ctx, x, ground - 16, 9, 4, color + '85', color);
        }
      } else {
        fracture(ctx, enemy.x, ground - 42, destination - enemy.x, 2, color + 'b9', 0);
        diamond(ctx, destination, ground - 55, 17, 29, color + '53', WHITE);
      }
    } else if (pattern === 'prism' || pattern === 'pincer' || pattern === 'twins') {
      const meet = (targets[0] + targets[targets.length - 1]) * 0.5;
      for (let i = 0; i < targets.length; i++) {
        const emitter = targets[i];
        const lane = tell.lanes?.[i];
        const y = ground - (lane?.height || 30);
        const side = emitter < meet ? 1 : -1;
        const angle = Math.atan2((lane?.lift || 0) / (lane?.speed || 1), side);
        const edge = side > 0 ? arena?.right - 18 : arena?.left + 18;
        const range = lane?.returnAfter ? Math.min(lane.returnAfter, Number.isFinite(edge) ? Math.abs(emitter - edge) : lane.returnAfter) : lane?.travelRange || Math.abs(emitter - meet) * 2;
        ray(ctx, emitter, y, range, angle, color, progress, 1.65);
        if (pattern === 'pincer') {
          arc(ctx, emitter, y, 15, 24, -1.28, 1.31, WHITE + 'd9', 1.8, side < 0 ? Math.PI : 0);
        } else {
          diamond(ctx, emitter, y, 12, 21, color + '55', WHITE + 'c8');
          if (pattern === 'twins') diamond(ctx, emitter + side * range, y, 8, 13, color + '63', '#52ffda');
        }
        ellipse(ctx, emitter, ground + 2, 23, 5, color + '3a', color, 1);
        light(ctx, emitter, y, 38, color, 0.25 + progress * 0.17);
      }
    } else if (VOLLEYS.has(pattern)) {
      const fallbackHeight = { hook: 27, rebound: 49, salvo: 22, horizon: 23, forge: 21, wake: 21, scythe: 25, reaper: 24, barrage: 54 }[pattern];
      const lanes = tell.lanes?.length ? tell.lanes : [{ height: fallbackHeight }];
      for (const lane of lanes) {
        const side = facing * (lane.side || 1);
        const y = ground - lane.height;
        const start = enemy.x + side * origin;
        const angle = Math.atan2((lane.lift || 0) / (lane.speed || 1), side);
        const edge = side === 1 ? arena?.right - 18 : arena?.left + 18;
        const distance = Number.isFinite(edge) ? Math.abs(start - edge) : Infinity;
        const returning = Boolean(lane.returnAfter) || pattern === 'horizon' || pattern === 'scythe';
        const laneLength = returning ? Math.min(lane.returnAfter || range, distance) : (lane.travelRange || range);
        const reachesEdge = (lane.bounce || pattern === 'rebound') && distance < laneLength;
        const laneColor = pattern === 'forge' && lane.delay ? '#ffd05b' : pattern === 'reaper' && lane.delay ? '#ffe4a8' : color;
        ray(ctx, start, y, reachesEdge ? Math.abs(start - edge) : laneLength, angle, laneColor, progress, pattern === 'hook' ? 3.2 : 2);
        light(ctx, start, y, 30, color, 0.27 + progress * 0.24);
        if (reachesEdge) {
          diamond(ctx, edge, y, 9, 15, color + '62', WHITE + 'a8');
          ray(ctx, edge, y - 4, Math.min(220, laneLength - distance), side === 1 ? Math.PI : 0, color, progress, 1.25);
        } else if (pattern === 'hook' || returning) {
          const marker = start + side * laneLength * (returning ? 1 : 0.45 + progress * 0.14);
          diamond(ctx, marker, y, 7, 4.5, color, WHITE + '98');
          if (pattern === 'scythe') arc(ctx, marker, y, 12, 14, -1.25, 1.25, '#ffd278d4', 1.8, side < 0 ? Math.PI : 0);
        }
      }
    } else if (pattern === 'cleave' || pattern === 'implosion') {
      const targetX = pattern === 'cleave' ? enemy.x + facing * range * 0.42 : enemy.x;
      groundTarget(ctx, targetX, ground, pattern === 'cleave' ? range * 0.57 : range, color, progress, 'vortex', time);
    } else if (pattern === 'rush' || pattern === 'jump') {
      const distance = range * 0.76;
      groundTarget(ctx, enemy.x + distance * facing * 0.5, ground, distance * 0.5 + 16, color, progress, pattern, time);
      if (pattern === 'jump') {
        ctx.beginPath();
        ctx.moveTo(enemy.x, ground - 20);
        ctx.quadraticCurveTo(enemy.x + distance * facing * 0.45, ground - 188, enemy.x + distance * facing, ground - 29);
        ctx.setLineDash([9, 6]);
        paint(ctx, null, color + 'c2', 1.6);
        ctx.setLineDash([]);
      }
    } else if (pattern === 'anchor' || pattern === 'vortex' || pattern === 'mirror') {
      groundTarget(ctx, x, ground, half, color, progress, pattern, time);
      if (pattern === 'mirror') {
        const dy = -49 - Math.sin(time * 8) * 5;
        ctx.translate(x, ground + dy);
        poly(ctx, [[0, -25], [16, 0], [0, 25], [-16, 0]], color + '35', color, 1.55);
        poly(ctx, [[0, -17], [9, 0], [0, 17], [-9, 0]], null, WHITE + 'c0', 1);
        ctx.translate(-x, -ground - dy);
      }
    } else if (pattern === 'fan' || pattern === 'beam') {
      const y = ground - (pattern === 'fan' ? 50 : 48);
      light(ctx, enemy.x + facing * 28, y, 43, color, 0.35 + progress * 0.47);
      if (pattern === 'fan') {
        for (const slope of [-175 / 535, 0, 115 / 550]) {
          ray(ctx, enemy.x + facing * origin, y, range, Math.atan2(slope, facing), color, progress);
        }
      } else {
        ray(ctx, enemy.x + facing * origin, y, range, direction, color, progress, 3.1);
      }
    } else if (pattern === 'pulse') {
      for (const height of [117, 23]) {
        ray(ctx, enemy.x + facing * origin, ground - height, range, direction, color, progress, 2.15);
      }
    } else {
      const y = ground - (pattern === 'chain' ? 20 : 21);
      ray(ctx, enemy.x + facing * origin, y, range, direction, color, progress, 2.7);
      if (pattern === 'wave') ray(ctx, enemy.x - facing * origin, y, range, direction + Math.PI, color, progress, 2.7);
    }
    const framing = FRAMES[stage] || FRAMES[0];
    const marker = Math.max(88, enemy.y - framing.crown * framing.y - 24);
    light(ctx, enemy.x, marker, 28, color, 0.26 + progress * 0.36);
    if (tell.counter) {
      arc(ctx, enemy.x, marker, 23, 18, -1.37, 1.37, '#ffd497', 1.5);
      arc(ctx, enemy.x, marker, 23, 18, 1.75, 4.51, '#ffd497', 1.5);
    }
    poly(ctx, [[enemy.x, marker - 13], [enemy.x + 10, marker], [enemy.x, marker + 13], [enemy.x - 10, marker]], '#321a38', color, 1.3);
    segment(ctx, enemy.x, marker - 5, enemy.x, marker + 2, WHITE, 1.8);
    ellipse(ctx, enemy.x, marker + 5, 1.25, 1.25, WHITE);
    ctx.restore();
    return true;
  }

  function energyColumn(ctx, x, y, half, opacity, color, time, pattern, reduced) {
    const wide = pattern === 'lattice' || pattern === 'umbra' || pattern === 'crown';
    const h = wide || pattern === 'grid' || pattern === 'relay' || pattern === 'kernel' ? 620 : 345;
    if (pattern === 'relay') {
      ctx.save();
      ctx.globalAlpha *= opacity * (reduced ? 0.49 : 0.87);
      light(ctx, x, y - 7, half * 2.3, color, 0.56);
      for (let i = 0; i < (reduced ? 2 : 4); i++) {
        const offset = Math.sin(i * 4.31 + time * 14) * half * 0.39;
        fracture(ctx, x + offset * 0.39, y + 16, offset, -h, i % 2 ? WHITE : color, i * 0.43 + time * 1.4);
        fracture(ctx, x + offset, y - i * 104, offset * 2.1, -91 - 37 * i, color + 'b7', i * 0.63);
      }
      ellipse(ctx, x, y + 18, half * 0.98, 8, null, color, 1.95);
      ctx.restore();
      return;
    }
    const width = Math.max(5, half * (0.68 + opacity * 0.32));
    const paint = ctx.createLinearGradient(x - width, 0, x + width, 0);
    paint.addColorStop(0, 'transparent');
    paint.addColorStop(0.28, color + '80');
    paint.addColorStop(0.5, pattern === 'umbra' || pattern === 'crown' ? '#250d2ada' : wide ? color + 'bb' : WHITE);
    paint.addColorStop(0.72, color + '80');
    paint.addColorStop(1, 'transparent');
    ctx.save();
    ctx.globalAlpha *= opacity * (wide ? 0.57 : 0.88) * (reduced ? 0.63 : 1);
    poly(ctx, [[x - width * 0.91, y - h], [x + width, y - h], [x + width * 0.74, y + 12], [x - width * 0.77, y + 12]], paint);
    if (wide || pattern === 'kernel') {
      for (const offset of [-0.64, -0.28, 0.29, 0.67]) {
        const beam = x + offset * width;
        const edge = pattern === 'umbra' || pattern === 'crown' ? '#ffd278bb' : WHITE + 'd5';
        segment(ctx, beam + offset * 10, y - h, beam, y + 12, edge, 1.5 + opacity * 1.3);
      }
    }
    if (pattern === 'crown') {
      const r = width * 0.81;
      const haloY = y - 138;
      ellipse(ctx, x, haloY, r, r * 0.83, '#160b28ab', '#ffc777', 2.7);
      arc(ctx, x, haloY, r + 12, r * 0.91 + 7, 0.09, TAU - 0.23, color, 1.9, -0.32);
    }
    ellipse(ctx, x, y + 8, width, 11, color + '79', WHITE, 1.4);
    light(ctx, x, y - 23, width * 2, color, 0.57);
    for (let i = 0; i < (reduced ? 3 : 9); i++) {
      const jitter = Math.sin(i + time * 17) * width * 0.64;
      const tip = y - 19 - ((i * 89 + time * 382) % h);
      const shard = pattern === 'glass' ? 12 : 7;
      poly(ctx, [[x + jitter, tip - shard], [x + jitter + 3.2, tip + shard], [x + jitter, tip + shard * 1.4], [x + jitter - 3.2, tip + shard]], i % 2 ? WHITE : color);
    }
    ctx.restore();
  }

  function hazard(ctx, area, ground, time, reduced) {
    const pattern = PATTERNS[area.kind];
    if (!STAGED.has(pattern)) return false;
    const life = clamp(area.life / (area.maxLife || 1), 0, 1);
    const color = area.color || '#ff6db0';
    ctx.save();
    if (!area.active) {
      const variant = pattern === 'kernel' && Number.isFinite(area.jumpHeight) ? 'kernelLow' : pattern;
      stagedMark(ctx, area.x, area.y || ground, area.range || area.width || 40, color, 1 - life, variant, time);
    } else if (pattern === 'umbra' || pattern === 'crown') {
      const half = area.width || area.range || 55;
      ctx.globalAlpha *= (reduced ? 0.37 : 0.56) * Math.max(life, 0.48);
      poly(ctx, [[area.x - half, 0], [area.x + half, 0], [area.x + half, ground + 10], [area.x - half, ground + 10]], grad(ctx, 0, ground, '#461432ae', '#150b29ce'), color + 'c2', 1.45);
      segment(ctx, area.x - half, ground + 13, area.x - half + half * 2 * life, ground + 13, '#ffd278', 2.2);
      if (pattern === 'crown') {
        const radius = half * 0.8;
        ellipse(ctx, area.x, ground - 162, radius, radius * 0.86, '#160b20d4', '#ffd278', 2.4);
        for (const side of [-1, 1]) {
          const x = area.x + half * side;
          segment(ctx, x, 8, x, ground + 12, '#ffd278df', 2.1);
        }
      }
    } else if (pattern === 'sink') {
      const half = area.range || area.width || 55;
      ctx.globalAlpha *= (reduced ? 0.43 : 0.69) * Math.max(life, 0.56);
      const flow = Math.sign(area.drift || 1);
      ellipse(ctx, area.x, ground - 2, half, 16, '#142439cb', '#55e1ce', 1.7);
      for (let i = 0; i < 5; i++) {
        const x = area.x + (i - 2) * half * 0.27;
        const y = ground - 8 - Math.sin(time * 8 + i) * 7;
        arc(ctx, x + flow * 14, y, 18 + i % 2 * 6, 7, -1.3, 1.22, i % 3 ? color : '#55e1ce', 1.9, flow < 0 ? Math.PI : 0);
      }
    } else if (pattern === 'slag') {
      const half = area.width || area.range || 55;
      ctx.globalAlpha *= (reduced ? 0.46 : 0.64) * Math.max(life, 0.59);
      ellipse(ctx, area.x, ground - 1, half, 9, '#b63235bd', color, 2);
      for (const side of [-1, 1]) fracture(ctx, area.x, ground - 2, side * half * 0.87, 2, '#ffd05bbb', side + time * 0.6);
      segment(ctx, area.x - half, ground + 12, area.x - half + half * 2 * life, ground + 12, color, 2.2);
    } else if (pattern !== 'grid' && pattern !== 'lattice' && pattern !== 'relay') {
      ctx.globalAlpha *= life * (reduced ? 0.26 : 0.44);
      ellipse(ctx, area.x, ground - 2, area.width || area.range || 40, 11, color + '42', color, 1.65);
    }
    ctx.restore();
    return true;
  }

  function stagedImpact(ctx, pattern, half, opacity, color, time, reduced) {
    const progress = 1 - opacity;
    const radius = half * (0.51 + progress * 0.58);
    const accent = pattern === 'flood' || pattern === 'breach' ? '#63fff1' : WHITE;
    light(ctx, 0, -12, half * 1.5, color, reduced ? 0.29 : 0.46);
    arc(ctx, 0, 23, radius, radius * 0.19, 0, TAU, color, 2.4);
    arc(ctx, 0, 22, radius * 0.73, radius * 0.095, 0, TAU, accent + '9e', 1.15);
    if (pattern === 'undertow' || pattern === 'sink') {
      for (let i = 0; i < 5; i++) {
        const reach = half * (0.40 + i * 0.17);
        const start = (i + progress) * 1.12;
        arc(ctx, 0, 13 - i * 7, reach, 8 + i * 5, start, start + Math.PI * 1.43, i % 2 ? color : '#64ffed', 1.4 + (4 - i) * 0.24, (i - 2) * 0.13);
      }
      ellipse(ctx, 0, 9, half * (0.41 + progress * 0.13), 14, '#110d29ca', color, 1.55);
    } else if (pattern === 'weightless') {
      const blast = (1 - progress * 0.78) * 178;
      for (let i = 0; i < 4; i++) {
        const y = 18 - i * blast * 0.25;
        arc(ctx, 0, y, half * (0.73 - i * 0.09), 9 + i * 4, 0, TAU, i % 2 ? '#ffd48a' : color, 1.75);
      }
      for (const side of [-1, 1]) fracture(ctx, side * half * 0.28, 14, side * half * 0.12, -blast, '#fff3c9cb', side + time * 0.7);
    } else if (pattern === 'spine' || pattern === 'marrow' || pattern === 'kernelLow') {
      const amber = pattern === 'spine' ? '#ffd05b' : pattern === 'marrow' ? '#e4f5ca' : '#d87ef8';
      const extent = pattern === 'spine' ? 96 : pattern === 'marrow' ? 77 : 46;
      const count = reduced ? 3 : 5;
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * half * 0.30;
        const rise = extent * (1 - progress * 0.68) * (0.7 + Math.cos(i * 2.1) * 0.29);
        poly(ctx, [[x - 13, 18], [x - 7, -rise], [x + 8, -rise - 15], [x + 5, -rise * 0.5], [x + 13, 17]], grad(ctx, -rise, 17, amber + 'bf', color + '54'), amber, 1.18);
        segment(ctx, x + 2, 13, x + 5, -rise * 0.76, WHITE, 1.22);
      }
    } else if (pattern === 'slag') {
      ellipse(ctx, 0, 21, radius, 17, '#bd3a46ad', color, 1.8);
      for (let i = 0; i < (reduced ? 3 : 7); i++) {
        const x = Math.sin(i * 2.36) * radius * 0.87;
        const lift = 25 + Math.sin(i * 1.97) * 19 + progress * 28;
        poly(ctx, [[x - 6, 18], [x, -lift], [x + 5, -lift * 0.71], [x + 10, 22]], grad(ctx, -lift, 22, '#ffd05bc2', '#df60444d'), color, 1.1);
      }
    } else if (pattern === 'flood' || pattern === 'breach') {
      for (let i = 0; i < (reduced ? 3 : 6); i++) {
        const x = (i - 2.5) * half * 0.29;
        const lift = (pattern === 'breach' ? 1.33 : 1) * (48 + Math.sin(i * 0.79) * 67) * (0.42 + 0.58 * Math.sin(Math.PI * (0.09 + progress * 0.73)));
        ctx.beginPath();
        ctx.moveTo(x - 13, 27);
        ctx.quadraticCurveTo(x - 10, -lift * 0.71, x * 0.83 + 9, -lift);
        ctx.quadraticCurveTo(x + 22, -lift * 0.36, x + 14, 27);
        paint(ctx, grad(ctx, -lift, 27, accent + 'af', color + '42'), i % 2 ? accent : color, 1.2);
        const tip = -lift - 12 - progress * (13 + i * 3);
        diamond(ctx, x + 8, tip, 2.8, 5 + i % 3, accent, null);
      }
    } else if (pattern === 'echo') {
      for (const side of [-1, 1]) {
        const rotation = side * (0.31 + progress * 0.25);
        arc(ctx, 0, -12, half * (1.03 + progress * 0.29), half * 0.27, 0.2, Math.PI * 1.13, color, 3.7 * opacity + 1.3, rotation);
        arc(ctx, 0, -14, half * 1.01, half * 0.23, 0.28, Math.PI * 0.95, WHITE, 1.35, rotation);
      }
      for (let i = 0; i < (reduced ? 3 : 6); i++) {
        const x = (i - 2.5) * radius * 0.32;
        const y = -14 - (Math.sin(i * 2.18) + 1.1) * 32;
        poly(ctx, [[x - 8, y + 16], [x + 6, y - 18], [x + 12, y + 8]], color + '7f', WHITE + '95', 1);
      }
    } else if (pattern === 'well') {
      const core = Math.max(4, radius * (0.62 - progress * 0.32));
      ellipse(ctx, 0, -29, core, core * 0.85, '#100514d4', color, 2.3);
      arc(ctx, 0, -29, core * 1.43, core * 0.43, 0, TAU, WHITE, 1.6, 0.21);
      for (let i = 0; i < (reduced ? 2 : 6); i++) {
        const phase = i * TAU / 6 + time * 1.8;
        const r = (1 - progress * 0.37) * half * 0.91;
        const px = Math.cos(phase) * r;
        const py = -36 + Math.sin(phase) * r * 0.54;
        segment(ctx, px, py, px * 0.55, py * 0.67 - 5, i % 2 ? color : WHITE, 1.25);
        diamond(ctx, px, py, 3.5, 5.5, color, WHITE + 'a0');
      }
    } else {
      const lift = (1 - progress * 0.79) * 158;
      poly(ctx, [[-radius * 0.37, 19], [-11, -lift], [0, -lift - 36], [13, -lift], [radius * 0.35, 19]], grad(ctx, -lift - 36, 19, color + '44', color + 'c7'), color, 1.6);
      segment(ctx, 0, -lift - 20, 0, 21, WHITE, 2.6 * opacity + 1);
      for (const side of [-1, 1]) {
        fracture(ctx, 0, 18, radius * side, 5 - progress * 17, WHITE + 'd0', side);
        for (let i = 1; i <= (reduced ? 2 : 5); i++) {
          const x = side * i * radius * 0.18;
          const y = 9 - (1 - Math.abs(i - 2) * 0.16) * progress * 83;
          segment(ctx, x, y, x + side * 11, y - 14, i % 2 ? color : WHITE, 1.4);
        }
      }
    }
  }

  function effect(ctx, fx, time, reduced) {
    const flavor = PATTERNS[fx.pattern];
    if (!flavor) return false;
    const pattern = flavor === 'kernel' && Number.isFinite(fx.jumpHeight) ? 'kernelLow' : flavor;
    const life = clamp(fx.life / (fx.maxLife || 1), 0, 1);
    const color = fx.color || '#ff6da4';
    const radius = (fx.size || 55) * (0.27 + (1 - life) * 0.64);
    if (COLUMNS.has(pattern)) {
      energyColumn(ctx, fx.x, fx.y, fx.width || 38, life, color, time, pattern, reduced);
      return true;
    }
    if (pattern === 'fork' && fx.kind === 'trail' && Number.isFinite(fx.from) && Number.isFinite(fx.to)) {
      const length = fx.to - fx.from;
      ctx.save();
      ctx.globalAlpha *= life * (reduced ? 0.58 : 0.88);
      for (const offset of [-13, 0, 13]) {
        fracture(ctx, fx.from, fx.y + offset, length, -offset * 0.74, offset ? color : WHITE, offset + time * 1.7);
      }
      diamond(ctx, fx.to, fx.y, 17 + 17 * life, 28 + 19 * life, color + '62', WHITE);
      ctx.restore();
      return true;
    }
    ctx.save();
    ctx.translate(fx.x, fx.y);
    ctx.scale(fx.facing || 1, 1);
    ctx.globalAlpha *= life * (reduced ? 0.7 : 1);
    if (STAGED.has(pattern) || pattern === 'kernelLow') {
      stagedImpact(ctx, pattern, fx.width || 55, life, color, time, reduced);
    } else if (pattern === 'fork') {
      for (const side of [-1, 1]) {
        fracture(ctx, 0, 0, side * radius * 1.21, -28 - radius * 0.24, color, side + time * 0.43);
        fracture(ctx, 0, 3, side * radius * 0.82, 19, WHITE, side * 1.2);
      }
      light(ctx, 0, 0, radius, color, 0.46);
    } else if (pattern === 'wheel') {
      ellipse(ctx, 0, -35, radius * 0.66, radius * 0.66, null, color, life * 2.9 + 1.2);
      fracture(ctx, -radius * 0.4, 53, radius * 1.5, -6, color + 'a8', 0.3 + time * 0.9);
    } else if (pattern === 'vortex' || pattern === 'implosion') {
      light(ctx, 0, 0, radius * 1.16, color, 0.59);
      ctx.scale(1, 0.61);
      ritual(ctx, Math.max(8, radius), time * 1.7, color, 18);
      ritual(ctx, Math.max(8, radius * 0.76), time * -1.3, WHITE, 18);
    } else if (pattern === 'rush' || pattern === 'jump' || pattern === 'cleave') {
      light(ctx, 0, 0, radius, color, 0.42);
      if (pattern === 'jump') ctx.rotate(-0.48);
      const taper = pattern === 'cleave' ? 0.35 : 0.06;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.8, radius * 0.23);
      ctx.quadraticCurveTo(0, -radius * 0.6, radius * 1.12, radius * taper);
      ctx.quadraticCurveTo(0, -radius * 0.31, -radius * 0.8, radius * 0.23);
      paint(ctx, color + '8c', color, 1.4);
      segment(ctx, -radius, radius * 0.4, radius * 0.76, radius * (taper - 0.18), WHITE, 1.3);
    } else if (pattern === 'mirror') {
      for (let i = 0; i < 6; i++) {
        const px = (i - 2.5) * radius * 0.21;
        const py = Math.sin(i * 3) * radius * 0.55;
        poly(ctx, [[px - radius * 0.1, py + 21], [px + 11, py - 24], [px + radius * 0.13, py + 4]], color + '5e', i % 2 ? color : WHITE, 1.5);
      }
      segment(ctx, -radius, 0, radius, -12, WHITE, 4 * life + 1);
    } else if (pattern === 'anchor') {
      light(ctx, 0, 10, radius, color, 0.68);
      ellipse(ctx, 0, 18, radius, radius * 0.21, null, color, 3.7 * life + 1);
      for (let i = 0; i < 5; i++) {
        const spike = (i - 2) * radius * 0.29;
        const height = radius * (0.86 - Math.abs(i - 2) * 0.17);
        poly(ctx, [[spike - 11, 11], [spike - 6, -height * 0.62], [spike + 12, -height], [spike + 3, -height * 0.24], [spike + 12, 6]], color + '92', i % 2 ? color : WHITE, 1.3);
      }
    } else {
      light(ctx, 0, 0, radius * 1.2, color, 0.47);
      ellipse(ctx, 0, 0, radius, radius * (pattern === 'pulse' ? 0.79 : 0.36), null, color, life * 4 + 1);
      ellipse(ctx, 0, 0, Math.max(2, radius * 0.75), Math.max(2, radius * 0.25), null, WHITE, life * 2 + 1);
    }
    ctx.restore();
    return true;
  }

  function projectile(ctx, shot, time = 0) {
    const pattern = PATTERNS[shot.pattern];
    if (!pattern) return false;
    const color = shot.color || '#ffb776';
    const radius = shot.radius || 8;
    ctx.save();
    ctx.translate(shot.x, shot.y);
    if (shot.delay > 0) {
      ctx.globalAlpha *= 0.53;
      const timing = clamp(1 - shot.delay * 1.6, 0, 1);
      diamond(ctx, 0, 0, 4 + timing * 5, 6 + timing * 1.6, color + '63', color);
      ctx.restore();
      return true;
    }
    ctx.rotate(Math.atan2(shot.vy || 0, shot.vx || 1));
    light(ctx, 0, 0, radius * 3.2, color, 0.58);
    if (pattern === 'hook') {
      const span = shot.enemy && shot.source ? Math.min(300, Math.abs(shot.x - shot.source.x)) : radius * 5.5;
      for (let x = 18; x < span; x += 13) {
        const droop = 1.75 * Math.sin(x * 0.08 + time * 9);
        arc(ctx, -x, droop, 7.4, 3.6, 0, TAU, x % 2 ? color + 'c0' : WHITE + '90', 1.1, 0.22);
      }
      poly(ctx, [[-radius * 2.2, 0], [radius * 0.2, -radius * 0.7], [radius * 1.26, -radius * 0.31], [radius * 1.2, radius * 0.31], [radius * 0.56, radius * 0.91], [-radius * 0.1, radius * 0.24]], color + 'b0', color, 1.6);
      segment(ctx, -radius * 2, 0, radius, -radius * 0.24, WHITE, 1.8);
    } else if (pattern === 'rebound') {
      const bounce = shot.bounceRemaining === 0 && shot.enemy;
      const trail = bounce ? '#f783a4' : color;
      poly(ctx, [[-radius * 6, 0], [-radius, -radius * 0.76], [-radius * 0.4, -radius * 0.93], [radius * 0.75, -radius * 0.7], [radius * 1.1, -radius * 0.35], [radius * 0.65, radius * 0.51], [radius * 0.28, radius * 0.82], [-radius * 0.66, radius * 0.7]], trail + '7d', trail, 1.5);
      eye(ctx, radius * 0.37, -radius * 0.23, radius * 0.38, radius * 0.21, WHITE, 0);
      for (let i = 0; i < 3; i++) {
        segment(ctx, -radius * (5.8 + i * 1.18), (i - 1) * 5, -radius * (2.2 + i * 1.36), (i - 1) * 5, trail + 'a4', 1.2);
      }
    } else if (pattern === 'salvo') {
      const length = Math.abs(shot.vx) * 0.15;
      poly(ctx, [[-length, 0], [-radius, -radius * 0.43], [radius, -radius * 0.51], [radius * 1.8, 0], [radius, radius * 0.51], [-radius, radius * 0.43]], color + 'af', color, 1.15);
      segment(ctx, -length * 0.73, 0, radius * 1.5, 0, WHITE, 2.05);
      for (const x of [-0.9, -2.45, -4.1]) ellipse(ctx, radius * x, 0, radius * 0.42, radius * 0.79, null, color + 'b0', 1.25);
    } else if (pattern === 'prism') {
      const shimmer = Math.sin(time * 16 + shot.x * 0.03) * radius * 0.35;
      diamond(ctx, 0, 0, radius * 1.6, radius, color + 'aa', WHITE);
      diamond(ctx, -radius * 2.4, shimmer, radius * 1.7, radius * 0.58, color + '42', color);
      segment(ctx, -radius * 7.5, shimmer * 0.64, radius * 1.3, 0, WHITE + '98', 1.3);
    } else if (pattern === 'horizon') {
      const border = shot.returning ? WHITE : color;
      ellipse(ctx, 0, 0, radius * 0.98, radius * 0.78, '#0b0822', border, 2.05);
      arc(ctx, 0, 0, radius * 1.54, radius * 0.46, 0.15, TAU - 0.15, color, 1.6, -0.3);
      for (let i = 1; i <= 4; i++) {
        arc(ctx, -radius * i * 1.33, 0, radius * 0.64, radius * (0.85 - i * 0.14), -1.37, 1.37, color + 'b0', 1.35);
      }
      if (shot.returning) segment(ctx, -radius * 4.6, 0, -radius * 1.05, 0, WHITE + 'cd', 1.55);
    } else if (pattern === 'forge') {
      const length = Math.abs(shot.vx) * 0.21;
      const tail = ctx.createLinearGradient(-length, 0, radius, 0);
      tail.addColorStop(0, 'transparent');
      tail.addColorStop(0.69, color + 'a7');
      tail.addColorStop(1, '#ffd05b');
      poly(ctx, [[-length, 0], [-radius * 1.2, -radius], [radius * 0.91, -radius * 0.54], [radius * 1.42, 0], [radius * 0.42, radius * 0.81], [-radius * 1.2, radius]], tail);
      segment(ctx, -length * 0.55, 0, radius, 0, WHITE, 2.25);
      for (let i = 1; i <= 3; i++) {
        const y = Math.sin(time * 14 + i * 3.4) * radius * i * 0.21;
        diamond(ctx, -i * length * 0.29, y, radius * 0.34, radius * 0.15, i % 2 ? '#ffd05b' : color, null);
      }
    } else if (pattern === 'pincer') {
      for (let i = 0; i < 3; i++) {
        const x = -radius * i * 1.71;
        const r = radius * (1 - i * 0.18);
        arc(ctx, x, 0, radius * 0.8, r, -1.32, 1.32, i % 2 ? color : '#e3f1d5', 2.3 - i * 0.35);
        segment(ctx, x - r * 1.5, 0, x + r * 0.86, 0, color + 'ac', 1.35);
      }
      diamond(ctx, radius * 0.72, 0, 4.4, 3, WHITE, color);
    } else if (pattern === 'wake') {
      const crest = shot.pull ? '#55e1ce' : '#ff8fdd';
      ctx.beginPath();
      ctx.moveTo(-radius * 5.4, radius * 0.43);
      ctx.quadraticCurveTo(-radius, -radius * 1.1, radius * 0.81, -radius * 0.61);
      ctx.quadraticCurveTo(radius * 1.65, -radius * 0.19, radius * 0.98, radius * 0.44);
      ctx.quadraticCurveTo(radius * 0.18, radius * 0.13, -radius * 5.4, radius * 0.43);
      paint(ctx, crest + '83', color, 1.45);
      arc(ctx, -radius * 0.12, 0, radius * 1.42, radius * 0.72, -1.44, 0.89, WHITE, 1.85, 0.12);
      for (let i = 1; i <= 3; i++) ellipse(ctx, -radius * i * 1.42, 0.7 * i + Math.sin(time * 9 + i) * 3, 2.2, 1.8, null, crest, 1);
    } else if (pattern === 'scythe') {
      const rim = shot.returning ? '#ffd278' : color;
      ctx.beginPath();
      ctx.moveTo(-radius * 1.92, -radius * 1.05);
      ctx.bezierCurveTo(radius * 0.23, -radius * 1.42, radius * 1.54, -radius * 0.48, radius * 1.59, radius * 0.68);
      ctx.bezierCurveTo(radius * 0.56, radius * 0.19, -radius * 0.76, radius * 0.38, -radius * 1.92, radius * 0.97);
      ctx.bezierCurveTo(-radius * 0.66, radius * 0.25, -radius * 0.45, -radius * 0.27, -radius * 1.92, -radius * 1.05);
      paint(ctx, color + '87', rim, 2.25);
      arc(ctx, -radius * 0.41, 0, radius * 1.51, radius * 1.04, -1.43, 1.25, WHITE, 1.25);
      segment(ctx, -radius * 4.5, -radius * 0.58, -radius * 0.87, -radius * 0.35, rim + '9a', 1.42);
    } else if (pattern === 'reaper') {
      const rim = shot.returning ? '#ffe7a4' : color;
      const length = shot.returnAt !== undefined ? 110 : 84;
      poly(ctx, [[-length, 0], [-radius * 1.62, -radius * 0.75], [radius * 0.72, -radius * 0.91], [radius * 1.3, 0], [radius * 0.72, radius * 0.81], [-radius * 1.42, radius * 0.76]], rim + '78', rim, 1.6);
      segment(ctx, -length * 0.73, 0, radius * 1.03, 0, WHITE, 1.65);
      for (let i = 0; i < 3; i++) {
        arc(ctx, -i * radius * 1.62, 0, radius * 0.54, radius * (1.02 - i * 0.15), -1.24, 1.28, i % 2 ? color : rim, 1.45);
      }
    } else if (pattern === 'twins') {
      const rim = shot.returning ? '#62ffe6' : '#e6c2ff';
      diamond(ctx, 0, 0, radius * 1.7, radius * 0.88, color + 'ba', rim);
      diamond(ctx, -radius * 2.32, 0, radius * 1.3, radius * 0.61, color + '52', color);
      for (const side of [-1, 1]) segment(ctx, -radius * 5.1, radius * 0.36 * side, radius * 1.6, 0, rim, 1.24);
    } else if (pattern === 'barrage') {
      const length = (shot.bounceRemaining ? 113 : 86);
      fracture(ctx, -length, 0, length + radius, 0, color, time * 15, 1.55);
      fracture(ctx, -length * 0.64, 4, length * 0.73, -4, WHITE, time * 12 + 2.3);
      diamond(ctx, 0, 0, radius, radius * 0.86, '#8deaffb0', WHITE);
      light(ctx, -radius * 0.27, 0, radius * 2.4, '#59e9ff', 0.48);
    } else if (pattern === 'chain' || pattern === 'wave') {
      poly(ctx, [[-radius * 2.8, radius * 0.55], [-radius * 0.2, -radius], [radius * 0.65, -radius * 0.7], [radius, radius * 0.39], [-radius * 0.73, radius * 0.7]], color + '81', color, 1.5);
      ellipse(ctx, 0, 0, radius * 0.69, radius * 0.41, color + '68', WHITE, 1.7);
      segment(ctx, -radius * 2.4, radius * 0.55, radius * 0.8, radius * 0.36, WHITE, 1.15);
      for (let i = 1; i <= 3; i++) {
        arc(ctx, -radius * i * 1.22, radius * 0.43, radius * (1.03 - i * 0.17), radius * 0.46, Math.PI * 1.06, Math.PI * 1.83, color + 'a4', 1.3, -0.04);
      }
    } else {
      const tail = pattern === 'beam' ? 13 : 4.5;
      poly(ctx, [[-radius * tail, 0], [-radius * 0.1, -radius], [radius * 1.26, 0], [-radius * 0.1, radius]], color + '96', color, 1.2);
      segment(ctx, -radius * (tail - 1), 0, radius * 0.72, 0, WHITE, 2.15);
      if (pattern === 'pulse') ellipse(ctx, 0, 0, radius * 0.6, radius * 0.6, VOID, WHITE, 1.1);
    }
    ctx.restore();
    return true;
  }

  window.NeonBossArt = { draw, sequence, telegraph, hazard, effect, projectile };
})();
