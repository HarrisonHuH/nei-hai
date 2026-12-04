(function () {
  "use strict";

  const VIEW_W = 1280;
  const VIEW_H = 720;
  const PROFILE_W = 560;
  const PROFILE_H = 380;
  const INK = "#050817";
  const TAU = Math.PI * 2;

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

  class NeonRenderer {
    constructor(canvas, { backdrop } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.time = 0;
      this.flashes = [];
      this.bossCues = [];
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
    }

    event(event, detail = {}) {
      const type = typeof event === "string" ? event : event?.type;
      const data = typeof event === "string" ? detail : event || {};
      const color = data.color || data.source?.color || "#80eaff";
      if (type === "ultimate" || type === "parry" || type === "clear" || type === "stageClear") {
        this.flashes.push({ color, life: 0.23 });
      }
      if (type === "stage") this.bossCues = [];
      const enemy = type === "boss" ? data.enemy : type === "kill" ? data.target : data.source;
      if (enemy?.kind !== "boss") return;
      const kind = type === "boss" ? (data.phase === 2 ? "overdrive" : "arrival")
        : type === "enemyAttack" ? "cast" : type === "kill" ? "collapse" : null;
      if (!kind) return;
      const duration = { arrival: 1.2, overdrive: 0.93, cast: 0.34, collapse: 0.86 }[kind];
      if (this.bossCues.length >= 6) this.bossCues.shift();
      this.bossCues.push({
        id: enemy.id, kind, duration, life: duration, x: enemy.x, y: enemy.y,
        facing: data.telegraph?.facing || enemy.facing, color: enemy.color,
        attackKind: data.attackKind, targets: data.telegraph?.targets?.slice(),
      });
    }

    render(state, dt = 1 / 60, time) {
      if (!state?.player || !this.ctx) return;
      this.resize();
      this.time = Number.isFinite(time) ? time : this.time + Math.min(dt, 0.1);
      const ctx = this.ctx;
      const district = DISTRICTS[state.stage] || DISTRICTS[0];
      const camera = state.camera || 0;
      const ground = state.ground || 585;
      const bossArt = window.NeonBossArt;
      const reduced = Boolean(this.motion?.matches);
      const bossTime = reduced ? 0 : this.time;
      const shake = reduced ? 0 : Math.min(state.shake || 0, 16);
      this.bossCues = this.bossCues.filter(cue => (cue.life -= Math.min(dt, 0.1)) > 0);
      this.drawBackground(ctx, state, district, camera, ground);

      ctx.save();
      ctx.translate(-camera + Math.sin(this.time * 132) * shake * 0.5, Math.cos(this.time * 108) * shake * 0.32);
      this.drawStreet(ctx, district, camera, ground);
      for (const cue of this.bossCues) bossArt?.sequence?.(ctx, cue, { ground, stage: state.stage, time: bossTime, reduced });
      for (const hazard of state.hazards || []) {
        if (!bossArt?.hazard(ctx, hazard, ground, bossTime, reduced)) this.drawHazard(ctx, hazard, ground);
      }
      if (state.arena) this.drawArena(ctx, state.arena, district, ground);
      if (Number.isFinite(state.nextX)) this.drawBeacon(ctx, state.nextX, district, ground);
      for (const pickup of state.pickups || []) this.drawPickup(ctx, pickup);
      const enemies = state.enemies || [];
      for (const enemy of enemies) {
        if (!bossArt?.telegraph(ctx, enemy, ground, bossTime, state.stage, state.arena)) this.drawTelegraph(ctx, enemy, ground);
      }
      const actors = [...enemies, state.player].sort((a, b) => Number(b.kind === "boss") - Number(a.kind === "boss") || a.y - b.y);
      for (const actor of actors) {
        const margin = actor.kind === "boss" ? 300 : 160;
        if (actor.x > camera - margin && actor.x < camera + VIEW_W + margin) {
          if (actor.kind === "boss" && bossArt) {
            const entrance = this.bossCues.find(cue => cue.id === actor.id && cue.kind === "arrival");
            bossArt.draw(ctx, actor, { ground, stage: state.stage, time: bossTime, entrance: reduced ? null : entrance, reduced });
          } else {
            this.drawCharacter(ctx, actor, actor === state.player, ground, state.stage);
          }
        }
      }
      for (const projectile of state.projectiles || []) {
        if (!bossArt?.projectile(ctx, projectile, bossTime)) this.drawProjectile(ctx, projectile);
      }
      for (const effect of state.effects || []) {
        if (!bossArt?.effect(ctx, effect, bossTime, reduced)) this.drawEffect(ctx, effect);
      }
      ctx.restore();

      this.drawAtmosphere(ctx, district, state.stage);
      this.drawScreenFlash(ctx, dt);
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
      const scale = boss ? 1.58 : bulk && enemy ? 1.23 : style === "leap" ? 0.93 : isPlayer ? 1.20 : 1.04;
      const phase = this.time * 10 + (actor.x % 300) * 0.007;
      const airborne = actor.y < ground - 4;
      const dead = actor.hp <= 0 || actor.action === "death";
      const remaining = actor.actionTime || 0;
      const fraction = 1 - clamp(remaining / (actor.actionDuration || 1), 0, 1);
      const combatMove = ["attack", "skill", "ultimate", "shoot", "parry"].includes(actor.action);
      const guard = actor.action === "guard" || actor.action === "windup";
      const running = actor.action === "run" || actor.action === "dash";
      const stride = airborne ? 0.72 : running ? Math.sin(phase * 1.6) : Math.sin(phase * 0.38) * 0.12;
      const brace = actor.action === "hurt" ? -9 : combatMove ? 8 * Math.sin(fraction * Math.PI) : running ? 5 : guard ? -2 : 0;
      const bounce = airborne ? -2 : running ? -Math.abs(Math.sin(phase * 1.6)) * 3 : Math.sin(phase * 0.36) * 2;
      const foot = airborne ? -12 : 0;
      const shoulder = [brace + 2, -66 + bounce];
      const head = [brace + 4, -83 + bounce];
      const hip = [brace * 0.45 - 2, -37 + bounce];

      ctx.save();
      ctx.globalAlpha *= dead ? clamp(remaining + 0.28, 0.18, 0.65) : 1;
      const lift = Math.max(0, ground - actor.y);
      const shadowScale = 1 - Math.min(lift / 250, 0.48);
      ellipse(ctx, actor.x, ground + 2, 31 * scale * shadowScale, 5.4 * scale, "#030512b7");
      if (!enemy && !airborne) {
        ellipse(ctx, actor.x, ground + 1, 20, 2.3, color + "61");
      }
      ctx.translate(actor.x, actor.y);
      ctx.scale((actor.facing || 1) * scale, scale);
      if (dead) ctx.rotate(-Math.min(0.75, fraction * 0.85));
      if (actor.action === "dash") this.drawDashEcho(ctx, color);
      if (actor.action === "ultimate" || actor.action === "skill" || boss && actor.phase > 1) {
        glow(ctx, 7, -51, 95, color, actor.action === "ultimate" ? 0.52 : 0.2);
      }

      this.drawCloth(ctx, style, accent, shoulder, phase, running, airborne);
      this.drawLeg(ctx, hip[0] - 6, hip[1], -11 - stride * 13, foot - (stride < -0.27 ? 8 : 0), color, true, style);
      this.drawLeg(ctx, hip[0] + 6, hip[1], 13 + stride * 15, foot - (stride > 0.27 ? 8 : 0), color, false, style);

      const farHand = combatMove ? [7, -54] : [-13 + stride * 3, -44];
      this.drawArm(ctx, [shoulder[0] - 8, shoulder[1] + 1], farHand, color, true, bulk || boss);
      this.drawTorso(ctx, style, shoulder, hip, color, accent, actor.hitFlash > 0);
      this.drawHead(ctx, style, head, color, accent, stage);

      const sweep = combatMove ? Math.sin(fraction * Math.PI * 1.16) : 0;
      const reaching = combatMove ? [24 + sweep * 27, -57 + sweep * (style === "cowboy" || style === "shot" ? 0 : -9)] : guard ? [21, -61] : [12 - stride * 8, -39 - Math.abs(stride) * 7];
      const hand = [reaching[0] + brace, reaching[1] + bounce];
      this.drawArm(ctx, [shoulder[0] + 8, shoulder[1]], hand, color, false, bulk || boss || style === "monk");
      this.drawWeapon(ctx, style, hand, color, accent, combatMove, fraction, actor.action, stage);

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
      const shell = flash ? "#b4caff" : style === "monk" ? "#4f405d" : style === "cowboy" ? "#574052" : "#283952";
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
    }

    drawHead(ctx, style, head, color, accent, stage) {
      ctx.save();
      ctx.translate(head[0], head[1]);
      const person = style === "monk" || style === "cowboy" || style === "pirate";
      const skin = style === "monk" ? "#cc807c" : "#ad7988";
      polygon(ctx, [[-13, -7], [-8, -16], [5, -18], [14, -11], [15, -1], [10, 8], [0, 12], [-9, 6]], person ? skin : "#28374f", INK, 2.5);
      polygon(ctx, [[-10, -4], [0, -7], [11, -2], [11, 4], [5, 9], [-3, 9]], person ? "#613d5f" : "#111c35");
      if (style === "ninja" || style === "leap") {
        polygon(ctx, [[-16, -4], [-14, -13], [-3, -25], [8, -20], [17, -10], [12, -4], [3, -7], [-6, -3]], "#273958", INK, 2.1);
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

    drawWeapon(ctx, style, hand, color, accent, attacking, progress, action, stage) {
      const [x, y] = hand;
      const cowboy = style === "cowboy" || style === "shot" || style === "boss" && stage === 1;
      const anchor = style === "pirate" || style === "boss" && stage === 0;
      const gloves = style === "monk" || style === "heavy" || style === "boss" && stage === 3;
      ctx.save();
      ctx.translate(x, y);
      if (cowboy) {
        ctx.rotate(attacking ? -0.18 * Math.sin(progress * TAU) : 0.34);
        polygon(ctx, [[-4, -6], [19, -6], [23, -4], [23, 0], [5, 1], [0, 8], [-6, 6]], "#4f556c", INK, 2);
        line(ctx, 2, -6, 23, -5, color, 1.65);
        line(ctx, 10, -2, 21, -2, "#eef5ff", 1.2);
        if (attacking && Math.abs(progress - 0.4) < 0.14) {
          glow(ctx, 29, -3, 27, color, 0.76);
          polygon(ctx, [[20, -2], [30, -8], [38, -4], [51, -3], [33, -1], [28, 4]], accent);
          line(ctx, 23, -2, 36, -3, "#fff7d9", 2);
        }
      } else if (anchor) {
        ctx.rotate(attacking ? -1.8 + progress * 2.85 : -0.3);
        line(ctx, -26, 4, 41, -4, INK, 8);
        line(ctx, -26, 4, 40, -4, "#657083", 3.8);
        line(ctx, -22, 3, 34, -3, accent, 1.4);
        polygon(ctx, [[25, -1], [34, -12], [46, -18], [44, -9], [52, -8], [57, 0], [48, 10], [33, 15], [38, 6]], "#343a56", INK, 2.6);
        line(ctx, 34, -12, 46, -18, color, 2.4);
        line(ctx, 51, -8, 57, 0, color, 2.4);
        line(ctx, 57, 0, 48, 10, color, 2.2);
        line(ctx, 48, 10, 34, 14, "#ffd5ed", 1.2);
      } else if (gloves) {
        if (attacking || action === "windup") glow(ctx, 1, -1, 27, color, 0.5);
        polygon(ctx, [[-8, -6], [-5, -10], [5, -10], [10, -5], [10, 4], [4, 8], [-6, 7]], "#49556f", INK, 2);
        line(ctx, -4, -8, 6, -8, color, 2.2);
        line(ctx, 7, -5, 7, 3, accent, 2.5);
        line(ctx, 1, -4, 1, 5, "#e6f6ff", 1.1);
      } else {
        const katana = style === "ninja";
        const length = katana ? 58 : style === "boss" ? 37 : 24;
        ctx.rotate(attacking ? -1.36 + progress * 2.33 : katana ? -0.39 : 0.3);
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
