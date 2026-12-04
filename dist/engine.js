(() => {
  'use strict';

  const VIEW_WIDTH = 1280;
  const FLOOR = 585;
  const GRAVITY = 2000;
  const PLAYER_EDGE = 42;
  const SKILL_COOLDOWN = 2;
  const BOSS_DAMAGE_MULTIPLIER = 2;
  const BOSS_ARENA_BACK = 690;
  const BOSS_ARENA_FORWARD = 1010;
  const BOSS_PURSUIT_RANGE = 580;
  const BOSS_HURTBOXES = {
    anchorBoss: { radius: 104, height: 234 },
    bellBoss: { radius: 112, height: 198 },
    mirrorBoss: { radius: 88, height: 259 },
    sifuBoss: { radius: 91, height: 269 },
    tideBoss: { radius: 97, height: 247 },
    furnaceBoss: { radius: 110, height: 255 },
    ossuaryBoss: { radius: 117, height: 278 },
    reactorBoss: { radius: 105, height: 300 },
    trenchBoss: { radius: 122, height: 261 },
    eclipseBoss: { radius: 126, height: 303 },
  };
  const HUMAN_HURTBOX = { radius: 27, height: 107 };
  const COMBO = [
    { duration: 0.25, delay: 0.075, power: 1, range: 0, push: 100 },
    { duration: 0.29, delay: 0.1, power: 1.15, range: 8, push: 120 },
    { duration: 0.43, delay: 0.14, power: 1.65, range: 23, push: 285 },
  ];
  const BOSS_MOVES = {
    anchorSlam: {
      name: '沉锚砸击', mode: 'ground', range: 510, width: 92, windup: 0.94, recovery: 1.24, power: 1.22,
    },
    chainSweep: {
      name: '断链潮刃', mode: 'volley', range: 625, windup: 0.65, recovery: 1.18, power: 0.9,
      lanes: [{ height: 20, speed: 585, radius: 14 }],
    },
    anchorHook: {
      name: '噬潮钩索', mode: 'volley', range: 680, windup: 0.9, recovery: 1.47, power: 0.9,
      lanes: [{ height: 27, speed: 675, radius: 12, pull: 112 }],
    },
    abyssFlood: {
      name: '归墟三涌', mode: 'columns', range: 620, width: 62, spacing: 132, stagger: 0.25, jumpHeight: 52,
      windup: 1.06, recovery: 1.46, power: 0.82,
    },
    crossfire: {
      name: '多节弹幕', mode: 'volley', range: 640, windup: 0.83, recovery: 1.46, power: 0.86,
      lanes: [{ height: 50, speed: 535, lift: -175 }, { height: 50, speed: 575 }, { height: 50, speed: 550, lift: 115 }],
    },
    highNoon: {
      name: '哑钟死线', mode: 'volley', range: 875, windup: 1.18, recovery: 1.63, power: 1.27,
      lanes: [{ height: 48, speed: 1230, radius: 14 }],
    },
    ricochet: {
      name: '骨轨回弹', mode: 'volley', range: 740, windup: 0.9, recovery: 1.55, power: 0.9,
      lanes: [{ height: 49, speed: 690, radius: 11, bounce: 1, travelRange: 2680 }],
    },
    railSalvo: {
      name: '三段闭锁', mode: 'volley', range: 760, windup: 1.01, recovery: 1.67, power: 0.84,
      lanes: [{ height: 22, speed: 515 }, { height: 119, speed: 615, delay: 0.27 }, { height: 49, speed: 585, delay: 0.53 }],
    },
    mirrorStep: {
      name: '折镜换位', mode: 'blink', range: 610, width: 87, windup: 0.74, recovery: 1.2, power: 1.08,
    },
    glassRain: {
      name: '镜棱落雨', mode: 'columns', range: 700, width: 39, spacing: 141, windup: 0.98, recovery: 1.28, power: 0.95,
    },
    prismCross: {
      name: '两极折射', mode: 'volley', range: 615, width: 29, offsets: [-220, 220], crossfire: true,
      windup: 0.99, recovery: 1.61, power: 0.88,
      lanes: [{ height: 30, speed: 540, radius: 12, travelRange: 440 }, { height: 30, speed: 540, radius: 12, side: -1, travelRange: 440 }],
    },
    mirrorEcho: {
      name: '镜魇连影', mode: 'columns', range: 610, width: 73, offsets: [-43, 126], stagger: 0.28, jumpHeight: 62,
      windup: 0.96, recovery: 1.36, power: 0.9,
    },
    gravityPalm: {
      name: '重力倒潮', mode: 'vortex', range: 310, width: 175, windup: 1.05, recovery: 1.21, power: 1.13,
    },
    shockwave: {
      name: '截律地鸣', mode: 'volley', range: 685, windup: 0.68, recovery: 1.19, power: 0.91,
      lanes: [{ height: 21, speed: 610, radius: 13 }, { height: 21, speed: 610, radius: 13, side: -1 }],
    },
    orbitWell: {
      name: '星坠重井', mode: 'vortex', range: 570, width: 93, offsetTarget: 34,
      windup: 1.15, recovery: 1.65, power: 0.93, pull: 211, pullRadius: 210, detonation: 0.38,
    },
    skyAxe: {
      name: '坠天掌', mode: 'slam', range: 610, width: 109, windup: 0.92, recovery: 1.55, power: 1.02,
      detonation: 0.56, jumpHeight: 57,
    },
    laserGrid: {
      name: '相位栅栏', mode: 'columns', range: 760, width: 48, spacing: 128, stagger: 0.22,
      windup: 1.05, recovery: 1.43, power: 0.93,
    },
    corePulse: {
      name: '奇点双脉', mode: 'volley', range: 760, windup: 0.87, recovery: 1.42, power: 1.02,
      lanes: [{ height: 117, speed: 830, radius: 12 }, { height: 23, speed: 540, radius: 15 }],
    },
    nullLattice: {
      name: '零域双幕', mode: 'columns', range: 650, width: 145, offsets: [-216, 216], stagger: 0.17, offsetTarget: -102,
      windup: 1.2, recovery: 1.68, power: 0.94,
    },
    eventHorizon: {
      name: '视界回潮', mode: 'volley', range: 510, windup: 1.02, recovery: 1.57, power: 0.9,
      lanes: [{ height: 23, speed: 520, radius: 16, returnAfter: 310, travelRange: 728 },
        { height: 23, speed: 520, radius: 16, side: -1, returnAfter: 310, travelRange: 728 }],
    },
    furnaceJet: {
      name: '炉喉三喷', mode: 'volley', range: 670, windup: 0.99, recovery: 1.51, power: 0.82,
      lanes: [{ height: 21, speed: 550, radius: 14 }, { height: 126, speed: 750, delay: 0.21, radius: 13 },
        { height: 51, speed: 625, delay: 0.49, radius: 11 }],
    },
    slagCrater: {
      name: '双炉流渣', mode: 'columns', range: 610, width: 86, offsets: [-32, 145], directional: true,
      stagger: 0.28, jumpHeight: 47, activeTime: 0.8, windup: 1.02, recovery: 1.61, power: 0.8,
    },
    boneWheel: {
      name: '瓷骨辗轮', mode: 'rush', range: 550, width: 110, travel: 530, jumpHeight: 54,
      detonation: 0.61, windup: 1.05, recovery: 1.52, power: 1.04,
    },
    bonePincer: {
      name: '双颚锁骨', mode: 'volley', range: 625, width: 34, offsets: [-230, 230], crossfire: true,
      windup: 0.94, recovery: 1.49, power: 0.84,
      lanes: [{ height: 19, speed: 555, lift: -42, radius: 13, travelRange: 480 },
        { height: 21, speed: 490, lift: -22, radius: 13, travelRange: 480 }],
    },
    phaseArc: {
      name: '跃极分叉', mode: 'phaseBlink', range: 460, width: 75, destinationShift: 122,
      windup: 1.07, recovery: 1.52, power: 0.98,
    },
    relayZap: {
      name: '三联雷柱', mode: 'columns', range: 660, width: 49, offsets: [-170, 0, 170], stagger: 0.24,
      windup: 0.97, recovery: 1.46, power: 0.86,
    },
    trenchBreach: {
      name: '极渊破水', mode: 'slam', range: 610, width: 121, windup: 1.02, recovery: 1.62, power: 0.99,
      detonation: 0.69, arcHeight: -94, jumpHeight: 57,
    },
    pressureWake: {
      name: '双相压帘', mode: 'volley', range: 710, windup: 0.98, recovery: 1.62, power: 0.86,
      lanes: [{ height: 21, speed: 550, radius: 16, pull: 108 },
        { height: 132, speed: 680, radius: 15, delay: 0.32 }],
    },
    umbraCage: {
      name: '赤蚀裁影', mode: 'columns', range: 680, width: 171, offsets: [-245, 245], offsetTarget: -106,
      stagger: 0.28, activeTime: 0.62, windup: 1.21, recovery: 1.72, power: 0.89,
    },
    eclipseScythe: {
      name: '红冕回镰', mode: 'volley', range: 630, windup: 1.06, recovery: 1.60, power: 0.94,
      lanes: [{ height: 25, speed: 585, radius: 15, returnAfter: 382, travelRange: 856 },
        { height: 124, speed: 690, radius: 12, delay: 0.2, returnAfter: 294, travelRange: 703 }],
    },
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const direction = (distance, fallback = 1) => Math.sign(distance) || fallback;
  const alive = (actor) => actor.hp > 0;

  class NeonEngine {
    constructor({ levels, fighters, enemyTypes, cycles = [], onEvent = () => {} }) {
      this.levels = levels;
      this.fighters = fighters;
      this.enemyTypes = enemyTypes;
      this.cycles = cycles;
      this.onEvent = onEvent;
      this.state = null;
    }

    reset(fighterId, cycle = 1, stage = 0, { bossRush = false } = {}) {
      const fighter = this.fighters.find((entry) => entry.id === fighterId) || this.fighters[0];
      const maxHp = fighter.stats.hp;
      const player = {
        fighter, name: fighter.name, kind: fighter.id, color: fighter.color,
        x: 222, y: FLOOR, vx: 0, vy: 0, facing: 1,
        hp: maxHp, maxHp, energy: 54, maxEnergy: 100,
        action: 'idle', actionTime: 0, actionDuration: 0, hitFlash: 0,
        invulnerable: 0, parryWindow: 0, dashCooldown: 0, skillCooldown: 0,
        comboStep: 0, comboExpires: 0, jumpBuffer: 0, attackBuffer: 0,
        strike: null,
      };
      this.state = {
        player, cycle: bossRush ? 1 : Math.max(1, Math.floor(cycle)), bossRush: Boolean(bossRush), stage: 0, status: 'playing',
        score: 0, combo: 0, bestCombo: 0, comboTimer: 0, time: 0, defeated: 0,
      };
      this.loadStage(clamp(Math.floor(stage), 0, this.levels.length - 1));
      return this.state;
    }

    loadStage(stage) {
      const state = this.state;
      const level = this.levels[stage];
      const cycleIndex = Math.min(state.cycle - 1, this.cycles.length - 1);
      this.modifiers = this.cycles[cycleIndex] || {};
      this.extraCycles = Math.max(0, state.cycle - Math.max(1, this.cycles.length));
      this.previousGuard = false;
      this.nextWave = 0;
      this.finishTimer = 0;
      this.hazardTimer = 4;
      this.hazardCursor = 0;
      this.lastStrike = 0;
      this.spawnSequence = 0;
      this.lastEnemyX = null;
      const routeWidth = Math.max(VIEW_WIDTH, level.width || VIEW_WIDTH);
      this.bossX = level.bossX ?? routeWidth - 302;
      this.waves = state.bossRush ? [] : level.waves;
      const width = level.boss ? Math.max(routeWidth, this.bossX + BOSS_ARENA_FORWARD + PLAYER_EDGE) : routeWidth;
      const entryX = state.bossRush ? Math.max(PLAYER_EDGE, this.bossX - 185) : 222;
      const camera = state.bossRush ? clamp(entryX - VIEW_WIDTH * 0.42, 0, width - VIEW_WIDTH) : 0;
      Object.assign(state, {
        level, stage, status: 'playing', wave: 0, camera, ground: FLOOR,
        width, enemies: [],
        projectiles: [], effects: [], hazards: [], pickups: [], boss: null, arena: null,
        nextX: this.waves[0]?.x ?? (level.boss ? this.bossX : null), shake: 0, combo: 0, comboTimer: 0,
        totalWaves: this.waves.length + Number(Boolean(level.boss)),
        stageTime: 0,
      });
      Object.assign(state.player, {
        x: entryX, y: FLOOR, vx: 0, vy: 0, facing: 1, action: 'idle', actionTime: 0,
        actionDuration: 0, hitFlash: 0, strike: null, invulnerable: 0, parryWindow: 0,
        comboStep: 0, comboExpires: 0, dashCooldown: 0, jumpBuffer: 0, attackBuffer: 0,
      });
      this.emit('stage', { stage, level });
      this.updateEncounter(0);
    }

    advance() {
      const state = this.state;
      if (!state || state.status !== 'clear') return false;
      const player = state.player;
      player.energy = Math.min(player.maxEnergy, player.energy + 22);
      this.loadStage(state.stage + 1);
      return true;
    }

    emit(type, detail = {}) {
      this.onEvent(type, detail);
    }

    step(dt, input = {}) {
      const state = this.state;
      if (!state || state.status !== 'playing' || !(dt > 0)) return;
      dt = Math.min(dt, 0.05);
      state.time += dt;
      state.stageTime += dt;
      state.shake = Math.max(0, state.shake - dt * 30);
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;

      this.updatePlayer(dt, input);
      for (const enemy of state.enemies) {
        this.updateEnemy(enemy, dt);
        if (state.status === 'defeat') break;
      }
      if (state.status === 'playing') this.updateProjectiles(dt);
      if (state.status === 'playing') this.updateHazards(dt);
      if (state.status === 'playing') this.updatePickups(dt);
      this.updateEffects(dt);
      if (state.status === 'playing') this.updateEncounter(dt);
      this.followCamera(dt);
    }

    followCamera(dt) {
      const { player, boss, width } = this.state;
      let target = player.x - VIEW_WIDTH * 0.42;
      if (boss && alive(boss)) {
        const margin = (boss.hurtbox?.radius ?? HUMAN_HURTBOX.radius) + 120;
        const left = Math.max(player.x + 78, boss.x + margin) - VIEW_WIDTH;
        const right = Math.min(player.x - 78, boss.x - margin);
        if (left <= right) target = clamp(target, left, right);
      }
      const cameraX = clamp(target, 0, width - VIEW_WIDTH);
      this.state.camera += (cameraX - this.state.camera) * Math.min(1, dt * 5.8);
    }

    action(actor, name, duration = 0) {
      actor.action = name;
      actor.actionTime = duration;
      actor.actionDuration = duration;
    }

    updatePlayer(dt, input) {
      const state = this.state;
      const player = state.player;
      const stats = player.fighter.stats;
      const movement = Number(Boolean(input.right)) - Number(Boolean(input.left));
      const guardPressed = input.guard && !this.previousGuard;
      this.previousGuard = Boolean(input.guard);

      player.actionTime = Math.max(0, player.actionTime - dt);
      player.hitFlash = Math.max(0, player.hitFlash - dt);
      player.invulnerable = Math.max(0, player.invulnerable - dt);
      player.parryWindow = Math.max(0, player.parryWindow - dt);
      player.dashCooldown = Math.max(0, player.dashCooldown - dt);
      player.skillCooldown = player.skillCooldown > dt + 1e-9 ? player.skillCooldown - dt : 0;
      player.comboExpires = Math.max(0, player.comboExpires - dt);
      player.jumpBuffer = input.jump ? 0.15 : Math.max(0, player.jumpBuffer - dt);
      player.attackBuffer = input.attack ? 0.31 : Math.max(0, player.attackBuffer - dt);
      player.energy = Math.min(player.maxEnergy, player.energy + dt * 3.1);

      const strike = player.strike;
      if (strike && player.actionTime <= strike.hitAt) {
        player.strike = null;
        this.resolveStrike(strike);
      }

      const free = player.actionTime <= 0;
      const canCancel = player.action === 'attack' && !player.strike;
      const grounded = player.y >= state.ground;
      if (input.ultimate && player.energy >= player.maxEnergy && player.action !== 'ultimate') {
        this.startSkill(true, movement);
      } else if (input.dash && player.dashCooldown === 0 && (free || canCancel)) {
        player.facing = movement || player.facing;
        player.vx = 820 * player.facing;
        player.vy = Math.min(player.vy, 0) * 0.3;
        player.dashCooldown = 0.57;
        player.invulnerable = 0.31;
        player.parryWindow = 0;
        this.action(player, 'dash', 0.22);
        this.effect('trail', player.x, player.y - 47, player.color, 0.29, 100, { facing: player.facing });
        this.emit('dash', { source: player });
      } else if (input.skill && player.skillCooldown === 0 && player.energy >= player.fighter.skill.cost && (free || canCancel)) {
        this.startSkill(false, movement);
      } else if (guardPressed && (free || canCancel)) {
        player.facing = movement || player.facing;
        player.parryWindow = 0.22;
        this.action(player, 'guard', 0.22);
      } else if (free && player.jumpBuffer > 0 && grounded && !input.guard) {
        player.jumpBuffer = 0;
        player.vy = -720;
        this.action(player, 'jump');
        this.effect('ring', player.x, player.y - 3, player.color, 0.27, 41);
      } else if (free && player.attackBuffer > 0 && !input.guard) {
        if (movement) player.facing = movement;
        this.startAttack();
      } else if (free) {
        if (movement) player.facing = movement;
        this.action(player, input.guard ? 'guard' : !grounded ? 'jump' : movement ? 'run' : 'idle');
      }

      switch (player.action) {
        case 'dash': break;
        case 'attack': player.vx *= Math.max(0, 1 - dt * 11); break;
        case 'skill':
        case 'ultimate': player.vx *= Math.max(0, 1 - dt * 3.7); break;
        case 'hurt': player.vx *= Math.max(0, 1 - dt * 9); break;
        case 'guard':
        case 'parry': player.vx = movement * stats.speed * 0.29; break;
        default: player.vx = movement * stats.speed;
      }

      if (player.action === 'dash' && state.time >= this.lastStrike + 0.035) {
        this.lastStrike = state.time;
        this.effect('trail', player.x, player.y - 47, player.color, 0.22, 78, { facing: player.facing });
      }
      const low = state.arena?.left ?? PLAYER_EDGE;
      const high = state.arena?.right ?? state.width - PLAYER_EDGE;
      this.moveActor(player, dt, low, high);
    }

    moveActor(actor, dt, left, right) {
      const ground = this.state.ground;
      actor.x = clamp(actor.x + actor.vx * dt, left, right);
      if (actor.y < ground || actor.vy < 0) {
        actor.vy += GRAVITY * dt;
        actor.y = Math.min(ground, actor.y + actor.vy * dt);
        if (actor.y >= ground) actor.vy = 0;
      }
    }

    startAttack() {
      const player = this.state.player;
      const stats = player.fighter.stats;
      player.comboStep = player.comboExpires > 0 ? player.comboStep % COMBO.length + 1 : 1;
      player.comboExpires = 0.67;
      player.attackBuffer = 0;
      const move = COMBO[player.comboStep - 1];
      const firearm = player.fighter.id === 'cowboy';
      const finisher = player.comboStep === COMBO.length;
      const tempo = firearm ? 1 : 0.8;
      player.vx = player.facing * (firearm ? 18 : 130 + player.comboStep * 30);
      this.action(player, 'attack', move.duration * tempo);
      player.strike = {
        type: firearm ? 'projectile' : 'melee', color: player.color,
        damage: Math.round(stats.damage * move.power), range: stats.range + move.range,
        hitAt: (move.duration - move.delay) * tempo, push: move.push, heavy: finisher,
        basic: firearm, pierce: firearm && finisher,
      };
      this.emit('attack', { source: player, comboStep: player.comboStep, ranged: firearm });
    }

    startSkill(ultimate, movement) {
      const player = this.state.player;
      const ability = ultimate ? player.fighter.ultimate : player.fighter.skill;
      const duration = ultimate ? 0.67 : 0.41;
      const color = ultimate ? player.fighter.secondary : player.color;
      player.energy -= ultimate ? player.maxEnergy : ability.cost;
      if (!ultimate) player.skillCooldown = SKILL_COOLDOWN;
      player.facing = movement || player.facing;
      player.attackBuffer = 0;
      player.parryWindow = 0;
      player.vx = ability.type === 'lunge' ? player.facing * (ultimate ? 990 : 750) : 0;
      player.invulnerable = ultimate ? duration + 0.12 : ability.type === 'lunge' ? 0.32 : 0.12;
      this.action(player, ultimate ? 'ultimate' : 'skill', duration);
      player.strike = {
        type: ability.type, color, damage: ability.power, range: ability.range,
        hitAt: duration - (ultimate ? 0.25 : 0.11), push: ultimate ? 365 : 228,
        heavy: true, ultimate, origin: player.x,
      };
      this.effect(ultimate ? 'burst' : 'ring', player.x, player.y - 48, color,
        duration, ultimate ? 126 : 48, { facing: player.facing });
      this.emit(ultimate ? 'ultimate' : 'skill', { source: player, ability });
    }

    resolveStrike(strike) {
      const state = this.state;
      const player = state.player;
      if (!alive(player)) return;
      const centerY = player.y - 48;
      if (strike.type === 'projectile') {
        const speed = strike.ultimate ? 1120 : 920;
        const muzzle = player.x + player.facing * (strike.basic ? 18 : 39);
        this.addProjectile(muzzle, centerY, player.facing * speed, 0, {
          damage: strike.damage, color: strike.color, range: strike.range,
          radius: strike.ultimate ? 28 : strike.basic ? 6 : 10,
          pierce: Boolean(strike.ultimate || strike.pierce),
          push: strike.push, heavy: strike.heavy, ultimate: strike.ultimate, ranged: true,
        });
        this.effect('burst', muzzle, centerY, strike.color, 0.24, strike.ultimate ? 90 : strike.basic ? 28 : 43);
      } else {
        const radial = strike.type === 'burst' || (strike.ultimate && strike.type === 'sweep');
        let backwards = radial ? strike.range : strike.type === 'sweep' ? strike.range * 0.6 : 19;
        if (strike.type === 'lunge') backwards += Math.abs(player.x - strike.origin);
        this.effect(radial ? 'burst' : 'slash', player.x, centerY, strike.color,
          strike.ultimate ? 0.42 : 0.24, strike.range, { facing: player.facing, comboStep: player.comboStep });
        for (const enemy of state.enemies) {
          const offset = (enemy.x - player.x) * player.facing;
          const heightReach = radial ? 140 : strike.type === 'sweep' ? 115 : 85;
          const radius = enemy.hurtbox?.radius ?? 0;
          const top = enemy.y - (enemy.hurtbox?.height ?? 0);
          if (!alive(enemy) || offset - radius > strike.range || offset + radius < -backwards) continue;
          if (player.y + heightReach < top || player.y - heightReach > enemy.y) continue;
          this.hitEnemy(enemy, strike.damage, direction(enemy.x - player.x, player.facing), strike);
        }
      }
      if (strike.ultimate) state.shake = Math.max(state.shake, 15);
    }

    hitEnemy(enemy, amount, facing, strike) {
      const state = this.state;
      const player = state.player;
      const deflecting = enemy.kind === 'guard' && enemy.action === 'guard' && facing !== enemy.facing && !strike.heavy;
      const damage = deflecting ? Math.max(1, Math.round(amount * 0.3)) : amount;
      enemy.hp = Math.max(0, enemy.hp - damage);
      enemy.hitFlash = 0.15;
      state.combo += 1;
      state.comboTimer = 2.15;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      state.score += damage * (6 + Math.min(6, Math.floor(state.combo / 3)));
      const recovery = strike.heavy ? 0.32 : 0.21;
      if (!deflecting) {
        if (enemy.kind !== 'boss' || strike.ultimate) {
          enemy.vx = facing * (strike.push || 110) * (enemy.kind === 'boss' ? 0.24 : 1);
          enemy.telegraph = null;
          this.action(enemy, 'hurt', recovery);
          enemy.cooldown = Math.max(enemy.cooldown, recovery + 0.18);
        }
      }
      if (!strike.ultimate && (alive(enemy) || enemy.kind === 'boss')) {
        player.energy = Math.min(player.maxEnergy, player.energy + (strike.heavy ? 8 : 6));
      }
      state.shake = Math.max(state.shake, strike.heavy ? 9.5 : 4.4);
      this.impact(enemy.x, enemy.y - 53, strike.color || player.color, deflecting ? 4 : strike.heavy ? 13 : 8, facing);
      this.effect('text', enemy.x + facing * 7, enemy.y - 106, deflecting ? '#b7c6df' : '#fff2fc', 0.64, 19, { text: String(damage), vy: -50 });
      this.emit('hit', {
        source: player, target: enemy, amount: damage, blocked: deflecting, heavy: Boolean(strike.heavy),
        enemyKind: enemy.kind, attackKind: strike.pattern || strike.type || (strike.ranged ? 'projectile' : 'melee'), ranged: Boolean(strike.ranged),
      });
      if (enemy.hp === 0) {
        this.lastEnemyX = enemy.x;
        enemy.telegraph = null;
        enemy.vx = facing * 160;
        this.action(enemy, 'death', 0.48);
        state.defeated += 1;
        state.score += enemy.kind === 'boss' ? 2500 : 250;
        this.effect('burst', enemy.x, enemy.y - 53, enemy.color, 0.5, enemy.kind === 'boss' ? 155 : 67);
        this.emit('kill', { source: player, target: enemy });
      } else if (enemy.kind === 'boss' && enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.48) {
        enemy.phase = 2;
        enemy.cooldown = Math.max(enemy.cooldown, 0.95);
        this.effect('burst', enemy.x, enemy.y - 58, enemy.color, 0.46, 132);
        this.emit('boss', { enemy, phase: 2 });
      }
    }

    receiveDamage(amount, source, x, {
      projectile = null, ranged = Boolean(projectile), attackKind = projectile?.pattern || source?.attackKind || (source ? 'melee' : 'hazard'),
    } = {}) {
      const state = this.state;
      const player = state.player;
      if (!alive(player)) return 'miss';
      if (player.invulnerable > 0) return 'evaded';
      const frontal = source === null || (x - player.x) * player.facing >= -15;
      if (frontal && player.parryWindow > 0) {
        player.parryWindow = 0;
        player.invulnerable = 0.38;
        player.energy = Math.min(player.maxEnergy, player.energy + 24);
        state.score += 180;
        this.action(player, 'parry', 0.29);
        this.effect('ring', player.x, player.y - 57, '#b1fff0', 0.4, 104);
        this.effect('text', player.x, player.y - 121, '#b1fff0', 0.7, 20, { text: '完美格挡', vy: -40 });
        this.impact(player.x, player.y - 52, '#b1fff0', 13, player.facing);
        if (source && !ranged && alive(source)) {
          source.telegraph = null;
          source.vx = player.facing * 210;
          source.cooldown = source.kind === 'boss' ? Math.max(source.cooldown, 1.25) : 0.76;
          this.action(source, 'hurt', 0.61);
        }
        this.emit('parry', { source: player, target: source, projectile: Boolean(projectile), enemyKind: source?.kind, attackKind, ranged });
        return 'parried';
      }
      const blocked = frontal && player.action === 'guard';
      const damage = Math.max(1, Math.round(amount * (blocked ? 0.24 : 1)));
      player.hp = Math.max(0, player.hp - damage);
      player.hitFlash = blocked ? 0.1 : 0.2;
      player.invulnerable = blocked ? 0.23 : 0.65;
      state.shake = Math.max(state.shake, blocked ? 4 : 9.5);
      if (blocked) {
        player.energy = Math.min(player.maxEnergy, player.energy + 8);
        this.effect('ring', player.x, player.y - 55, player.color, 0.27, 72);
      } else {
        player.strike = null;
        player.vx = direction(player.x - x, -player.facing) * 260;
        player.comboExpires = 0;
        state.combo = 0;
        this.action(player, 'hurt', 0.36);
      }
      this.impact(player.x, player.y - 52, blocked ? player.color : '#ff467c', 9, -player.facing);
      this.emit(blocked ? 'guard' : 'damage', { source, target: player, amount: damage, enemyKind: source?.kind, attackKind, ranged });
      if (player.hp === 0) {
        this.action(player, 'death', 0.5);
        this.end('defeat');
      }
      return 'hit';
    }

    updateEnemy(enemy, dt) {
      const state = this.state;
      const player = state.player;
      const boss = enemy.kind === 'boss';
      const { left, right } = this.enemyBounds(enemy);
      const distance = player.x - enemy.x;
      const gap = Math.abs(distance);
      enemy.actionTime = Math.max(0, enemy.actionTime - dt);
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);
      enemy.cooldown = Math.max(0, enemy.cooldown - dt);
      if (!alive(enemy)) {
        enemy.arc = null;
        enemy.y = Math.min(enemy.y, state.ground);
        enemy.vx *= Math.max(0, 1 - dt * 10);
        this.moveActor(enemy, dt, left, right);
        return;
      }
      if (enemy.action === 'windup') {
        if (boss && gap > BOSS_PURSUIT_RANGE + 150) {
          enemy.telegraph = null;
          enemy.cooldown = Math.max(enemy.cooldown, 0.55);
          this.action(enemy, 'run');
        } else if (enemy.actionTime <= 0) this.enemyStrike(enemy);
        else if (BOSS_MOVES[enemy.telegraph.kind]?.mode === 'vortex') this.applyGravityPull(enemy, dt);
      }
      if ((enemy.action === 'attack' || enemy.action === 'shoot') && enemy.actionTime > 0) {
        if (enemy.arc) {
          this.moveBossArc(enemy, dt);
          return;
        }
        if (enemy.charge && !enemy.connected) {
          const reach = boss ? enemy.hurtbox.radius + 22 : 65;
          if (Math.abs(player.x - enemy.x) < reach && Math.abs(player.y - enemy.y) < 85) {
            enemy.connected = true;
            this.receiveDamage(enemy.damage, enemy, enemy.x);
          }
        }
        if (!enemy.charge) enemy.vx *= Math.max(0, 1 - dt * 12);
        this.moveActor(enemy, dt, left, right);
        return;
      }
      if (enemy.arc) {
        enemy.arc = null;
        enemy.y = Math.min(enemy.y, state.ground);
      }
      if (enemy.actionTime > 0) {
        if (enemy.action === 'hurt') enemy.vx *= Math.max(0, 1 - dt * 9);
        this.moveActor(enemy, dt, left, right);
        return;
      }

      const facing = direction(distance, enemy.facing);
      if (boss && gap > (enemy.pursuing ? BOSS_PURSUIT_RANGE - 140 : BOSS_PURSUIT_RANGE)) {
        enemy.pursuing = true;
        enemy.charge = false;
        enemy.facing = facing;
        enemy.vx = facing * Math.max(405, enemy.speed * 1.8);
        this.action(enemy, 'run');
        this.moveActor(enemy, dt, left, right);
        return;
      }
      enemy.pursuing = false;
      const pattern = this.enemyPattern(enemy);
      const move = BOSS_MOVES[pattern];
      const reach = move?.range ?? (pattern === 'shot' ? Math.max(enemy.range, 480) : enemy.range);
      const startRange = pattern === 'charge' ? Math.max(reach, 395) : pattern === 'leap' ? Math.max(reach, 265) : reach;
      enemy.facing = facing;
      enemy.charge = false;
      if (gap <= startRange && enemy.cooldown === 0 && (pattern !== 'sweep' || Math.abs(player.y - enemy.y) < 107)) {
        const pace = boss ? (enemy.phase === 2 ? 1.06 : 1.2) : 1;
        const duration = (move?.windup ?? enemy.windup) * pace;
        const warningRange = pattern === 'charge' ? startRange : pattern === 'leap' ? startRange : reach;
        enemy.telegraph = move ? this.prepareBossTell(enemy, move, pattern, duration) : { kind: pattern, range: warningRange, duration };
        enemy.vx = 0;
        this.action(enemy, 'windup', duration);
        return;
      }

      if (enemy.kind === 'shot' && gap < Math.min(204, reach * 0.52)) {
        enemy.vx = -facing * enemy.speed * 0.85;
      } else if (gap > Math.max(49, Math.min(startRange * 0.83, enemy.kind === 'shot' ? 390 : 116))) {
        enemy.vx = facing * enemy.speed * (enemy.phase === 2 ? 1.1 : 1);
      } else {
        enemy.vx = 0;
      }
      for (const other of state.enemies) {
        if (other === enemy || !alive(other)) continue;
        const separation = enemy.x - other.x;
        if (Math.abs(separation) < 52) enemy.vx += direction(separation, enemy.id % 2 ? 1 : -1) * (52 - Math.abs(separation)) * 3;
      }
      const guarding = enemy.kind === 'guard' && gap < 155 && enemy.cooldown > 0;
      this.action(enemy, guarding ? 'guard' : Math.abs(enemy.vx) > 10 ? 'run' : 'idle');
      this.moveActor(enemy, dt, left, right);
    }

    enemyBounds(enemy) {
      const { arena, width } = this.state;
      const padding = enemy.hurtbox ? enemy.hurtbox.radius + 24 : 0;
      return { left: (arena?.left ?? 32) + padding, right: (arena?.right ?? width - 32) - padding };
    }

    enemyPattern(enemy) {
      if (enemy.kind === 'boss') return enemy.pattern[enemy.patternIndex % enemy.pattern.length];
      if (enemy.kind === 'shot') return 'shot';
      if (enemy.kind === 'leap') return 'leap';
      return 'sweep';
    }

    prepareBossTell(enemy, move, kind, duration) {
      const { arena, player, width } = this.state;
      const { mode, spacing = 0 } = move;
      const offsets = move.offsets || (spacing ? [-spacing, 0, spacing] : [0]);
      const margin = Math.max(...offsets.map(Math.abs)) + 24;
      const facing = direction(player.x - enemy.x, enemy.facing);
      const predict = kind === 'laserGrid' ? clamp(player.vx * 0.26, -85, 85) : 0;
      const lockX = player.x + predict + (move.offsetTarget || 0) * facing;
      const center = clamp(lockX, (arena?.left ?? 32) + margin, (arena?.right ?? width - 32) - margin);
      const path = mode === 'rush' || mode === 'phaseBlink';
      const bossCentered = path || (mode === 'volley' && !move.crossfire) || kind === 'gravityPalm';
      const bounds = this.enemyBounds(enemy);
      const aim = mode === 'rush' ? enemy.x + facing * move.travel : center + facing * (move.destinationShift || 0);
      const destination = path || mode === 'slam' ? clamp(aim, bounds.left, bounds.right) : undefined;
      const x = bossCentered ? enemy.x : destination ?? center;
      const targets = path ? [destination] : offsets.map((offset) => x + offset * (move.directional ? facing : 1));
      return {
        kind, range: move.range, duration, x, width: move.width || 0, targets,
        name: move.name, color: enemy.color, facing, playerFacing: player.facing, destination, lanes: move.lanes,
      };
    }

    applyGravityPull(enemy, dt) {
      const { player, arena, width } = this.state;
      const { x, duration, kind } = enemy.telegraph;
      const move = BOSS_MOVES[kind];
      if (player.invulnerable > 0 || enemy.actionTime > duration * 0.65) return;
      const distance = x - player.x;
      if (Math.abs(distance) > (move.pullRadius ?? 270)) return;
      const pull = Math.min(Math.abs(distance), dt * (move.pull ?? 187));
      player.x = clamp(player.x + direction(distance) * pull, arena?.left ?? PLAYER_EDGE, arena?.right ?? width - PLAYER_EDGE);
    }

    moveBossArc(enemy, dt) {
      const arc = enemy.arc;
      const { player, ground } = this.state;
      const previousX = enemy.x;
      arc.elapsed += dt;
      const progress = Math.min(1, arc.elapsed / arc.duration);
      enemy.x = arc.from + (arc.to - arc.from) * progress;
      enemy.y = ground - arc.height * Math.sin(progress * Math.PI);
      if (arc.contact && !arc.connected && player.y > ground - arc.contact.jumpHeight
        && player.x >= Math.min(previousX, enemy.x) - arc.contact.width
        && player.x <= Math.max(previousX, enemy.x) + arc.contact.width) {
        arc.connected = true;
        this.receiveDamage(arc.contact.damage, enemy, enemy.x);
      }
      if (progress === 1) enemy.arc = null;
    }

    enemyStrike(enemy) {
      const state = this.state;
      const player = state.player;
      const tell = enemy.telegraph;
      const { kind, range } = tell;
      const move = BOSS_MOVES[kind];
      const boss = enemy.kind === 'boss';
      enemy.telegraph = null;
      enemy.patternIndex += 1;
      enemy.attackKind = kind;
      const pace = boss ? (enemy.phase === 2 ? 1.45 : 1.65) : 1;
      enemy.cooldown = (move?.recovery ?? enemy.recovery) * pace;
      enemy.vx = 0;
      const ranged = kind === 'shot' || Boolean(move && move.mode !== 'rush'
        && (move.detonation || ['volley', 'columns', 'ground'].includes(move.mode)));
      this.emit('enemyAttack', { source: enemy, attackKind: kind, enemyKind: enemy.kind, ranged, telegraph: tell });
      if (move) {
        this.performBossMove(enemy, move, tell);
        return;
      }
      const baseY = enemy.y - 47;
      if (kind === 'shot') {
        this.action(enemy, 'shoot', 0.35);
        const speed = boss ? 570 : 480;
        const offsets = boss && enemy.phase === 2 ? [-145, 0, 115] : [0];
        for (const vy of offsets) {
          this.addProjectile(enemy.x + enemy.facing * 34, baseY, enemy.facing * speed, vy, {
            enemy: true, source: enemy, color: enemy.color, damage: enemy.damage,
            range: VIEW_WIDTH * 0.9, radius: boss ? 11 : 7, pattern: 'shot',
          });
        }
        this.effect('burst', enemy.x + enemy.facing * 37, baseY, enemy.color, 0.22, 37);
      } else if (kind === 'charge' || kind === 'leap') {
        this.action(enemy, 'attack', kind === 'leap' ? 0.56 : 0.51);
        enemy.vx = enemy.facing * (kind === 'leap' ? 375 : boss ? 630 : 480);
        if (kind === 'leap') enemy.vy = -535;
        enemy.charge = true;
        enemy.connected = false;
        this.effect('trail', enemy.x, baseY, enemy.color, 0.34, 130, { facing: enemy.facing });
      } else {
        this.action(enemy, 'attack', boss ? 0.5 : 0.41);
        const offset = (player.x - enemy.x) * enemy.facing;
        const radial = kind === 'burst';
        this.effect(radial ? 'burst' : 'slash', enemy.x, baseY, enemy.color,
          0.33, range, { facing: enemy.facing });
        if (offset <= range && offset >= (radial ? -range : -19) && Math.abs(player.y - enemy.y) < (radial ? 111 : 72)) {
          this.receiveDamage(enemy.damage, enemy, enemy.x);
        }
      }
    }

    performBossMove(enemy, move, tell) {
      const { player, ground } = this.state;
      const { kind, targets, x, facing } = tell;
      const damage = Math.round(enemy.damage / BOSS_DAMAGE_MULTIPLIER * move.power) * BOSS_DAMAGE_MULTIPLIER;
      const extra = { pattern: kind, width: move.width, facing };
      this.action(enemy, move.mode === 'volley' ? 'shoot' : 'attack', move.mode === 'blink' ? 0.45 : 0.53);

      if (move.mode === 'volley') {
        this.fireBossVolley(enemy, move, tell, damage);
        this.effect('burst', enemy.x + facing * 34, ground - 55, enemy.color, 0.27, 68, extra);
        return;
      }

      if (move.mode === 'phaseBlink') {
        this.performPhaseBlink(enemy, move, tell, damage);
        return;
      }

      if (move.mode === 'slam' || move.mode === 'rush') {
        this.action(enemy, 'attack', move.detonation + 0.22);
        enemy.arc = {
          from: enemy.x, to: tell.destination, duration: move.detonation, elapsed: 0, height: move.arcHeight ?? 153,
        };
        if (move.mode === 'rush') {
          enemy.arc.height = 0;
          enemy.arc.contact = { damage, width: move.width, jumpHeight: move.jumpHeight };
          this.effect('trail', enemy.x, ground - 54, enemy.color, move.detonation, 130, extra);
          return;
        }
      }
      if (move.stagger || move.detonation) {
        targets.forEach((spot, index) => {
          const warning = move.detonation ?? (0.16 + index * move.stagger);
          this.state.hazards.push({
            x: spot, y: ground, range: move.width, width: move.width, kind, color: enemy.color,
            damage, source: enemy, life: warning, maxLife: warning, active: false,
            jumpHeight: move.jumpHeight, cancelOnInterrupt: move.mode === 'slam', activeTime: move.activeTime,
          });
        });
        return;
      }

      if (move.mode === 'blink') {
        const { left, right } = this.enemyBounds(enemy);
        const behind = x - tell.playerFacing * 104;
        const destination = behind >= left && behind <= right ? behind : x + tell.playerFacing * 104;
        this.effect('trail', enemy.x, ground - 88, enemy.secondary || enemy.color, 0.43, 145, extra);
        enemy.x = clamp(destination, left, right);
        enemy.facing = direction(x - enemy.x, facing);
      }

      const height = move.mode === 'columns' ? Infinity : move.mode === 'ground' ? 55 : move.mode === 'blink' ? 92 : 112;
      for (const spot of targets) {
        this.effect(move.mode === 'blink' ? 'slash' : 'burst', spot, ground - 28, enemy.color, 0.44, move.width * 1.6, extra);
      }
      if (player.y >= ground - height && targets.some((spot) => Math.abs(spot - player.x) <= move.width)) {
        this.receiveDamage(damage, enemy, move.mode === 'blink' ? enemy.x : x, {
          attackKind: kind, ranged: move.mode === 'columns' || move.mode === 'ground',
        });
      }
      this.state.shake = Math.max(this.state.shake, move.mode === 'blink' ? 6 : 10);
    }

    performPhaseBlink(enemy, move, tell, damage) {
      const { player, ground } = this.state;
      const from = enemy.x;
      const to = tell.destination;
      enemy.x = to;
      enemy.facing = direction(player.x - to, -tell.facing);
      const extra = { pattern: tell.kind, width: move.width, facing: tell.facing, from, to };
      this.effect('trail', (from + to) / 2, ground - 65, enemy.secondary || enemy.color, 0.42, Math.max(120, Math.abs(from - to)), extra);
      this.effect('slash', to, ground - 54, enemy.color, 0.44, 122, extra);
      if (player.y > ground - 71 && player.x >= Math.min(from, to) - move.width && player.x <= Math.max(from, to) + move.width) {
        this.receiveDamage(damage, enemy, from, { attackKind: tell.kind });
      }
    }

    fireBossVolley(enemy, move, tell, damage) {
      const { arena, width, ground } = this.state;
      const left = (arena?.left ?? 0) + 18;
      const right = (arena?.right ?? width) - 18;
      move.lanes.forEach((lane, index) => {
        const heading = move.crossfire ? direction(tell.x - tell.targets[index]) : tell.facing * (lane.side || 1);
        const origin = move.crossfire ? tell.targets[index] : enemy.x + heading * enemy.hurtbox.radius * 0.64;
        const returnAt = lane.returnAfter ? clamp(origin + heading * lane.returnAfter, left, right) : undefined;
        this.addProjectile(origin, ground - lane.height, heading * lane.speed, lane.lift || 0, {
          enemy: true, source: enemy, color: enemy.color, damage, delay: lane.delay || 0,
          range: lane.travelRange ?? move.range, radius: lane.radius || 10, pattern: tell.kind,
          pull: lane.pull, bounceRemaining: lane.bounce || 0, returning: false, returnAt, left, right,
        });
      });
    }

    addProjectile(x, y, vx, vy, options) {
      this.state.projectiles.push({
        x, y, vx, vy, radius: 8, enemy: false, hit: new Set(), ...options,
        life: Math.max(0.16, options.range / Math.abs(vx)),
      });
    }

    updateProjectiles(dt) {
      const state = this.state;
      const player = state.player;
      state.projectiles = state.projectiles.filter((bullet) => {
        if (bullet.delay > 0) {
          bullet.delay = Math.max(0, bullet.delay - dt);
          if (bullet.delay > 0) return true;
        }
        const oldX = bullet.x;
        bullet.x += bullet.vx * dt;
        this.turnProjectile(bullet);
        bullet.y += bullet.vy * dt;
        bullet.life -= dt;
        if (bullet.life <= 0 || bullet.y >= state.ground + 12 || bullet.y < -40 || bullet.x < 0 || bullet.x > state.width) return false;
        const contacts = (actor) => {
          const body = actor.hurtbox || HUMAN_HURTBOX;
          return alive(actor)
            && actor.x >= Math.min(oldX, bullet.x) - body.radius - bullet.radius
            && actor.x <= Math.max(oldX, bullet.x) + body.radius + bullet.radius
            && bullet.y > actor.y - body.height - bullet.radius && bullet.y < actor.y + bullet.radius;
        };
        if (bullet.enemy) {
          if (!contacts(player)) return true;
          const result = this.receiveDamage(bullet.damage, bullet.source, oldX, { projectile: bullet });
          if (result === 'parried') {
            bullet.enemy = false;
            bullet.vx = player.facing * 950;
            bullet.vy = 0;
            bullet.x = player.x + player.facing * 44;
            bullet.color = '#a4fff3';
            bullet.damage *= 2;
            bullet.heavy = true;
            bullet.ranged = true;
            bullet.life = 0.85;
            bullet.bounceRemaining = 0;
            bullet.returnAt = undefined;
            return true;
          }
          if (result === 'hit' && bullet.pull && player.action === 'hurt') {
            const { arena, width } = state;
            const distance = bullet.source.x - player.x;
            const pulled = player.x + direction(distance) * Math.min(bullet.pull, Math.abs(distance));
            player.x = clamp(pulled, arena?.left ?? PLAYER_EDGE, arena?.right ?? width - PLAYER_EDGE);
          }
          return result === 'evaded';
        }
        for (const enemy of state.enemies) {
          if (!contacts(enemy) || bullet.hit.has(enemy)) continue;
          bullet.hit.add(enemy);
          this.hitEnemy(enemy, bullet.damage, direction(bullet.vx), bullet);
          if (!bullet.pierce) return false;
        }
        return true;
      });
    }

    turnProjectile(bullet) {
      if (bullet.returnAt !== undefined && !bullet.returning && (bullet.x - bullet.returnAt) * direction(bullet.vx) >= 0) {
        bullet.x = bullet.returnAt;
        bullet.vx *= -1;
        bullet.returning = true;
        return;
      }
      if (bullet.bounceRemaining > 0 && (bullet.x < bullet.left || bullet.x > bullet.right)) {
        bullet.x = clamp(bullet.x, bullet.left, bullet.right);
        bullet.vx *= -1;
        bullet.bounceRemaining -= 1;
      }
    }

    updateHazards(dt) {
      const state = this.state;
      const hazard = state.level.hazard;
      if (hazard && typeof hazard === 'object' && state.arena) this.hazardTimer -= dt;
      if (hazard && typeof hazard === 'object' && state.arena && this.hazardTimer <= 0 && state.enemies.some(alive)) {
        this.hazardTimer = (hazard.interval || 7) * (this.modifiers.hazardRate || 1);
        const playerX = state.player.x;
        const spots = Array.isArray(hazard.x) ? hazard.x : [hazard.x];
        const nearby = spots.filter((spot) => Number.isFinite(spot) && Math.abs(spot - playerX) < 365);
        const x = nearby.length ? nearby[this.hazardCursor++ % nearby.length] : playerX;
        const warning = hazard.warning || 0.79;
        state.hazards.push({
          x, y: state.ground, range: hazard.range || 72, kind: hazard.kind || 'electric',
          color: hazard.color || state.level.secondary || '#f65dff',
          damage: (hazard.damage || 9) * (this.modifiers.damage || 1),
          life: warning, maxLife: warning, active: false,
        });
        this.emit('hazard', { hazard: state.hazards.at(-1) });
      }
      for (const area of state.hazards) {
        if (area.source && (!alive(area.source) || (area.cancelOnInterrupt && area.source.action === 'hurt'))) {
          area.life = 0;
          continue;
        }
        area.life -= dt;
        if (!area.active) {
          if (area.life > 0) continue;
          area.active = true;
          area.life = area.activeTime ?? 0.36;
          area.maxLife = area.life;
          this.effect('burst', area.x, area.y - 25, area.color, 0.34, area.range * 1.35, area.source ? { pattern: area.kind, width: area.width } : undefined);
        } else if (!area.activeTime || area.connected || area.life <= 0) continue;
        const player = state.player;
        const jumpHeight = area.jumpHeight ?? (area.source ? Infinity : 58);
        if (Math.abs(player.x - area.x) < area.range && player.y > state.ground - jumpHeight) {
          const result = this.receiveDamage(area.damage, area.source || null, area.x, { attackKind: area.kind, ranged: true });
          area.connected = result === 'hit' || result === 'parried';
        }
      }
      state.hazards = state.hazards.filter((area) => area.life > 0);
    }

    effect(kind, x, y, color, life, size, extra = {}) {
      this.state.effects.push({ kind, x, y, color, life, maxLife: life, size, ...extra });
    }

    impact(x, y, color, count, facing) {
      for (let i = 0; i < count; i += 1) {
        const life = 0.18 + Math.random() * 0.26;
        this.effect('spark', x, y, color, life, 2 + Math.random() * 4, {
          vx: (50 + Math.random() * 330) * facing * (i % 4 ? 1 : -1),
          vy: (Math.random() - 0.68) * 420,
        });
      }
    }

    updateEffects(dt) {
      const state = this.state;
      state.effects = state.effects.filter((effect) => {
        effect.life -= dt;
        effect.x += (effect.vx || 0) * dt;
        effect.y += (effect.vy || 0) * dt;
        if (effect.kind === 'spark') effect.vy += 630 * dt;
        return effect.life > 0;
      });
    }

    dropHealthBottle(boss) {
      const state = this.state;
      const player = state.player;
      const killX = this.lastEnemyX ?? player.x + 95 * player.facing;
      const dropX = boss ? player.x + direction(killX - player.x, player.facing) * clamp(Math.abs(killX - player.x), 52, 116) : killX;
      const pickup = {
        id: `${state.stage}-${state.wave}`, kind: 'health', wave: state.wave, boss,
        x: clamp(dropX, 44, state.width - 44), y: state.ground, color: '#6effb9',
        age: 0, healAmount: player.maxHp / 3,
      };
      state.pickups.push(pickup);
      this.effect('ring', pickup.x, pickup.y - 12, pickup.color, 0.5, 38);
      this.emit('drop', { pickup, boss, wave: state.wave });
    }

    updatePickups(dt) {
      const state = this.state;
      const player = state.player;
      const collected = [];
      state.pickups = state.pickups.filter((pickup) => {
        pickup.age += dt;
        if (Math.abs(player.x - pickup.x) > 39 || player.y < pickup.y - 67) return true;
        const amount = Math.max(0, Math.min(player.maxHp - player.hp, pickup.healAmount));
        player.hp = Math.min(player.maxHp, player.hp + amount);
        this.effect('ring', pickup.x, pickup.y - 27, pickup.color, 0.49, amount > 0 ? 75 : 45);
        if (amount > 0) this.effect('text', pickup.x, pickup.y - 82, pickup.color, 0.75, 21, { text: `+${Number(amount.toFixed(1))}`, vy: -54 });
        collected.push({ pickup, target: player, amount });
        return false;
      });
      for (const detail of collected) this.emit('pickup', detail);
    }

    updateEncounter(dt) {
      const state = this.state;
      const { level, player } = state;
      state.enemies = state.enemies.filter((enemy) => alive(enemy) || enemy.actionTime > 0);
      if (state.enemies.some(alive)) return;

      if (state.arena) {
        const boss = state.boss !== null;
        state.arena = null;
        state.hazards = [];
        state.projectiles = state.projectiles.filter((bullet) => !bullet.enemy);
        this.hazardTimer = 2.8;
        if (boss) player.energy = Math.min(player.maxEnergy, player.energy + 10);
        this.dropHealthBottle(boss);
      }
      if (this.nextWave >= state.totalWaves) {
        this.finishTimer += dt;
        const canCollectBossBottle = player.hp < player.maxHp && state.pickups.some((pickup) => pickup.boss);
        if (this.finishTimer >= (canCollectBossBottle ? 3.6 : 0.65)) this.end(state.stage === this.levels.length - 1 ? 'victory' : 'clear');
        return;
      }

      const wave = this.waves[this.nextWave];
      const boss = !wave;
      const x = wave?.x ?? this.bossX;
      state.nextX = x;
      if (player.x < x - (boss ? 185 : 245)) return;
      state.wave = this.nextWave++;
      this.lastEnemyX = null;
      state.nextX = null;
      const left = Math.max(36, x - (boss ? BOSS_ARENA_BACK : 545));
      const right = boss ? state.width - PLAYER_EDGE : Math.min(state.width - 36, x + 557);
      state.arena = { left, right, boss };
      const ids = boss ? [level.boss] : [...wave.enemies];
      const reinforcements = Math.max(0, Math.floor(this.modifiers.reinforcements || 0));
      if (!boss && level.extraEnemy && state.wave > 0) {
        for (let i = 0; i < Math.min(2, reinforcements); i += 1) ids.push(level.extraEnemy);
      }
      this.emit('wave', { wave: state.wave, totalWaves: state.totalWaves, boss });
      ids.forEach((id, index) => {
        const spread = boss ? 292 : 204 + Math.floor(index / 2) * 112;
        const side = !boss && index % 3 === 2 && player.x - spread > left + 55 ? -1 : 1;
        this.spawnEnemy(id, clamp(player.x + side * spread + index * 31, left + 45, right - 45), boss, index);
      });
    }

    spawnEnemy(type, x, boss, index) {
      const state = this.state;
      const config = this.enemyTypes[type];
      const kind = boss ? 'boss' : config.kind;
      const scaling = Math.min(this.extraCycles, 12);
      const scaledHp = Math.round(config.hp * (this.modifiers.health || 1) * (1 + scaling * 0.12));
      const scaledDamage = Math.round(config.damage * (this.modifiers.damage || 1) * (1 + scaling * 0.06));
      const maxHp = boss ? scaledHp * 2 : scaledHp;
      const enemy = {
        id: ++this.spawnSequence, type, name: config.name, kind, color: config.color,
        secondary: config.secondary, config, phase: 1, patternIndex: 0,
        hurtbox: boss ? BOSS_HURTBOXES[type] || HUMAN_HURTBOX : null,
        pattern: config.pattern?.length ? config.pattern : ['sweep', 'charge', 'shot', 'leap'],
        x, y: state.ground, vx: 0, vy: 0, facing: direction(state.player.x - x),
        hp: maxHp, maxHp, speed: config.speed * (this.modifiers.speed || 1),
        damage: boss ? scaledDamage * BOSS_DAMAGE_MULTIPLIER : scaledDamage,
        range: config.range, windup: config.windup || (boss ? 0.65 : kind === 'shot' ? 0.68 : 0.43),
        recovery: config.recovery || (boss ? 0.9 : kind === 'shot' ? 1.68 : 1.05),
        cooldown: (boss ? 0.96 : kind === 'shot' ? 0.85 : 0.53) + index * 0.24,
        action: 'idle', actionDuration: 0, actionTime: 0, attackRange: config.range, hitFlash: 0, telegraph: null,
      };
      state.enemies.push(enemy);
      if (boss) state.boss = enemy;
      this.effect('ring', x, state.ground - 6, config.color, 0.55, boss ? 105 : 63);
      this.emit(boss ? 'boss' : 'spawn', { enemy, phase: 1 });
    }

    end(status) {
      const state = this.state;
      state.status = status;
      state.nextX = null;
      if (status === 'victory') state.score += 5000 * state.cycle;
      this.emit(status, { stage: state.stage, cycle: state.cycle, score: state.score, defeated: state.defeated });
    }
  }

  window.NeonEngine = NeonEngine;
})();
