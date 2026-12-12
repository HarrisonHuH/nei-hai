(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const WHITE = '#f1faff';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const noise = (n) => {
    const value = Math.sin(n * 77.13 + 11.8) * 48378.4538;
    return value - Math.floor(value);
  };
  const scenes = {
    skyport: { top: '#060e26', horizon: '#375e91', hot: '#81ddff', cold: '#878aff', steel: '#213650' },
    glassgrove: { top: '#180f2c', horizon: '#915e75', hot: '#a0ffce', cold: '#f9a7d6', steel: '#2e4058' },
    skyreef: { top: '#0e1031', horizon: '#4d3b8b', hot: '#66ffe6', cold: '#c591ff', steel: '#322b5c' },
    solarfurnace: { top: '#240a23', horizon: '#b1473b', hot: '#ffae68', cold: '#ffd38d', steel: '#4c2d39' },
    auroracrown: { top: '#030b23', horizon: '#254867', hot: '#8effd8', cold: '#a5b7ff', steel: '#213653' },
    starlock: { top:'#061129', horizon:'#356b94', hot:'#60dbff', cold:'#c1edff', steel:'#1b4362' },
    moonwell: { top:'#191335', horizon:'#9b81be', hot:'#cea5ff', cold:'#ffcaeb', steel:'#4d396c' },
    jadevault: { top:'#041e22', horizon:'#438779', hot:'#61ffd2', cold:'#ffe580', steel:'#194942' },
    ashrail: { top:'#220f1c', horizon:'#ac4730', hot:'#ff7957', cold:'#ffce74', steel:'#602e32' },
    dawncore: { top:'#150d2c', horizon:'#84618b', hot:'#ffd985', cold:'#cb9bff', steel:'#483255' },
  };

  function trace(ctx, points, loop) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    if (loop) ctx.closePath();
  }

  function poly(ctx, points, fill, stroke, width = 1.5) {
    trace(ctx, points, true);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function line(ctx, points, stroke, width = 1.5) {
    trace(ctx, points, false);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width = 1.5, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), angle, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function halo(ctx, x, y, radius, color, strength = 1) {
    const gleam = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gleam.addColorStop(0, color + 'ba');
    gleam.addColorStop(0.29, color + '59');
    gleam.addColorStop(1, color + '00');
    ctx.save();
    ctx.globalAlpha *= strength;
    ctx.fillStyle = gleam;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  function paint(ctx, y1, y2, top, bottom) {
    const gradient = ctx.createLinearGradient(0, y1, 0, y2);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    return gradient;
  }

  function crystal(ctx, x, y, width, height, first, second, lean = 0) {
    const edge = [[x - width, y - height * .31], [x + lean - width * .24, y - height], [x + lean + width * .49, y - height * .79], [x + width, y - height * .26], [x, y]];
    poly(ctx, edge, second, first + 'b3');
    poly(ctx, [edge[1], edge[2], edge[3], edge[4]], first + '64');
    line(ctx, [edge[1], edge[4]], first, 1.2);
  }

  function drawBackground(ctx, state, camera, width, height, time = 0, backdrop) {
    const scene = scenes[state.level?.skyTheme];
    if (!scene) return false;
    ctx.save();
    ctx.fillStyle = paint(ctx, 0, height, scene.top, scene.horizon);
    ctx.fillRect(0, 0, width, height);
    if (backdrop?.complete && backdrop.naturalWidth > 0 && backdrop.naturalHeight > 0) {
      const zoom = Math.max((width + 101) / backdrop.naturalWidth, height / backdrop.naturalHeight);
      const imageWidth = backdrop.naturalWidth * zoom;
      const imageHeight = backdrop.naturalHeight * zoom;
      const travel = clamp(camera / Math.max(1, state.width - width), 0, 1);
      ctx.drawImage(backdrop, -(imageWidth - width) * (.15 + travel * .70), (height - imageHeight) * .53, imageWidth, imageHeight);
    }
    const veil = ctx.createLinearGradient(0, state.ground - 188, 0, state.ground + 28);
    veil.addColorStop(0, scene.top + '00');
    veil.addColorStop(.8, scene.top + '35');
    veil.addColorStop(1, scene.top + '9c');
    ctx.fillStyle = veil;
    ctx.fillRect(0, state.ground - 188, width, height - state.ground + 188);
    for (let mote = 0; mote < 21; mote += 1) {
      const x = ((noise(mote + 103) * width + time * (5 + mote * .51) - camera * .16) % width + width) % width;
      const y = 286 + noise(mote * 4 + 58) * 269;
      ctx.fillStyle = mote % 3 ? scene.cold + '80' : scene.hot + 'bc';
      ctx.fillRect(x, y, mote % 3 === 0 ? 4 : 2, 1.3);
    }
    ctx.restore();
    return true;
  }

  function drawStreet(ctx, state, camera, ground, width, height) {
    const scene = scenes[state.level?.skyTheme];
    if (!scene) return false;
    const left = Math.floor(camera / 184) * 184 - 184;
    const right = camera + width + 185;
    ctx.save();
    ctx.fillStyle = paint(ctx, ground - 12, ground + 151, scene.steel, scene.top);
    ctx.fillRect(left, ground - 12, right - left, height - ground + 20);
    const deck = paint(ctx, ground - 12, ground + 29, '#44505c', '#131c2e');
    const cladding = paint(ctx, ground + 35, ground + 112, '#424d61', scene.top);
    const recess = paint(ctx, ground + 53, ground + 118, scene.top, '#1b2336');
    ctx.fillStyle = deck;
    ctx.fillRect(left, ground - 10, right - left, 41);
    ctx.fillStyle = '#040812';
    ctx.fillRect(left, ground + 21, right - left, 8);
    line(ctx, [[left,ground - 11],[right,ground - 11]], scene.hot + 'd7', 1.8);
    line(ctx, [[left,ground + 31],[right,ground + 31]], '#5b677a', 3);
    for (let x = left; x < right; x += 184) {
      poly(ctx, [[x,ground + 41],[x + 177,ground + 41],[x + 165,ground + 104],[x + 151,ground + 119],[x + 22,ground + 121],[x + 10,ground + 102]], cladding, '#121a29', 2.5);
      poly(ctx, [[x + 17,ground + 55],[x + 154,ground + 55],[x + 148,ground + 94],[x + 138,ground + 105],[x + 32,ground + 105]], recess, '#636b79', 1.2);
      line(ctx, [[x + 6,ground - 10],[x - 10,ground + 20]], '#050b16', 2);
      line(ctx, [[x + 27,ground + 14],[x + 54,ground + 14]], scene.cold + '94', 2);
      line(ctx, [[x + 80,ground + 37],[x + 120,ground + 37]], scene.hot, 2.6);
      for (let vent = 0; vent < 5; vent += 1) {
        const at = x + 59 + vent * 12;
        line(ctx, [[at,ground + 63],[at - 11,ground + 96]], '#424e65', 2.6);
      }
      for (const rivet of [20, 162]) oval(ctx, x + rivet, ground + 48, 2, 2, '#9ba4b3', '#090e1b', .8);
      if ((x / 184) % 3 === 0) {
        poly(ctx, [[x - 14,ground - 11],[x - 12,ground - 50],[x + 2,ground - 68],[x + 35,ground - 66],[x + 39,ground - 55],[x + 13,ground - 48],[x + 9,ground - 11]], cladding, '#101929', 2.75);
        poly(ctx, [[x + 1,ground - 57],[x + 23,ground - 59],[x + 28,ground - 55],[x + 4,ground - 48]], scene.hot + 'ab', '#102232');
        line(ctx, [[x + 18,ground - 21],[x + 79,ground - 22],[x + 114,ground - 41]], '#929baa63', 1.4);
      }
    }
    ctx.restore();
    return true;
  }

  function drawBoss(ctx, enemy, x, y, time = 0, stage, reduced = false, ground = y) {
    const model = window.NeonSkyTerrestrials?.[enemy.type] || window.NeonSkyCreatures?.[enemy.type];
    if (!model) return false;
    const primary = enemy.color;
    const secondary = enemy.secondary || WHITE;
    const phase = enemy.phase === 2;
    const dead = enemy.hp <= 0;
    const windup = enemy.action === 'windup';
    const active = ['shoot', 'strike', 'charge', 'leap', 'attack', 'cast'].includes(enemy.action);
    const foray = 1 - clamp((enemy.actionTime || 0) / (enemy.actionDuration || 1), 0, 1);
    const motion = windup ? foray : active ? 1 - foray * .65 : 0;
    const pulse = reduced ? 0 : Math.sin(time * (phase ? 6.2 : 3.2) + x * .019);
    const armor = ['#243c63','#3c4167','#263f5e','#603139','#30395f'][stage - 10] || '#2e3553';
    const dark = '#10162c';
    const white = enemy.hitFlash > .08 ? '#ffffff' : WHITE;
    const scale = window.NeonContent?.bossScale ?? 1;
    const groundGap = Math.max(0, ground - y);
    const shock = clamp((enemy.hitFlash || 0) / .22, 0, 1);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.globalAlpha *= dead ? clamp((enemy.actionTime || 0) * 1.65, .13, .66) : 1;
    const groundRadius = Math.max(62, (enemy.hurtbox?.radius || 115) * 1.11 - groundGap * .22);
    oval(ctx, x, ground + 8, groundRadius, 13, '#050819c8', primary + (phase ? 'a7' : '34'), 1.6);
    if (enemy.arc && !reduced) {
      const arc = enemy.arc;
      const travel = clamp(arc.elapsed / arc.duration, 0, 1);
      const heading = Math.sign(arc.to - arc.from);
      for (let trail = 1; trail <= 4; trail += 1) {
        const past = Math.max(0, travel - trail * .077);
        const px = arc.from + (arc.to - arc.from) * past;
        const py = ground - arc.height * Math.sin(past * Math.PI) - groundRadius * .81;
        const span = groundRadius * (1.49 - trail * .19);
        ctx.save();
        ctx.globalAlpha *= .49 - trail * .063;
        line(ctx, [[px - heading * span,py + 27],[px - heading * span * .48,py - 22],[px,py - 3]], trail % 2 ? primary : secondary, 3.1);
        line(ctx, [[px - heading * span * .69,py + 52],[px - heading * span * .25,py + 37],[px + heading * 8,py + 17]], WHITE, 1.4);
        ctx.restore();
      }
    }
    if (phase || windup) {
      oval(ctx, x, ground + 4, groundRadius * (1.14 + motion * .27), 20 + pulse * 3, null, secondary + '86', 1.9);
      halo(ctx, x, y - 92, groundRadius * 1.57, primary, .29 + motion * .32);
    }
    ctx.translate(x, y);
    ctx.scale((enemy.facing || 1) * scale, scale);
    if (dead && !reduced) {
      ctx.rotate(-.36 * foray);
      ctx.translate(0, foray * 16);
    } else if (shock > .16) {
      halo(ctx, 0, -126, 143, WHITE, shock * .31);
      ctx.translate(reduced ? 0 : Math.sin(time * 61) * shock * 2.5, 0);
    }
    model(ctx, { enemy, time, motion, pulse, primary, secondary, armor, dark, white, reduced, groundGap, poly, line, oval, halo, crystal });
    ctx.restore();
    return true;
  }

  function drawMinion(ctx, enemy, x, y, time = 0, stage, reduced = false, ground = y) {
    const model = window.NeonSkyMinions?.[enemy.type];
    if (!model) return false;
    const duration = enemy.actionDuration || 1;
    const phase = 1 - clamp((enemy.actionTime || 0) / duration, 0, 1);
    const motion = enemy.action === 'windup' ? phase : ['attack', 'shoot'].includes(enemy.action) ? Math.sin(phase * Math.PI) : 0;
    const pulse = reduced ? 0 : Math.sin(time * 5 + x * .034);
    const primary = enemy.color || WHITE;
    const secondary = enemy.secondary || WHITE;
    const hit = clamp((enemy.hitFlash || 0) / .22, 0, 1);
    const dead = enemy.hp <= 0;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (dead) ctx.globalAlpha *= clamp((1 - phase) * .91, .08, .91);
    const radius = (enemy.kind === 'heavy' ? 44 : 37) - clamp((ground - y) * .13, 0, 10);
    oval(ctx, x, ground + 3, radius, 5, '#030715ac');
    ctx.translate(x, y);
    ctx.scale(enemy.facing || 1, 1);
    if (dead) ctx.rotate(-phase * .74);
    if (hit > .25) halo(ctx, 0, -49, 54, WHITE, hit * .33);
    model(ctx, { enemy, time, motion, pulse, primary, secondary, armor: '#30405b', dark: '#111724', white: WHITE, reduced, hit, poly, line, oval, halo, crystal });
    ctx.restore();
    return true;
  }

  const signatureColors = {
    gateSprint:'#60dbff', tripleHowl:'#c1edff', moonMirrors:'#cea5ff', frostVeil:'#ffcaeb',
    rootSnare:'#61ffd2', jadePounce:'#ffe580', cinderQuake:'#ff7957', slagOrbit:'#ffce74',
    hourHand:'#ffd985', midnight:'#cb9bff',
    thunderStoop: '#a2dfff', thunderSaber: '#9ceaff', prismAntlers: '#b0ffd5', prismaticStampede: '#f8a9df',
    inversionTide: '#ad8bfd', mantaWake: '#75ffd7', solarStinger: '#ffab70', heliosPincers: '#ffc467',
    auroraCollapse: '#8bffdb', whaleBore: '#b8bfff',
  };

  function drawBossSequence(ctx, cue, { ground, stage, reduced }) {
    const scene = Object.values(scenes)[stage - 10];
    if (!scene) return false;
    const progress = clamp(1 - cue.life / cue.duration, 0, 1);
    const cast = cue.kind === 'cast';
    const overdrive = cue.kind === 'overdrive';
    const collapse = cue.kind === 'collapse';
    const signature = signatureColors[cue.attackKind];
    const base = signature || scene.hot;
    const backdrop = scene.cold;
    const center = cue.y ?? ground;
    const flare = Math.min(1, progress * 10) * (1 - progress) ** .74;
    ctx.save();
    ctx.globalAlpha *= flare * (reduced ? .55 : cast && !signature ? .58 : .96);
    ctx.lineJoin = 'round';
    const radius = 89 + progress * (overdrive || collapse ? 301 : 199);
    halo(ctx, cue.x, center - 115, radius + 70, base, overdrive || collapse ? .95 : .56);
    oval(ctx, cue.x, ground + 4, radius, 10 + progress * 31, base + '28', base, 2.7);
    oval(ctx, cue.x, ground + 1, radius * .77, 8 + progress * 22, null, backdrop + 'b3', 1.8);
    if (cast) {
      for (const target of cue.targets || []) {
        halo(ctx, target, ground - 17, 86 + progress * 50, base, .73);
        oval(ctx, target, ground + 2, 42 + progress * 51, 8, null, WHITE, 2.4);
      }
    }
    const count = reduced ? 7 : overdrive || collapse ? 23 : 13;
    for (let shard = 0; shard < count; shard += 1) {
      const angle = shard * TAU / count + stage * .26;
      const dx = Math.cos(angle) * radius;
      const dy = Math.sin(angle) * radius * .54;
      const x = cue.x + dx;
      const y = center - 115 + dy;
      const size = (4 + noise(shard) * 14) * (1 - progress * .48);
      poly(ctx, [[x - size,y],[x - size * .1,y - size * 1.7],[x + size,y],[x + size * .16,y + size * .85]], (shard % 2 ? backdrop : base) + '76', WHITE, 1.55);
      if (overdrive || collapse || signature === '#a2dfff') {
        line(ctx, [[cue.x + dx * .37,center - 115 + dy * .42],[cue.x + dx * .68 + Math.sin(shard) * 12,center - 115 + dy * .58],[x,y]], base + 'b9', 1.8);
      }
    }
    if (!cast) {
      const cut = radius * .84;
      const flareTop = center - 332 - progress * 70;
      poly(ctx, [[cue.x - cut,ground + 2],[cue.x - 43,flareTop],[cue.x + 4,flareTop - 36],[cue.x + 69,flareTop],[cue.x + cut,ground + 2]], base + '14', base + '47', 2.4);
      line(ctx, [[cue.x - cut * .62,ground],[cue.x - 18,flareTop],[cue.x + cut * .59,ground]], backdrop + '9d', 2.1);
    }
    ctx.restore();
    return true;
  }

  window.NeonSkyArt = { drawBackground, drawStreet, drawBoss, drawMinion, drawBossSequence };
})();
