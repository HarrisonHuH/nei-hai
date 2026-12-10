(() => {
  'use strict';

  const INK = '#08101e';
  const clamp = (n, low, high) => Math.max(low, Math.min(high, n));

  const MATERIALS = {
    cloud: { top: '#91b8ce', mid: '#486d88', low: '#1d314a', far: '#263d56', rim: '#b4d9e8', joint: '#142536' },
    prism: { top: '#87ac9c', mid: '#46776d', low: '#19333b', far: '#233e46', rim: '#beded1', joint: '#14282e' },
    storm: { top: '#aca0d8', mid: '#655589', low: '#31274e', far: '#3b3059', rim: '#cec0f2', joint: '#201936' },
    solar: { top: '#d89162', mid: '#9c4e3b', low: '#552a38', far: '#613845', rim: '#ffbd84', joint: '#34202b' },
    aurora: { top: '#9da9db', mid: '#556895', low: '#293954', far: '#374966', rim: '#bccafb', joint: '#192637' },
  };

  function movement(enemy, time, rate, amplitude) {
    const moving = enemy.action === 'run' || Math.abs(enemy.vx || 0) > 48;
    const airborne = Math.abs(enemy.vy || 0) > 65 || enemy.kind === 'leap' && enemy.action === 'attack' && enemy.charge;
    const phase = time * rate + ((enemy.id || 0) % 11) * .61;
    const stride = moving && time ? Math.sin(phase) * amplitude : 0;
    const progress = 1 - clamp((enemy.actionTime ?? 0) / (enemy.actionDuration || 1), 0, 1);
    const winding = enemy.action === 'windup';
    const striking = enemy.action === 'attack' || enemy.action === 'shoot';
    return {
      airborne, stride, phase, winding, striking,
      guard: winding || enemy.action === 'guard',
      power: winding ? progress : striking ? Math.sin(progress * Math.PI) : 0,
      recoil: enemy.action === 'hurt' ? -6 : 0,
      bob: airborne ? -2 : moving && time ? Math.abs(Math.cos(phase)) * -3 : Math.sin(time * 3.2) * 1.15,
    };
  }

  function metal(ctx, material, top = -106, bottom = -28) {
    const fill = ctx.createLinearGradient(-20, top, 16, bottom);
    fill.addColorStop(0, material.top);
    fill.addColorStop(.47, material.mid);
    fill.addColorStop(1, material.low);
    return fill;
  }

  function strut(ctx, kit, from, to, startWidth, endWidth, material, far = false) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy) || 1;
    const nx = dy / length;
    const ny = -dx / length;
    const at = (point, offset) => [point[0] + nx * offset, point[1] + ny * offset];
    const points = [at(from, startWidth), at(from, -startWidth), at(to, -endWidth), at(to, endWidth)];
    const ridge = [at(from, startWidth * .34), at(to, endWidth * .34)];
    kit.poly(ctx, points, far ? material.far : material.low, INK, 2.2);
    kit.poly(ctx, [points[0], ridge[0], ridge[1], points[3]], far ? material.low : material.mid);
    kit.line(ctx, ridge, far ? material.mid : material.rim, .9);
  }

  function joint(ctx, kit, at, radius, material, near = true) {
    kit.oval(ctx, at[0], at[1], radius, radius * .86, material.joint, INK, 1.2);
    kit.oval(ctx, at[0], at[1], radius * .39, radius * .35, near ? material.rim : material.mid);
  }

  function leg(ctx, kit, root, knee, foot, material, bulk, far = false) {
    const [x, y] = foot;
    strut(ctx, kit, root, knee, bulk, bulk * .85, material, far);
    joint(ctx, kit, knee, bulk * .72, material, !far);
    strut(ctx, kit, knee, [x - 2, y - 6], bulk * .77, bulk * .69, material, far);
    kit.poly(ctx, [[x - bulk, y - 9], [x + bulk * .43, y - 10], [x + bulk * 1.52, y - 5],
      [x + bulk * 1.67, y - 1], [x - bulk, y - 1]], far ? material.far : material.mid, INK, 2.1);
    if (!far) kit.line(ctx, [[x - bulk * .35, y - 6], [x + bulk * .65, y - 5]], material.rim, 1.2);
  }

  function legs(ctx, kit, pose, material, weight, hip = -43) {
    for (const side of [-1, 1]) {
      const lead = pose.stride * side;
      const foot = [side * (9 + weight * .37) + lead, pose.airborne ? -8 - side * 3 : -Math.max(0, lead) * .41];
      const knee = [side * 8 + lead * .65 + (pose.winding ? -3 : 3), hip * .52 + pose.bob * .48 - (pose.airborne ? 4 : 0)];
      leg(ctx, kit, [side * 7 + (pose.recoil || 0), hip + pose.bob], knee, foot, material, weight, side < 0);
    }
  }

  function arm(ctx, kit, shoulder, elbow, hand, material, weight, far = false) {
    strut(ctx, kit, shoulder, elbow, weight, weight * .74, material, far);
    joint(ctx, kit, elbow, weight * .65, material, !far);
    strut(ctx, kit, elbow, hand, weight * .75, weight * .62, material, far);
    const [x, y] = hand;
    kit.poly(ctx, [[x - weight * .82, y - weight * .49], [x + weight * .42, y - weight * .57],
      [x + weight * .74, y + weight * .07], [x + weight * .36, y + weight * .56], [x - weight * .49, y + weight * .54]],
    far ? material.far : material.mid, INK, 1.3);
    if (!far) kit.line(ctx, [[x - 3, y - 1], [x + 3, y - 1]], material.rim, 1.1);
  }

  function bolts(ctx, kit, points, material) {
    for (const [x, y] of points) {
      kit.oval(ctx, x, y, 2.4, 2.05, INK);
      kit.oval(ctx, x - .4, y - .45, 1.1, .87, material.rim);
    }
  }

  function led(ctx, kit, point, color, width = 5) {
    const [x, y] = point;
    kit.poly(ctx, [[x - width, y + 1], [x - width + 2, y - 3], [x + width, y - 3], [x + width - 2, y + 1]],
      color, INK, 1);
  }

  function cloudRusher(ctx, kit) {
    const { enemy, time, primary, secondary, white, poly, line, oval, halo } = kit;
    const mat = MATERIALS.cloud;
    const pose = movement(enemy, time, 15, 18);
    const lean = (pose.winding ? -5 : pose.striking ? 8 + pose.power * 5 : pose.stride ? 6 : 1) + pose.recoil;
    const hand = pose.winding ? [10, -63] : pose.striking ? [35 + 14 * pose.power, -55] : [23 - pose.stride * .66, -45];

    legs(ctx, kit, pose, mat, 7, -43);
    ctx.save();
    ctx.translate(lean, pose.bob);
    const wing = -Math.abs(pose.stride) * .29 - pose.power * 5;
    poly(ctx, [[-13, -77], [-46, -94 + wing], [-71, -111 + wing], [-61, -87 + wing], [-67, -78],
      [-42, -72], [-36, -62], [-15, -53]], mat.low, INK, 2.6);
    poly(ctx, [[-16, -77], [-46, -94 + wing], [-68, -107 + wing], [-51, -79],
      [-29, -68]], metal(ctx, mat, -112, -69), INK, 1.4);
    poly(ctx, [[-42, -77], [-55, -73], [-37, -61], [-20, -62]], mat.mid, INK, 1.3);
    line(ctx, [[-60, -100 + wing], [-46, -84], [-27, -72]], primary, 1.8);
    arm(ctx, kit, [-15, -71], [-27, -59], [-16 + pose.stride * .56, -43], mat, 6, true);
    poly(ctx, [[-19, -73], [-9, -82], [11, -81], [24, -69], [12, -49], [3, -39],
      [-13, -41], [-21, -51]], metal(ctx, mat), INK, 2.5);
    poly(ctx, [[-10, -75], [11, -77], [20, -68], [10, -57], [-3, -57], [-13, -64]], '#7795a8', INK, 1.35);
    poly(ctx, [[-11, -55], [6, -53], [2, -42], [-11, -44]], mat.joint, INK, 1.25);
    line(ctx, [[-7, -66], [4, -64], [14, -71]], primary, 1.5);
    bolts(ctx, kit, [[-9, -72], [13, -70]], mat);
    poly(ctx, [[-10, -84], [-16, -94], [-9, -105], [6, -112], [21, -104], [29, -91],
      [19, -81], [4, -82]], metal(ctx, mat, -112, -84), INK, 2.3);
    poly(ctx, [[6, -102], [21, -99], [29, -92], [22, -87], [6, -92], [0, -98]], '#142333', INK, 1.2);
    line(ctx, [[8, -96], [25, -94]], white, 2.25);
    oval(ctx, -6, -93, 4.3, 4.1, mat.low, INK, 1.3);
    oval(ctx, -6, -93, 1.6, 1.6, secondary);
    arm(ctx, kit, [13, -72], [18, -59], hand, mat, 7);
    poly(ctx, [[hand[0] - 2, hand[1] - 9], [hand[0] + 9, hand[1] - 10], [hand[0] + 22, hand[1] - 4],
      [hand[0] + 10, hand[1] + 1], [hand[0] - 4, hand[1] - 1]], mat.top, INK, 1.65);
    line(ctx, [[hand[0] + 3, hand[1] - 6], [hand[0] + 17, hand[1] - 4]], primary, 1.3);
    if (pose.winding) halo(ctx, hand[0] + 12, hand[1] - 4, 19, primary, .21 + pose.power * .47);
    ctx.restore();
  }

  function prismShooter(ctx, kit) {
    const { enemy, time, primary, secondary, white, poly, line, oval, halo } = kit;
    const mat = MATERIALS.prism;
    const pose = movement(enemy, time, 10, 13);
    const sight = pose.winding || pose.striking;
    const brace = pose.recoil + (sight ? -3 : 0);
    const gunY = sight ? -49 - pose.power * 6 : -40 + pose.stride * .15;
    const hand = [sight ? 28 - (pose.striking ? pose.power * 6 : 0) : 18, gunY];
    const x = hand[0];
    const y = hand[1];
    legs(ctx, kit, pose, mat, 8);
    ctx.save();
    ctx.translate(brace, pose.bob);
    poly(ctx, [[-22, -77], [-37, -80], [-44, -59], [-36, -35], [-24, -40], [-17, -61]],
      '#244141', INK, 2.5);
    for (const [cx, cy, tip] of [[-31, -75, -108], [-23, -80, -121], [-41, -64, -88]]) {
      poly(ctx, [[cx - 8, cy], [cx - 6, tip + 12], [cx + 1, tip],
        [cx + 9, tip + 13], [cx + 10, cy - 6], [cx + 2, cy + 7]], '#719b91', INK, 1.6);
      poly(ctx, [[cx + 1, tip], [cx + 9, tip + 13], [cx + 10, cy - 6], [cx + 2, cy + 7]], '#b1c8b7');
      line(ctx, [[cx + 1, tip + 5], [cx + 2, cy]], primary, 1.25);
    }
    arm(ctx, kit, [-10, -70], [-11, -55], [x + 10, y - 1], mat, 7, true);
    poly(ctx, [[-22, -73], [-9, -83], [14, -84], [23, -71], [18, -55], [9, -41], [-14, -40], [-21, -56]],
      metal(ctx, mat), INK, 2.5);
    poly(ctx, [[-15, -70], [10, -75], [17, -64], [7, -54], [-12, -57]], '#374d51', INK, 1.45);
    poly(ctx, [[-12, -55], [7, -52], [5, -43], [-13, -42]], mat.joint, INK, 1.2);
    line(ctx, [[-9, -61], [-3, -68], [4, -64], [10, -69]], primary, 1.9);
    bolts(ctx, kit, [[-15, -70], [12, -67]], mat);
    poly(ctx, [[-12, -84], [-15, -99], [-5, -109], [12, -109], [24, -98], [23, -84], [10, -77]],
      metal(ctx, mat, -110, -84), INK, 2.4);
    poly(ctx, [[2, -100], [18, -98], [23, -94], [18, -87], [5, -87], [-1, -93]], '#17252f', INK, 1.4);
    line(ctx, [[4, -95], [18, -94], [14, -90]], secondary, 1.85);
    led(ctx, kit, [9, -95], white, 3);
    arm(ctx, kit, [14, -72], [14, -54], hand, mat, 8);
    poly(ctx, [[x - 13, y + 4], [x - 13, y - 10], [x + 2, y - 12], [x + 15, y - 10], [x + 31, y - 8],
      [x + 37, y - 3], [x + 32, y + 4], [x + 11, y + 6], [x - 4, y + 11]], '#354c57', INK, 2.2);
    poly(ctx, [[x - 9, y - 10], [x + 13, y - 10], [x + 21, y - 5], [x + 10, y + 2], [x - 9, y + 1]],
      '#6f8c85', INK, 1.2);
    poly(ctx, [[x + 13, y - 5], [x + 24, y - 11], [x + 31, y - 6], [x + 26, y + 3], [x + 15, y + 3]],
      '#b5dec9', INK, 1.15);
    line(ctx, [[x + 23, y - 3], [x + 34, y - 3]], primary, 2.1);
    oval(ctx, x + 35, y - 3, 2.35, 3.8, white, INK, .9);
    if (sight) halo(ctx, x + 34, y - 3, 21 + pose.power * 11, primary, .26 + pose.power * .5);
    ctx.restore();
  }

  function stormLeaper(ctx, kit) {
    const { enemy, time, primary, secondary, white, poly, line, oval, halo } = kit;
    const mat = MATERIALS.storm;
    const pose = movement(enemy, time, 16, 20);
    const fold = pose.winding ? 6 + pose.power * 5 : pose.airborne ? -6 : pose.bob;
    const reach = pose.striking ? 11 * pose.power : 0;
    const paw = (base, rear, far) => {
      const beat = Math.sin(pose.phase + base * .06 + (far ? 1.65 : 0));
      const stalk = pose.stride ? beat * (rear ? 14 : 17) : 0;
      const lift = pose.airborne ? -8 - (far ? 6 : 0) : -Math.max(0, stalk) * .41;
      leg(ctx, kit, [base, -44 + fold], [base + (rear ? -8 : 8) + stalk * .58, -22 + lift * .45],
        [base + stalk + (pose.airborne ? 4 : 2), lift], mat, rear ? 7 : 6, far);
    };
    paw(-22, true, true);
    paw(19, false, true);
    ctx.save();
    ctx.translate(pose.recoil, fold);
    const tail = 4 * Math.sin(time * 5);
    poly(ctx, [[-33, -61], [-58, -58 - tail], [-76, -71 - tail], [-65, -49 - tail], [-42, -47], [-29, -41]],
      mat.far, INK, 2.1);
    line(ctx, [[-70, -64 - tail], [-58, -56 - tail], [-38, -53]], secondary, 1.3);
    const flare = pose.airborne ? -17 : pose.winding ? 7 : -Math.abs(pose.stride) * .26;
    poly(ctx, [[-23, -65], [-42, -87 + flare], [-60, -98 + flare], [-51, -75 + flare], [-34, -53], [-18, -47]],
      metal(ctx, mat, -102, -50), INK, 2.45);
    poly(ctx, [[-29, -66], [-45, -80 + flare], [-55, -94 + flare], [-44, -82 + flare], [-28, -74]],
      mat.top, INK, 1.04);
    line(ctx, [[-52, -87 + flare], [-42, -73], [-30, -61]], secondary, 1.55);
    poly(ctx, [[-43, -54], [-33, -66], [-7, -73], [13, -67], [26, -60], [31, -45],
      [16, -35], [-7, -36], [-29, -39], [-39, -43]], metal(ctx, mat, -76, -32), INK, 2.6);
    poly(ctx, [[-36, -55], [-20, -66], [-4, -67], [6, -58], [-2, -48], [-27, -49]],
      '#8c79b2', INK, 1.65);
    poly(ctx, [[7, -58], [21, -56], [24, -47], [12, -40], [1, -46]], mat.far, INK, 1.4);
    line(ctx, [[-26, -57], [-15, -58], [-10, -54]], primary, 2.1);
    bolts(ctx, kit, [[-31, -52], [-4, -58], [15, -50]], mat);
    ctx.translate(reach, 0);
    poly(ctx, [[17, -59], [25, -70], [44, -74], [55, -68], [66, -61], [59, -51],
      [43, -47], [29, -45], [20, -49]], metal(ctx, mat, -75, -42), INK, 2.2);
    poly(ctx, [[29, -66], [43, -70], [55, -67], [52, -60], [38, -58]], '#342953', INK, 1.3);
    line(ctx, [[40, -64], [54, -64]], white, 2.65);
    oval(ctx, 28, -53, 4.3, 4.1, mat.low, INK, 1.1);
    poly(ctx, [[46, -49], [59, -53], [62, -49], [55, -44], [49, -43]], '#cbc2db', INK, 1.35);
    if (pose.winding) halo(ctx, 53, -64, 23, secondary, .29 + pose.power * .43);
    ctx.restore();
    paw(-29, true, false);
    paw(24, false, false);
  }

  function solarGuard(ctx, kit) {
    const { enemy, time, primary, secondary, white, poly, line, oval, halo } = kit;
    const mat = MATERIALS.solar;
    const pose = movement(enemy, time, 9, 11);
    const raised = pose.guard ? -10 - pose.power * 5 : 0;
    const shoulderShift = pose.winding ? -4 : pose.striking ? 8 : 0;
    legs(ctx, kit, pose, mat, 11, -47);
    ctx.save();
    ctx.translate(shoulderShift + pose.recoil, pose.bob);
    arm(ctx, kit, [-20, -78], [-29, -63], [-26, -45 + raised * .3], mat, 11, true);
    poly(ctx, [[-23, -70], [-29, -82], [-19, -93], [-4, -90], [19, -91], [28, -77],
      [21, -54], [12, -43], [-14, -43], [-27, -55]], metal(ctx, mat, -95, -41), INK, 2.6);
    poly(ctx, [[-19, -79], [-7, -85], [13, -83], [18, -71], [9, -63], [-9, -62], [-18, -69]],
      '#b36e50', INK, 1.6);
    poly(ctx, [[-16, -59], [9, -60], [13, -52], [7, -46], [-14, -44]], mat.joint, INK, 1.25);
    line(ctx, [[-15, -73], [-5, -77], [4, -72], [12, -76]], secondary, 1.65);
    bolts(ctx, kit, [[-18, -82], [-15, -66], [13, -76]], mat);
    poly(ctx, [[-15, -86], [-21, -100], [-12, -111], [1, -118], [14, -112], [23, -99], [18, -83], [-1, -81]],
      metal(ctx, mat, -117, -84), INK, 2.5);
    poly(ctx, [[-8, -103], [7, -110], [17, -104], [23, -96], [17, -90], [1, -91], [-5, -96]],
      '#492b32', INK, 1.35);
    line(ctx, [[0, -98], [19, -97]], white, 2.5);
    poly(ctx, [[-16, -99], [-17, -110], [-4, -118], [2, -112], [-9, -107]], '#d7a16f', INK, 1.3);
    arm(ctx, kit, [21, -77], [28, -66 + raised * .5], [29, -54 + raised], mat, 12);
    ctx.translate(32 + (pose.striking ? pose.power * 11 : 0), -56 + raised);
    ctx.rotate(pose.striking ? -.17 * pose.power : .12);
    const shape = [[-6, -28], [13, -25], [24, -12], [23, 11], [12, 25], [-4, 30],
      [-17, 21], [-23, 3], [-20, -16]];
    poly(ctx, shape, '#572d38', INK, 3.1);
    poly(ctx, [[-7, -25], [12, -22], [21, -10], [15, 4], [1, 7], [-12, 1], [-17, -13]],
      metal(ctx, mat, -30, 30), '#ffbc83', 1.2);
    poly(ctx, [[-17, 0], [-2, 7], [17, 0], [17, 16], [7, 24], [-6, 27], [-17, 17]], '#874638', INK, 1.35);
    const hub = [[0, -10], [11, -5], [13, 6], [2, 14], [-9, 9], [-13, -1]];
    for (const [x, y] of [[-9, -22], [13, -17], [18, 3], [10, 21], [-9, 23], [-16, 7], [-15, -10]]) {
      line(ctx, [[x * .48, y * .48], [x, y]], '#ffd478', 1.45);
    }
    poly(ctx, hub, '#e6a361', INK, 1.9);
    oval(ctx, 0, 2, 5.3, 6.15, '#fff0b3', '#df8056', 1.45);
    bolts(ctx, kit, [[-13, -14], [13, -12], [-13, 14], [10, 17]], mat);
    if (pose.guard) halo(ctx, 0, 1, 32, primary, .23 + pose.power * .27);
    ctx.restore();
  }

  function auroraHeavy(ctx, kit) {
    const { enemy, time, primary, secondary, white, poly, line, oval, halo } = kit;
    const mat = MATERIALS.aurora;
    const pose = movement(enemy, time, 8.5, 10);
    const raised = pose.winding ? -20 * pose.power : 0;
    const slam = pose.striking ? pose.power : 0;
    const hand = [33 + slam * 21, -43 + raised + slam * 9];
    legs(ctx, kit, pose, mat, 13, -50);
    ctx.save();
    ctx.translate(pose.recoil + slam * 7, pose.bob + slam * 2);
    poly(ctx, [[-30, -81], [-44, -87], [-48, -74], [-44, -54], [-36, -47], [-31, -62]],
      '#27394d', INK, 2.75);
    for (const y of [-79, -72, -65, -58]) {
      poly(ctx, [[-45, y - 3], [-37, y - 4], [-37, y], [-44, y + 1]], '#7186a7', INK, .95);
    }
    arm(ctx, kit, [-26, -84], [-34, -62 + raised * .35], [-29, -37 + raised * .68], mat, 13, true);
    poly(ctx, [[-31, -80], [-20, -95], [-7, -98], [14, -96], [28, -89], [34, -75], [25, -54],
      [17, -48], [9, -43], [-18, -44], [-30, -56]], metal(ctx, mat, -108, -44), INK, 2.9);
    poly(ctx, [[-20, -84], [-7, -88], [13, -86], [21, -78], [17, -66], [8, -60], [-12, -61], [-21, -72]],
      '#4d6385', INK, 1.85);
    poly(ctx, [[-13, -59], [8, -58], [14, -52], [8, -45], [-14, -44], [-19, -50]], '#293b56', INK, 1.6);
    const core = [[-8, -78], [0, -83], [9, -80], [13, -72], [8, -66], [-5, -66], [-10, -71]];
    poly(ctx, core, '#92bec2', '#25394a', 2);
    poly(ctx, [[-5, -74], [1, -79], [9, -76], [7, -70], [-2, -69]], secondary);
    line(ctx, [[-17, -75], [-13, -79], [-9, -79]], primary, 1.7);
    line(ctx, [[11, -62], [17, -67], [20, -75]], primary, 1.75);
    bolts(ctx, kit, [[-21, -85], [18, -86], [-15, -50], [9, -51]], mat);
    poly(ctx, [[-14, -96], [-16, -112], [-4, -122], [12, -120], [25, -111], [27, -101],
      [20, -91], [5, -89]], metal(ctx, mat, -123, -90), INK, 2.6);
    poly(ctx, [[-2, -111], [12, -112], [25, -106], [27, -101], [16, -96], [5, -99]], '#182735', INK, 1.35);
    line(ctx, [[5, -105], [25, -104]], white, 2.4);
    led(ctx, kit, [-8, -107], secondary, 3);
    arm(ctx, kit, [24, -85], [32 + slam * 8, -62 + raised * .6], hand, mat, 14);
    poly(ctx, [[13, -88], [23, -96], [37, -90], [45, -76], [38, -67], [23, -69], [14, -76]],
      '#7282ad', INK, 2.35);
    poly(ctx, [[18, -88], [25, -91], [35, -87], [40, -78], [30, -79], [21, -82]], mat.top, INK, 1.2);
    led(ctx, kit, [34, -82], secondary, 4);
    const [x, y] = hand;
    poly(ctx, [[x - 9, y - 12], [x + 4, y - 15], [x + 17, y - 8], [x + 21, y - 1], [x + 16, y + 11],
      [x + 5, y + 14], [x - 8, y + 9]], metal(ctx, mat, y - 17, y + 16), INK, 2.7);
    poly(ctx, [[x + 4, y - 9], [x + 16, y - 6], [x + 18, y + 1], [x + 12, y + 8], [x + 4, y + 6]],
      '#91a3c5', INK, 1.6);
    for (const offset of [-5, 0, 5]) line(ctx, [[x + 7, y + offset], [x + 14, y + offset + 1]], secondary, 1.05);
    if (pose.winding) halo(ctx, x + 10, y, 27 + pose.power * 12, secondary, .3 + pose.power * .42);
    oval(ctx, -23, -60, 3.1, 2.8, mat.joint, INK, .9);
    ctx.restore();
  }

  window.NeonSkyMinions = { cloudRusher, prismShooter, stormLeaper, solarGuard, auroraHeavy };
})();
