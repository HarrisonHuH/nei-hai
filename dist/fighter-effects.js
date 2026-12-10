(() => {
  'use strict';

  const WHITE = '#fff3ff';
  const TAU = Math.PI * 2;
  const COLORS = {
    ninja: ['#55ffe5', '#ad71ff'], pirate: ['#ff4e96', '#ffd275'],
    cowboy: ['#ffc34c', '#ff7d69'], monk: ['#ba89ff', '#69edff'],
    mage: ['#ffae61', '#d878ff'], ronin: ['#74deff', '#ff7493'],
  };

  window.NeonFighterEffects = ({ polygon, ellipse, line, glow, clamp }) => {
    function arc(ctx, x, y, rx, ry, start, end, color, width = 1.4, tilt = 0) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), tilt, start, end);
      ctx.stroke();
    }

    function rune(ctx, x, y, radius, sides, color, rotation = 0, squish = 1, width = 1.4) {
      const points = [];
      for (let i = 0; i < sides; i++) {
        const angle = rotation + i * TAU / sides;
        points.push([x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * squish]);
      }
      polygon(ctx, points, null, color, width);
    }

    function slice(ctx, x, y, width, height, rotation, color, opacity) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      const edge = ctx.createLinearGradient(-width * 0.55, 0, width, 0);
      edge.addColorStop(0, 'transparent');
      edge.addColorStop(0.39, color + '50');
      edge.addColorStop(0.84, color);
      edge.addColorStop(1, WHITE);
      ctx.fillStyle = edge;
      ctx.beginPath();
      ctx.moveTo(-width * 0.62, height * 0.48);
      ctx.bezierCurveTo(-width * 0.08, -height * 1.1, width * 0.74, -height, width, height * 0.49);
      ctx.bezierCurveTo(width * 0.51, -height * 0.4, -width * 0.08, -height * 0.62, -width * 0.62, height * 0.48);
      ctx.fill();
      ctx.lineWidth = Math.max(0.7, 2.35 * opacity);
      ctx.strokeStyle = WHITE;
      ctx.beginPath();
      ctx.moveTo(width * 0.27, -height * 0.58);
      ctx.quadraticCurveTo(width * 0.77, -height * 0.58, width * 0.96, height * 0.38);
      ctx.stroke();
      ctx.restore();
    }

    function bolt(ctx, x, y, length, lean, color, time, weight = 2) {
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i <= 6; i++) {
        const at = i / 6;
        ctx.lineTo(x + length * at, y + lean * at + Math.sin(i * 2.53 + time) * (i === 6 ? 2 : 8));
      }
      ctx.stroke();
    }

    function emberSeal(ctx, x, y, radius, primary, accent, spin, steps = 8) {
      arc(ctx, x, y, radius, radius * 0.83, 0, TAU, primary, 1.35);
      rune(ctx, x, y, radius * 0.81, 6, accent, spin, 0.83, 1.18);
      for (let i = 0; i < steps; i++) {
        const angle = i * TAU / steps + spin;
        const dx = Math.cos(angle) * radius;
        const dy = Math.sin(angle) * radius * 0.84;
        line(ctx, x + dx * 0.92, y + dy * 0.92, x + dx * 1.13, y + dy * 1.13, i % 2 ? accent : WHITE, 1.55);
      }
    }

    function charge(ctx, player, ground, time, reduced) {
      const ultimate = player.action === 'ultimate';
      if (!ultimate && player.action !== 'skill') return;
      const style = player.fighter.id;
      const [primary, accent] = COLORS[style] || COLORS.ninja;
      const progress = 1 - clamp(player.actionTime / (player.actionDuration || 1), 0, 1);
      const x = player.x;
      const y = Math.min(player.y + 1, ground);
      const size = (ultimate ? 77 : 46) * (0.68 + progress * 0.59);
      const motion = reduced ? 0 : time;
      ctx.save();
      ctx.globalAlpha *= (reduced ? 0.5 : 0.83) * (0.77 + Math.sin(Math.PI * progress) * 0.23);
      glow(ctx, x, y - 39, size * 1.49, primary, 0.29);
      arc(ctx, x, y + 1, size, size * 0.17, 0, TAU, accent, 1.5);
      if (style === 'ninja') {
        const start = player.actionOrigin?.x ?? x;
        for (let i = 0; i < 3; i++) bolt(ctx, start, y - 31 - i * 15, x - start + (8 + i * 9) * player.facing, -i * 7, i ? primary : accent, motion * 11 + i, 1.2 + i * 0.24);
      } else if (style === 'pirate') {
        for (let i = 1; i <= 3; i++) arc(ctx, x, y - 8 - i * 17, size + i * 13, 10 + i * 4, 0.2 + i * 1.1 + motion, 2.5 + i * 1.1 + motion, i % 2 ? primary : accent, 1.55);
      } else if (style === 'cowboy') {
        const muzzle = x + player.facing * 51;
        for (let i = 0; i < (ultimate ? 3 : 2); i++) arc(ctx, muzzle + i * 12 * player.facing, player.y - 49, 6 + progress * 8, 11 + i * 8, 0, TAU, i % 2 ? accent : primary, 1.43);
      } else if (style === 'mage') {
        const blink = ultimate ? 37 : 23;
        const tip = x + (player.facing || 1) * (47 + progress * 24);
        const shaft = player.y - 51;
        glow(ctx, tip, shaft, blink * 2.4, primary, 0.45);
        emberSeal(ctx, tip, shaft, blink * (0.78 + progress * 0.52), primary, accent, motion * 0.73, reduced ? 4 : 8);
        emberSeal(ctx, x, y - 4, size * 0.67, primary + 'b9', accent + '93', -motion * 0.29, reduced ? 4 : 6);
      } else if (style === 'ronin') {
        const heading = player.facing || 1;
        for (let i = 0; i < (ultimate ? 4 : 2); i++) {
          const w = size * (1.06 + i * 0.22);
          arc(ctx, x + (i + 1) * 13 * heading, player.y - 47 - i * 8, w, 14 + i * 7, 0.1 + i * 0.45, 2.33 + i * 0.42, i % 2 ? accent : primary, 1.7, heading * -0.21);
        }
      } else {
        rune(ctx, x, y - 9, size, 6, primary, motion * 0.48, 0.27);
        rune(ctx, x, y - 12, size * 0.63, 6, accent, -motion * 0.48, 0.38);
      }
      ctx.restore();
    }

    function basic(ctx, style, step, radius, opacity, primary, accent) {
      const power = clamp(radius, 42, 130);
      if (style === 'cowboy') {
        const length = step === 3 ? 87 : step === 2 ? 55 : 34;
        polygon(ctx, [[-9, -2], [14, -11 - step * 3], [length, 0], [20, 9 + step * 3]], accent + '91', primary, 1.25);
        line(ctx, 2, 0, length * 0.78, 0, WHITE, 2.2);
        for (let i = 0; i < step; i++) arc(ctx, 8 + i * 14, 0, 4 + i * 2, 9 + i * 3, -1.1, 1.1, primary, 1.4);
      } else if (style === 'ninja') {
        const angle = [-0.13, -1.25, 0.46][step - 1];
        slice(ctx, 23, step === 2 ? 8 : -12, power, 22 + step * 3, angle, primary, opacity);
        if (step === 3) slice(ctx, 22, 5, power * 0.81, 22, -0.67, accent, opacity * 0.91);
      } else if (style === 'pirate') {
        if (step === 1) {
          bolt(ctx, 6, 1, power * 1.11, 5, primary, 0.35, 2.7);
          arc(ctx, power * 0.84, 0, 12, 24, 0.4, TAU - 0.2, accent, 2.1);
        } else {
          slice(ctx, 16, step === 3 ? 3 : 11, power, step === 3 ? 32 : 18, step === 3 ? 0.52 : -0.05, primary, opacity);
          for (let i = 0; i < 4; i++) arc(ctx, i * power * 0.22, 17 + i * 3, 14, 4 + i * 0.35, 0.1, TAU - 0.2, accent + 'c5', 1.4, 0.16);
        }
      } else if (style === 'mage') {
        const spread = step === 2 ? 15 : 0;
        for (const y of step === 2 ? [-spread, spread] : [0]) {
          emberSeal(ctx, 16, y, 13 + step * 4, primary, accent, (1 - opacity) * 0.46, 4 + step);
          glow(ctx, 15, y, 27 + step * 6, primary, 0.41);
          line(ctx, 10, y, power * 0.76, y, WHITE, 1.6 + opacity);
        }
      } else if (style === 'ronin') {
        const angle = [0.13, -0.25, -0.92][step - 1];
        const height = [22, 21, 32][step - 1];
        slice(ctx, 24, step === 3 ? -8 : 10, power * (0.87 + 0.16 * step), height, angle, primary, opacity);
        if (step >= 2) {
          ctx.save();
          ctx.scale(step === 2 ? -1 : 1, 1);
          slice(ctx, 13, 6, power * 0.83, 17, angle + 0.48, accent, opacity * 0.8);
          ctx.restore();
        }
      } else if (step === 1) {
        rune(ctx, power * 0.65, -3, 23 + (1 - opacity) * 17, 6, primary, 0.18, 0.86, 2.4);
        line(ctx, 18, 0, power, 0, WHITE, 2.3);
      } else if (step === 2) {
        slice(ctx, power * 0.12, -3, power * 0.68, 23, 0.12, primary, opacity);
        rune(ctx, power * 0.56, -9, 30, 4, accent, Math.PI / 4, 0.82, 2.2);
      } else {
        slice(ctx, 18, 11, power, 22, -1.31, accent, opacity);
        for (let i = 0; i < 3; i++) rune(ctx, 26 + i * 12, -i * 22, 28 - i * 5, 6, primary, i * 0.29, 0.6, 1.6);
      }
    }

    function powered(ctx, fx, style, ultimate, opacity, time, reduced) {
      const [primary, accent] = COLORS[style];
      const reach = clamp(fx.size || (ultimate ? 270 : 140), 55, 420);
      const elapsed = 1 - opacity;
      const spin = reduced ? 0 : time;
      if (style === 'ninja') {
        if (ultimate) {
          const count = reduced ? 4 : 7;
          for (let i = 0; i < count; i++) {
            const a = i * TAU / count + elapsed * 0.69;
            const x = Math.cos(a) * reach * 0.55;
            const y = Math.sin(a) * reach * 0.21;
            slice(ctx, x, y, reach * 0.37, 21 + i % 3 * 9, a - 0.41, i % 2 ? primary : accent, opacity);
          }
          arc(ctx, 0, 18, reach * (0.58 + elapsed * 0.48), reach * 0.16, 0.08, TAU - 0.1, primary + 'cf', 2.1);
        } else {
          const length = Math.max(28, Math.abs(fx.x - (fx.origin?.x ?? fx.x - 94 * (fx.facing || 1))));
          for (let i = 0; i < 4; i++) bolt(ctx, 16 + i * 8, -17 + i * 11, -length - i * 16, i * 2 - 15, i % 2 ? primary : accent, i + spin * 8, 1.4 + i * 0.26);
          slice(ctx, 18, -13, reach * 0.91, 34, -0.19, primary, opacity);
        }
      } else if (style === 'pirate') {
        for (let i = 0; i < (ultimate ? 5 : 3); i++) {
          const radius = reach * (0.34 + i * 0.12 + elapsed * 0.36);
          const y = 21 - i * 12;
          arc(ctx, 0, y, radius, 12 + i * 7, 0.15 + i * 1.17, 4.02 + i * 1.17, i % 2 ? accent : primary, 1.2 + opacity * 3.1, (i - 1) * 0.07);
          if (!reduced) arc(ctx, radius * 0.85, y - i * 4, 9, 4.4, 0, TAU, accent, 1.4, i * 0.25);
        }
        slice(ctx, ultimate ? -reach * 0.17 : 25, -10, reach * (ultimate ? 0.55 : 0.84), ultimate ? 45 : 29, -0.21, primary, opacity);
      } else if (style === 'cowboy') {
        const size = ultimate ? 104 : 66;
        glow(ctx, 0, 0, size * 1.35, primary, 0.58);
        for (let i = 0; i < (ultimate ? 4 : 2); i++) {
          arc(ctx, i * size * 0.23, 0, 5 + i * 3 + elapsed * 12, (i + 1) * 8 + elapsed * 10, 0, TAU, i % 2 ? accent : primary, 1.6 + opacity);
        }
        polygon(ctx, [[-12, 0], [14, -size * 0.34], [size, 0], [15, size * 0.34]], accent + '69', primary, 1.25);
        line(ctx, -6, 0, size * 1.12, 0, WHITE, 2.3 + opacity * 1.2);
      } else if (style === 'mage') {
        const radius = (ultimate ? 74 : 45) * (0.68 + elapsed * 0.55);
        const orbit = spin * 0.48;
        glow(ctx, 0, 0, radius * 1.46, accent, 0.34);
        emberSeal(ctx, 0, 0, radius, primary, accent, orbit, reduced ? 4 : 10);
        emberSeal(ctx, 0, 0, radius * 0.63, accent, primary, -orbit, reduced ? 4 : 8);
        for (let i = 0; i < (ultimate ? 5 : 3); i++) {
          const y = (i - 2) * (ultimate ? 15 : 12);
          polygon(ctx, [[0, y - 6], [radius * 0.72, y - 3], [radius * 1.38, y + 2], [radius * 0.21, y + 6]], (i % 2 ? accent : primary) + '72', null);
        }
      } else if (style === 'ronin') {
        const blades = reduced ? 3 : ultimate ? 7 : 4;
        for (let i = 0; i < blades; i++) {
          const side = i % 2 ? -1 : 1;
          ctx.save();
          ctx.scale(side, 1);
          const radius = reach * (0.32 + (i % 4) * 0.11 + elapsed * 0.25);
          const slope = (i - 2.3) * (ultimate ? 0.185 : 0.22);
          slice(ctx, 10 + i * 3, -18 + i * 9, radius, (ultimate ? 41 : 28) - i * 2.5, slope, i % 3 === 1 ? accent : primary, opacity);
          ctx.restore();
        }
        arc(ctx, 0, 29, reach * (0.54 + elapsed * 0.44), ultimate ? 22 : 13, 0, TAU, primary + 'bc', 1.75);
      } else {
        const rings = ultimate ? 5 : 3;
        for (let i = 0; i < rings; i++) {
          const radius = reach * (0.24 + i * (ultimate ? 0.105 : 0.17) + elapsed * 0.45);
          const orbit = spin * (i % 2 ? -0.43 : 0.32);
          rune(ctx, 0, 14, radius, i % 2 ? 8 : 6, i % 2 ? accent : primary, orbit, 0.21 + i * 0.045, 1.4 + opacity * 1.4);
        }
        for (const side of [-1, 1]) {
          bolt(ctx, 8 * side, 11, reach * side * 0.81, -23 - elapsed * 14, primary, spin * 8 + side, 2.35);
        }
        glow(ctx, 0, -5, reach * 0.78, primary, 0.28);
      }
    }

    function effect(ctx, fx, time, reduced) {
      const style = fx.fighterId;
      if (!COLORS[style]) return false;
      if (fx.castStage === 'charge') return true;
      const life = clamp(fx.life / (fx.maxLife || 1), 0, 1);
      const [primary, accent] = COLORS[style];
      ctx.save();
      ctx.translate(fx.x, fx.y);
      ctx.scale(fx.facing || 1, 1);
      ctx.globalAlpha *= Math.min(1, life * 1.52) * (reduced ? 0.65 : 1);
      if (style === 'mage' && fx.pattern === 'magicSplash') {
        const radius = clamp(fx.splash || fx.size || 68, 25, 215) * (0.58 + (1 - life) * 0.6);
        glow(ctx, 0, 3, radius * 1.41, primary, 0.47);
        emberSeal(ctx, 0, 0, radius, primary, accent, (1 - life) * 0.51, reduced ? 5 : 11);
        arc(ctx, 0, 15, radius * 1.07, radius * 0.32, 0, TAU, primary + 'ac', 2.25);
        const sparks = reduced ? 4 : 9;
        for (let i = 0; i < sparks; i++) {
          const a = i * 2.399;
          const x = Math.cos(a) * radius * (0.63 + i % 3 * 0.14);
          const y = Math.sin(a) * radius * 0.61;
          polygon(ctx, [[x * 0.59, y * 0.61 - 3], [x + 4, y - 13], [x + 1, y + 2], [x * 0.69, y * 0.69 + 5]], (i % 2 ? accent : primary) + '98', i % 3 ? primary : WHITE, 1.15);
        }
      } else if (fx.moveId || fx.sourceAction === 'attack') {
        basic(ctx, style, clamp(fx.comboStep || 1, 1, 3), fx.size || 62, life, primary, accent);
      } else {
        powered(ctx, fx, style, Boolean(fx.ultimate || fx.sourceAction === 'ultimate'), life, time, reduced);
      }
      ctx.restore();
      return true;
    }

    function projectile(ctx, shot, time, reduced) {
      if (shot.fighterId === 'mage') {
        magicOrb(ctx, shot, time, reduced);
        return true;
      }
      if (shot.fighterId !== 'cowboy') return false;
      const [primary, accent] = COLORS.cowboy;
      const radius = shot.radius || 8;
      const ultimate = Boolean(shot.ultimate);
      const power = ultimate ? 1 : shot.moveId ? 0.34 + (shot.comboStep || 1) * 0.14 : 0.67;
      const tail = (47 + power * 129) * (reduced ? 0.72 : 1);
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(Math.atan2(shot.vy || 0, shot.vx || 1));
      const streak = ctx.createLinearGradient(-tail, 0, radius, 0);
      streak.addColorStop(0, 'transparent');
      streak.addColorStop(0.52, accent + '86');
      streak.addColorStop(0.88, primary);
      streak.addColorStop(1, WHITE);
      polygon(ctx, [[-tail, 0], [-radius * 2, -radius * 0.73], [radius, -radius * 0.43], [radius * 1.5, 0], [radius, radius * 0.43], [-radius * 2, radius * 0.73]], streak);
      line(ctx, -tail * 0.67, 0, radius * 1.24, 0, WHITE, ultimate ? 3.9 : 2);
      for (let i = 0; i < (ultimate ? 5 : shot.comboStep || 2); i++) {
        const shift = reduced ? 0 : (time * 36) % 11;
        arc(ctx, -i * (ultimate ? 22 : 14) - shift, 0, 3 + power * 5.2, radius * (0.94 - i * 0.1), -1.28, 1.31, i % 2 ? accent : primary, ultimate ? 2.05 : 1.24);
      }
      ctx.restore();
      return true;
    }

    function magicOrb(ctx, shot, time, reduced) {
      const [primary, accent] = COLORS.mage;
      const radius = shot.radius || 8;
      const size = Math.max(7, radius);
      const long = shot.ultimate ? 107 : shot.splash ? 71 : 45;
      const clock = reduced ? 0 : time * 1.6;
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(Math.atan2(shot.vy || 0, shot.vx || 1));
      const plasma = ctx.createLinearGradient(-long, 0, size, 0);
      plasma.addColorStop(0, 'transparent');
      plasma.addColorStop(0.64, accent + '8b');
      plasma.addColorStop(1, primary + 'fa');
      polygon(ctx, [[-long, 0], [-size * 1.18, -size * 0.65], [size * 0.67, -size * 0.83], [size, 0], [size * 0.67, size * 0.83], [-size * 1.18, size * 0.65]], plasma);
      glow(ctx, 0, 0, size * 3.2, primary, 0.53);
      ellipse(ctx, 0, 0, size * 0.73, size * 0.73, shot.ultimate ? '#33204d' : '#71376b', primary, 1.55);
      if (shot.splash || shot.ultimate) emberSeal(ctx, 0, 0, size * 1.11, primary, accent, clock, reduced ? 4 : 7);
      rune(ctx, 0, 0, size * 0.54, shot.ultimate ? 6 : 4, WHITE, -clock, 0.88, 1.3);
      for (let i = 1; i <= (reduced ? 2 : 4); i++) {
        const phase = clock + i * 1.66;
        const color = i % 2 ? primary : accent;
        ellipse(ctx, -long * i * 0.19, Math.sin(phase) * size * 0.37, 1.5 + (i % 2), 1.2, color);
      }
      ctx.restore();
    }

    function impact(ctx, hit, reduced) {
      const life = clamp(hit.life / hit.duration, 0, 1);
      const radius = (hit.heavy ? 52 : 29) * (0.65 + (1 - life) * 0.7);
      const hue = hit.color || '#ffe4ff';
      ctx.save();
      ctx.translate(hit.x, hit.y);
      ctx.globalAlpha *= life * (reduced ? 0.51 : 0.84);
      glow(ctx, 0, 0, radius * 1.68, hue, 0.58);
      const rays = reduced ? 4 : hit.heavy ? 8 : 5;
      for (let i = 0; i < rays; i++) {
        const a = i * 2.399 + 0.79;
        const x = Math.cos(a) * radius;
        const y = Math.sin(a) * radius * 0.83;
        line(ctx, x * 0.27, y * 0.31, x, y, i % 2 === 0 ? WHITE : hue, 1.6 + life * 1.9);
      }
      rune(ctx, 0, 0, radius * 0.46, 4, WHITE + 'e1', 0.17, 0.8, 2);
      ctx.restore();
    }

    return { charge, effect, projectile, impact };
  };
})();
