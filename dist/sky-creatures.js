(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const INK = '#0b1020';
  const PORCELAIN = '#d3e1e9';

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const mix = (a, b, amount) => a + (b - a) * amount;
  const smooth = (t) => t * t * (3 - 2 * t);

  function pose(enemy) {
    const duration = enemy.actionDuration || 1;
    const progress = 1 - clamp((enemy.actionTime || 0) / duration, 0, 1);
    return {
      progress, elapsed: duration * progress,
      charge: enemy.action === 'windup' ? smooth(progress) : 0,
      strike: ['attack', 'shoot', 'charge', 'leap'].includes(enemy.action) ? (1 - progress) ** 1.45 : 0,
      hurt: enemy.action === 'hurt' ? (1 - progress) ** 1.3 : 0,
      moving: clamp(Math.abs(enemy.vx || 0) / 150, 0, 1),
      move: enemy.telegraph?.kind || enemy.attackKind,
    };
  }

  function material(ctx, start, end, shades) {
    const paint = ctx.createLinearGradient(0, start, 0, end);
    for (let i = 0; i < shades.length; i++) paint.addColorStop(i / (shades.length - 1), shades[i]);
    return paint;
  }

  function solid(ctx, draw, fill, stroke = INK, width = 2.15) {
    ctx.beginPath();
    draw(ctx);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function limb(ctx, poly, line, a, b, half, upper, flank, lower) {
    ctx.save();
    ctx.translate(a[0], a[1]);
    ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    poly(ctx, [[-half * .35, -half * .45], [length * .23, -half], [length * .79, -half * .73], [length + half * .24, -half * .31], [length + half * .22, half * .32], [length * .73, half * .72], [length * .16, half * .86], [-half * .34, half * .49]], flank, INK, 2.6);
    poly(ctx, [[-half * .19, -half * .39], [length * .23, -half * .88], [length * .79, -half * .63], [length + half * .11, -half * .24], [length * .72, -half * .25], [length * .32, half * .04]], upper);
    poly(ctx, [[length * .23, half * .36], [length * .78, half * .08], [length + half * .12, half * .24], [length * .7, half * .61], [length * .19, half * .71]], lower);
    line(ctx, [[length * .28, -half * .73], [length * .73, -half * .56], [length * .86, -half * .4]], '#d7e2eb80', 1.25);
    ctx.restore();
  }

  function mantaBoss(ctx, { enemy, time, primary, secondary, white, poly, line, oval, halo }) {
    const { progress, elapsed, charge, strike, hurt, moving, move } = pose(enemy);
    const wake = move === 'mantaWake';
    const lunge = move === 'leap' || wake;
    const casting = move === 'inversionTide';
    const phase = enemy.phase > 1;
    const ripple = Math.sin(time * (2.5 + moving * .9));
    const wakeBeat = wake && strike ? strike * Math.cos(elapsed * 16.7) : 0;
    const bank = ripple * (22 + moving * 8) - charge * 23 + strike * (lunge ? 43 : 22) + wakeBeat * 12;
    const tip = -138 + bank;
    const farTip = -220 - bank * .62 + charge * 12;
    const billow = Math.sin(time * 3.2 - .55) * (12 + moving * 9);
    const rise = ripple * 9 - charge * 19 + strike * 17;
    const tailWave = Math.sin(time * 3.15 - .77) * 21 - strike * 14 + wakeBeat * 19;
    const jade = material(ctx, -229, -77, ['#aabfc7', '#627890', '#3e496a', '#161e37']);
    const membrane = material(ctx, -205, -58, ['#8b99b7', '#556a86', '#3a4168', '#1c2741']);
    const farMembrane = material(ctx, -244, -95, ['#637d99', '#485678', '#232e50', '#111b32']);
    const belly = material(ctx, -146, -72, ['#182237', '#384960', '#56656d', '#263245']);
    const mask = material(ctx, -197, -102, [PORCELAIN, '#728f9b', '#405370', '#202e50']);

    ctx.save();
    ctx.translate(hurt * -14, rise + hurt * 12);
    ctx.rotate(-moving * .035 + (casting ? charge * -.11 + strike * .09 : 0) - hurt * .065);

    const tail = [[-95, -124], [-137, -107], [-177, -91 + tailWave * .59], [-208, -108 + tailWave * .81], [-240, -122 + tailWave]];
    for (let i = 0; i < tail.length - 1; i++) limb(ctx, poly, line, tail[i], tail[i + 1], 12 - i * 1.9, '#738998', '#405572', '#26344a');
    const [tailX, tailY] = tail.at(-1);
    poly(ctx, [[tailX + 3, tailY - 8], [tailX - 29, tailY - 22], [tailX - 21, tailY - 4], [tailX - 37, tailY + 13], [tailX - 13, tailY + 8], [tailX + 1, tailY + 3]], '#425978', INK, 2.1);
    line(ctx, [[tailX + 2, tailY - 2], [tailX - 19, tailY - 3], [tailX - 30, tailY + 8]], '#8ebda6', 1.54);

    solid(ctx, (p) => {
      p.moveTo(-17, -182);
      p.bezierCurveTo(-71, -201, -145, farTip - 41, -224, farTip);
      p.bezierCurveTo(-190, farTip + 20, -184, -161 + billow, -160, -126 + billow);
      p.quadraticCurveTo(-113, -139 + billow * .5, -64, -104);
      p.quadraticCurveTo(-27, -127, -17, -182);
    }, farMembrane, INK, 3.2);
    poly(ctx, [[-221, farTip + 1], [-155, farTip - 13], [-110, -186], [-157, -154 + billow * .5], [-176, -155 + billow * .74]], '#65748b', '#27344f', 1.6);
    for (let i = 0; i < 4; i++) {
      const x = -175 + i * 24;
      const upper = mix(farTip + 20, -189, i / 4);
      const low = mix(-148 + billow, -111, i / 4);
      poly(ctx, [[x - 8, upper], [x + 9, upper + 3], [x + 26, low - 5], [x + 10, low - 3]], i % 2 ? '#4b627b' : '#536982', '#293952', 1.28);
    }

    solid(ctx, (p) => {
      p.moveTo(-160, -136);
      p.bezierCurveTo(-133, -192, -54, -229, 10, -218);
      p.bezierCurveTo(65, -215, 116, -201, 151, -170);
      p.bezierCurveTo(176, -139, 144, -100, 104, -91);
      p.bezierCurveTo(19, -65, -114, -90, -160, -136);
    }, jade, INK, 3.6);
    solid(ctx, (p) => {
      p.moveTo(-147, -136);
      p.bezierCurveTo(-50, -118, 4, -108, 74, -120);
      p.bezierCurveTo(107, -126, 139, -143, 158, -150);
      p.bezierCurveTo(149, -108, 125, -99, 104, -91);
      p.bezierCurveTo(8, -62, -108, -91, -147, -136);
    }, belly, '#101a30', 2.05);

    for (let i = 0; i < 6; i++) {
      const x = -112 + i * 26;
      const y = -143 - Math.sin((i + 1) * .55) * 19;
      poly(ctx, [[x - 9, y - 2], [x + 8, y - 7], [x + 21, y + 3], [x + 15, y + 17], [x, y + 16]], '#242a49', '#68819a', 1.25);
      poly(ctx, [[x - 5, y - 2], [x + 7, y - 4], [x + 13, y + 2], [x, y + 3]], '#9baeb8');
    }

    solid(ctx, (p) => {
      p.moveTo(-25, -153);
      p.bezierCurveTo(49, -158, 107, tip - 21, 222, tip);
      p.bezierCurveTo(248, tip + 5, 264, tip + 18, 241, tip + 22);
      p.bezierCurveTo(185, tip + 30, 177, -77 + billow * .55, 113, -73 + billow);
      p.bezierCurveTo(67, -69 + billow, 9, -84, -25, -153);
    }, membrane, INK, 3.4);
    solid(ctx, (p) => {
      p.moveTo(-18, -151);
      p.bezierCurveTo(55, -153, 133, tip - 18, 225, tip);
      p.quadraticCurveTo(175, tip + 16, 121, -119 + billow * .18);
      p.quadraticCurveTo(57, -101, -18, -151);
    }, '#677e98', '#2a3a56', 1.8);
    for (let i = 0; i < 8; i++) {
      const at = i / 8;
      const x = 26 + i * 24;
      const y = mix(-129, tip + 9, at);
      const bottom = mix(-99, tip + 28, at) + Math.sin(at * Math.PI) * (18 + billow * .5);
      poly(ctx, [[x - 8, y + 2], [x + 11, y - 6], [x + 17, bottom - 2], [x + 3, bottom + 3]], i % 2 ? '#4b5779' : '#506881', '#26354f', 1.32);
      line(ctx, [[x - 2, y + 1], [x + 7, y - 2], [x + 11, mix(y, bottom, .45)]], i === 5 ? secondary : '#a3b6c5', i === 5 ? 1.85 : 1.22);
    }

    solid(ctx, (p) => {
      p.moveTo(-14, -190);
      p.bezierCurveTo(21, -226, 79, -217, 120, -194);
      p.quadraticCurveTo(155, -181, 165, -160);
      p.quadraticCurveTo(137, -151, 114, -163);
      p.quadraticCurveTo(61, -147, 27, -154);
      p.quadraticCurveTo(4, -163, -14, -190);
    }, mask, INK, 2.6);
    poly(ctx, [[69, -187], [102, -192], [133, -178], [130, -166], [107, -160], [76, -165]], '#111c33', '#526e83', 2.02);
    poly(ctx, [[81, -179], [104, -183], [126, -175], [110, -169], [84, -171]], phase ? white : secondary, '#3f657e', 1.3);
    oval(ctx, 114, -175, 3.2 + charge * 2.1, 3.6, '#17223c');
    const horn = charge * 16 + strike * 14;
    poly(ctx, [[112, -155], [143, -155], [171 + horn, -150 - horn * .41], [155 + horn * .43, -127], [140, -140], [108, -139]], '#60788f', INK, 2.15);
    line(ctx, [[130, -152], [148, -151], [162 + horn, -149 - horn * .35]], '#c4dde2', 1.7);

    if (phase || charge > .12 || strike > .2) {
      const vent = 1.1 + (casting ? charge * 4.2 + strike * 2.1 : charge * 1.7 + Math.abs(wakeBeat) * 2.6);
      halo(ctx, 116, -144, 58, primary, .13 + vent * .041);
      for (let i = 0; i < 4; i++) {
        const x = 47 + i * 17;
        const y = -132 + Math.sin(i * .75) * 5;
        oval(ctx, x, y, 5.1, vent, '#17243a', '#567782', 1.2);
        oval(ctx, x, y, 3.2, vent * .6, i % 2 ? primary : secondary);
      }
      if (strike && casting) {
        line(ctx, [[135, -135], [153 + progress * 16, -131], [174 + progress * 37, -115]], secondary + 'b9', 3.15 * strike + .48);
      }
    }
    ctx.restore();
  }

  function stingerHeight(elapsed) {
    if (elapsed < .12) return mix(-107, -41, smooth(elapsed / .12));
    if (elapsed < .18) return -41;
    if (elapsed < .32) return mix(-41, -142, smooth((elapsed - .18) / .14));
    if (elapsed < .4) return -142;
    if (elapsed < .58) return mix(-142, -38, smooth((elapsed - .4) / .18));
    if (elapsed < .67) return -38;
    return mix(-38, -190, smooth(clamp((elapsed - .67) / .16, 0, 1)));
  }

  function scorpionBoss(ctx, { enemy, primary, secondary, white, poly, line, oval, halo }) {
    const { progress, elapsed, charge, strike, hurt, moving, move } = pose(enemy);
    const solar = move === 'solarStinger';
    const pincer = move === 'heliosPincers';
    const phase = enemy.phase > 1;
    const hop = enemy.action === 'retreat' || enemy.action === 'leap' || !!enemy.arc;
    const distance = (enemy.x || 0) * (enemy.facing || 1);
    const stride = 70 + moving * 13;
    const strideWave = Math.cos(distance / stride * TAU * 2);
    const bob = hop ? -12 : -3 * moving + strideWave * moving * 3.2 + charge * (pincer ? 20 : 9) + strike * 11 + hurt * 11;
    const onslaught = solar ? strike : strike * .34;
    const lock = solar ? charge * charge * .9 : 0;
    const beamFold = solar && strike ? stingerHeight(elapsed) + 190 : lock * 121;
    const beamReach = solar && strike ? 84 * (1 - clamp((elapsed - .66) / .17, 0, 1)) : lock * 74;
    const body = material(ctx, -178, -51, ['#e4a27c', '#ae6147', '#7c493f', '#422737', '#241d2e']);
    const dorsal = material(ctx, -175, -82, ['#f0b68c', '#bd7158', '#885348', '#492d39']);
    const claw = material(ctx, -157, -57, ['#db9a76', '#b46145', '#774542', '#3b2938']);
    const trim = material(ctx, -162, -54, ['#e6b29b', '#b47963', '#7b4b47', '#412c3a']);

    const rear = -100;
    const t = [[rear, -110 + bob], [-139, -149 + bob - lock * 7], [-145 + lock * 10, -197 - lock * 18], [-106 + lock * 31, -241 - lock * 11],
      [-46 + beamReach * .35, -253 + beamFold * .13], [12 + beamReach * .66, -242 + beamFold * .5],
      [66 + beamReach * .88, -213 + beamFold * .7], [105 + beamReach, -190 + beamFold]];

    for (let i = 0; i < t.length - 1; i++) {
      const last = i > 3;
      limb(ctx, poly, line, t[i], t[i + 1], 22 - i * 1.45, last ? '#d39871' : '#cc795c', last ? '#945344' : '#844b41', '#573044');
      oval(ctx, t[i + 1][0], t[i + 1][1], 7.6 - i * .52, 7.1 - i * .54, '#382735', '#956458', 1.12);
      if (phase || (solar && charge > .27)) oval(ctx, t[i + 1][0], t[i + 1][1] - 1, 2.5, 2.2, i % 2 ? primary : secondary);
    }
    const [tx, ty] = t.at(-1);
    const needle = solar ? 38 + 22 * onslaught + 7 * lock : 38;
    poly(ctx, [[tx - 15, ty - 11], [tx + 14, ty - 14], [tx + needle, ty - 4 + lock * 3], [tx + needle + 12, ty + 11 - onslaught * 8], [tx + 19, ty + 25 - onslaught * 14], [tx - 9, ty + 16]], '#9e5844', INK, 2.62);
    poly(ctx, [[tx - 7, ty - 10], [tx + 14, ty - 10], [tx + needle, ty - 3 + lock * 3], [tx + 16, ty + 1]], '#dea17b', '#b2725d', 1.25);
    poly(ctx, [[tx + 12, ty], [tx + needle, ty - 1], [tx + needle + 10, ty + 11 - onslaught * 8], [tx + 23, ty + 9]], '#542f3c');
    if (solar && (charge > .08 || strike)) {
      const glow = .2 + charge * .35 + strike * .12;
      halo(ctx, tx + needle * .62, ty + 2, 36 + charge * 13, primary, glow);
      line(ctx, [[tx + 13, ty - 1], [tx + needle * .72, ty + 3], [tx + needle + 8, ty + 10 - onslaught * 8]], white, 2.1 + 1.6 * charge);
    }

    const leg = (side, i) => {
      const base = -135 + i * 54;
      const depth = side < 0 ? 0 : 12;
      const running = moving > .045 && !hop;
      const walk = distance / stride + i * .28 + (side < 0 ? .51 : 0);
      const phase = walk - Math.floor(walk);
      const planted = .62;
      const swinging = running && phase >= planted;
      const travel = clamp((phase - planted) / (1 - planted), 0, 1);
      const toeShift = running ? (phase < planted ? stride * (.31 - phase) : stride * mix(-.31, .31, smooth(travel))) : 0;
      const lifted = swinging ? Math.sin(travel * Math.PI) * (27 + moving * 4) : 0;
      const kneeX = base + (i - 1.55) * 24 + toeShift * .26;
      const kneeY = -69 + depth + bob * .28 - lifted * .2 - (hop ? 13 : 0);
      const toeX = base + (i - 1.52) * 46 + toeShift + (hop ? -14 + i * 4 : 0);
      const toeY = -3 - lifted - (hop ? 25 + Math.sin(progress * Math.PI) * 16 : 0) - (side < 0 ? 5 : 0);
      const root = [base, -106 + bob + depth];
      const knee = [kneeX, kneeY];
      const ankle = [mix(kneeX, toeX, .75), toeY - 14];
      const far = side < 0;
      limb(ctx, poly, line, root, knee, far ? 10.3 : 13.8, far ? '#885f63' : '#c08b71', far ? '#674650' : '#985c50', '#4a3040');
      limb(ctx, poly, line, knee, ankle, far ? 8.9 : 11.7, far ? '#8f6864' : '#c38762', far ? '#6c464c' : '#9d644c', '#4c3748');
      limb(ctx, poly, line, ankle, [toeX, toeY], far ? 5.1 : 6.7, '#a98168', '#794b48', '#473241');
      oval(ctx, kneeX, kneeY, far ? 7.5 : 9.8, 7, '#382734', '#a27462', 1.2);
      oval(ctx, kneeX + 1.5, kneeY - 1.7, 3.2, 3.1, far ? '#885d60' : '#D19772');
      poly(ctx, [[toeX - 13, toeY], [toeX - 4, toeY - 8], [toeX + 13, toeY - 5], [toeX + 22, toeY + 1], [toeX + 2, toeY + 3]], far ? '#573943' : '#815447', INK, 1.5);
    };

    for (let i = 0; i < 4; i++) leg(-1, i);
    for (let i = 0; i < 4; i++) leg(1, i);

    solid(ctx, (p) => {
      p.moveTo(-149, -101 + bob);
      p.bezierCurveTo(-145, -144 + bob, -105, -166 + bob, -49, -166 + bob);
      p.bezierCurveTo(-2, -167 + bob, 25, -151 + bob, 79, -150 + bob);
      p.bezierCurveTo(122, -147 + bob, 145, -111 + bob, 115, -86 + bob);
      p.bezierCurveTo(86, -59 + bob, -85, -55 + bob, -149, -101 + bob);
    }, body, INK, 3.5);
    for (let i = 0; i < 5; i++) {
      const x = -139 + i * 37;
      const yy = -144 - Math.sin((i + .5) * .7) * 24 + bob;
      poly(ctx, [[x - 4, yy + 21], [x + 15, yy], [x + 28, yy + 6], [x + 32, yy + 26], [x + 21, yy + 67], [x + 3, yy + 62], [x - 2, yy + 40]], dorsal, '#422c37', 1.75);
      poly(ctx, [[x + 1, yy + 21], [x + 15, yy + 4], [x + 25, yy + 9], [x + 20, yy + 21], [x + 10, yy + 25]], '#d39374');
      line(ctx, [[x + 23, yy + 30], [x + 18, yy + 46], [x + 18, yy + 54]], i % 3 === 1 && phase ? primary : '#63404a', 2.45);
    }

    for (const arm of [-1, 1]) {
      const far = arm === -1;
      const lift = far ? -25 : 0;
      const brace = moving * Math.sin(distance / stride * TAU + arm * Math.PI * .5) * 9;
      const x = 151 + (far ? -30 : 0) + strike * (pincer ? 46 : 26) - charge * 15;
      const y = -96 + lift + bob + brace;
      const grip = 5 + charge * (pincer ? 37 : 21) + strike * (pincer ? 9 : 13) + hurt * 12;
      limb(ctx, poly, line, [89 + (far ? -16 : 0), y - 10], [x - 48, y + 17], far ? 12 : 15, '#ca9c78', '#945b4c', '#4b3140');
      limb(ctx, poly, line, [x - 46, y + 17], [x - 7, y + 2], far ? 10 : 15, '#cf9972', '#865047', '#51313a');
      solid(ctx, (p) => {
        p.moveTo(x - 28, y + 6);
        p.bezierCurveTo(x - 26, y - 24, x - 9, y - 39, x + 19, y - 42);
        p.bezierCurveTo(x + 55, y - 43 - grip * .29, x + 79, y - 38 - grip * .63, x + 94, y - 15 - grip);
        p.bezierCurveTo(x + 66, y - 19 - grip, x + 54, y - 10 - grip * .82, x + 43, y - 3 - grip * .46);
        p.bezierCurveTo(x + 37, y + 18, x + 3, y + 22, x - 28, y + 6);
      }, claw, INK, 2.65);
      poly(ctx, [[x - 17, y - 2], [x + 23, y + 5], [x + 56, y + 9 + grip * .53], [x + 81, y + 15 + grip], [x + 58, y + 27 + grip * .68], [x + 16, y + 36], [x - 6, y + 31]], trim, INK, 2.38);
      poly(ctx, [[x - 12, y - 15], [x + 19, y - 35], [x + 59, y - 34 - grip * .55], [x + 73, y - 28 - grip * .68], [x + 27, y - 24]], '#d59775', '#a8685a', 1.05);
      line(ctx, [[x + 12, y + 13], [x + 39, y + 16 + grip * .2], [x + 65, y + 18 + grip * .59]], '#f1ba91', 1.6);
    }

    const faceY = -112 + bob;
    poly(ctx, [[60, faceY - 21], [79, faceY - 32], [111, faceY - 23], [127, faceY - 1], [114, faceY + 19], [87, faceY + 28], [65, faceY + 16]], dorsal, INK, 2.45);
    poly(ctx, [[71, faceY - 13], [88, faceY - 18], [116, faceY - 10], [111, faceY + 4], [89, faceY + 6], [74, faceY + 3]], '#2a2237', '#814b45', 1.78);
    for (let i = 0; i < 4; i++) oval(ctx, 79 + i * 9, faceY - 7 - (i % 2) * 2, 3 + charge * .9, 2.3, i === 2 ? white : secondary);
    poly(ctx, [[84, faceY + 15], [99, faceY + 13], [125, faceY + 15], [118, faceY + 29], [101, faceY + 33]], '#875345', '#362330', 1.55);
  }

  function whaleBoss(ctx, { enemy, time, primary, secondary, white, poly, line, oval, halo }) {
    const { elapsed, charge, strike, hurt, moving, move } = pose(enemy);
    const phase = enemy.phase > 1;
    const casting = move === 'auroraCollapse';
    const bore = move === 'whaleBore';
    const boreWave = bore && strike ? strike * (0.57 + Math.cos(elapsed * 15.9) * .43) : 0;
    const bodyWave = Math.sin(time * (1.64 + moving * .43));
    const wag = Math.sin(time * (2.16 + moving * .76) - 1.4) * (17 + moving * 14 + strike * 7);
    const paddle = Math.sin(time * 1.9 + 1.62) * 14 - charge * 13 + strike * 29 + boreWave * 18;
    const drop = charge * 7 + strike * (casting ? 28 : 11) + hurt * 14 + boreWave * 7;
    const mouth = casting ? charge * 21 + strike * 41 : charge * 9 + strike * 19 + boreWave * 39;
    const body = material(ctx, -307, -75, ['#a9b8c6', '#7389a5', '#536687', '#364865', '#222e49']);
    const lower = material(ctx, -177, -55, ['#222d42', '#3c4e65', '#637284', '#2a3751']);
    const fairing = material(ctx, -295, -123, ['#b1bfd0', '#7288a3', '#4e647e', '#293e5b']);
    const fin = material(ctx, -244, -58, ['#8596aa', '#5f7c94', '#405776', '#21334d']);

    ctx.save();
    ctx.translate(-hurt * 14, bodyWave * 10 - charge * 14 + strike * 13);
    ctx.rotate(-moving * .042 - charge * .056 + strike * .045 - hurt * .075);

    solid(ctx, (p) => {
      p.moveTo(-124, -164);
      p.bezierCurveTo(-185, -151, -209, -172 + wag, -276, -218 + wag);
      p.bezierCurveTo(-271, -180 + wag, -246, -153 + wag, -216, -149 + wag * .49);
      p.bezierCurveTo(-253, -143 + wag * .59, -255, -105 + wag, -282, -95 + wag);
      p.bezierCurveTo(-237, -90 + wag, -202, -110 + wag * .69, -188, -131);
      p.bezierCurveTo(-160, -119, -128, -127, -109, -145);
    }, fin, INK, 3.45);
    poly(ctx, [[-267, -209 + wag], [-249, -187 + wag], [-213, -164 + wag * .5], [-159, -150], [-189, -140], [-222, -151 + wag * .4]], '#7894a1', '#34475e', 1.55);
    poly(ctx, [[-191, -135], [-216, -145 + wag * .46], [-236, -132 + wag], [-274, -98 + wag], [-243, -105 + wag], [-211, -121 + wag * .4]], '#516b7b', '#283a56', 1.35);
    line(ctx, [[-254, -188 + wag], [-225, -166 + wag * .65], [-204, -159 + wag * .25]], '#b5d0d9', 1.75);

    solid(ctx, (p) => {
      p.moveTo(-154, -172);
      p.bezierCurveTo(-96, -215, -29, -267, 23, -274);
      p.bezierCurveTo(62, -312, 148, -300, 195, -266);
      p.bezierCurveTo(233, -244, 263, -207, 275, -176 + drop * .17);
      p.bezierCurveTo(295, -119 + drop * .27, 229, -83 + drop * .63, 166, -82 + drop * .55);
      p.bezierCurveTo(61, -62, -77, -98, -163, -142);
      p.quadraticCurveTo(-179, -159, -154, -172);
    }, body, INK, 3.8);

    solid(ctx, (p) => {
      p.moveTo(-135, -153);
      p.bezierCurveTo(-74, -141, -7, -140, 63, -147);
      p.bezierCurveTo(129, -147, 204, -142 + drop, 274, -151 + drop * .39);
      p.bezierCurveTo(250, -106 + drop, 218, -88 + drop * .62, 166, -82 + drop * .53);
      p.bezierCurveTo(37, -65, -60, -99, -135, -153);
    }, lower, '#1c2a45', 2.45);

    for (let i = 0; i < 7; i++) {
      const x = -67 + i * 36;
      const top = -214 - Math.sin(i * .49 + .18) * 39;
      const end = -154 - Math.sin(i * .5) * 15;
      poly(ctx, [[x - 20, top + 22], [x + 3, top - 6], [x + 30, top - 9], [x + 42, top + 7], [x + 20, end], [x - 8, end - 5], [x - 15, end - 17]], fairing, '#34455e', 1.88);
      poly(ctx, [[x - 17, top + 18], [x + 3, top - 3], [x + 26, top - 6], [x + 21, top + 4], [x + 2, top + 12]], '#8c9eb1');
      poly(ctx, [[x - 4, end - 12], [x + 19, end - 13], [x + 18, end - 3], [x - 9, end - 8]], '#29364f');
      if (i % 2 === 0 || phase) oval(ctx, x + 14, top + 22, 2.2, 2.2, i === 4 ? secondary : '#abd0dc');
    }

    solid(ctx, (p) => {
      p.moveTo(70, -145);
      p.bezierCurveTo(42, -164, 17, -130, -2, -105);
      p.bezierCurveTo(-27, -78, -63 - paddle * .44, -55 + paddle * .78, -96 - paddle * .47, -66 + paddle * .66);
      p.bezierCurveTo(-68, -46 + paddle * .71, -17, -62 + paddle * .44, 14, -76 + paddle * .22);
      p.bezierCurveTo(43, -90, 77, -107, 98, -136);
    }, fin, INK, 3.05);
    poly(ctx, [[-87 - paddle * .42, -66 + paddle * .64], [-32, -76 + paddle * .38], [13, -105], [52, -142], [71, -141], [46, -109], [8, -83]], '#6b839c', '#344b66', 1.48);
    for (let i = 0; i < 5; i++) {
      const x = -54 + i * 22 - paddle * .11;
      const y = -70 - i * 8 + paddle * (.44 - i * .055);
      poly(ctx, [[x - 19, y + 11], [x + 9, y - 6], [x + 27, y - 10], [x + 20, y + 3], [x - 2, y + 12]], '#56728a', '#354c66', 1.32);
    }
    line(ctx, [[-82 - paddle * .39, -68 + paddle * .62], [-39, -81 + paddle * .38], [-4, -101], [41, -134]], '#b6cbdc', 1.85);

    solid(ctx, (p) => {
      p.moveTo(130, -263);
      p.bezierCurveTo(163, -273, 197, -260, 230, -227);
      p.quadraticCurveTo(257, -208, 270, -186 + drop * .25);
      p.quadraticCurveTo(242, -192, 219, -175);
      p.quadraticCurveTo(190, -171, 169, -188);
      p.quadraticCurveTo(150, -217, 130, -263);
    }, fairing, '#384a65', 2.3);
    poly(ctx, [[171, -218], [191, -231], [224, -221], [239, -207], [219, -191], [188, -191]], '#1e2941', '#7396a6', 1.85);
    oval(ctx, 207, -209, 14 + charge * 4, 5.8, phase ? white : secondary, '#4d7c88', 1.7, -.16);
    oval(ctx, 211, -209, 4.3, 5.7, '#151f35');
    line(ctx, [[169, -231], [187, -237], [208, -233]], '#d2dfe7', 1.75);

    solid(ctx, (p) => {
      p.moveTo(126, -159);
      p.bezierCurveTo(179, -174, 227, -155, 272, -170 + drop * .29);
      p.bezierCurveTo(265, -149 + mouth * .58, 239, -134 + mouth, 182, -144 + mouth * .77);
      p.quadraticCurveTo(146, -149 + mouth * .63, 126, -159);
    }, mouth > 9 ? '#301e43' : '#16243c', '#162136', 2.25);
    for (let i = 0; i < 8; i++) {
      const x = 158 + i * 14;
      const y = -159 + Math.sin(i * 1.2) * 4;
      const tooth = 6 + mouth * (.23 + (i % 3) * .05);
      poly(ctx, [[x - 4, y + 2], [x + 2, y], [x + 6, y + tooth], [x + 1, y + tooth + 2]], '#b2c1ca', '#657582', .75);
    }
    for (let i = 0; i < 6; i++) {
      const x = 92 + i * 25;
      const yy = -126 + i * 2 + mouth * .42;
      solid(ctx, (p) => {
        p.moveTo(x - 8, yy - 5);
        p.quadraticCurveTo(x + 11, yy + 7, x + 9, yy + 22);
        p.quadraticCurveTo(x + 4, yy + 32, x - 3, yy + 30);
        p.quadraticCurveTo(x + 1, yy + 9, x - 8, yy - 5);
      }, '#263548', '#536779', 1.19);
      if (phase || (casting && charge > .25)) line(ctx, [[x - 2, yy + 2], [x + 5, yy + 13], [x + 3, yy + 22]], i % 2 ? secondary : primary, 1.4 + charge * 1.3);
    }

    const beam = casting ? charge + strike * .8 : charge * (bore ? .54 : .24) + boreWave * .46;
    if (beam > .09 || phase) {
      halo(ctx, 204, -151 + mouth * .45, 64, secondary, .14 + beam * .29);
      for (let i = 0; i < 3; i++) {
        const x = 88 + i * 29;
        const y = -273 + i * 3;
        poly(ctx, [[x - 11, y + 3], [x, y - 11 - beam * 13], [x + 14, y + 1], [x + 2, y + 8]], '#637a9a', '#263554', 1.35);
        line(ctx, [[x - 4, y + 2], [x + 1, y - 7 - beam * 7], [x + 8, y + 2]], i % 2 ? primary : secondary, 1.4 + beam);
      }
    }
    ctx.restore();
  }

  window.NeonSkyCreatures = { mantaBoss, scorpionBoss, whaleBoss };
})();
