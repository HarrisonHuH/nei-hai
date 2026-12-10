(() => {
  'use strict';

  const INK = '#080f1d';
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const lerp = (a, b, amount) => a + (b - a) * amount;

  function material(ctx, y1, y2, edge, surface, shade) {
    const gradient = ctx.createLinearGradient(0, y1, 0, y2);
    gradient.addColorStop(0, edge);
    gradient.addColorStop(.34, surface);
    gradient.addColorStop(1, shade);
    return gradient;
  }

  function gait(enemy, time, offset, reduced) {
    const vx = Math.abs(enemy.vx || 0);
    const speed = clamp((vx - 7) / 100, 0, 1) * (reduced ? .72 : 1);
    const clock = (enemy.x || 0) * .057 + time * .63 + offset;
    const lift = Math.max(0, Math.sin(clock));
    return { reach: Math.cos(clock) * speed, lift: lift * speed, speed };
  }

  function limb(ctx, line, oval, points, light, shade, width, flash) {
    line(ctx, points, INK, width + 5);
    line(ctx, points, shade, width + 1);
    line(ctx, points.map(([x, y]) => [x - 2, y - 2]), light, width * .49);
    const [x, y] = points[1];
    oval(ctx, x, y, width * .43, width * .38, shade, INK, 1.4);
    oval(ctx, x - 2, y - 3, width * .17, width * .15, flash);
  }

  function raptorBoss(ctx, frame) {
    const { enemy, time, motion, pulse, primary, secondary, white, poly, line, oval, halo, reduced } = frame;
    const windup = enemy.action === 'windup';
    const flight = Boolean(enemy.arc || frame.groundGap > 45);
    const pattern = enemy.telegraph?.kind || enemy.attackKind;
    const forward = windup ? -10 * motion : pattern === 'thunderSaber' ? 22 * motion : 9 * motion;
    const drive = flight ? Math.sin(time * 12) * .22 : pulse * .07;
    const bodyY = pulse * 3 + (windup ? 12 * motion : -8 * motion);
    const featherRim = enemy.hitFlash > .1 ? '#bfd2ef' : '#6884a3';
    const wing = (far) => {
      ctx.save();
      ctx.translate((far ? -32 : -15) + forward, (far ? -185 : -151) + bodyY);
      ctx.rotate((far ? .56 : -.08) + (far ? -.65 : 1) * drive + (windup ? -.24 : .16) * motion);
      const coat = material(ctx, -103, 39, far ? '#557388' : '#a5bbcd', far ? '#314963' : '#53728e', '#111a31');
      poly(ctx, [[31,15],[-20,-32],[-100,-68],[-171,-103],[-219,-104],[-199,-76],[-211,-49],[-170,-30],[-134,2],[-78,33],[-27,36]], coat, INK, 3.7);
      for (let index = 0; index < 8; index += 1) {
        const root = -128 + index * 18;
        const edgeX = -218 + index * 18;
        const edgeY = -88 + index * 16;
        const lighter = !far && index % 3 === 0;
        const metal = material(ctx, edgeY - 16, edgeY + 52, lighter ? '#8ba9bc' : '#688499', index % 2 ? '#395a7a' : '#4c6b88', '#152038');
        poly(ctx, [[root + 26,-33 + index * 5],[root,-40 + index * 4],[edgeX,edgeY],[edgeX - 8,edgeY + 17],[edgeX + 33,edgeY + 31],[root + 20,12 + index * 2]], metal, INK, 2.25);
        line(ctx, [[edgeX + 4,edgeY + 7],[edgeX + 29,edgeY + 17],[root + 16,4 + index]], featherRim, 1.8);
        if (index % 2 === 0) line(ctx, [[edgeX + 3,edgeY + 6],[edgeX + 14,edgeY + 5]], windup ? secondary : primary + '9c', 2.4);
      }
      for (let joint = 0; joint < 5; joint += 1) {
        const x = -151 + joint * 30;
        const y = -66 + joint * 13;
        poly(ctx, [[x - 7,y - 9],[x + 23,y - 6],[x + 27,y + 6],[x + 7,y + 16],[x - 7,y + 5]], joint % 2 ? '#718ba0' : '#5b7892', INK, 1.5);
        oval(ctx, x + 9, y + 1, 4.4, 3.7, '#172633', featherRim, .8);
      }
      ctx.restore();
    };

    const claw = (offset, phase, front) => {
      const stride = gait(enemy, time, phase, reduced);
      const toe = offset + stride.reach * 28 + (flight ? -34 : 4);
      const bottom = flight ? -42 - motion * 14 : -stride.lift * 22 - (windup && front ? motion * 11 : 0);
      const shin = [[offset - 7,-110 + bodyY],[offset + 15 + stride.reach * 13,-67 + bodyY - stride.lift * 12],[toe - 9,bottom - 15]];
      limb(ctx, line, oval, shin, front ? '#8da6ae' : '#587181', '#3d526c', front ? 14 : 12, primary);
      const mineral = material(ctx, bottom - 24, bottom + 2, '#e1d1a6', '#9b8266', '#3b3640');
      for (let digit = 0; digit < 3; digit += 1) {
        const spread = digit * 6;
        poly(ctx, [[toe - 14,bottom - 13],[toe + 13 + spread,bottom - 13 - digit],[toe + 29 + spread,bottom - 5],[toe + 29 + spread,bottom + 2],[toe + 18 + spread,bottom - 4],[toe - 8,bottom - 2]], mineral, INK, 1.8);
      }
    };

    claw(-7, Math.PI, false);
    wing(true);
    poly(ctx, [[-168,-122 + bodyY],[-137,-159 + bodyY],[-61,-201 + bodyY],[18,-215 + bodyY],[76,-197 + bodyY],[107,-159 + bodyY],[76,-115 + bodyY],[16,-85 + bodyY],[-75,-93 + bodyY],[-136,-109 + bodyY]], material(ctx, -222 + bodyY, -85 + bodyY, '#c9d3d3', '#627b9a', '#222941'), INK, 4.1);
    for (let index = 0; index < 7; index += 1) {
      const xx = -108 + index * 23;
      const yy = -187 + bodyY + Math.abs(3 - index) * 9;
      poly(ctx, [[xx - 14,yy + 8],[xx + 2,yy - 5],[xx + 22,yy + 4],[xx + 19,yy + 35],[xx - 3,yy + 44],[xx - 14,yy + 25]], index % 2 ? '#526b83' : '#708da2', '#1a2940', 2.1);
      line(ctx, [[xx - 7,yy + 10],[xx + 4,yy + 2],[xx + 14,yy + 8]], '#b4c4c9', 1.4);
      if (index % 2 === 0) oval(ctx, xx + 2, yy + 23, 5, 5, '#203043', '#818da5', 1);
    }
    claw(44, 0, true);
    wing(false);
    const neck = -179 + bodyY + motion * 24;
    ctx.save();
    ctx.translate(forward, 0);
    poly(ctx, [[35,-110 + bodyY],[60,-158 + bodyY],[62,neck - 33],[93,neck - 53],[121,neck - 57],[153,neck - 35],[157,neck - 11],[132,neck + 14],[103,neck + 34],[72,neck + 62]], material(ctx, neck - 60, neck + 61, '#f3e3c7', '#a6a8a0', '#3d4b63'), INK, 3.7);
    for (let feather = 0; feather < 6; feather += 1) {
      const y = neck - 19 + feather * 11;
      poly(ctx, [[70,y],[99,y + 2],[117,y + 10],[101,y + 17],[83,y + 9],[77,y + 22]], feather % 2 ? '#7b8b99' : '#a4afad', '#3a4d60', 1.1);
    }
    poly(ctx, [[107,neck - 49],[134,neck - 50],[158,neck - 31],[151,neck - 16],[131,neck - 19],[112,neck - 8],[95,neck - 21]], '#283e59', INK, 2.5);
    poly(ctx, [[106,neck - 36],[126,neck - 41],[146,neck - 31],[137,neck - 24],[110,neck - 26]], '#141e2f');
    oval(ctx, 129, neck - 31, 7.5, 5.6, '#81dcff', '#e8faff', 1.25);
    oval(ctx, 131, neck - 31, 2.2, 3.9, INK);
    poly(ctx, [[146,neck - 34],[171,neck - 30],[188,neck - 18],[192,neck - 5],[179,neck + 12],[180,neck - 4],[153,neck - 3],[139,neck - 14]], material(ctx, neck - 36, neck + 16, '#ffdda2', '#a87856', '#4c4555'), INK, 2.9);
    line(ctx, [[159,neck - 19],[170,neck - 17],[183,neck - 10]], '#673e36', 2);
    if (motion > .26) {
      halo(ctx, 136, neck - 33, 58, primary, motion * .53);
      line(ctx, [[69,neck - 40],[76,neck - 66],[88,neck - 57],[107,neck - 78],[121,neck - 56]], white + 'b7', 2.4);
    }
    ctx.restore();
  }

  function stagBoss(ctx, frame) {
    const { enemy, time, motion, pulse, primary, secondary, white, poly, line, oval, halo, crystal, reduced } = frame;
    const windup = enemy.action === 'windup';
    const charging = enemy.attackKind === 'prismaticStampede' && enemy.action === 'attack';
    const walking = gait(enemy, time, 0, reduced);
    const bodyY = pulse * 1.8 + walking.lift * 5 + (windup ? motion * 15 : -motion * 8);
    const neck = -180 + bodyY + (charging ? 31 * motion : 0);
    const nod = windup ? .11 * motion : -.14 * motion;
    const hoof = (hip, base, offset, back, far) => {
      const stride = gait(enemy, time, offset, reduced);
      const x = base + stride.reach * (charging ? 55 : 38) + (windup && !back ? 12 * motion : 0);
      const y = -stride.lift * (charging ? 44 : 29);
      const knee = [lerp(hip, x, .33) + (back ? -23 : 10) + stride.lift * 9, -75 + bodyY - stride.lift * 4];
      const fetlock = [lerp(hip, x, .76) + (back ? 11 : -9), y - 28];
      limb(ctx, line, oval, [[hip,-121 + bodyY],knee,fetlock,[x,y - 8]], far ? '#567277' : '#91a7a4', far ? '#263b48' : '#465c66', back ? 19 : 16, primary + 'ba');
      const darkFoot = far ? '#192a38' : '#2e474b';
      poly(ctx, [[x - 13,y - 21],[x + 8,y - 19],[x + 22,y - 4],[x + 18,y + 2],[x - 15,y + 2],[x - 16,y - 6]], darkFoot, INK, 2.9);
      line(ctx, [[x + 7,y - 13],[x + 9,y + 1]], '#859a9a', 1.5);
      poly(ctx, [[knee[0] - 12,knee[1] - 9],[knee[0] + 5,knee[1] - 14],[knee[0] + 12,knee[1] + 3],[knee[0],knee[1] + 12]], far ? '#36505b' : '#677f81', INK, 1.4);
    };
    hoof(-79, -104, Math.PI * .88, true, true);
    hoof(65, 71, Math.PI * 1.58, false, true);
    // Thick shoulder and haunch mass. The plate edges follow the ribs.
    poly(ctx, [[-143,-122 + bodyY],[-132,-160 + bodyY],[-97,-185 + bodyY],[-63,-173 + bodyY],[-20,-173 + bodyY],[38,-174 + bodyY],[83,-166 + bodyY],[108,-143 + bodyY],[90,-114 + bodyY],[60,-94 + bodyY],[-53,-89 + bodyY],[-113,-107 + bodyY]], material(ctx, -193 + bodyY, -87 + bodyY, '#829583', '#4e6866', '#182936'), INK, 4.1);
    for (let plate = 0; plate < 8; plate += 1) {
      const x = -119 + plate * 27;
      const y = -174 + bodyY + Math.sin(plate * 1.5) * 4;
      poly(ctx, [[x - 14,y + 12],[x + 3,y - 3],[x + 21,y + 7],[x + 18,y + 33],[x - 4,y + 45],[x - 14,y + 30]], material(ctx, y, y + 47, '#a1b59e', plate % 2 ? '#55696b' : '#6c8379', '#253d45'), '#182930', 2.1);
      line(ctx, [[x - 11,y + 16],[x + 3,y + 6],[x + 13,y + 13]], '#a9b5a0', 1.45);
      if (plate % 2 === 0) crystal(ctx, x + 2, y + 9, 9 + plate * .32, 25 + (plate % 3) * 8, primary, '#355761', -8 + plate);
    }
    for (let ridge = 0; ridge < 5; ridge += 1) {
      const x = -79 + ridge * 22;
      line(ctx, [[x,-126 + bodyY],[x - 3,-112 + bodyY],[x + 10,-102 + bodyY]], '#243440', 6);
      line(ctx, [[x + 2,-124 + bodyY],[x,-111 + bodyY]], '#8bac9d', 1.7);
    }
    oval(ctx, -105, -127 + bodyY, 27, 26, '#425d5e', '#203036', 2.25, -.39);
    oval(ctx, 65, -135 + bodyY, 31, 33, '#576e68', '#23343b', 2.6, .34);
    hoof(-101, -75, 0, true, false);
    hoof(48, 94, Math.PI * .53, false, false);
    poly(ctx, [[42,-124 + bodyY],[52,-161 + bodyY],[76,neck - 12],[79,neck - 43],[111,neck - 44],[129,neck - 18],[111,neck + 14],[89,-130 + bodyY],[69,-104 + bodyY]], material(ctx, neck - 44, -105 + bodyY, '#9fba9e', '#5f7d6d', '#273743'), INK, 3.4);
    for (let scale = 0; scale < 5; scale += 1) {
      const x = 89 - scale * 6;
      const y = neck + scale * 11;
      poly(ctx, [[x - 15,y - 6],[x + 7,y - 6],[x + 18,y + 2],[x + 7,y + 10],[x - 13,y + 10]], scale % 2 ? '#7f948d' : '#627a74', INK, 1.35);
    }
    ctx.save();
    ctx.translate(104, neck - 38);
    ctx.rotate(nod);
    const horn = (far) => {
      const shift = far ? 16 : -2;
      const fork = [[shift,-1],[shift - 12,-28],[shift - 45,-51],[shift - 54,-83],[shift - 38,-115]];
      const glint = far ? '#9cb2bc' : '#d6d5ab';
      const core = far ? '#425965' : '#8b8d79';
      for (const route of [fork, [[shift - 17,-33],[shift - 5,-65],[shift - 12,-91]], [[shift - 50,-62],[shift - 83,-70],[shift - 99,-103]], [[shift - 45,-50],[shift - 61,-32],[shift - 84,-31]]]) {
        line(ctx, route, INK, far ? 12 : 16);
        line(ctx, route, core, far ? 7 : 10);
        line(ctx, route.map(([x, y]) => [x - 2, y - 2]), glint, 2.4);
      }
      crystal(ctx, shift - 38, -106, 9, 30, far ? secondary : primary, '#466470', 9);
      crystal(ctx, shift - 97, -98, 8, 21, far ? primary : secondary, '#46576b', -3);
    };
    horn(true);
    poly(ctx, [[-22,-10],[-19,-31],[-5,-25],[8,-16],[37,-10],[61,8],[63,20],[52,31],[26,29],[10,16],[-9,18]], material(ctx, -26, 37, '#a9c4a9', '#667e79', '#2a3b47'), INK, 3);
    poly(ctx, [[7,-11],[33,-10],[55,7],[42,12],[22,7],[11,13],[-6,4]], '#36535a', '#1d3039', 1.7);
    poly(ctx, [[34,10],[56,8],[64,17],[59,27],[42,25],[28,20]], '#313e49', INK, 1.8);
    oval(ctx, 57, 17, 4.2, 2.6, '#0d1923');
    oval(ctx, 27, 1, 7.3, 4.7, white, '#30513f', 1.8);
    oval(ctx, 28, 1, 2.2, 3.4, '#15322c');
    horn(false);
    if (motion > .25) halo(ctx, -21, -64, 86, primary, motion * .67);
    ctx.restore();
  }

  window.NeonSkyTerrestrials = { raptorBoss, stagBoss };
})();
