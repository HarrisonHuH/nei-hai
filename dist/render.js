(function () {
  "use strict";

  const VIEW_W = 1280;
  const VIEW_H = 720;
  const PROFILE_W = 560;
  const PROFILE_H = 380;
  const INK = "#050817";
  const TAU = Math.PI * 2;
  const SKY_VOLLEYS = new Set(["thunderSaber", "prismAntlers", "mantaWake", "whaleBore"]);
  const SKY_ATTACKS = new Set([...SKY_VOLLEYS, "thunderStoop", "prismaticStampede", "inversionTide", "solarStinger", "heliosPincers", "auroraCollapse"]);
  const POWER_COLORS = {
    ninja: ["#55ffe5", "#ac74ff"], pirate: ["#ff5295", "#ffd575"],
    cowboy: ["#ffc34c", "#ff8269"], monk: ["#c899ff", "#71efff"], dragon: ["#5cffae", "#ffc968"],
  };
  const TORSO_COLORS = { monk: "#4f405d", cowboy: "#574052", dragon: "#275560", mage: "#493554", ronin: "#304763" };
  const COMBO_POSES = {
    ninja: [
      { hand: [52, -58], coil: [-11, -48], rear: [7, -59], lean: 14, height: 9, angle: [-0.61, -0.19], feet: [-27, 29] },
      { hand: [32, -81], coil: [23, -31], rear: [-19, -58], lean: 4, height: -7, angle: [1.03, -1.24], feet: [-18, 29] },
      { hand: [46, -69], coil: [0, -94], rear: [17, -71], lean: 18, height: 8, angle: [-2.64, 0.30], feet: [-38, 38] },
    ],
    pirate: [
      { hand: [62, -53], coil: [3, -43], rear: [23, -56], lean: 11, height: 3, angle: [-0.29, -0.08], feet: [-26, 29] },
      { hand: [50, -42], coil: [-9, -36], rear: [19, -42], lean: 18, height: 16, angle: [-1.96, 0.43], feet: [-36, 32] },
      { hand: [42, -43], coil: [6, -95], rear: [14, -81], lean: 18, height: 19, angle: [-2.12, 0.89], feet: [-43, 43] },
    ],
    cowboy: [
      { hand: [34, -46], coil: [11, -30], rear: [-15, -48], lean: -6, height: 9, angle: [0.47, 0], feet: [-19, 21] },
      { hand: [49, -64], coil: [11, -65], rear: [26, -59], lean: -4, height: -7, angle: [-0.68, -0.14], feet: [-22, 24] },
      { hand: [57, -59], coil: [32, -78], rear: [40, -57], lean: -11, height: 6, angle: [-0.30, 0.06], feet: [-40, 30] },
    ],
    monk: [
      { hand: [49, -59], coil: [7, -38], rear: [-12, -50], lean: 14, height: 5, angle: [0.08, -0.19], feet: [-24, 27] },
      { hand: [16, -54], coil: [39, -52], rear: [43, -63], lean: 16, height: 11, angle: [0.30, -0.39], feet: [-8, 34] },
      { hand: [32, -91], coil: [-6, -33], rear: [22, -49], lean: 10, height: -13, angle: [0.33, -0.89], feet: [-27, 27] },
    ],
    dragon: [
      { hand: [65, -55], coil: [-5, -49], rear: [34, -57], lean: 12, height: 3, angle: [-0.27, -0.07], feet: [-32, 31] },
      { hand: [37, -43], coil: [-6, -76], rear: [24, -61], lean: 9, height: 12, angle: [-2.41, 0.25], feet: [-25, 38] },
      { hand: [76, -63], coil: [5, -76], rear: [47, -60], lean: 18, height: 10, angle: [-0.51, -0.12], feet: [-43, 46] },
    ],
    mage: [
      { hand: [51, -56], coil: [23, -39], rear: [-11, -62], lean: 5, height: 5, angle: [-1.44, -0.22], feet: [-22, 26] },
      { hand: [36, -77], coil: [-7, -73], rear: [21, -56], lean: -5, height: -7, angle: [-2.17, -0.84], feet: [-29, 24] },
      { hand: [62, -62], coil: [14, -89], rear: [26, -62], lean: 14, height: 3, angle: [-1.97, -0.2], feet: [-34, 36] },
    ],
    ronin: [
      { hand: [48, -49], coil: [-7, -55], rear: [9, -52], lean: 14, height: 8, angle: [-1.73, 0.13], feet: [-34, 30] },
      { hand: [43, -51], coil: [-17, -42], rear: [19, -53], lean: 19, height: 12, angle: [-2.71, 0.33], feet: [-34, 39] },
      { hand: [56, -73], coil: [7, -95], rear: [27, -75], lean: 16, height: -6, angle: [-2.51, -0.54], feet: [-41, 43] },
    ],
  };
  const SKILL_POSES = {
    ninja: { hand: [53, -52], coil: [-14, -64], rear: [-9, -51], lean: 21, height: 16, angle: [-2.4, 0.31], feet: [-37, 39] },
    pirate: { hand: [56, -44], coil: [-14, -86], rear: [18, -58], lean: 19, height: 14, angle: [-2.56, 0.75], feet: [-35, 40] },
    cowboy: { hand: [63, -58], coil: [37, -69], rear: [47, -56], lean: -11, height: 7, angle: [-0.35, 0.04], feet: [-43, 39] },
    monk: { hand: [51, -63], coil: [-4, -64], rear: [36, -55], lean: 7, height: -9, angle: [-0.73, 0.05], feet: [-30, 39] },
    dragon: { hand: [73, -53], coil: [2, -77], rear: [38, -56], lean: 23, height: 13, angle: [-1.03, -0.14], feet: [-39, 45] },
    mage: { hand: [59, -59], coil: [11, -88], rear: [38, -61], lean: 5, height: -8, angle: [-2.06, -0.14], feet: [-31, 38] },
    ronin: { hand: [61, -48], coil: [-15, -79], rear: [29, -62], lean: 19, height: 11, angle: [-2.57, 0.33], feet: [-40, 46] },
  };

  const DISTRICTS = [
    { tint: "#174f7a", neon: "#57efff", warm: "#fb4388", sign: "潮 门", serial: "TIDE GATE / PIER 07" },
    { tint: "#50325d", neon: "#ffb047", warm: "#ff4c72", sign: "烬 轨", serial: "CINDER RAILS / EAST LINE" },
    { tint: "#443c77", neon: "#b08dff", warm: "#52ffda", sign: "镜 巷", serial: "MIRROR WARD" },
    { tint: "#304566", neon: "#ff6387", warm: "#ffd48a", sign: "云 阁", serial: "GRAVITY DOJO / 430 M" },
    { tint: "#4a2a63", neon: "#8b9dff", warm: "#fa4c7e", sign: "黑 潮", serial: "BLACKTIDE CORE" },
    { tint: "#573031", neon: "#ffd05b", warm: "#ff8548", sign: "熔 铸", serial: "IRON FOUNDRY" },
    { tint: "#243f42", neon: "#b5e995", warm: "#68dba9", sign: "瓷 骨", serial: "PORCELAIN OSSUARY" },
    { tint: "#233f63", neon: "#5df7ff", warm: "#8298ff", sign: "雷 冕", serial: "ION REACTOR" },
    { tint: "#182d43", neon: "#55e1ce", warm: "#fa53b7", sign: "深 渊", serial: "ABYSSAL TRENCH" },
    { tint: "#492639", neon: "#ffd278", warm: "#ff4d69", sign: "蚀 日", serial: "ECLIPSE THRONE" },
  ];

  function fract(value) {
    return value - Math.floor(value);
  }

  function noise(value) {
    return fract(Math.sin(value * 78.233 + 39.425) * 43758.5453);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function mix(from, to, progress) {
    return from + (to - from) * progress;
  }

  function attackPose(actor, style, fraction) {
    const powered = actor.action === "skill" || actor.action === "ultimate";
    const step = actor.comboStep || 1;
    const shape = powered ? SKILL_POSES[style] : actor.action === "attack" ? COMBO_POSES[style]?.[step - 1] : null;
    if (!shape) return null;
    const strike = powered ? actor.action === "ultimate" ? 0.37 : 0.27 : (actor.comboMove?.delay ?? 0.08) / (actor.comboMove?.duration ?? 0.25);
    const launch = clamp((fraction - strike + 0.17) / 0.22, 0, 1);
    const settle = clamp((fraction - 0.72) / 0.28, 0, 1);
    const strength = launch * (1 - settle * 0.79);
    const weapon = mix(shape.angle[0], shape.angle[1], launch) + settle * 0.16;
    return {
      lean: mix(-7, shape.lean, strength),
      height: shape.height * strength,
      arm: [mix(shape.coil[0], shape.hand[0], strength), mix(shape.coil[1], shape.hand[1], strength)],
      farArm: [mix(-12, shape.rear[0], strength), mix(-51, shape.rear[1], strength)],
      feet: [mix(-12, shape.feet[0], strength), mix(14, shape.feet[1], strength)],
      weapon,
    };
  }

  function polygon(ctx, points, fill, stroke, lineWidth = 1) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke, weight = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = weight;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function glow(ctx, x, y, radius, color, opacity) {
    const paint = ctx.createRadialGradient(x, y, 0, x, y, radius);
    paint.addColorStop(0, color);
    paint.addColorStop(1, "transparent");
    ctx.save();
    ctx.globalAlpha *= opacity;
    ctx.fillStyle = paint;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  const fighterEffects = window.NeonFighterEffects?.({ polygon, ellipse, line, glow, clamp });

  class NeonRenderer {
    constructor(canvas, { backdrop } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.time = 0;
      this.flashes = [];
      this.bossCues = [];
      this.light = new window.NeonLight();
      this.hitCues = [];
      this.motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
      this.backdrops = new Map();
      this.backdrop = this.loadBackdrop(backdrop);
    }

    loadBackdrop(source) {
      if (typeof source !== "string") return source;
      if (!this.backdrops.has(source)) {
        const image = new Image();
        image.decoding = "async";
        image.src = source;
        this.backdrops.set(source, image);
      }
      return this.backdrops.get(source);
    }

    resize(logicalWidth = VIEW_W, logicalHeight = VIEW_H) {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      const width = Math.round(logicalWidth * dpr);
      const height = Math.round(logicalHeight * dpr);
      if (this.canvas.width !== width) this.canvas.width = width;
      if (this.canvas.height !== height) this.canvas.height = height;
      this.ctx.setTransform(width / logicalWidth, 0, 0, height / logicalHeight, 0, 0);
    }

    renderFighter(fighter, time = 0) {
      if (!fighter || !this.ctx) return;
      this.resize(PROFILE_W, PROFILE_H);
      this.time = this.motion?.matches || !Number.isFinite(time) ? 0 : time;
      const ctx = this.ctx;
      const center = PROFILE_W * 0.486;
      const floor = PROFILE_H - 52;
      this.drawProfileChamber(ctx, fighter, center, floor);

      ctx.save();
      ctx.translate(center, floor);
      ctx.scale(2.18, 2.18);
      const actor = { x: 0, y: 0, hp: fighter.stats.hp, action: "idle", facing: 1, fighter };
      this.drawCharacter(ctx, actor, true, 0, 0);
      ctx.restore();
    }

    drawProfileChamber(ctx, fighter, center, floor) {
      const primary = fighter.color || "#53ffe0";
      const secondary = fighter.secondary || "#aa84ff";
      const wall = ctx.createLinearGradient(0, 0, 0, PROFILE_H);
      wall.addColorStop(0, "#111123");
      wall.addColorStop(0.69, "#18172c");
      wall.addColorStop(1, "#070914");
      ctx.fillStyle = wall;
      ctx.fillRect(0, 0, PROFILE_W, PROFILE_H);

      glow(ctx, center, floor - 114, 240, secondary, 0.28);
      glow(ctx, center + 94, floor - 190, 160, primary, 0.13);

      for (const side of [-1, 1]) {
        const edge = side < 0 ? 0 : PROFILE_W;
        const frameX = center + side * 155;
        const innerX = center + side * 123;
        polygon(ctx, [[edge, 0], [frameX + side * 69, 0], [frameX, 69], [frameX, 255], [frameX + side * 49, 289], [edge, 341]], "#0c0f206b", "#313047", 1.4);
        polygon(ctx, [[frameX + side * 44, 35], [frameX + side * 33, 51], [frameX + side * 27, 51], [frameX + side * 34, 35]], primary + "60");
        line(ctx, frameX, 81, frameX, 217, primary + "57", 1.4);
        line(ctx, frameX + side * 7, 100, frameX + side * 7, 187, "#353852", 1.1);
        line(ctx, innerX, 81, innerX, 251, secondary + "37", 1);
        line(ctx, innerX, 251, innerX + side * 16, 264, secondary + "55", 1);
        for (let i = 0; i < 5; i++) {
          const x = frameX + (26 + i * 7) * side;
          line(ctx, x, 247 - i * 3, x, 254 - i * 3, primary + "78", 1);
        }
      }

      const panel = [[center - 97, 45], [center + 97, 45], [center + 120, 68], [center + 120, 244], [center + 98, 264], [center - 98, 264], [center - 120, 244], [center - 120, 68]];
      polygon(ctx, panel, "#1216296d", secondary + "65", 1.05);
      line(ctx, center - 91, 46, center + 91, 46, primary + "75", 1.3);
      line(ctx, center - 54, 50, center + 54, 50, "#c0c8f190", 2.6);
      for (let i = 0; i < 5; i++) {
        const y = 78 + i * 36;
        line(ctx, center - 119, y, center + 119, y, secondary + "25", 0.85);
      }
      ctx.save();
      ctx.setLineDash([7, 9]);
      ctx.beginPath();
      ctx.ellipse(center, 174, 106, 108, 0, 0, TAU);
      ctx.strokeStyle = primary + "46";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      const sweep = 53 + (this.time * 26) % 204;
      line(ctx, center - 118, sweep, center + 118, sweep, primary + "4d", 1.15);
      for (let i = 0; i < 13; i++) {
        const x = center + (noise(i + 4) - 0.5) * 238;
        const y = 55 + fract(noise(i * 7) - this.time * (0.028 + noise(i + 11) * 0.057)) * 209;
        ellipse(ctx, x, y, 0.8 + noise(i + 17) * 1.15, 0.85, i % 4 ? secondary + "80" : primary + "b9");
      }

      const platform = ctx.createLinearGradient(0, floor - 36, 0, PROFILE_H);
      platform.addColorStop(0, "#232941");
      platform.addColorStop(1, "#0b0e1c");
      polygon(ctx, [[0, floor + 6], [center - 135, floor - 34], [center + 135, floor - 34], [PROFILE_W, floor + 8], [PROFILE_W, PROFILE_H], [0, PROFILE_H]], platform, "#333249");
      for (let i = -4; i <= 4; i++) {
        line(ctx, center + i * 25, floor - 33, center + i * 85, PROFILE_H, "#6f6b9a43");
      }
      line(ctx, 0, floor + 31, PROFILE_W, floor + 31, "#55557253");
      ellipse(ctx, center, floor + 6, 126, 26, "#0a0b19", secondary + "89", 1.2);
      ellipse(ctx, center, floor, 126, 24, "#172033", primary + "ac", 1.6);
      ellipse(ctx, center, floor, 101, 18, "#111a2e", primary + "63", 1.15);
      glow(ctx, center, floor - 8, 96, primary, 0.15);
      line(ctx, center - 24, floor + 23, center + 24, floor + 23, primary, 2.7);
      line(ctx, center - 15, floor + 26, center + 15, floor + 26, secondary, 1.35);
    }

    reset() {
      this.time = 0;
      this.flashes = [];
      this.bossCues = [];
      this.light = new window.NeonLight();
      this.hitCues = [];
    }

    event(event, detail = {}) {
      const type = typeof event === "string" ? event : event?.type;
      const data = typeof event === "string" ? detail : event || {};
      this.light.emit(type, data);
      const color = data.color || data.source?.color || "#80eaff";
      if (type === "ultimate" || type === "parry" || type === "clear" || type === "stageClear") {
        this.flashes.push({ color, life: 0.23 });
      }
      if (type === "stage") {
        this.bossCues = [];
        this.light = new window.NeonLight();
        this.hitCues = [];
      }
      if (type === "hit" && data.target) {
        const { target, source, blocked, heavy } = data;
        const radius = target.hurtbox?.radius || 0;
        const height = target.hurtbox?.height || 95;
        const duration = heavy ? 0.23 : 0.18;
        const heading = Math.sign(target.x - (source?.x ?? target.x));
        this.hitCues.push({
          x: target.x - heading * radius * 0.57,
          y: clamp((source?.y ?? target.y) - 49, target.y - height + 12, target.y - 15),
          color: blocked ? "#b4d2f7" : source?.color,
          heavy: heavy && !blocked, life: duration, duration,
        });
        if (this.hitCues.length > 34) this.hitCues.shift();
      }
      const enemy = type === "kill" ? data.target : data.enemy || data.source;
      if (enemy?.kind !== "boss") return;
      const kind = type === "boss" ? (data.phase === 2 ? "overdrive" : "arrival")
        : type === "enemyAttack" ? "cast" : type === "bossCounter" ? "counter" : type === "kill" ? "collapse" : null;
      if (!kind) return;
      const duration = { arrival: 1.48, overdrive: 1.08, cast: 0.44, counter: 0.71, collapse: 1.06 }[kind];
      if (this.bossCues.length >= 6) this.bossCues.shift();
      this.bossCues.push({
        id: enemy.id, kind, duration, life: duration, x: enemy.x, y: enemy.y,
        facing: data.telegraph?.facing || enemy.facing, color: enemy.color,
        attackKind: data.attackKind, targets: data.telegraph?.targets?.slice(),
        destination: data.telegraph?.destination ?? data.destination, beamY: data.telegraph?.beamY,
      });
    }

    render(state, dt = 1 / 60, time) {
      if (!state?.player || !this.ctx) return;
      this.resize();
      this.time = Number.isFinite(time) ? time : this.time + Math.min(dt, 0.1);
      const ctx = this.ctx;
      const skyArt = state.level?.skyTheme ? window.NeonSkyArt : null;
      const baseDistrict = DISTRICTS[state.stage] || DISTRICTS[0];
      const district = state.level?.skyTheme ? { ...baseDistrict, neon: state.level.color || baseDistrict.neon, warm: state.level.secondary || baseDistrict.warm } : baseDistrict;
      const camera = state.camera || 0;
      const ground = state.ground || 585;
      const bossArt = window.NeonBossArt;
      const skyBackdrop = skyArt ? this.loadBackdrop(state.level.backdrop) : null;
      const reduced = Boolean(this.motion?.matches);
      const bossTime = reduced ? 0 : this.time;
      const frozen = state.timeStopRemaining > 0;
      const freezeElapsed = frozen ? Math.max(0, (state.timeStopDuration || 0.5) - state.timeStopRemaining) : 0;
      const fxTime = this.time + freezeElapsed;
      const shake = reduced || frozen ? 0 : Math.min(state.shake || 0, 16);
      this.bossCues = this.bossCues.filter(cue => (cue.life -= frozen ? 0 : Math.min(dt, 0.1)) > 0);
      this.hitCues = this.hitCues.filter(cue => (cue.life -= Math.min(dt, 0.1)) > 0);
      if (!skyArt?.drawBackground?.(ctx, state, camera, VIEW_W, VIEW_H, bossTime, skyBackdrop)) {
        this.drawBackground(ctx, state, district, camera, ground);
      }

      ctx.save();
      ctx.translate(-camera + Math.sin(this.time * 132) * shake * 0.5, Math.cos(this.time * 108) * shake * 0.32);
      if (!skyArt?.drawStreet?.(ctx, state, camera, ground, VIEW_W, VIEW_H, bossTime)) {
        this.drawStreet(ctx, district, camera, ground);
      }
      for (const cue of this.bossCues) {
        const frame = { ground, stage: state.stage, time: bossTime, reduced };
        if (!skyArt?.drawBossSequence?.(ctx, cue, frame)) bossArt?.sequence?.(ctx, cue, frame);
      }
      if (frozen) this.drawTimeStop(ctx, state, camera, ground, reduced);
      for (const hazard of state.hazards || []) {
        if (!this.drawSkyHazard(ctx, hazard, ground, bossTime) && !bossArt?.hazard(ctx, hazard, ground, bossTime, reduced)) this.drawHazard(ctx, hazard, ground);
      }
      if (state.arena) this.drawArena(ctx, state.arena, district, ground);
      if (Number.isFinite(state.nextX)) this.drawBeacon(ctx, state.nextX, district, ground);
      for (const pickup of state.pickups || []) this.drawPickup(ctx, pickup);
      if (state.player.fighter?.id !== "dragon") fighterEffects?.charge(ctx, state.player, ground, fxTime, reduced);
      this.drawPowerCharge(ctx, state.player, fxTime, reduced);
      const enemies = state.enemies || [];
      for (const enemy of enemies) {
        const skyTell = this.drawSkyTell(ctx, enemy, state.arena, ground, bossTime);
        if (!skyTell && !bossArt?.telegraph(ctx, enemy, ground, bossTime, state.stage, state.arena)) {
          this.drawTelegraph(ctx, enemy, ground);
        }
        if (!skyTell && enemy.kind === "boss" && enemy.action === "windup" && enemy.telegraph) {
          this.drawBossWarning(ctx, enemy, state.arena, ground);
        }
      }
      this.light.back(ctx, state, bossTime, frozen ? 0 : dt, this, reduced);
      const actors = [...enemies, state.player].sort((a, b) => Number(b.kind === "boss") - Number(a.kind === "boss") || a.y - b.y);
      for (const actor of actors) {
        const margin = actor.kind === "boss" ? 365 : 160;
        if (actor.x <= camera - margin || actor.x >= camera + VIEW_W + margin) continue;
        if (actor.kind === "boss") {
          if (skyArt?.drawBoss?.(ctx, actor, actor.x, actor.y, bossTime, state.stage, reduced, ground)) continue;
          if (bossArt) {
            const entrance = this.bossCues.find(cue => cue.id === actor.id && cue.kind === "arrival");
            bossArt.draw(ctx, actor, { ground, stage: state.stage, time: bossTime, entrance: reduced ? null : entrance, reduced });
            continue;
          }
        } else if (actor !== state.player && skyArt?.drawMinion?.(ctx, actor, actor.x, actor.y, bossTime, state.stage, reduced, ground)) {
          if (actor.hp > 0) this.drawVital(ctx, actor, actor.color || district.neon, actor.kind === "heavy" ? 1.2 : 1.05);
          continue;
        }
        this.drawCharacter(ctx, actor, actor === state.player, ground, state.stage);
      }
      for (const projectile of state.projectiles || []) {
        if (projectile.fighterId === "dragon") {
          this.drawDragonProjectile(ctx, projectile, fxTime, reduced);
        } else if (!this.drawSkyProjectile(ctx, projectile) && !fighterEffects?.projectile(ctx, projectile, fxTime, reduced) && !bossArt?.projectile(ctx, projectile, bossTime)) {
          this.drawProjectile(ctx, projectile);
        }
      }
      for (const hit of this.hitCues) fighterEffects?.impact(ctx, hit, reduced);
      for (const effect of state.effects || []) {
        this.drawPowerRelease(ctx, effect, reduced);
        if (effect.fighterId === "dragon") continue;
        if (!this.drawSkyRelease(ctx, effect, reduced) && !fighterEffects?.effect(ctx, effect, fxTime, reduced) && !bossArt?.effect(ctx, effect, bossTime, reduced)) this.drawEffect(ctx, effect);
      }
      this.light.front(ctx, dt, reduced);
      ctx.restore();
      if (!skyArt) this.light.reflection(ctx, ground, bossTime);
      this.drawAtmosphere(ctx, district, state.stage);
      this.drawScreenFlash(ctx, dt);
    }

    drawTimeStop(ctx, state, camera, ground, reduced) {
      const progress = 1 - clamp(state.timeStopRemaining / (state.timeStopDuration || 0.5), 0, 1);
      const center = state.player.actionOrigin || state.player;
      const x = center.x;
      const y = Math.min(ground - 72, center.y - 73);
      const opacity = 0.75 + (1 - progress) * 0.25;
      ctx.save();
      ctx.globalAlpha *= opacity;
      ctx.fillStyle = reduced ? "#618fe81c" : "#718dd737";
      ctx.fillRect(camera - 8, 0, VIEW_W + 16, VIEW_H);
      const radius = reduced ? 145 : 97 + 115 * (1 - (1 - progress) ** 2);
      glow(ctx, x, y, radius * 1.43, "#9be7ff", reduced ? 0.19 : 0.29);
      ellipse(ctx, x, y, radius, radius * 0.77, "#2142862e", "#93e4ffbc", 1.9);
      ellipse(ctx, x, y, radius * 0.88, radius * 0.68, null, "#d0e8ff9c", 1.2);
      for (let i = 0; i < 12; i++) {
        const angle = TAU * i / 12;
        const tick = i % 3 === 0 ? 0.87 : 0.94;
        const px = Math.cos(angle) * radius;
        const py = Math.sin(angle) * radius * 0.77;
        line(ctx, x + px * tick, y + py * tick, x + px * 1.03, y + py * 1.03, i % 3 ? "#a6ceffc1" : "#f0f7ff", i % 3 ? 1.4 : 2.1);
      }
      line(ctx, x, y, x + radius * 0.21, y - radius * 0.45, "#e6f1ffac", 2);
      line(ctx, x, y, x - radius * 0.42, y - radius * 0.19, "#b5e3ffa6", 1.65);
      ellipse(ctx, x, y, 3.4, 3.4, "#eff8ff");
      if (!reduced) {
        const echo = radius + 28;
        ellipse(ctx, x, ground + 2, echo, 12, null, "#7dd4ff97", 2.05);
        for (const side of [-1, 1]) {
          line(ctx, x + side * echo * 0.9, ground - 14, x + side * echo * 0.84, ground - 81, "#91ddff87", 1.3);
        }
      }
      ctx.restore();
    }

    drawBossWarning(ctx, enemy, arena, ground) {
      const tell = enemy.telegraph;
      const progress = 1 - clamp(enemy.actionTime / (tell.duration || enemy.actionDuration || 1), 0, 1);
      const bright = tell.counter ? "#fff0a8" : "#ffd6bf";
      const signal = tell.counter ? "#ffbe60" : "#ff806e";
      const facing = tell.facing || enemy.facing || 1;
      const range = tell.range || 54;
      const targets = Array.isArray(tell.targets) ? tell.targets : [];
      const lanes = Array.isArray(tell.lanes) ? tell.lanes : [];
      ctx.save();
      ctx.globalAlpha *= 0.7 + progress * 0.29;
      if (Number.isFinite(tell.beamY) && Number.isFinite(tell.destination)) {
        const origin = tell.x ?? enemy.x;
        const y = tell.beamY;
        line(ctx, origin, y, tell.destination, y, "#20101cda", 5.5);
        ctx.setLineDash([10, 7]);
        line(ctx, origin, y, tell.destination, y, signal, 3.6);
        line(ctx, origin, y, tell.destination, y, bright, 1.65);
        ctx.setLineDash([]);
        ellipse(ctx, tell.destination, y, 5.4, 5.4, bright, signal, 1.5);
      } else if (lanes.length) {
        const crossfire = targets.length > 1 && targets.length === lanes.length;
        const muzzle = (enemy.hurtbox?.radius || 55) * 0.64;
        for (let i = 0; i < lanes.length; i++) {
          const lane = lanes[i];
          const from = crossfire ? targets[i] : enemy.x + facing * (lane.side || 1) * muzzle;
          const direction = crossfire ? (Math.sign((tell.x ?? enemy.x) - from) || 1) : facing * (lane.side || 1);
          const wall = direction > 0 ? arena?.right - 18 : arena?.left + 18;
          const run = lane.returnAfter || lane.travelRange || range;
          const limited = (lane.returnAfter || lane.bounce) && Number.isFinite(wall);
          const length = limited ? Math.min(run, Math.abs(wall - from)) : run;
          const x = from + direction * length;
          const y = ground - lane.height;
          const tip = y + (lane.lift || 0) * length / (lane.speed || 1);
          line(ctx, from, y, x, tip, "#241324be", 5.1);
          ctx.setLineDash([13, 10]);
          line(ctx, from, y, x, tip, signal, 2.8);
          line(ctx, from, y, x, tip, bright, 1.28);
          ctx.setLineDash([]);
          ellipse(ctx, from, y, 4.6, 4.6, bright, "#b9495c", 1.4);
        }
      } else if (tell.width > 0 && targets.length) {
        const path = tell.kind === "boneWheel" || tell.kind === "phaseArc";
        for (const target of targets) {
          const start = (path ? Math.min(enemy.x, target) : target) - tell.width;
          const end = (path ? Math.max(enemy.x, target) : target) + tell.width;
          line(ctx, start, ground + 13, end, ground + 13, "#2b1225", 6.8);
          line(ctx, start, ground + 13, end, ground + 13, signal, 3.25);
          line(ctx, start, ground + 13, mix(start, end, progress), ground + 13, bright, 2.1);
          for (const edge of [start, end]) {
            line(ctx, edge, ground - 10, edge, ground + 14, bright, 2.2);
            ellipse(ctx, edge, ground + 13, 3.4, 3.4, bright);
          }
        }
      } else {
        const lead = enemy.x + facing * Math.min(range, 95);
        line(ctx, enemy.x, ground + 15, lead, ground + 15, signal, 3.2);
        ellipse(ctx, lead, ground + 15, 3.6, 3.6, bright);
      }
      ctx.restore();
    }

    drawSkyLane(ctx, from, y, to, tip, color, progress, deferred = false) {
      const accent = deferred ? "#ffd495" : "#f3ffff";
      line(ctx, from, y, to, tip, "#110d24ed", 7);
      line(ctx, from, y, to, tip, color + "a5", 4);
      ctx.setLineDash(deferred ? [7, 9] : [13, 7]);
      line(ctx, from, y, to, tip, accent, 2.2);
      ctx.setLineDash([]);
      ellipse(ctx, from, y, 4.3 + progress * 3, 4.3 + progress * 3, accent, "#2d1831", 1.4);
      polygon(ctx, [[to, tip - 5], [to + 5, tip], [to, tip + 5], [to - 5, tip]], accent, "#2d1831", 1.4);
    }

    drawSkyBeamWarning(ctx, { from, to, y }, half, color, progress, order) {
      const fill = ctx.createLinearGradient(0, y - half, 0, y + half);
      fill.addColorStop(0, color + "11");
      fill.addColorStop(.5, color + "8a");
      fill.addColorStop(1, color + "11");
      ctx.fillStyle = fill;
      ctx.fillRect(Math.min(from, to), y - half, Math.abs(to - from), half * 2);
      for (const side of [-1, 1]) line(ctx, from, y + side * half, to, y + side * half, "#ffe2aa9e", 1.7);
      this.drawSkyLane(ctx, from, y, to, y, color, progress, order > 0);
      if (Number.isInteger(order)) {
        const x = mix(from, to, .16);
        const tag = y - half - 10;
        ellipse(ctx, x, tag, 10, 10, "#21152c", "#ffecba", 1.5);
        ctx.font = "bold 12px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff2cd";
        ctx.fillText(String(order + 1), x, tag + .5);
      }
    }

    drawSkyVolley(ctx, tell, enemy, arena, ground, progress) {
      const muzzle = (enemy.hurtbox?.radius || 55) * .64;
      const [left, right] = [arena?.left ?? -Infinity, arena?.right ?? Infinity];
      const color = tell.color || enemy.color;
      for (const lane of tell.lanes || []) {
        const emitter = tell.kind === "prismAntlers" ? tell.targets?.[lane.emitter ?? 0] : undefined;
        const heading = Number.isFinite(emitter) ? Math.sign(tell.x - emitter) || 1 : (tell.facing || enemy.facing) * (lane.side || 1);
        const x = emitter ?? (tell.origin ?? enemy.x) + heading * muzzle;
        const y = ground - lane.height;
        const distance = lane.returnAfter || lane.travelRange || tell.range;
        const target = clamp(x + distance * heading, left + 18, right - 18);
        const tip = y + (lane.lift || 0) * Math.abs(target - x) / lane.speed;
        this.drawSkyLane(ctx, x, y, target, tip, color, progress, Boolean(tell.delay || lane.delay));
        if (lane.returnAfter) {
          const back = clamp(target - heading * 74, left + 18, right - 18);
          line(ctx, target, tip - 9, back, tip - 9, "#fad0ff", 2);
          polygon(ctx, [[back, tip - 9], [back + heading * 9, tip - 15], [back + heading * 9, tip - 3]], "#fad0ff");
        }
        if (Number.isFinite(emitter)) {
          glow(ctx, x, y, 38, color, .48);
          polygon(ctx, [[x, y - 18], [x + 13, y], [x, y + 18], [x - 13, y]], "#243943", "#d2fff6", 2.1);
          ellipse(ctx, x, y, 3.3, 3.3, "#f9ffff");
        }
      }
    }

    drawSkyZone(ctx, x, ground, half, color, progress, high = false) {
      const y = ground + 8;
      if (high) {
        const veil = ctx.createLinearGradient(0, ground - 420, 0, ground);
        veil.addColorStop(0, color + "0a");
        veil.addColorStop(.74, color + "30");
        veil.addColorStop(1, color + "73");
        ctx.fillStyle = veil;
        ctx.fillRect(x - half, ground - 420, half * 2, 420);
      }
      ellipse(ctx, x, ground, half, 11 + progress * 4, color + "45", "#f4f0ff", 2.15);
      line(ctx, x - half, y, x + half, y, "#150b25", 7);
      line(ctx, x - half, y, x + half, y, color, 4);
      line(ctx, x - half, y, x - half + half * 2 * progress, y, "#ffffff", 2.25);
      for (const edge of [x - half, x + half]) {
        line(ctx, edge, ground - (high ? 365 : 17), edge, y + 3, high ? color + "ad" : "#f6f1ff", high ? 2.3 : 2.5);
      }
    }

    drawSkyTell(ctx, enemy, arena, ground, time) {
      const tell = enemy.telegraph;
      if (enemy.action !== "windup" || !SKY_ATTACKS.has(tell?.kind)) return false;
      const color = tell.color || enemy.color || "#b5ddff";
      const half = tell.width || 36;
      const progress = 1 - clamp(enemy.actionTime / (tell.duration || 1), 0, 1);
      const targets = tell.targets || [tell.x ?? enemy.x];
      ctx.save();
      ctx.globalAlpha *= .74 + progress * .25;
      if (tell.beams?.length) {
        for (const [order, beam] of tell.beams.entries()) {
          this.drawSkyBeamWarning(ctx, beam, half, color, progress, order);
        }
      } else if (SKY_VOLLEYS.has(tell.kind)) {
        this.drawSkyVolley(ctx, tell, enemy, arena, ground, progress);
      } else {
        for (let i = 0; i < targets.length; i += 1) {
          const x = targets[i];
          this.drawSkyZone(ctx, x, ground, tell.zoneWidth || half, color, progress * (1 - .095 * i), tell.jumpHeights?.[i] === Infinity);
          if (tell.kind === "inversionTide") {
            for (let spin = 0; spin < 3; spin += 1) {
              const start = time * .9 + spin * .79 * (i ? 1 : -1);
              this.powerArc(ctx, x, ground - 19 - spin * 14, half * (.89 - spin * .16), 9 + spin * 4, start, start + 4.9, spin % 2 ? color : "#b4ffed", 2.3);
            }
          }
        }
        if (tell.kind === "prismaticStampede" && Number.isFinite(tell.destination)) {
          const start = enemy.x;
          const end = tell.destination;
          ctx.fillStyle = "#c3fff129";
          ctx.fillRect(Math.min(start, end) - half, ground - 56, Math.abs(end - start) + 2 * half, 49);
          this.drawSkyLane(ctx, start, ground - 57, end, ground - 57, color, progress);
        } else if (Number.isFinite(tell.destination)) {
          const air = tell.kind === "thunderStoop" ? 421 : 107;
          ctx.beginPath();
          ctx.moveTo(enemy.x, enemy.y - 46);
          ctx.quadraticCurveTo((enemy.x + tell.destination) / 2, ground - air, tell.destination, ground - 34);
          ctx.setLineDash([14, 10]);
          ctx.strokeStyle = "#e3fbff";
          ctx.lineWidth = 2.8;
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (tell.followup) this.drawSkyVolley(ctx, tell.followup, enemy, arena, ground, progress);
      }
      ctx.restore();
      return true;
    }

    drawSkyHazard(ctx, area, ground, time) {
      if (!SKY_ATTACKS.has(area.kind)) return false;
      const x = area.x;
      const half = area.range || area.width || 50;
      const color = area.color || "#b5ddff";
      const remaining = clamp(area.life / (area.maxLife || 1), 0, 1);
      ctx.save();
      ctx.globalAlpha *= area.active ? .54 + remaining * .26 : .72 + (1 - remaining) * .25;
      if (area.beam) {
        if (!area.active) this.drawSkyBeamWarning(ctx, area.beam, area.width, color, 1 - remaining);
        ctx.restore();
        return true;
      }
      this.drawSkyZone(ctx, x, ground, half, color, area.active ? remaining : 1 - remaining, area.jumpHeight === Infinity);
      if (area.kind === "inversionTide" && area.active) {
        glow(ctx, x, ground - 35, half * 1.4, "#64ffe5", .47);
        for (let i = 0; i < 5; i += 1) {
          const start = time * 5 * Math.sign(area.drift || 1) + i;
          this.powerArc(ctx, x, ground - 14 - i * 12, half * (.95 - i * .14), 10 + i * 6, start, start + Math.PI * 1.55, i % 2 ? color : "#b3fff1", 2.75, Math.sign(area.drift || 1) * -.14);
        }
      }
      ctx.restore();
      return true;
    }

    drawSkyRelease(ctx, effect, reduced) {
      if (!SKY_ATTACKS.has(effect.pattern)) return false;
      const life = clamp(effect.life / (effect.maxLife || 1), 0, 1);
      const color = effect.color || "#b5ddff";
      const half = effect.width || effect.size || 50;
      ctx.save();
      ctx.globalAlpha *= life * (reduced ? 0.64 : 0.9);
      if (effect.pattern === "solarStinger" && Number.isFinite(effect.from) && Number.isFinite(effect.to)) {
        const from = effect.from;
        const to = effect.to;
        const y = effect.y;
        line(ctx, from, y, to, y, "#d65b407c", half * 1.8 * life + 4);
        line(ctx, from, y, to, y, "#ffaa58", half * 0.89 * life + 2);
        line(ctx, from, y, to, y, "#fff4bd", 2 + life * 3.3);
        glow(ctx, to, y, 72, "#ffad66", .61);
        for (const side of [-1, 1]) {
          this.powerTrace(ctx, from, y + side * (half + 4), to - from, side * (6 + 15 * (1 - life)), "#ffc66a", 1.55, life * 17);
        }
      } else {
        const x = effect.x;
        const y = effect.y;
        const width = Math.max(21, half * (0.65 + (1 - life) * 0.48));
        glow(ctx, x, y + 13, width * 1.34, color, 0.42);
        ellipse(ctx, x, y + 19, width, 14, color + "4b", color, 1.87);
        const sparks = reduced ? 4 : 11;
        if (effect.pattern === "auroraCollapse" && effect.jumpHeight === Infinity) {
          const pillar = ctx.createLinearGradient(0, y - 430, 0, y + 22);
          pillar.addColorStop(0, color + "00");
          pillar.addColorStop(.47, color + "70");
          pillar.addColorStop(1, "#e5fffac9");
          polygon(ctx, [[x - width,y + 22],[x - width * .65,y - 406],[x + width * .63,y - 406],[x + width,y + 22]], pillar);
        }
        for (let i = 0; i < sparks; i += 1) {
          const edge = x + Math.sin(i * 2.43) * width * 0.84;
          const lift = (effect.pattern === "thunderStoop" ? 155 : effect.pattern === "auroraCollapse" ? 134 : 99) * life * (.63 + i * .035);
          const accent = i % 2 ? color : "#defbff";
          if (effect.pattern === "thunderStoop") this.powerTrace(ctx, edge, y + 11, Math.cos(i * 2.1) * width * 0.41, -lift, accent, 1.3 + life, i);
          else if (effect.pattern === "heliosPincers") this.powerArc(ctx, edge, y + 17, 11 + life * 24, Math.max(10, lift), -Math.PI * .97, -.13, accent, 2.5, i % 2 ? -.43 : .43);
          else polygon(ctx, [[edge - 7, y + 19], [edge - 3, y - lift * 0.56], [edge + 4, y - lift], [edge + 8, y + 13]], color + "81", accent, 1.15);
        }
      }
      ctx.restore();
      return true;
    }

    drawSkyProjectile(ctx, shot) {
      if (!SKY_VOLLEYS.has(shot.pattern)) return false;
      const color = shot.color || "#b5ffed";
      const radius = shot.radius || 12;
      const length = shot.delay > 0 ? 14 : shot.pattern === "prismAntlers" ? 79 : 128;
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(Math.atan2(shot.vy || 0, shot.vx || 1));
      if (shot.delay > 0) ctx.globalAlpha *= 0.43;
      glow(ctx, 0, 0, radius * 2.87, color, 0.52);
      if (shot.pattern === "prismAntlers") {
        polygon(ctx, [[-length,0],[-radius,-radius * .78],[radius * 1.32,0],[-radius,radius * .78]], color + "7c", shot.returning ? "#fdf1ff" : color, 2.5);
        polygon(ctx, [[0,-radius * .69],[radius * .81,0],[0,radius * .69],[-radius * .81,0]], "#cefafd", "#f1caf4", 1.8);
      } else {
        const broad = shot.pattern === "whaleBore" ? 1.85 : 1.25;
        const arc = shot.pattern === "thunderSaber" ? "#ccefff" : shot.pattern === "mantaWake" ? "#95ffec" : "#d8dcff";
        polygon(ctx, [[-length,0],[-radius * 1.6,-radius * broad],[-radius * .26,-radius * .94],[radius * .9,-radius * .7],[radius * 1.39,0],[radius * .9,radius * .7],[-radius * .26,radius * .94],[-radius * 1.6,radius * broad]], color + "93", arc, 2.4);
        ellipse(ctx, radius * .32, 0, radius * .71, radius * .34, "#edfaff", arc, 1.65);
        for (const side of [-1,1]) {
          this.powerArc(ctx, -radius * 1.9, 0, radius * (1.2 + broad), radius * .79, -.6, .63, arc, 2, side * .67);
          if (shot.delay <= 0) this.powerTrace(ctx, -length + 18, side * radius * .47, length * .68, side * radius * .45, arc, 1.75, shot.x * .051);
        }
      }
      ctx.restore();
      return true;
    }

    powerArc(ctx, x, y, width, height, from, to, color, weight, rotation = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.max(1, width), Math.max(1, height), rotation, from, to);
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    powerTrace(ctx, x, y, length, rise, color, weight, pulse = 0) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i <= 7; i++) {
        const progress = i / 7;
        const spark = i === 7 ? 0 : Math.sin(i * 2.47 + pulse) * 10;
        ctx.lineTo(x + length * progress, y + progress * rise + spark);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    drawPowerCharge(ctx, player, time, reduced) {
      const style = player.fighter?.id;
      const colors = POWER_COLORS[style];
      const ultimate = player.action === "ultimate";
      if (!colors || (!ultimate && player.action !== "skill")) return;
      const [primary, accent] = colors;
      const frame = 1 - clamp(player.actionTime / (player.actionDuration || 1), 0, 1);
      const focus = Math.sin(Math.PI * clamp(frame, 0.07, 0.94));
      const motion = reduced ? 0 : time;
      const direction = player.facing || 1;
      ctx.save();
      ctx.translate(player.x, player.y - 50);
      ctx.scale(direction, 1);
      ctx.globalAlpha *= (0.37 + 0.52 * focus) * (reduced ? 0.7 : 1);
      const radius = (ultimate ? 112 : 69) * (1.11 - frame * 0.39);
      if (style === "ninja") {
        for (let i = 0; i < 3; i++) {
          const width = radius * (1.05 - i * 0.19);
          this.powerTrace(ctx, -width, -19 + i * 24, width * 1.48, -13 + i * 3, i % 2 ? accent : primary, 1.5, motion * 6 + i);
        }
      } else if (style === "pirate") {
        for (let i = 0; i < 4; i++) {
          const angle = i * TAU * 0.25 + motion * 1.09;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius * 0.47;
          ellipse(ctx, x, y, 12.5, 5.5, "#32223fc2", i % 2 ? accent : primary, 1.65);
        }
      } else if (style === "cowboy") {
        const rings = ultimate ? 4 : 2;
        for (let i = 0; i < rings; i++) {
          this.powerArc(ctx, 41 + i * 18, 1, 6 + i * 2.7, (ultimate ? 18 : 11) + i * 7, 0.2, TAU - 0.4, i % 2 ? accent : primary, 1.65);
        }
      } else if (style === "monk") {
        for (const side of [-1, 1]) {
          const x = side * radius * 0.77;
          polygon(ctx, [[x, -21], [x + 13, -9], [x + 13, 8], [x, 18], [x - 13, 8], [x - 13, -9]], null, side < 0 ? accent : primary, 1.8);
          line(ctx, x / 4, 18, x, -1, primary + "af", 1.2);
        }
      } else {
        const end = (ultimate ? 110 : 79) + focus * 36;
        glow(ctx, 33, -6, radius * 1.45, primary, 0.40);
        for (let i = 0; i < 3; i++) {
          this.powerArc(ctx, 19 + i * 12, -13 + i * 8, radius * (1.02 - i * 0.16), 15 + i * 6, 0.18 + i * 1.5, 5.4 + i * 1.25, i % 2 ? accent : primary, 1.7, -0.18);
        }
        polygon(ctx, [[11, 2], [end - 19, -4], [end, 0], [end - 17, 5]], primary + "65", accent, 1.2);
        this.powerTrace(ctx, -19, 12, end + 9, -21, "#e7fff0", 1.5, motion * 15);
      }
      ctx.restore();
    }

    drawPowerRelease(ctx, effect, reduced) {
      const style = effect.fighterId;
      const colors = POWER_COLORS[style];
      const ultimate = effect.sourceAction === "ultimate" || effect.ultimate;
      const basic = effect.sourceAction === "attack";
      if (!colors || effect.castStage === "charge" || (basic && style !== "dragon")) return;
      const [primary, accent] = colors;
      const life = clamp(effect.life / (effect.maxLife || 1), 0, 1);
      const elapsed = 1 - life;
      const reach = clamp(effect.size || 68, 42, 430);
      ctx.save();
      ctx.translate(effect.x, effect.y);
      ctx.scale(effect.facing || 1, 1);
      ctx.globalAlpha *= life * (reduced ? 0.63 : 0.95);
      if (style === "ninja") {
        const count = ultimate ? 7 : 4;
        for (let i = 0; i < count; i++) {
          const x = ultimate ? (i - 3) * reach * 0.26 : (i - 1.1) * reach * 0.18;
          const height = 29 + (i % 3) * 13;
          const blade = ultimate ? reach * (0.22 + i % 2 * 0.08) : reach * 0.53;
          polygon(ctx, [[x - blade * 0.51, height], [x + blade * 0.16, -height], [x + blade, -height * 0.28], [x + blade * 0.13, -height * 0.07]], (i % 2 ? accent : primary) + "56", i % 2 ? accent : primary, 1.25);
          line(ctx, x + blade * 0.17, -height + 2, x + blade * 0.8, -height * 0.32, "#f9f3ff", 1.55);
        }
      } else if (style === "pirate") {
        const ring = reach * (0.45 + elapsed * 0.49);
        const count = ultimate ? 14 : 8;
        for (let i = 0; i < count; i++) {
          const angle = TAU * i / count + elapsed * 0.71;
          ellipse(ctx, Math.cos(angle) * ring, Math.sin(angle) * ring * 0.25 + 27, 12 + (i % 2) * 2.5, 5.5, "#29182bc0", i % 2 ? primary : accent, 1.75);
        }
        for (const side of [-1, 1]) {
          const x = ring * side * 0.84;
          this.powerTrace(ctx, x, 24, side * reach * 0.14, -28 - elapsed * 39, accent, 1.6, side + elapsed * 3);
        }
      } else if (style === "cowboy") {
        const r = (ultimate ? 48 : 23) * (1 + elapsed * 0.54);
        ellipse(ctx, 0, 0, r, r, "#37202f4d", accent, 1.8);
        for (let i = 0; i < (ultimate ? 8 : 4); i++) {
          const angle = i * TAU / (ultimate ? 8 : 4);
          line(ctx, Math.cos(angle) * r * 0.82, Math.sin(angle) * r * 0.82, Math.cos(angle) * r * 1.18, Math.sin(angle) * r * 1.18, "#fff6cf", 1.9);
        }
        this.powerTrace(ctx, -9, 0, r * 2.16, -3, primary, 2.25, elapsed * 5);
      } else if (style === "monk") {
        const number = ultimate ? 4 : 2;
        for (let i = 0; i < number; i++) {
          const x = i * 12;
          const y = 26 - i * 13;
          const width = reach * (0.37 + (i + 1) * 0.123 + elapsed * 0.4);
          const vertices = [[-width, y], [-width * 0.59, y - 22], [x, y - 27], [width * 0.64, y - 18], [width, y], [width * 0.53, y + 19], [x, y + 25], [-width * 0.58, y + 17]];
          polygon(ctx, vertices, i === 0 ? primary + "25" : null, i % 2 ? accent : primary, 1.25 + 1.6 * life);
        }
      } else if (ultimate) {
        for (let i = 0; i < 5; i++) {
          this.powerArc(ctx, 11 + i * 18, 0, 17 + i * 8, 26 + i * 5, -1.41, 1.44, i % 2 ? accent : primary, 2.3, -0.04);
        }
        this.powerTrace(ctx, -18, 2, 162, -12, "#ecffed", 2.45, elapsed * 9);
      } else {
        const step = effect.comboStep || 1;
        const origin = Math.abs(effect.x - (effect.origin?.x ?? effect.x));
        const length = basic ? reach * (step === 3 ? 0.84 : 0.65) : Math.max(67, Math.min(reach * 0.79, origin + 63));
        if (basic && step === 2) {
          this.powerArc(ctx, 10, 19, reach * 0.8, 31, 0.1, 3.63, primary, 4.4 * life + 1.5, -0.19);
          this.powerArc(ctx, 18, 21, reach * 0.71, 27, 0.07, 2.94, accent, 1.8, -0.23);
        } else {
          const trail = basic ? 29 : 99;
          polygon(ctx, [[-trail, 12], [length * 0.52, -16], [length + 21, -6], [length * 0.59, 3]], primary + "84", accent, 1.65);
          this.powerTrace(ctx, -trail, 10, length + trail, -14, "#ecfff1", basic ? 2.05 : 3, elapsed * 6.8);
          if (!basic || step === 3) {
            for (let i = 0; i < 3; i++) this.powerArc(ctx, length * (0.3 + i * 0.17), -4, 13 + i * 5, 20 + i * 4, -1.47, 1.42, i % 2 ? accent : primary, 1.6);
          }
        }
      }
      ctx.restore();
    }

    drawDragonProjectile(ctx, shot, time, reduced) {
      const radius = shot.radius || 24;
      const [primary, accent] = POWER_COLORS.dragon;
      const tail = reduced ? 110 : 202;
      const clock = reduced ? 0 : time;
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(Math.atan2(shot.vy || 0, shot.vx || 1));
      const plasma = ctx.createLinearGradient(-tail, 0, radius * 1.4, 0);
      plasma.addColorStop(0, "transparent");
      plasma.addColorStop(0.71, "#2de4a699");
      plasma.addColorStop(1, "#d9ffd3");
      ctx.beginPath();
      ctx.moveTo(-tail, 3 + Math.sin(clock * 23) * 9);
      ctx.bezierCurveTo(-tail * 0.6, -radius * 1.4, -tail * 0.42, radius * 0.73, -8, -radius * 0.46);
      ctx.lineTo(radius * 1.18, -3);
      ctx.lineTo(radius * 0.55, radius * 0.62);
      ctx.bezierCurveTo(-tail * 0.31, radius * 1.57, -tail * 0.58, -radius * 0.53, -tail, 3);
      ctx.fillStyle = plasma;
      ctx.fill();
      for (let i = 0; i < (reduced ? 3 : 6); i++) {
        const x = -27 - i * 21;
        const y = Math.sin(clock * 19 + i * 0.92) * radius * 0.29;
        this.powerArc(ctx, x, y, radius * 0.63, radius * (0.7 - i * 0.055), -1.37, 1.15, i % 2 ? primary : accent, 1.6, -0.2);
      }
      glow(ctx, 3, 0, radius * 2.66, primary, 0.48);
      polygon(ctx, [[-radius * 0.83, radius * 0.35], [-radius * 0.71, -radius * 0.41], [-radius * 1.02, -radius], [-radius * 0.43, -radius * 0.7], [radius * 0.39, -radius * 0.5], [radius * 1.23, -radius * 0.15], [radius * 0.71, radius * 0.18], [radius, radius * 0.46], [radius * 0.29, radius * 0.48], [-radius * 0.43, radius * 0.73]], "#225752", primary, 2.05);
      polygon(ctx, [[-radius * 0.56, -radius * 0.52], [-radius * 0.75, -radius * 1.26], [-radius * 0.18, -radius * 0.79], [radius * 0.29, -radius * 0.68], [radius * 0.46, -radius * 0.38]], accent + "9c", accent, 1.42);
      line(ctx, radius * 0.02, -radius * 0.26, radius * 0.49, -radius * 0.18, "#fffbdc", 2.2);
      line(ctx, radius * 0.21, radius * 0.35, radius * 0.83, radius * 0.24, "#dfffd4", 1.95);
      this.powerTrace(ctx, -tail * 0.81, radius * 0.07, tail * 0.79, -radius * 0.32, primary, 1.8, clock * 11);
      ctx.restore();
    }

    drawBackground(ctx, state, district, camera, ground) {
      const depth = ctx.createLinearGradient(0, 0, 0, ground + 35);
      depth.addColorStop(0, "#080b21");
      depth.addColorStop(0.58, district.tint);
      depth.addColorStop(1, "#141128");
      ctx.fillStyle = depth;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      const img = state.level?.backdrop ? this.loadBackdrop(state.level.backdrop) : this.backdrop;
      if (img?.complete && img.naturalWidth) {
        const w = VIEW_W + 130;
        const h = Math.max(ground + 40, w * img.naturalHeight / img.naturalWidth);
        const imageW = h * img.naturalWidth / img.naturalHeight;
        const drift = (camera / Math.max(state.width - VIEW_W, 1)) * Math.max(w - VIEW_W, imageW - VIEW_W);
        ctx.globalAlpha = 0.88;
        ctx.drawImage(img, -(imageW - VIEW_W) * 0.15 - drift * 0.7, ground + 24 - h, imageW, h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = district.tint;
        ctx.globalAlpha = state.level?.backdrop ? 0.12 : state.stage ? 0.23 : 0.085;
        ctx.fillRect(0, 0, VIEW_W, ground + 25);
        ctx.globalAlpha = 1;
      } else {
        this.drawSkyline(ctx, district, camera, ground);
      }

      glow(ctx, VIEW_W * 0.62, ground - 42, 380, district.neon, 0.09);
      const haze = ctx.createLinearGradient(0, ground - 180, 0, ground + 25);
      haze.addColorStop(0, "transparent");
      haze.addColorStop(0.77, "#10182d9e");
      haze.addColorStop(1, "#0d1024");
      ctx.fillStyle = haze;
      ctx.fillRect(0, ground - 180, VIEW_W, 210);

      this.drawDistrictStructures(ctx, state.stage, district, camera, ground);
      const vignette = ctx.createRadialGradient(645, 363, 280, 645, 363, 790);
      vignette.addColorStop(0, "transparent");
      vignette.addColorStop(0.75, "#02041330");
      vignette.addColorStop(1, "#020413c4");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }

    drawSkyline(ctx, district, camera, ground) {
      const horizon = ground - 62;
      glow(ctx, 1030, 224, 300, district.warm, 0.19);
      ellipse(ctx, 1030, 225, 65, 65, "#ffb9d838");
      for (let layer = 0; layer < 2; layer++) {
        const step = layer ? 101 : 71;
        const offset = camera * (layer ? 0.18 : 0.07);
        const first = Math.floor(offset / step) - 1;
        for (let i = first; i * step - offset < VIEW_W; i++) {
          const x = i * step - offset;
          const h = 68 + noise(i + layer * 33) * (layer ? 210 : 260);
          const y = horizon - h;
          const w = step * (0.54 + noise(i - 28) * 0.38);
          const roof = 12 + noise(i - 5) * 32;
          polygon(ctx, [[x, horizon], [x, y + roof], [x + w * 0.23, y + roof], [x + w * 0.23, y], [x + w * 0.82, y], [x + w, y + 20], [x + w, horizon]], layer ? "#13172f" : "#293752");
          line(ctx, x + w * 0.82, y - 22, x + w * 0.82, y + 6, "#5b7f98", 1);
          ellipse(ctx, x + w * 0.82, y - 21, 2, 2, district.warm);
          for (let row = 0; row < Math.floor(h / 16) - 2; row++) {
            for (let col = 0; col < Math.floor(w / 12) - 1; col++) {
              if (noise(i * 17 + row * 32 + col * 13) > 0.57) {
                ctx.globalAlpha = layer ? 0.47 : 0.26;
                ctx.fillStyle = noise(i + row + col) > 0.7 ? district.warm : district.neon;
                ctx.fillRect(x + 8 + col * 12, y + 31 + row * 16, 4, 2);
              }
            }
          }
          ctx.globalAlpha = 1;
        }
      }
      const glider = ((this.time * 80 + 790) % (VIEW_W + 200)) - 100;
      line(ctx, glider - 80, 256, glider, 256, "#f97fab55", 2);
      line(ctx, glider - 18, 256, glider, 256, "#ffc5eb", 2);
    }

    drawDistrictStructures(ctx, stage, district, camera, ground) {
      const offset = camera * 0.42;
      const count = Math.floor(offset / 580);
      for (let i = count - 1; i <= count + 3; i++) {
        const x = i * 580 - offset + 70;
        const y = ground - 25;
        if (stage === 0) {
          this.drawDock(ctx, x, y, district, i);
        } else if (stage === 1) {
          this.drawRail(ctx, x, y, district, i);
        } else if (stage === 2) {
          this.drawArcade(ctx, x, y, district, i);
        } else if (stage === 3) {
          this.drawTemple(ctx, x, y, district, i);
        } else if (stage === 4) {
          this.drawCore(ctx, x, y, district, i);
        } else {
          this.drawAbyssArchitecture(ctx, x, y, district, i, stage);
        }
      }
    }

    drawAbyssArchitecture(ctx, x, y, district, index, stage) {
      if (stage === 5) {
        const rails = [[x - 26, y - 54], [x - 26, y - 111], [x + 83, y - 111], [x + 112, y - 178], [x + 245, y - 178], [x + 266, y - 106], [x + 362, y - 106], [x + 362, y - 49]];
        polygon(ctx, rails, "#201728", "#763d40", 2.2);
        for (const inlet of [x + 50, x + 122, x + 209, x + 286]) {
          glow(ctx, inlet, y - 65, 55, district.warm, 0.22);
          line(ctx, inlet, y - 82, inlet, y - 40, "#100f22", 13);
          line(ctx, inlet, y - 79, inlet, y - 51, district.neon + "c2", 2.5);
        }
      } else if (stage === 6) {
        for (let rib = 0; rib < 4; rib++) {
          const center = x + rib * 94;
          const height = 117 + rib % 3 * 18;
          ctx.beginPath();
          ctx.moveTo(center - 40, y - 4);
          ctx.quadraticCurveTo(center - 40, y - height * 0.66, center, y - height);
          ctx.quadraticCurveTo(center + 40, y - height * 0.66, center + 40, y - 4);
          ctx.strokeStyle = "#1c2832";
          ctx.lineWidth = 10;
          ctx.stroke();
          ctx.strokeStyle = "#8fae9ba3";
          ctx.lineWidth = 1.45;
          ctx.stroke();
          glow(ctx, center, y - 29, 51, district.warm, 0.22);
        }
      } else if (stage === 7) {
        for (let coil = 0; coil < 3; coil++) {
          const center = x + coil * 109;
          const height = y - 116 - (coil % 2) * 41;
          polygon(ctx, [[center - 33, y], [center - 22, height + 22], [center, height], [center + 22, height + 22], [center + 33, y]], "#122538", "#426180", 2);
          for (let ring = 0; ring < 3; ring++) ellipse(ctx, center, height + ring * 14 + 37, 26 + ring * 3, 5, null, district.neon + "75", 1.4);
          const pulse = this.motion?.matches ? 0.2 : 0.19 + Math.sin(index + coil + this.time * 4) * 0.09;
          glow(ctx, center, height + 38, 71, district.neon, pulse);
        }
      } else if (stage === 8) {
        for (let i = 0; i < 2; i++) {
          const center = x + i * 189;
          ellipse(ctx, center, y - 61, 75, 46, "#101e31", "#32445e", 8);
          ellipse(ctx, center, y - 61, 60, 33, "#1b3148", district.neon + "75", 1.5);
          line(ctx, center - 55, y - 49, center + 42, y - 75, district.warm + "40", 2.3);
          glow(ctx, center, y - 61, 66, district.neon, 0.13);
        }
      } else {
        for (const side of [1, -1]) {
          const center = x + 143 + side * 91;
          const height = y - 163 + side * 15;
          polygon(ctx, [[center - 22, y], [center - 17, height + 34], [center, height], [center + 17, height + 35], [center + 24, y]], "#291b2a", "#905246", 1.35);
          line(ctx, center, height + 23, center, y - 22, district.neon + "83", 1.35);
          ellipse(ctx, center, height + 46, 2.2, 5, district.warm);
          glow(ctx, center, height + 46, 45, district.warm, 0.25);
        }
      }
      this.drawSign(ctx, x + 350, y - 96, district, index);
    }

    drawDock(ctx, x, y, district, index) {
      ctx.fillStyle = "#0b1425";
      ctx.fillRect(x, y - 145, 18, 145);
      polygon(ctx, [[x + 4, y - 145], [x + 123, y - 205], [x + 302, y - 203], [x + 302, y - 191], [x + 124, y - 190], [x + 12, y - 129]], "#0b1425");
      line(ctx, x + 5, y - 145, x + 123, y - 203, "#5d828c", 2);
      line(ctx, x + 130, y - 194, x + 292, y - 194, "#2a4359", 1);
      const spool = x + 224 + noise(index) * 52;
      line(ctx, spool, y - 191, spool, y - 88, "#1c2e48", 2);
      ctx.fillStyle = "#0e1c30";
      ctx.fillRect(spool - 30, y - 87, 60, 32);
      line(ctx, spool - 30, y - 86, spool + 30, y - 86, "#395b70", 2);
      line(ctx, x + 5, y - 124, x + 5, y - 85, district.neon, 2);
      ellipse(ctx, x + 298, y - 195, 3, 3, district.warm);
      this.drawSign(ctx, x + 341, y - 100, district, index);
    }

    drawArcade(ctx, x, y, district, index) {
      polygon(ctx, [[x, y], [x, y - 118], [x + 50, y - 142], [x + 292, y - 142], [x + 334, y - 109], [x + 334, y]], "#15142e", "#42335b", 2);
      polygon(ctx, [[x + 26, y - 44], [x + 26, y - 82], [x + 298, y - 82], [x + 319, y - 62], [x + 319, y - 44]], "#262040", district.warm, 1.2);
      for (let column = 1; column < 6; column++) line(ctx, x + 52 * column, y - 43, x + 52 * column, y, "#605073", 1.6);
      this.drawSign(ctx, x + 117, y - 131, district, index);
    }

    drawRail(ctx, x, y, district, index) {
      const start = x - 100;
      polygon(ctx, [[start, y - 20], [start, y - 79], [x + 47, y - 119], [x + 464, y - 119], [x + 487, y - 102], [x + 487, y - 20]], "#161426", "#493952", 2);
      line(ctx, start, y - 22, x + 487, y - 22, district.warm, 2);
      for (let column = 0; column < 6; column++) {
        const left = x + 50 + column * 69;
        ctx.fillStyle = column % 3 === 0 ? "#69415f" : "#2d283f";
        ctx.fillRect(left, y - 91, 51, 27);
        line(ctx, left, y - 64, left + 51, y - 64, district.neon, 0.8);
      }
      this.drawSign(ctx, x + 122, y - 196, district, index);
      line(ctx, x + 105, y - 118, x + 105, y - 205, "#423952", 8);
    }

    drawTemple(ctx, x, y, district, index) {
      const roof = [[x - 40, y - 108], [x + 86, y - 163], [x + 211, y - 163], [x + 341, y - 108], [x + 321, y - 95], [x - 18, y - 95]];
      polygon(ctx, roof, "#101c2b", "#417368", 2);
      line(ctx, x - 35, y - 106, x + 336, y - 106, district.neon, 1.4);
      for (let i = 0; i < 4; i++) {
        const col = x + i * 92 + 23;
        ctx.fillStyle = "#121f31";
        ctx.fillRect(col, y - 96, 15, 96);
        line(ctx, col + 3, y - 96, col + 3, y - 15, "#47615e", 2);
      }
      this.drawSign(ctx, x + 90, y - 149, district, index);
    }

    drawCore(ctx, x, y, district, index) {
      const cy = y - 108;
      const cx = x + 136;
      const ring = 70 + noise(index) * 30;
      glow(ctx, cx, cy, 176, district.warm, 0.16);
      ctx.beginPath();
      ctx.ellipse(cx, cy, ring * 1.65, ring, -0.18, 0, TAU);
      ctx.strokeStyle = "#191631";
      ctx.lineWidth = 11;
      ctx.stroke();
      ctx.strokeStyle = district.warm;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      const phase = this.time * 0.33 + index;
      ellipse(ctx, cx + Math.cos(phase) * ring * 1.65, cy + Math.sin(phase) * ring, 4, 4, district.neon);
      this.drawSign(ctx, x + 290, y - 148, district, index);
    }

    drawSign(ctx, x, y, district, index) {
      if (index % 2 !== 0) return;
      glow(ctx, x + 62, y + 27, 102, district.warm, 0.15);
      polygon(ctx, [[x, y], [x + 117, y], [x + 126, y + 9], [x + 126, y + 55], [x + 11, y + 55], [x, y + 45]], "#12152bd9", district.warm, 1.5);
      ctx.fillStyle = district.neon;
      ctx.font = '700 23px "Microsoft YaHei", sans-serif';
      ctx.fillText(district.sign, x + 14, y + 29);
      ctx.fillStyle = "#e3e9ffba";
      ctx.font = '700 8px monospace';
      ctx.fillText(district.serial, x + 14, y + 43);
    }

    drawStreet(ctx, district, camera, ground) {
      const left = Math.floor((camera - 28) / 192) * 192;
      const right = camera + VIEW_W + 100;
      const deck = ctx.createLinearGradient(0, ground - 32, 0, VIEW_H);
      deck.addColorStop(0, "#1f2940");
      deck.addColorStop(0.41, "#0c172b");
      deck.addColorStop(1, "#050818");
      ctx.fillStyle = deck;
      ctx.fillRect(left, ground - 32, right - left, VIEW_H - ground + 65);

      line(ctx, left, ground - 31, right, ground - 31, "#7690a5", 2);
      line(ctx, left, ground - 26, right, ground - 26, district.neon + "39");
      line(ctx, left, ground + 22, right, ground + 22, "#030614", 11);
      line(ctx, left, ground + 17, right, ground + 17, "#61728d", 2);
      line(ctx, left, ground + 29, right, ground + 29, district.neon + "42", 1);
      line(ctx, left, ground + 63, right, ground + 63, "#1e304e", 1);

      for (let x = left; x < right; x += 192) {
        const index = Math.floor(x / 192);
        polygon(ctx, [[x + 6, ground + 36], [x + 175, ground + 36], [x + 189, ground + 58], [x + 17, ground + 58]], "#0e1a2f", "#203153");
        polygon(ctx, [[x + 14, ground + 76], [x + 142, ground + 76], [x + 165, VIEW_H], [x + 32, VIEW_H]], "#091126", "#1a2643");
        line(ctx, x + 12, ground - 29, x - 8, ground + 16, "#303f57", 1.4);
        line(ctx, x + 9, ground + 32, x + 34, VIEW_H, "#040715", 3);
        line(ctx, x + 38, ground + 45, x + 117, ground + 45, "#293a56", 1);
        line(ctx, x + 28, ground + 65, x + 63, ground + 65, district.neon + "70", 2);
        line(ctx, x + 130, ground + 6, x + 161, ground + 6, "#8fa3c448", 2);
        if (index % 2 === 0) {
          const blink = 0.75 + Math.sin(this.time * 2 + index) * 0.2;
          glow(ctx, x + 153, ground - 16, 27, district.neon, 0.15 * blink);
          ellipse(ctx, x + 153, ground - 16, 6, 2, district.neon);
          const reflection = ctx.createLinearGradient(0, ground + 23, 0, ground + 105);
          reflection.addColorStop(0, district.neon + "24");
          reflection.addColorStop(1, "transparent");
          polygon(ctx, [[x + 151, ground + 23], [x + 156, ground + 23], [x + 173, ground + 105], [x + 138, ground + 105]], reflection);
        }
      }
    }

    drawArena(ctx, arena, district, ground) {
      for (const x of [arena.left, arena.right]) {
        const column = ctx.createLinearGradient(0, ground - 190, 0, ground);
        column.addColorStop(0, "transparent");
        column.addColorStop(1, district.warm + "9c");
        line(ctx, x, ground - 190, x, ground - 4, column, 1.5);
        glow(ctx, x, ground - 10, 33, district.warm, 0.35);
        polygon(ctx, [[x - 13, ground + 1], [x - 7, ground - 6], [x + 8, ground - 6], [x + 14, ground + 1]], "#271b35", district.warm, 1);
      }
    }

    drawBeacon(ctx, x, district, ground) {
      const y = ground - 46 + Math.sin(this.time * 3.5) * 5;
      glow(ctx, x, y, 34, district.neon, 0.4);
      for (let i = 0; i < 3; i++) {
        const px = x - 22 + i * 16;
        line(ctx, px, y - 8, px + 9, y, district.neon, 2);
        line(ctx, px + 9, y, px, y + 8, district.neon, 2);
      }
    }

    drawPickup(ctx, pickup) {
      if (pickup.kind !== "health") return;
      const color = pickup.color || "#74ffc5";
      const time = this.motion?.matches ? 0 : this.time;
      const pulse = 0.68 + Math.sin(time * 4.3) * 0.32;
      const y = pickup.y - 32 + Math.sin(time * 3.6) * 5;
      ellipse(ctx, pickup.x, pickup.y + 1, 18, 4, "#081728cb");
      ellipse(ctx, pickup.x, pickup.y + 1, 17, 4, color + "61");
      ctx.save();
      ctx.translate(pickup.x, y);
      glow(ctx, 0, 2, 43, color, 0.23 + pulse * 0.31);
      const glass = ctx.createLinearGradient(-11, 0, 11, 0);
      glass.addColorStop(0, "#102c3c");
      glass.addColorStop(0.26, "#387471");
      glass.addColorStop(0.58, "#194552");
      glass.addColorStop(1, "#0c1c32");
      polygon(ctx, [[-6, -12], [-6, -17], [6, -17], [6, -12], [11, -6], [11, 10], [7, 14], [-7, 14], [-11, 10], [-11, -6]], glass, color, 1.6);
      polygon(ctx, [[-8, -18], [-6, -22], [6, -22], [8, -18], [7, -15], [-7, -15]], "#1e2d43", "#e1fff5", 1.2);
      polygon(ctx, [[-8, 3], [-3, 1], [2, 4], [8, 2], [8, 10], [5, 12], [-5, 12], [-8, 10]], color + "85");
      line(ctx, -8, -6, -8, 5, "#e4fff0b4", 1.1);
      line(ctx, 0, -8, 0, 5, "#e4fff0", 2.9);
      line(ctx, -5.5, -1.5, 5.5, -1.5, "#e4fff0", 2.9);
      line(ctx, -5, 15, 5, 15, color, 1.5);
      for (let i = 0; i < (pickup.boss ? 5 : 3); i++) {
        const a = time * 1.3 + i * 2.4;
        ellipse(ctx, Math.cos(a) * 19, Math.sin(a) * 18, 1.2, 1.2, color);
      }
      ctx.restore();
    }

    drawHazard(ctx, hazard, ground) {
      const color = hazard.color || "#ff719d";
      const range = hazard.range || 60;
      const y = hazard.y || ground;
      const halo = ctx.createLinearGradient(0, y - 36, 0, y + 9);
      halo.addColorStop(0, "transparent");
      halo.addColorStop(1, color);
      ctx.save();
      ctx.globalAlpha = hazard.active ? 0.66 : 0.23 + Math.sin(this.time * 19) * 0.09;
      ctx.fillStyle = halo;
      ctx.fillRect(hazard.x - range, y - 36, range * 2, 45);
      line(ctx, hazard.x - range, y + 7, hazard.x + range, y + 7, color, 2);
      if (hazard.active) {
        for (let i = 0; i < 9; i++) {
          const seed = i + Math.floor(this.time * 20) * 11;
          const x = hazard.x + (noise(seed) - 0.5) * range * 2;
          const length = 15 + noise(seed + 7) * (hazard.kind === "wind" ? 92 : 55);
          line(ctx, x, y, x + (noise(seed + 15) - 0.47) * 34, y - length, color, 1.5);
        }
      }
      ctx.restore();
    }

    drawTelegraph(ctx, enemy, ground) {
      if (enemy.action !== "windup" || !enemy.telegraph) return;
      const color = enemy.kind === "boss" ? "#ff5189" : "#ffbd69";
      const pattern = enemy.telegraph.kind;
      const dir = enemy.facing || 1;
      const range = enemy.telegraph.range || enemy.attackRange || 100;
      const progress = 1 - clamp(enemy.actionTime / (enemy.actionDuration || 1), 0, 1);
      ctx.save();
      ctx.translate(enemy.x, 0);
      ctx.scale(dir, 1);
      if (pattern === "shot" || pattern === "shoot") {
        const muzzle = enemy.y - (enemy.kind === "boss" ? 94 : 63);
        ctx.setLineDash([13, 7]);
        ctx.globalAlpha = 0.25 + progress * 0.5;
        line(ctx, 26, muzzle, 28 + range, muzzle, color, 2);
        ctx.setLineDash([]);
      } else {
        const left = pattern === "sweep" || pattern === "burst" ? -range * 0.72 : -18;
        polygon(ctx, [[left, ground - 6], [range - 9, ground - 6], [range + 5, ground + 11], [left - 11, ground + 11]], color + "27", color + "a0");
        for (let x = left; x < range - 10; x += 15) line(ctx, x, ground + 10, x + 6, ground - 5, color + "60", 1);
        line(ctx, left, ground + 14, left + (range - left) * progress, ground + 14, color, 2.5);
      }
      ctx.restore();
      const y = enemy.y - (enemy.kind === "boss" ? 173 : 114);
      glow(ctx, enemy.x, y, 22, color, 0.39 + progress * 0.25);
      polygon(ctx, [[enemy.x, y - 10], [enemy.x + 10, y], [enemy.x, y + 10], [enemy.x - 10, y]], "#41203a", color, 1.3);
      line(ctx, enemy.x, y - 4, enemy.x, y + 1, color, 2);
      ellipse(ctx, enemy.x, y + 4, 1.2, 1.2, color);
    }

    drawCharacter(ctx, actor, isPlayer, ground, stage) {
      const style = isPlayer ? actor.fighter?.id || "ninja" : actor.kind || "rush";
      const color = actor.fighter?.color || actor.color || "#fc6993";
      const accent = actor.fighter?.secondary || actor.secondary || "#ffb883";
      const enemy = !isPlayer;
      const boss = style === "boss";
      const bulk = style === "guard" || style === "heavy" || style === "pirate";
      const scale = boss ? 1.58 * (window.NeonContent?.bossScale ?? 1) : bulk && enemy ? 1.23 : style === "leap" ? 0.93 : isPlayer ? 1.20 : 1.04;
      const phase = this.time * 10 + (actor.x % 300) * 0.007;
      const airborne = actor.y < ground - 4;
      const dead = actor.hp <= 0 || actor.action === "death";
      const energyReady = isPlayer && !dead && actor.maxEnergy > 0 && actor.energy >= actor.maxEnergy;
      const remaining = actor.actionTime || 0;
      const fraction = 1 - clamp(remaining / (actor.actionDuration || 1), 0, 1);
      const combatMove = ["attack", "skill", "ultimate", "shoot", "parry"].includes(actor.action);
      const pose = isPlayer ? attackPose(actor, style, fraction) : null;
      const guard = actor.action === "guard" || actor.action === "windup";
      const running = actor.action === "run" || actor.action === "dash";
      const struck = enemy && actor.hitFlash > 0;
      const launched = enemy && airborne && (actor.action === "hurt" || actor.action === "death");
      const shock = struck ? clamp(actor.hitFlash / 0.19, 0, 1) : 0;
      const lighting = shock > 0.41 ? "#fff4ff" : color;
      const stride = airborne ? 0.72 : running ? Math.sin(phase * 1.6) : Math.sin(phase * 0.38) * 0.12;
      const brace = pose?.lean ?? (actor.action === "hurt" ? -9 : combatMove ? 8 * Math.sin(fraction * Math.PI) : running ? 5 : guard ? -2 : 0);
      const bounce = pose?.height ?? (airborne ? -2 : running ? -Math.abs(Math.sin(phase * 1.6)) * 3 : Math.sin(phase * 0.36) * 2);
      const foot = airborne ? -12 : 0;
      const shoulder = [brace + 2, -66 + bounce];
      const head = [brace + 4, -83 + bounce];
      const hip = [brace * 0.45 - 2, -37 + bounce];

      ctx.save();
      ctx.globalAlpha *= dead ? clamp(remaining + 0.28, 0.18, 0.65) : 1;
      const lift = Math.max(0, ground - actor.y);
      const shadowScale = 1 - Math.min(lift / 250, 0.48);
      ellipse(ctx, actor.x, ground + 2, 31 * scale * shadowScale, 5.4 * scale, "#030512b7");
      if (launched && !this.motion?.matches) {
        const drift = Math.sign(actor.vx || actor.facing || 1);
        const trace = Math.min(36, 7 + Math.abs(actor.vy || 0) * 0.075);
        for (let i = 0; i < 3; i++) {
          const x = actor.x - drift * (10 + i * 9);
          line(ctx, x, actor.y - 34 + i * 9, x - drift * 11, actor.y - 18 + i * 9 + trace, i === 1 ? color + "a4" : "#ffeef578", 1.4);
        }
      }
      if (!enemy && !airborne) {
        ellipse(ctx, actor.x, ground + 1, 20, 2.3, color + "61");
      }
      if (isPlayer && !dead && actor.shield > 0) this.drawLayerShield(ctx, actor);
      ctx.translate(actor.x, actor.y);
      ctx.scale((actor.facing || 1) * scale, scale);
      if (dead) ctx.rotate(-Math.min(0.75, fraction * 0.85));
      if (launched && !dead) ctx.rotate(-0.22 - Math.min(0.18, Math.abs(actor.vy || 0) * 0.00046));
      if (actor.action === "dash") this.drawDashEcho(ctx, color);
      if (actor.action === "ultimate" || actor.action === "skill" || boss && actor.phase > 1) {
        glow(ctx, 7, -51, 95, color, actor.action === "ultimate" ? 0.52 : 0.2);
      }
      if (struck) {
        glow(ctx, 0, -59, 67, "#fff1ff", shock * 0.44);
        glow(ctx, 0, -53, 92, color, shock * 0.31);
      }

      if (energyReady) {
        const pulse = this.motion?.matches ? 0.65 : 0.55 + 0.36 * Math.sin(this.time * 6.4);
        ctx.save();
        ctx.shadowColor = `rgba(54, 145, 255, ${pulse})`;
        ctx.shadowBlur = 7 + pulse * 11;
      }
      this.drawCloth(ctx, style, accent, shoulder, phase, running, airborne);
      this.drawLeg(ctx, hip[0] - 6, hip[1], pose?.feet[0] ?? (-11 - stride * 13), foot - (stride < -0.27 ? 8 : 0), lighting, true, style);
      this.drawLeg(ctx, hip[0] + 6, hip[1], pose?.feet[1] ?? (13 + stride * 15), foot - (stride > 0.27 ? 8 : 0), lighting, false, style);

      const idleRear = style === "dragon" ? [-9 + stride * 3, -30 + bounce] : style === "mage" ? [6 - stride * 5, -55 + bounce] : [-13 + stride * 3, -44];
      const farHand = pose?.farArm ?? (combatMove ? [7, -54] : idleRear);
      this.drawArm(ctx, [shoulder[0] - 8, shoulder[1] + 1], farHand, lighting, true, bulk || boss);
      this.drawTorso(ctx, style, shoulder, hip, lighting, accent, actor.hitFlash > 0);
      this.drawHead(ctx, style, head, lighting, accent, stage);
      if (isPlayer) {
        const [x, y] = shoulder;
        const plate = ctx.createLinearGradient(x - 15, y - 5, x + 3, y + 14);
        plate.addColorStop(0, accent);
        plate.addColorStop(.22, "#52627e");
        plate.addColorStop(.55, "#232f4e");
        plate.addColorStop(1, "#080f24");
        polygon(ctx, [[x-19,y+4],[x-14,y-5],[x-6,y-7],[x+2,y+1],[x-4,y+10],[x-15,y+9]], plate, INK, 1.45);
        line(ctx,x-17,y+3,x-12,y-4,color,1.4);
        for (let j=0;j<3;j++) line(ctx,x-11+j*3,y+1,x-13+j*3,y+5,"#0a1528",1.5);
        line(ctx,hip[0]-11,hip[1],hip[0]-16,hip[1]+9,accent,2.1);
        glow(ctx,head[0]+9,head[1]-3,14,color,.29);
        glow(ctx,head[0]+9,head[1]-3,5,color,.47);
      }

      const sweep = combatMove ? Math.sin(fraction * Math.PI * 1.16) : 0;
      const reaching = pose?.arm ?? (combatMove ? [24 + sweep * 27, -57 + sweep * (style === "cowboy" || style === "shot" ? 0 : -9)] : guard ? [21, -61] : [12 - stride * 8, -39 - Math.abs(stride) * 7]);
      const hand = [reaching[0] + brace * (pose ? 0.4 : 1), reaching[1] + bounce * (pose ? 0.3 : 1)];
      this.drawArm(ctx, [shoulder[0] + 8, shoulder[1]], hand, lighting, false, bulk || boss || style === "monk");
      this.drawWeapon(ctx, style, hand, lighting, accent, combatMove, fraction, actor.action, stage, pose?.weapon);
      if (isPlayer && !dead) {
        glow(ctx, hand[0], hand[1], combatMove ? 31 : 15, color, combatMove ? .52 : .26);
        line(ctx,hand[0]-3,hand[1]-2,hand[0]+2,hand[1]-3,"#d6faff",1.3);
      }
      if (energyReady) ctx.restore();

      if (guard && (style === "guard" || !enemy && actor.action === "guard")) {
        ctx.strokeStyle = color + "91";
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.ellipse(17, -51, 28, 42, 0, -0.95, 0.95);
        ctx.stroke();
      }
      ctx.restore();

      if (!isPlayer && !boss && !dead) this.drawVital(ctx, actor, color, scale);
    }

    drawLayerShield(ctx, actor) {
      const layers = Number.isFinite(actor.shieldLayers) ? Math.max(1, Math.trunc(actor.shieldLayers)) : 1;
      const pulse = this.motion?.matches ? 0 : Math.sin(this.time * 3.4) * 0.04;
      ctx.save();
      ctx.translate(actor.x, actor.y - 57);
      const shell = [[0, -67], [27, -56], [43, -28], [43, 24], [27, 44], [0, 54], [-27, 44], [-43, 24], [-43, -28], [-27, -56]];
      glow(ctx, 0, -7, 77, "#ffffff", 0.16 + pulse);
      polygon(ctx, shell, "#f8fbff12", "#151626da", 5.2);
      polygon(ctx, shell, null, "#ffffffda", 2);
      for (const side of [-1, 1]) {
        const facet = [[side * 28, -44], [side * 34, -26], [side * 34, 20], [side * 28, 34]];
        ctx.beginPath();
        ctx.moveTo(facet[0][0], facet[0][1]);
        for (const [x, y] of facet.slice(1)) ctx.lineTo(x, y);
        ctx.strokeStyle = "#ffffff90";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        line(ctx, side * 43, -27, side * 43, -12, "#ffffff", 3.35);
      }
      if (layers <= 6) {
        for (let i = 0; i < layers; i++) {
          const x = (i - (layers - 1) / 2) * 10.5;
          polygon(ctx, [[x, 61.5], [x + 4.4, 66], [x, 70.5], [x - 4.4, 66]], "#ffffff", "#191927", 1.3);
        }
      } else {
        ctx.textAlign = "center";
        ctx.font = '800 13px "Bahnschrift", sans-serif';
        ctx.strokeStyle = "#191927";
        ctx.lineWidth = 3;
        ctx.strokeText(`×${layers}`, 0, 70, 73);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(`×${layers}`, 0, 70, 73);
      }
      ctx.restore();
    }

    drawDashEcho(ctx, color) {
      ctx.save();
      ctx.globalAlpha = 0.44;
      for (let i = 1; i <= 4; i++) {
        polygon(ctx, [[-16 - 14 * i, -78 + i * 5], [6 - 18 * i, -69 + i * 4], [-20 - 17 * i, -40 + i * 4], [-58 - 22 * i, -39 + i * 4]], color + "35");
        line(ctx, -135 + i * 6, -62 + i * 12, -21 - i * 5, -68 + i * 12, color, 1.3);
      }
      ctx.restore();
    }

    drawCloth(ctx, style, color, shoulder, phase, running, airborne) {
      const [x, y] = shoulder;
      const sway = Math.sin(phase * 0.62) * 5;
      const lift = running || airborne ? 16 : 0;
      if (style === "ninja" || style === "leap" || style === "monk") {
        const end = x - 39 - lift;
        polygon(ctx, [[x + 3, y - 8], [x - 13, y - 8], [end + 11, y - 2 - lift + sway], [end - 17, y + 12 - lift + sway], [end + 1, y + 13 - lift + sway], [x - 13, y - 1]], color, INK, 2);
        line(ctx, x - 14, y - 7, end + 4, y + 4 - lift + sway, "#ffffff6e", 1.2);
      }
      if (style === "pirate" || style === "cowboy" || style === "boss") {
        const length = style === "cowboy" ? 30 : 49;
        polygon(ctx, [[x - 9, y - 3], [x + 5, y + 4], [x - 5, y + length], [x - 29 - lift, y + length + 2 + sway], [x - 21 - lift, y + 22], [x - 19, y + 12]], "#28203c", INK, 2.5);
        line(ctx, x - 19, y + 11, x - 27 - lift, y + length + sway, color + "c0", 1.5);
      }
      if (style === "dragon") {
        const swayBack = Math.sin(phase * 0.53) * 7 - lift;
        polygon(ctx, [[x - 7, y - 8], [x + 3, y + 2], [x - 8, y + 37], [x - 16 + swayBack, y + 62], [x - 27 + swayBack, y + 50], [x - 19, y + 19], [x - 21, y + 2]], "#193544", "#07101a", 2.25);
        polygon(ctx, [[x + 8, y - 1], [x + 12, y + 11], [x + 4, y + 35], [x + 11 + swayBack * 0.42, y + 57], [x + 1 + swayBack * 0.5, y + 62], [x - 6, y + 38]], "#24414b", "#0a1220", 1.6);
        line(ctx, x - 17, y + 10, x - 23 + swayBack, y + 55, color + "cf", 1.6);
        line(ctx, x + 4, y + 35, x + 9 + swayBack * 0.45, y + 56, "#5cffaeaa", 1.4);
        const tail = x - 24 + swayBack;
        polygon(ctx, [[x - 7, y + 22], [tail - 12, y + 33], [tail + 1, y + 34], [tail + 4, y + 42], [x + 2, y + 22]], "#613d37", color + "b4", 1);
      }
      if (style === "mage") {
        const trail = sway - lift * 0.73;
        polygon(ctx, [[x - 5, y - 13], [x + 10, y - 2], [x - 1, y + 23], [x + 2 + trail * 0.32, y + 53], [x - 15 + trail, y + 62], [x - 11 + trail, y + 45], [x - 29 + trail, y + 56], [x - 27, y + 20], [x - 20, y - 1]], "#27213d", "#10101e", 2.15);
        line(ctx, x - 23, y + 14, x - 26 + trail, y + 52, color + "b5", 1.55);
        line(ctx, x - 13, y + 29, x - 15 + trail, y + 60, "#ffad649c", 1.35);
        ellipse(ctx, x - 21 + trail * 0.31, y + 35, 2.4, 2.4, "#ffd297da");
      }
      if (style === "ronin") {
        const reach = 36 + lift + sway;
        polygon(ctx, [[x + 7, y - 8], [x - 15, y - 11], [x - reach, y - 6 - lift * 0.42], [x - reach - 10, y + 17 - lift], [x - 25, y + 26], [x - 7, y + 12]], "#283b59", "#0a1625", 2);
        line(ctx, x - 15, y - 8, x - reach - 5, y + 13 - lift, "#b8f1ffac", 1.6);
        polygon(ctx, [[x - 11, y + 26], [x + 8, y + 20], [x + 13 + sway * 0.26, y + 47], [x - 18 + sway * 0.42, y + 45]], "#1d3346", color + "95", 1.2);
      }
    }

    drawLeg(ctx, x, y, footX, footY, color, far, style) {
      const kneeX = x * 0.45 + footX * 0.55 + (far ? -3 : 6);
      const kneeY = (y + footY) * 0.55;
      const shell = far ? "#172239" : "#28374d";
      line(ctx, x, y - 1, kneeX, kneeY, INK, 16);
      line(ctx, kneeX, kneeY, footX, footY - 4, INK, 14);
      line(ctx, x, y, kneeX, kneeY, shell, 10.5);
      line(ctx, kneeX, kneeY, footX, footY - 3, shell, 8);
      polygon(ctx, [[footX - 6, footY - 10], [footX + 4, footY - 9], [footX + 12, footY - 3], [footX + 12, footY], [footX - 7, footY]], far ? "#122036" : "#25324b", INK, 1.7);
      if (!far) {
        polygon(ctx, [[kneeX - 7, kneeY - 3], [kneeX + 5, kneeY - 4], [kneeX + 5, kneeY + 3], [kneeX - 3, kneeY + 6]], "#47556d", INK, 1.5);
        line(ctx, kneeX + 2, kneeY + 1, footX + 2, footY - 10, color + "9e", style === "monk" ? 1 : 1.7);
        line(ctx, footX - 4, footY - 1, footX + 10, footY - 1, "#7892a6", 1.2);
      }
    }

    drawArm(ctx, shoulder, hand, color, far, bulk) {
      const [sx, sy] = shoulder;
      const [hx, hy] = hand;
      const elbowX = sx * 0.45 + hx * 0.55 - 4;
      const elbowY = sy * 0.56 + hy * 0.44 + 6;
      const shell = far ? "#18213a" : "#34435a";
      const weight = bulk ? 1.25 : 1;
      line(ctx, sx, sy, elbowX, elbowY, INK, 14 * weight);
      line(ctx, elbowX, elbowY, hx, hy, INK, 13 * weight);
      line(ctx, sx, sy, elbowX, elbowY, shell, 9 * weight);
      line(ctx, elbowX, elbowY, hx, hy, shell, 8 * weight);
      ellipse(ctx, hx, hy, 6 * weight, 5 * weight, far ? "#283650" : "#5d6c83");
      if (!far) {
        line(ctx, elbowX + 0.5, elbowY - 2, hx, hy - 2.4, color, bulk ? 2.3 : 1.4);
        line(ctx, sx - 2, sy - 3, sx + 5, sy - 2, "#b9c7dc", 1.4);
      }
    }

    drawTorso(ctx, style, shoulder, hip, color, accent, flash) {
      const [sx, sy] = shoulder;
      const [hx, hy] = hip;
      const width = style === "boss" ? 25 : ["pirate", "guard", "heavy"].includes(style) ? 21 : 16;
      const shell = flash ? "#b4caff" : TORSO_COLORS[style] || "#283952";
      polygon(ctx, [[sx - width, sy + 1], [sx - 7, sy - 9], [sx + 10, sy - 8], [sx + width, sy], [hx + 11, hy + 2], [hx - 12, hy + 2]], shell, INK, 2.8);
      polygon(ctx, [[sx - width + 2, sy + 1], [sx - 8, sy - 4], [sx + 2, sy + 5], [hx - 3, hy - 2], [hx - 12, hy - 2]], "#17243b");
      line(ctx, sx - width + 2, sy + 1, sx - 8, sy - 6, color, 1.8);
      line(ctx, sx + 9, sy - 6, sx + width - 1, sy + 1, color, 1.8);
      line(ctx, sx - width + 3, sy + 4, sx - width + 7, sy + 11, "#8297ae", 1.4);
      line(ctx, sx + 9, sy + 4, hx + 3, hy - 3, color + "d9", style === "monk" ? 2.5 : 1.25);
      line(ctx, hx - 12, hy - 3, hx + 12, hy - 3, "#03071b", 5);
      line(ctx, hx - 9, hy - 3, hx + 9, hy - 3, accent + "ae", 1.1);
      if (["boss", "guard", "heavy", "pirate", "monk"].includes(style)) {
        polygon(ctx, [[sx + 1, sy + 4], [sx + 8, sy + 11], [sx + 2, sy + 17], [sx - 5, sy + 11]], INK, accent, 1.3);
        ellipse(ctx, sx + 1, sy + 10.5, 2.1, 2.1, "#fff3fd");
      }
      if (style === "dragon") {
        polygon(ctx, [[sx - 13, sy - 2], [sx - 7, sy - 15], [sx + 10, sy - 14], [sx + 15, sy - 7], [sx + 1, sy - 2]], "#122835", accent, 1.45);
        polygon(ctx, [[sx + 9, sy + 2], [sx + 15, sy + 7], [sx + 8, sy + 13], [sx + 2, sy + 10]], "#315c5e", color, 1.15);
        for (let i = 0; i < 2; i++) line(ctx, hx - 8 + i * 7, hy - 5, hx + i * 7, hy - 9, accent, 1.4);
      }
      if (style === "mage") {
        polygon(ctx, [[sx - 15, sy - 2], [sx - 8, sy - 10], [sx + 4, sy - 5], [sx + 14, sy - 8], [sx + 17, sy + 1], [sx + 3, sy + 8]], "#3b2648", accent, 1.35);
        polygon(ctx, [[sx + 2, sy + 4], [sx + 7, sy + 10], [sx + 2, sy + 16], [sx - 3, sy + 10]], "#774063", color, 1.2);
        ellipse(ctx, sx + 2, sy + 10, 2.3, 2.3, "#ffdfb6");
      }
      if (style === "ronin") {
        line(ctx, sx - 9, sy - 4, hx + 9, hy - 5, "#9adff6ca", 2.15);
        line(ctx, sx + 10, sy - 2, hx - 5, hy - 6, accent, 1.6);
        ellipse(ctx, hx, hy - 2, 3.1, 2.1, color);
      }
    }

    drawHead(ctx, style, head, color, accent, stage) {
      ctx.save();
      ctx.translate(head[0], head[1]);
      const person = style === "monk" || style === "cowboy" || style === "pirate" || style === "dragon" || style === "ronin";
      const skin = style === "monk" ? "#cc807c" : "#ad7988";
      polygon(ctx, [[-13, -7], [-8, -16], [5, -18], [14, -11], [15, -1], [10, 8], [0, 12], [-9, 6]], person ? skin : "#28374f", INK, 2.5);
      polygon(ctx, [[-10, -4], [0, -7], [11, -2], [11, 4], [5, 9], [-3, 9]], person ? "#613d5f" : "#111c35");
      if (style === "mage") {
        polygon(ctx, [[-17, 5], [-17, -14], [-10, -25], [2, -30], [14, -27], [10, -21], [19, -14], [14, 1], [9, 9], [-4, 15]], "#3a294b", INK, 2.35);
        polygon(ctx, [[-9, -10], [0, -17], [13, -14], [14, -5], [8, 6], [0, 7], [-7, 2]], "#141224", accent + "93", 1.2);
        line(ctx, -14, -14, -5, -23, accent, 1.6);
        line(ctx, 4, -5, 12, -7, color, 2.45);
        ellipse(ctx, 10, -6, 1.4, 1.4, "#ffedc3");
        line(ctx, -11, 6, -3, 13, color + "a3", 1.25);
      } else if (style === "ronin") {
        polygon(ctx, [[-13, -4], [-15, -16], [-7, -22], [5, -26], [16, -21], [13, -16], [17, -12], [4, -11], [-5, -6]], "#223448", INK, 2.1);
        polygon(ctx, [[-9, -18], [-21, -26], [-27, -23], [-19, -30], [-8, -28], [-4, -23]], "#193343", color + "8c", 1.25);
        line(ctx, -11, -11, 15, -13, accent, 2.35);
        line(ctx, 4, -3, 13, -5, color, 1.65);
        line(ctx, 3, 7, 11, 5, "#eeb5a8", 1.2);
      } else if (style === "dragon") {
        polygon(ctx, [[-14, 0], [-17, -15], [-8, -24], [7, -26], [15, -16], [16, -8], [7, -10], [-2, -7], [-8, -4]], "#142d3d", INK, 2.15);
        polygon(ctx, [[-10, -21], [-17, -31], [-6, -31], [2, -25], [6, -24], [-2, -19]], "#1c3949", accent, 1);
        line(ctx, -13, -13, 9, -16, accent, 1.45);
        line(ctx, 1, -4, 15, -7, color, 2.8);
        polygon(ctx, [[-8, 3], [-1, 6], [11, 4], [13, 8], [8, 13], [-2, 12]], "#294958", "#07111c", 1.2);
        line(ctx, 0, 8, 11, 7, accent + "a2", 1.25);
      } else if (style === "ninja" || style === "leap") {
        polygon(ctx, [[-16, -4], [-14, -13], [-3, -25], [8, -20], [17, -10], [12, -4], [3, -7], [-6, -3]], "#273958", INK, 2.1);
        polygon(ctx,[[-14,-13],[-3,-24],[8,-19],[15,-11],[-1,-15]],"#496083");
        polygon(ctx,[[-13,-12],[-1,-15],[14,-10],[-5,-9]],"#101934");
        line(ctx, -11, -13, -3, -23, color, 1.4);
        line(ctx, -2, -6, 14, -7, accent, 1.3);
        line(ctx, 0, -2, 11, -3, color, 2.5);
        line(ctx, 4, -2, 10, -3, "#e5fffb", 1);
        polygon(ctx, [[-10, 3], [0, 4], [14, 1], [11, 8], [5, 11], [-7, 10]], "#314060", INK, 1.5);
      } else if (style === "pirate" || style === "boss" && stage === 0) {
        polygon(ctx, [[-23, -7], [-26, -18], [-16, -15], [-8, -27], [10, -28], [20, -14], [27, -16], [17, -6], [-5, -9]], "#342137", INK, 2.2);
        line(ctx, -24, -16, -15, -13, color, 1.5);
        line(ctx, -13, -16, -7, -25, accent, 1.4);
        line(ctx, -8, -27, 9, -27, color, 2);
        line(ctx, 10, -27, 21, -14, color, 1.7);
        ellipse(ctx, 7, -3, 5.3, 3.6, "#4a304f");
        line(ctx, 4, -4, 11, -4, color, 1.7);
        line(ctx, -8, 5, 7, 8, accent + "97", 1);
      } else if (style === "cowboy" || style === "boss" && stage === 1) {
        polygon(ctx, [[-23, -10], [-13, -9], [-8, -11], [-8, -24], [4, -25], [12, -22], [13, -12], [25, -13], [20, -7], [4, -5], [-17, -7]], "#433044", INK, 2.4);
        line(ctx, -8, -24, 6, -24, color, 1.65);
        line(ctx, -7, -14, 13, -14, accent, 2);
        line(ctx, -22, -10, -12, -9, color, 1.4);
        line(ctx, 7, -9, 23, -12, color, 1.5);
        line(ctx, 3, -2, 12, -3, color, 1.8);
        line(ctx, 4, 6, 11, 4, "#efa886", 1.1);
      } else if (style === "monk" || style === "boss" && stage === 3) {
        polygon(ctx, [[-13, -6], [-14, -16], [-8, -21], [-5, -25], [4, -20], [10, -22], [15, -13], [3, -11], [-7, -7]], "#24243d", INK, 1.95);
        line(ctx, -13, -9, 13, -11, accent, 2.5);
        line(ctx, 2, -3, 11, -4, color, 2);
        line(ctx, 3, 7, 10, 6, "#ffd1ad", 1);
      } else {
        const wing = style === "boss" || style === "guard" || style === "heavy" ? 6 : 0;
        polygon(ctx, [[-13 - wing, 2], [-15 - wing, -15], [-7 - wing, -23], [-3, -17], [10, -17], [14 + wing, -12], [18, -3], [9, 6], [-3, 12]], "#33374f", INK, 2.35);
        polygon(ctx, [[-11 - wing, -12], [-5, -15], [10, -12], [14, -7], [-1, -7], [-8, -3]], "#171e36");
        line(ctx, -8, -4, 14, -7, color, 2.8);
        line(ctx, 5, -6, 13, -7, "#ffeaf7", 0.8);
        line(ctx, 0, 4, 10, 1, accent + "a3", 1.3);
      }
      ctx.restore();
    }

    drawWeapon(ctx, style, hand, color, accent, attacking, progress, action, stage, angle) {
      const [x, y] = hand;
      const cowboy = style === "cowboy" || style === "shot" || style === "boss" && stage === 1;
      const anchor = style === "pirate" || style === "boss" && stage === 0;
      const gloves = style === "monk" || style === "heavy" || style === "boss" && stage === 3;
      ctx.save();
      ctx.translate(x, y);
      if (style === "mage") {
        ctx.rotate(angle ?? -1.48);
        const jewel = action === "ultimate" ? 63 : 52;
        line(ctx, -32, 0, jewel - 8, 0, INK, 6.8);
        line(ctx, -32, 0, jewel - 8, 0, "#70516b", 3.3);
        line(ctx, -26, -0.5, jewel - 10, -0.5, accent + "ac", 1.24);
        polygon(ctx, [[jewel - 15, 0], [jewel - 10, -11], [jewel + 3, -15], [jewel + 13, -7], [jewel + 12, 9], [jewel + 3, 15], [jewel - 10, 11]], "#382143", accent, 1.65);
        polygon(ctx, [[jewel - 9, -2], [jewel + 1, -8], [jewel + 8, -1], [jewel + 2, 8]], "#c66f62", color, 1.2);
        ellipse(ctx, jewel + 2, -1.8, 3.45, 4, "#fff1c8");
        glow(ctx, jewel + 2, 0, attacking ? 34 : 21, color, attacking ? 0.57 : 0.31);
        line(ctx, jewel + 4, -11, jewel + 8, -8, "#fff3ce", 1.25);
      } else if (style === "ronin") {
        ctx.rotate(angle ?? (attacking ? -1.9 + progress * 2.5 : -0.52));
        const blade = action === "ultimate" ? 118 : 87;
        line(ctx, -20, 0, 14, 0, INK, 7.2);
        line(ctx, -18, 0, 12, 0, "#777385", 3.8);
        line(ctx, 9, -10, 10, 8, accent, 2.15);
        polygon(ctx, [[12, -3.5], [blade - 13, -7.5], [blade, -9], [blade - 12, 0], [13, 3.2]], "#7088a5", INK, 1.75);
        line(ctx, 14, -3.9, blade - 1.8, -8.6, color, 2.35);
        line(ctx, blade * 0.54, -5.1, blade - 2, -8.9, "#e8fcff", 1.3);
        line(ctx, 22, 1.6, blade - 20, -1.4, accent + "b8", 1.12);
        if (attacking) glow(ctx, blade * 0.71, -4, 30, color, 0.39);
      } else if (style === "dragon") {
        ctx.rotate(angle ?? (attacking ? -0.86 + progress * 1.21 : -0.63));
        const pole = action === "ultimate" ? 83 : 64;
        line(ctx, -56, 0, pole + 2, 0, INK, 7);
        line(ctx, -57, 0, pole + 1, 0, "#617b84", 3.1);
        line(ctx, -48, -0.7, pole - 2, -0.7, accent, 1.05);
        for (const tip of [-48, -9, 34, pole - 8]) line(ctx, tip, -2.7, tip, 2.6, color, 1.8);
        const point = pole + 24;
        if (attacking) glow(ctx, pole + 7, 0, 32, color, 0.45);
        polygon(ctx, [[pole - 5, 2], [pole + 5, -10], [point + 3, -4], [pole + 17, 1], [point, 5], [pole + 3, 10]], "#325f6a", INK, 1.8);
        line(ctx, pole + 1, -2, point + 3, -4, color, 2.4);
        line(ctx, pole + 3, 3, point, 5, accent, 1.75);
      } else if (cowboy) {
        ctx.rotate(angle ?? (attacking ? -0.18 * Math.sin(progress * TAU) : 0.34));
        polygon(ctx, [[-4, -6], [19, -6], [23, -4], [23, 0], [5, 1], [0, 8], [-6, 6]], "#4f556c", INK, 2);
        line(ctx, 2, -6, 23, -5, color, 1.65);
        line(ctx, 10, -2, 21, -2, "#eef5ff", 1.2);
        if (attacking && Math.abs(progress - 0.4) < 0.14) {
          glow(ctx, 29, -3, 27, color, 0.76);
          polygon(ctx, [[20, -2], [30, -8], [38, -4], [51, -3], [33, -1], [28, 4]], accent);
          line(ctx, 23, -2, 36, -3, "#fff7d9", 2);
        }
      } else if (anchor) {
        ctx.rotate(angle ?? (attacking ? -1.8 + progress * 2.85 : -0.3));
        line(ctx, -26, 4, 41, -4, INK, 8);
        line(ctx, -26, 4, 40, -4, "#657083", 3.8);
        line(ctx, -22, 3, 34, -3, accent, 1.4);
        polygon(ctx, [[25, -1], [34, -12], [46, -18], [44, -9], [52, -8], [57, 0], [48, 10], [33, 15], [38, 6]], "#343a56", INK, 2.6);
        line(ctx, 34, -12, 46, -18, color, 2.4);
        line(ctx, 51, -8, 57, 0, color, 2.4);
        line(ctx, 57, 0, 48, 10, color, 2.2);
        line(ctx, 48, 10, 34, 14, "#ffd5ed", 1.2);
      } else if (gloves) {
        if (angle !== undefined) ctx.rotate(angle);
        if (attacking || action === "windup") glow(ctx, 1, -1, 27, color, 0.5);
        polygon(ctx, [[-8, -6], [-5, -10], [5, -10], [10, -5], [10, 4], [4, 8], [-6, 7]], "#49556f", INK, 2);
        line(ctx, -4, -8, 6, -8, color, 2.2);
        line(ctx, 7, -5, 7, 3, accent, 2.5);
        line(ctx, 1, -4, 1, 5, "#e6f6ff", 1.1);
      } else {
        const katana = style === "ninja";
        const length = katana ? 58 : style === "boss" ? 37 : 24;
        ctx.rotate(angle ?? (attacking ? -1.36 + progress * 2.33 : katana ? -0.39 : 0.3));
        line(ctx, -10, 1, 9, 0, INK, 6);
        line(ctx, -8, 1, 8, 0, "#77768d", 2.35);
        polygon(ctx, [[5, -2.5], [length - 9, -6], [length, -4], [length - 8, 0], [5, 2]], "#526781", INK, 1.5);
        if (attacking) glow(ctx, length * 0.68, -4, 24, color, 0.36);
        line(ctx, 5, -3, length - 7, -6, color, 2.2);
        line(ctx, length - 7, -6, length, -4, "#ecfaff", 1.4);
        line(ctx, 3, -5, 3, 4, accent, 1.8);
      }
      ctx.restore();
    }

    drawVital(ctx, actor, color, scale) {
      const width = 44 * scale;
      const x = actor.x - width / 2;
      const y = actor.y - 121 * scale;
      ctx.fillStyle = "#08091cd9";
      ctx.fillRect(x - 1, y - 1, width + 2, 5);
      ctx.fillStyle = "#9f75944d";
      ctx.fillRect(x, y, width, 3);
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width * clamp(actor.hp / actor.maxHp, 0, 1), 3);
    }

    drawProjectile(ctx, shot) {
      const color = shot.color || (shot.enemy ? "#ff6688" : "#7af8ff");
      const angle = Math.atan2(shot.vy || 0, shot.vx || 1);
      const radius = shot.radius || 6;
      ctx.save();
      ctx.translate(shot.x, shot.y);
      ctx.rotate(angle);
      const tail = ctx.createLinearGradient(-radius * 11, 0, 0, 0);
      tail.addColorStop(0, "transparent");
      tail.addColorStop(1, color);
      polygon(ctx, [[-radius * 11, radius * 0.5], [0, -radius], [radius * 1.6, 0], [0, radius]], tail);
      line(ctx, -radius * 5, 0, radius * 0.7, 0, "#fff6ff", Math.max(1.4, radius * 0.27));
      glow(ctx, 0, 0, radius * 3.4, color, 0.63);
      ellipse(ctx, 0, 0, radius * 0.65, radius * 0.44, "#fff4ff");
      ctx.restore();
    }

    drawEffect(ctx, effect) {
      const opacity = clamp(effect.life / (effect.maxLife || 1), 0, 1);
      const color = effect.color || "#8df9ff";
      const size = effect.size || 30;
      ctx.save();
      ctx.translate(effect.x, effect.y);
      ctx.scale(effect.facing || 1, 1);
      ctx.globalAlpha *= Math.min(1, opacity * 1.35);
      if (effect.kind === "slash") {
        this.drawSlash(ctx, color, size, opacity);
      } else if (effect.kind === "spark") {
        const angle = Math.atan2(effect.vy || -40, effect.vx || 1);
        ctx.rotate(angle);
        polygon(ctx, [[-size * 2.9, 0], [0, -Math.max(1, size * 0.24)], [size * 1.3, 0], [0, Math.max(1, size * 0.24)]], color);
        line(ctx, -size, 0, size * 0.7, 0, "#fffbf7", 0.8);
      } else if (effect.kind === "ring" || effect.kind === "burst") {
        const radius = size * (0.22 + (1 - opacity) * 0.86);
        ctx.beginPath();
        ctx.ellipse(0, 0, radius, radius * (effect.kind === "burst" ? 0.82 : 0.34), 0, 0, TAU);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5 + opacity * 3;
        ctx.stroke();
        glow(ctx, 0, 0, radius * 1.12, color, opacity * 0.48);
        if (effect.kind === "burst") {
          for (let i = 0; i < 9; i++) {
            const a = i * 2.4 + size * 0.16;
            const width = radius * (0.75 + noise(i) * 0.48);
            const x = Math.cos(a) * width;
            const y = Math.sin(a) * width * 0.83;
            line(ctx, x * 0.67, y * 0.67, x, y, i % 2 ? color : "#fff5ff", 2.2);
          }
        }
      } else if (effect.kind === "trail") {
        polygon(ctx, [[-size, 4], [size * 0.31, -7], [size, -1], [size * 0.23, 4], [-size * 0.83, 8]], color + "86");
        line(ctx, -size * 0.7, 3, size * 0.91, 0, color, 1.9);
      } else if (effect.kind === "text" && effect.text) {
        ctx.scale(effect.facing || 1, 1);
        ctx.font = `800 ${clamp(size, 15, 32)}px 'Microsoft YaHei', sans-serif`;
        ctx.textAlign = "center";
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.strokeText(String(effect.text), 0, 0);
        ctx.fillStyle = color;
        ctx.fillText(String(effect.text), 0, 0);
      }
      ctx.restore();
    }

    drawSlash(ctx, color, size, opacity) {
      const radius = clamp(size, 26, 166);
      ctx.rotate(-0.25 + (1 - opacity) * 0.73);
      const ribbon = ctx.createLinearGradient(-radius * 0.65, -radius * 0.25, radius * 1.18, 0);
      ribbon.addColorStop(0, "transparent");
      ribbon.addColorStop(0.42, color + "8a");
      ribbon.addColorStop(0.82, color);
      ribbon.addColorStop(1, "#fff5ff");
      ctx.fillStyle = ribbon;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.64, radius * 0.14);
      ctx.bezierCurveTo(radius * 0.11, -radius * 0.84, radius * 0.97, -radius * 0.58, radius * 1.24, radius * 0.23);
      ctx.bezierCurveTo(radius * 0.88, -radius * 0.24, radius * 0.25, -radius * 0.54, -radius * 0.64, radius * 0.14);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-radius * 0.24, -radius * 0.16);
      ctx.quadraticCurveTo(radius * 0.73, -radius * 0.83, radius * 1.11, -radius * 0.03);
      ctx.stroke();
      ctx.strokeStyle = "#fff2ff";
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.moveTo(radius * 0.46, -radius * 0.38);
      ctx.quadraticCurveTo(radius * 0.95, -radius * 0.27, radius * 1.16, radius * 0.12);
      ctx.stroke();
    }

    drawAtmosphere(ctx, district, stage) {
      const animate = this.motion?.matches ? 0 : this.time;
      ctx.save();
      if (stage === 0) {
        for (let i = 0; i < 85; i++) {
          const speed = 340 + noise(i + 5) * 360;
          const y = fract(noise(i) + animate * speed / (VIEW_H + 26)) * (VIEW_H + 26);
          const x = fract(noise(i + 31) - animate * (0.036 + noise(i + 8) * 0.055)) * (VIEW_W + 48) - 24;
          const length = 8 + noise(i + 12) * 21;
          ctx.globalAlpha = 0.09 + noise(i + 3) * 0.18;
          line(ctx, x, y, x - length * 0.25, y + length, i % 5 ? "#c0d1fa" : district.neon, i % 7 ? 0.7 : 1.2);
        }
      } else {
        for (let i = 0; i < 56; i++) {
          const x = fract(noise(i + 31) + animate * (0.018 + noise(i + 2) * 0.04)) * VIEW_W;
          const speed = stage === 8 ? 0.013 : 0.023;
          const y = fract(noise(i) - animate * (speed + noise(i + 9) * 0.067)) * VIEW_H;
          const w = 1 + noise(i + 12) * (stage === 3 ? 21 : stage === 7 ? 9 : 5);
          ctx.globalAlpha = 0.09 + noise(i + 3) * 0.29;
          const color = i % 4 ? district.neon : district.warm;
          if (stage === 8) {
            ellipse(ctx, x, y, 1.3 + w * 0.44, 1.5 + w * 0.69, null, color, 0.9);
          } else {
            const angled = stage === 1 || stage === 5 || stage === 7;
            line(ctx, x, y, x + w, y - (angled ? w * 0.55 : 0.1), color, i % 5 ? 0.9 : 1.8);
          }
        }
      }
      ctx.restore();
    }

    drawScreenFlash(ctx, dt) {
      this.flashes = this.flashes.filter(flash => flash.life > 0);
      for (const flash of this.flashes) {
        flash.life -= Math.min(dt, 0.1);
        if (this.motion?.matches) continue;
        const edge = ctx.createRadialGradient(640, 360, 240, 640, 360, 740);
        edge.addColorStop(0, "transparent");
        edge.addColorStop(1, flash.color);
        ctx.save();
        ctx.globalAlpha = Math.max(0, flash.life) * 1.62;
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.restore();
      }
    }
  }

  window.NeonRenderer = NeonRenderer;
}());
