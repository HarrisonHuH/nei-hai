(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const BLACK = '#080915';
  const WHITE = '#fff3de';

  window.NeonAbyssArt = ({ poly, ellipse, segment, paint, grad, light, arc, eye, diamond, fracture, ritual }) => {
    function furnace(ctx, frame) {
      const { time, peak, push, primary, secondary, shell, pattern } = frame;
      const step = Math.sin(time * 2.6) * 6;
      const jaw = 17 + peak * (pattern === 'furnaceJet' ? 33 : 17) + push * 23;
      const body = grad(ctx, -170, -64, shell, '#161326');
      for (let i = 0; i < 5; i++) {
        const root = -68 + i * 27;
        const elbow = root + ((i - 2) * 11);
        const foot = elbow + (i < 2 ? -36 : 28);
        const height = -30 + (i % 2 ? -step : step);
        poly(ctx, [[root - 8, -96], [root + 12, -99], [elbow + 12, height], [foot + 11, -1], [foot - 9, 2], [elbow - 10, height + 5]], '#28202b', '#a75948', 2);
        segment(ctx, root, -86, elbow + 7, height, primary + 'bc', 1.8);
        segment(ctx, elbow + 7, height, foot + 6, -4, secondary + 'bc', 1.32);
        ellipse(ctx, elbow, height, 11, 8.5, '#291c30', primary, 1.4);
        ellipse(ctx, elbow, height, 4.4, 3.3, '#ffe1a8');
      }
      poly(ctx, [[-101, -109], [-106, -143], [-77, -170], [-47, -182], [15, -172], [51, -144], [47, -102], [19, -76], [-53, -75]], body, primary, 2.5);
      for (let i = 0; i < 5; i++) {
        const x = -82 + i * 24;
        const y = -164 - Math.sin(i * 0.82) * 14;
        poly(ctx, [[x - 8, y + 11], [x - 6, y - 10], [x + 12, y - 12], [x + 19, y + 11], [x + 14, y + 19]], '#302632', '#bb7053', 1.5);
        segment(ctx, x - 4, y - 9, x + 12, y - 10, secondary, 1.6);
        const cinder = ((time * 24 + i * 9) % 45);
        diamond(ctx, x + Math.sin(time + i * 2) * 6, y - 17 - cinder, 1.7, 2.4, primary + 'c2', null);
      }
      ellipse(ctx, -40, -125, 43, 31, '#170b1d', '#78454a', 2.2);
      ellipse(ctx, -40, -124, 33, 24, grad(ctx, -145, -101, '#c84943', '#761d3e'), primary, 1.8);
      light(ctx, -40, -126, 55, primary, 0.22 + peak * 0.31);
      for (let i = 0; i < 6; i++) {
        const x = -65 + i * 10;
        const y = -141 + (i % 2) * 4;
        segment(ctx, x, y, x + 8, y + 29, secondary, 1.9);
      }
      const snout = 106 + push * 18;
      const hinge = -92 - peak * 4;
      poly(ctx, [[5, hinge - 25], [28, hinge - 43], [75, hinge - 43], [snout - 6, hinge - 22], [snout, hinge - 8], [57, hinge + 3], [22, hinge + 3], [6, hinge - 6]], grad(ctx, hinge - 42, hinge + 3, '#664035'), primary, 2.15);
      poly(ctx, [[15, hinge + 2], [snout - 8, hinge - 3], [snout - 6, hinge + jaw * 0.74], [61, hinge + jaw + 4], [23, hinge + jaw * 0.73]], '#190b21', '#aa5160', 1.7);
      poly(ctx, [[15, hinge + jaw * 0.67], [47, hinge + jaw * 0.93], [snout - 4, hinge + jaw * 0.51], [snout + 5, hinge + jaw * 0.67], [67, hinge + jaw + 12], [36, hinge + jaw + 8], [15, hinge + jaw * 0.9]], '#492535', primary, 1.75);
      for (let i = 0; i < 7; i++) {
        const x = 28 + i * (snout - 30) / 7;
        const drop = 5 + (i % 3) * 2;
        poly(ctx, [[x, hinge + 1], [x + 7, hinge], [x + 5, hinge + drop + 3]], '#ffd19c', '#a7554d', 1);
      }
      eye(ctx, 66, hinge - 22, 16, 5 + peak * 2, secondary, push * 3);
      segment(ctx, 31, hinge - 29, 56, hinge - 29, WHITE + 'a2', 1.45);
      if (pattern === 'furnaceJet' && (peak || push)) light(ctx, snout, hinge + jaw * 0.45, 51, secondary, 0.34 + peak * 0.29);
    }

    function ossuary(ctx, frame) {
      const { time, peak, push, primary, secondary, shell, pattern, travel } = frame;
      const rolling = pattern === 'boneWheel' && push > 0;
      const r = 73 + peak * 4;
      const y = -(r + 11) + Math.sin(time * 2.3) * (rolling ? 0 : 4);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        const curl = 11 + peak * 29;
        poly(ctx, [[47, y - 32], [68, y - 71], [116 + curl * 0.6, y - 68], [134 + curl, y - 15], [111 + curl, y - 45], [81, y - 44], [65, y - 11]], grad(ctx, y - 71, y - 8, '#c6bfb1', '#37494a'), primary, 1.85);
        segment(ctx, 82, y - 62, 111 + curl * 0.57, y - 62, WHITE, 1.5);
        if (!rolling) {
          poly(ctx, [[57, y + 25], [77, y + 13], [101 + curl * 0.34, y + 45], [129 + curl, -7], [105 + curl * 0.7, -4], [91, y + 54], [74, y + 42]], '#3c4b51', secondary, 1.5);
        }
        ctx.restore();
      }
      ctx.save();
      ctx.translate(0, y);
      ctx.rotate(rolling ? travel * 9.3 : time * 0.2 - peak * 0.33);
      light(ctx, 0, 0, r * 1.47, secondary, 0.35);
      ellipse(ctx, 0, 0, r, r, '#14232e', '#819c82', 5);
      ellipse(ctx, 0, 0, r - 13, r - 13, null, primary, 1.55);
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.rotate(i * TAU / 10);
        poly(ctx, [[r - 22, -14], [r - 2, -16], [r + 14, -9], [r + 6, 0], [r + 13, 10], [r - 3, 16], [r - 24, 12]], grad(ctx, -16, 16, '#d2cdbc', shell), '#65897f', 1.75);
        segment(ctx, r - 10, -10, r + 7, -8, WHITE, 1.2);
        arc(ctx, r - 29, 0, 23, 17, Math.PI * 0.21, Math.PI * 1.79, secondary + '9f', 1.25);
        diamond(ctx, r - 18, 1, 4.4, 7, '#2f4949', primary);
        ctx.restore();
      }
      ctx.restore();
      poly(ctx, [[-38, y - 23], [-14, y - 48], [26, y - 40], [45, y - 20], [41, y + 16], [24, y + 44], [-16, y + 45], [-42, y + 16]], grad(ctx, y - 48, y + 45, '#c2c0ad', '#4f756b'), secondary, 2.05);
      poly(ctx, [[-26, y - 19], [-14, y - 31], [19, y - 29], [33, y - 12], [23, y + 18], [0, y + 24], [-24, y + 12]], '#172531', '#8eb8a1', 1.5);
      eye(ctx, 3, y - 7, 23, 13 + peak * 5, primary, push * 5);
      for (let i = 0; i < 4; i++) segment(ctx, -12 + i * 9, y + 21, -9 + i * 9, y + 35, WHITE + 'c2', 1.3);
    }

    function reactor(ctx, frame) {
      const { time, peak, push, primary, secondary, shell, pattern } = frame;
      const y = -123 + Math.sin(time * 2.85) * 8;
      const tail = -117 - peak * 19;
      light(ctx, -10, y, 111, primary, 0.23 + peak * 0.22);
      ctx.beginPath();
      ctx.moveTo(-51, y + 5);
      ctx.bezierCurveTo(tail, y - 12, tail - 18, y + 58, tail + 30, y + 78);
      ctx.bezierCurveTo(tail + 50, y + 76, tail + 58, y + 65, tail + 56, y + 53);
      ctx.bezierCurveTo(tail + 12, y + 86, tail + 22, y + 24, -10, y + 33);
      ctx.closePath();
      paint(ctx, grad(ctx, y, y + 74, shell), primary + 'b5', 1.8);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(-8, y);
        ctx.scale(1, side);
        ctx.rotate(side * 0.08);
        const spread = 27 + peak * (pattern === 'relayZap' ? 36 : 18);
        poly(ctx, [[-31, 4], [-77, 56 + spread], [-36, 55], [11, 35], [56, 63 + spread], [71, 22], [30, 9]], grad(ctx, 5, 83, '#316781', '#14253e'), side > 0 ? primary : secondary, 1.85);
        poly(ctx, [[-73, 54 + spread], [-36, 37], [14, 27], [-32, 59]], primary + '5a', secondary + '81', 1.25);
        for (let i = 0; i < 3; i++) {
          const x = 19 + i * 15;
          const lift = 31 + i * 7 + spread * (0.19 + i * 0.09);
          fracture(ctx, x - 9, 11, x * 0.27, lift - 16, i % 2 ? WHITE : primary, i);
          ellipse(ctx, x, lift, 6 + peak * 2, 9, '#162d45', primary, 1.4);
        }
        ctx.restore();
      }
      poly(ctx, [[-71, y - 7], [-44, y - 37], [-9, y - 43], [33, y - 30], [71 + push * 16, y - 17], [101 + push * 9, y - 4], [82, y + 18], [32, y + 21], [-48, y + 35]], grad(ctx, y - 43, y + 38, '#355a78'), primary, 2.2);
      poly(ctx, [[23, y - 25], [55, y - 29], [84, y - 18], [101 + push * 9, y - 4], [68, y + 6], [42, y + 3]], '#258094', secondary, 1.35);
      segment(ctx, 57, y - 14, 90 + push * 7, y - 6, WHITE, 1.7);
      eye(ctx, 59, y - 10, 13, 6.6 + peak * 2, secondary, 2);
      for (let i = 0; i < 3; i++) {
        const x = -44 + i * 23;
        ellipse(ctx, x, y - 3, 10.5, 19 + peak * 6, '#14223c', i % 2 ? secondary : primary, 1.7);
        segment(ctx, x, y - 15, x + 1, y + 7, WHITE, 1.32);
      }
      if (peak > 0.11) fracture(ctx, 80, y + 3, 39 + peak * 19, -12, primary, time * 9);
    }

    function trench(ctx, frame) {
      const { time, peak, push, primary, secondary, shell, pattern } = frame;
      const y = -106 + Math.sin(time * 2.32) * 9;
      const wingspan = 124 + peak * 24 + push * 25;
      const lift = Math.sin(time * 3.18) * 21 - (pattern === 'trenchBreach' ? peak * 21 : 0);
      light(ctx, 0, y + 3, 142, secondary, 0.17 + peak * 0.24);
      for (let i = 0; i < 6; i++) {
        const x = -57 + i * 21;
        const drift = Math.sin(time * 3 + i * 0.9) * 18;
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 21);
        ctx.bezierCurveTo(x - 3, y + 46, x - 24, y + 75, x - 11 + drift, y + 86 + i % 3 * 5);
        ctx.bezierCurveTo(x - 15 + drift, y + 65, x + 10, y + 41, x + 4, y + 18);
        paint(ctx, grad(ctx, y + 19, y + 86, '#473554', '#182737'), i % 2 ? primary + 'a8' : secondary + 'a2', 1.2);
      }
      ctx.beginPath();
      ctx.moveTo(-wingspan - 28, y + 40 + lift);
      ctx.bezierCurveTo(-wingspan + 5, y - 43, -106, y - 52, -54, y - 30);
      ctx.quadraticCurveTo(0, y - 70, 61, y - 30);
      ctx.bezierCurveTo(97, y - 55, wingspan - 5, y - 27, wingspan + 20, y + 27 - lift);
      ctx.quadraticCurveTo(wingspan - 28, y + 10, 76, y + 45);
      ctx.quadraticCurveTo(19, y + 66, -38, y + 43);
      ctx.quadraticCurveTo(-92, y + 15, -wingspan - 28, y + 40 + lift);
      ctx.closePath();
      paint(ctx, grad(ctx, y - 59, y + 62, shell, '#12233d'), primary, 2.4);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const x = side * (42 + i * 16);
          const ridge = y - 21 + i * 4 + side * i * lift * 0.16;
          ctx.beginPath();
          ctx.moveTo(x * 0.7, y + 31);
          ctx.quadraticCurveTo(x, ridge + 17, x + side * (19 + peak * 18), ridge);
          paint(ctx, null, secondary + 'c6', 1.35);
          ellipse(ctx, x + side * (19 + peak * 18), ridge, 2.15, 2.15, i % 2 ? WHITE : primary);
        }
      }
      poly(ctx, [[-46, y + 5], [-26, y - 33], [13, y - 47], [49, y - 25], [70, y + 1], [50, y + 34], [12, y + 43], [-21, y + 35]], grad(ctx, y - 52, y + 43, '#5a385e', '#16263d'), secondary, 2);
      for (let i = 0; i < 4; i++) {
        eye(ctx, -20 + i * 21, y + 2 + Math.abs(1.6 - i) * 3, 10 + (i === 2 ? 5 : 0), 4.8 + peak * 2, i % 2 ? primary : secondary, 1);
      }
      arc(ctx, 23, y + 21, 24, 8 + push * 4, 0.12, Math.PI * 0.91, primary, 1.5);
    }

    function eclipse(ctx, frame) {
      const { time, peak, push, primary, secondary, shell, pattern, phase } = frame;
      const y = -124 + Math.sin(time * 2.12) * 5;
      const reach = (pattern === 'umbraCage' ? 108 : 84) + (phase > 1 ? 15 : 0) + peak * 33;
      const halo = 56 + 10 * peak + (phase > 1 ? 7 : 0);
      light(ctx, 0, y - 30, 142, primary, 0.39);
      ellipse(ctx, 0, y - 47, halo, halo, '#0b0819', secondary, 2.3);
      arc(ctx, 0, y - 47, halo + 9, halo + 9, time * 0.16, time * 0.16 + TAU - 0.38, primary + 'ce', 1.65);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.moveTo(22, y + 22);
        ctx.bezierCurveTo(44, y - 33, reach - 5, y - 34, reach, y - 92);
        ctx.bezierCurveTo(reach + 35, y - 61, reach + 9, y - 23, reach - 13, y - 9);
        ctx.quadraticCurveTo(reach - 9, y + 44, 38, y + 78);
        ctx.quadraticCurveTo(48, y + 19, 22, y + 22);
        ctx.closePath();
        paint(ctx, grad(ctx, y - 92, y + 78, '#60273e', shell), primary, 2.15);
        for (let i = 0; i < 4; i++) {
          const x = 42 + i * (reach - 41) / 4;
          const tip = y - 51 + i * 14;
          poly(ctx, [[x, tip + 30], [x + 16, tip - 13], [x + 26 + i * 5, tip - 24], [x + 16, tip + 5], [x + 26, tip + 31]], '#57213b', secondary + 'ae', 1.25);
        }
        poly(ctx, [[23, y + 53], [38, y + 77], [27, y + 128], [15, y + 139], [23, y + 105]], '#33182c', primary, 1.6);
        ctx.restore();
      }
      poly(ctx, [[0, y - 102], [27, y - 68], [42, y - 34], [39, y + 12], [22, y + 63], [14, y + 105], [0, y + 132], [-15, y + 107], [-25, y + 62], [-39, y + 14], [-41, y - 33], [-21, y - 69]], grad(ctx, y - 104, y + 132, '#6f3545', '#15102a'), primary, 2.55);
      poly(ctx, [[0, y - 111], [7, y - 87], [27, y - 94], [42, y - 48], [13, y - 58], [0, y - 48], [-13, y - 59], [-42, y - 48], [-27, y - 92], [-7, y - 87]], '#59283b', secondary, 2.1);
      diamond(ctx, 0, y - 18, 15 + peak * 6, 29 + push * 8, '#200b25', secondary);
      diamond(ctx, 0, y - 19, 6.6 + peak * 2, 19 + push * 6, primary, WHITE);
      for (let i = 0; i < 5; i++) {
        const width = 25 - i * 3;
        arc(ctx, 0, y + 17 + i * 13, width, 8, 0.22, Math.PI * 0.85, i % 2 ? secondary + 'ac' : primary, 1.45);
      }
      if (peak > 0.35) ritual(ctx, halo + 33, time * -0.26, secondary + 'a0', 12);
    }

    function sequence(ctx, stage, { primary, secondary, radius, speed, progress, time }) {
      const sector = radius + 54;
      if (stage === 5) {
        for (let i = 0; i < 8; i++) {
          const x = (i - 3.5) * sector * 0.27;
          const h = (61 + Math.sin(i * 2.3) * 39) * speed;
          poly(ctx, [[x - 17, 4], [x - 4, -h], [x + 5, -h * 0.77], [x + 18, 2]], grad(ctx, -h, 4, secondary + 'bc', primary + '35'), i % 2 ? secondary : primary, 1.2);
          diamond(ctx, x + 2, -h - 21 - i * 2, 3.5, 8.5, primary, null);
        }
      } else if (stage === 6) {
        for (let i = 0; i < 7; i++) {
          const phase = i * Math.PI / 6;
          const x = Math.cos(phase) * sector;
          const y = -9 - Math.sin(phase) * sector * 1.1;
          arc(ctx, x, y, 21, 36, 0.17, TAU - 0.47, i % 2 ? primary : secondary, 2.3, phase - 1.6);
          diamond(ctx, x, y, 4, 13, WHITE + '9e', secondary);
        }
        light(ctx, 0, -50, sector, secondary, 0.28);
      } else if (stage === 7) {
        for (let i = 1; i <= 5; i++) {
          const s = i % 2 ? 1 : -1;
          fracture(ctx, s * i * sector * 0.17, -20, s * sector * (0.67 - i * 0.075), -56 - 22 * i, i % 2 ? primary : secondary, time * 2 + i);
        }
        arc(ctx, 0, -115, sector, sector * 0.52, 0, TAU, primary, 2.05, 0.12);
      } else if (stage === 8) {
        for (let i = 0; i < 5; i++) {
          const width = sector * (0.84 + i * 0.1);
          arc(ctx, 0, -11 - i * 19, width, 13 + width * 0.08, Math.PI * 1.13, Math.PI * 1.87, i % 2 ? primary : secondary, 2.15);
          const x = (i - 2) * sector * 0.36;
          ellipse(ctx, x, -62 - progress * 90 - i * 7, 5 + i % 3 * 2, 8, null, secondary + 'c4', 1.45);
        }
      } else {
        const sun = 64 + radius * 0.28;
        ellipse(ctx, 0, -168, sun, sun, '#0b051cc0', primary, 2.4);
        for (let i = 0; i < 3; i++) {
          arc(ctx, 0, -168, sun + i * 15, sun + i * 15, 0.2 + i * 0.78, TAU - 0.4 + i * 0.6, i % 2 ? primary : secondary, 1.7);
        }
        for (const side of [-1, 1]) {
          fracture(ctx, side * sector * 0.72, -24, side * sector * 0.23, -143, primary, side * 2);
          diamond(ctx, side * sector * 0.79, -97, 14, 32, primary + '34', secondary);
        }
      }
    }

    return { silhouettes: [furnace, ossuary, reactor, trench, eclipse], sequence };
  };
})();
