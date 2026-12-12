(() => {
  'use strict';

  const VIEW_WIDTH = 1280;
  const FLOOR = 585;
  const GRAVITY = 2000;
  const PLAYER_EDGE = 42;
  const SKILL_COOLDOWN = 2;
  const TIME_STOP_DURATION = 0.5;
  const BOSS_TURN_DELAY = 1;
  const BOSS_TURN_DEAD_ZONE = 31;
  const FIRST_WAVE_WALK = 80;
  const SHIELD_LAYER_RATIO = 0.5;
  const UPGRADE_TYPES = ['attack', 'health', 'attackSpeed', 'dodge', 'shield'];
  const BOSS_DAMAGE_MULTIPLIER = 2;
  const BOSS_ARENA_BACK = 690;
  const BOSS_ARENA_FORWARD = 1010;
  const BOSS_PURSUIT_RANGE = 580;
  const BOSS_HURTBOXES = {
    anchorBoss: { radius: 128, height: 279 },
    bellBoss: { radius: 140, height: 238 },
    mirrorBoss: { radius: 112, height: 312 },
    sifuBoss: { radius: 116, height: 325 },
    tideBoss: { radius: 121, height: 300 },
    furnaceBoss: { radius: 136, height: 306 },
    ossuaryBoss: { radius: 145, height: 332 },
    reactorBoss: { radius: 133, height: 355 },
    trenchBoss: { radius: 151, height: 312 },
    eclipseBoss: { radius: 155, height: 362 },
    raptorBoss: { radius: 120, height: 268 },
    stagBoss: { radius: 113, height: 305 },
    mantaBoss: { radius: 155, height: 225 },
    scorpionBoss: { radius: 126, height: 237 },
    cerberusBoss: { radius: 148, height: 227 },
    mothBoss: { radius: 126, height: 290 },
    serpentBoss: { radius: 129, height: 300 },
    tortoiseBoss: { radius: 166, height: 236 },
    chronosBoss: { radius: 133, height: 322 },
    whaleBoss: { radius: 170, height: 285 },
  };
  const HUMAN_HURTBOX = { radius: 27, height: 107 };
  const FIGHTER_COMBOS = {
    ninja: [
      { id: 'quickCut', name: '掠锋', duration: 0.16, delay: 0.05, power: 1, reach: 8, push: 92, impulse: 226, height: 90 },
      { id: 'returnCut', name: '返月', duration: 0.205, delay: 0.083, power: 1.15, reach: 7, push: 105, impulse: 130, backwards: 38 },
      { id: 'risingDraw', name: '拔空', duration: 0.32, delay: 0.135, power: 1.61, reach: 29, push: 245, impulse: 302, height: 120, lift: 332, hop: 198 },
    ],
    pirate: [
      { id: 'anchorJab', name: '贯锚', duration: 0.222, delay: 0.075, power: 1, reach: 6, push: 103, impulse: 160 },
      { id: 'anchorSweep', name: '卷链', duration: 0.256, delay: 0.105, power: 1.18, reach: 11, push: 130, impulse: 112, backwards: 77, height: 107 },
      { id: 'anchorDrop', name: '断桩', duration: 0.371, delay: 0.162, power: 1.7, reach: 19, push: 294, impulse: 96, backwards: 62, lift: 325, fx: 'burst' },
    ],
    cowboy: [
      { id: 'hipFire', name: '错步快射', duration: 0.22, delay: 0.063, power: 1, reach: 0, push: 96, impulse: -20, speed: 1020 },
      { id: 'fanShot', name: '摆枪双响', duration: 0.261, delay: 0.096, power: 1.25, reach: 9, push: 106, impulse: -30, speed: 900, spread: true },
      { id: 'pierceShot', name: '贯轨', duration: 0.395, delay: 0.15, power: 1.65, reach: 56, push: 245, impulse: -64, speed: 1190, pierce: true },
    ],
    monk: [
      { id: 'straightPalm', name: '透掌', duration: 0.169, delay: 0.052, power: 1, reach: 4, push: 86, impulse: 188 },
      { id: 'elbowTurn', name: '回肘', duration: 0.218, delay: 0.079, power: 1.15, reach: -6, push: 112, impulse: 127, backwards: 40 },
      { id: 'risingFist', name: '挑山', duration: 0.313, delay: 0.135, power: 1.67, reach: 20, push: 227, impulse: 239, height: 125, lift: 348, fx: 'ring' },
    ],
    dragon: [
      { id: 'dragonJab', name: '探鳞', duration: 0.174, delay: 0.057, power: 1, reach: 6, push: 85, impulse: 210, height: 92 },
      { id: 'dragonSweep', name: '摇脊', duration: 0.235, delay: 0.098, power: 1.13, reach: 12, push: 117, impulse: 124, backwards: 85, height: 108 },
      { id: 'dragonThrust', name: '穿云', duration: 0.343, delay: 0.15, power: 1.62, reach: 74, push: 255, impulse: 391, height: 111, lift: 318 },
    ],
    mage: [
      { id: 'mageSpark', name: '烬星', duration: 0.245, delay: 0.084, power: 1, reach: 0, push: 74, impulse: 9, speed: 504, splash: 66, projectileRadius: 9 },
      { id: 'mageTwins', name: '双烛', duration: 0.295, delay: 0.105, power: 1.18, reach: 16, push: 84, impulse: -12, speed: 492, spread: true, splash: 55, projectileRadius: 8 },
      { id: 'mageNova', name: '烛冕', duration: 0.395, delay: 0.162, power: 1.56, reach: 28, push: 235, impulse: -20, speed: 446, splash: 124, projectileRadius: 16 },
    ],
    ronin: [
      { id: 'roninDraw', name: '浪切', duration: 0.178, delay: 0.058, power: 1, reach: 19, push: 94, impulse: 252, height: 90 },
      { id: 'roninSweep', name: '回湾', duration: 0.224, delay: 0.088, power: 1.16, reach: 25, push: 126, impulse: 145, backwards: 91, height: 113 },
      { id: 'roninCrescent', name: '破潮弧', duration: 0.335, delay: 0.145, power: 1.69, reach: 54, push: 287, impulse: 244, backwards: 54, height: 139, lift: 346 },
    ],
  };
  const BOSS_SIGNATURES = {
    anchorBoss: 'undertowGrasp', bellBoss: 'deadManCurve', mirrorBoss: 'reflectiveTwin',
    sifuBoss: 'weightlessSeal', tideBoss: 'kernelCollapse', furnaceBoss: 'moltenSpine',
    ossuaryBoss: 'marrowVault', reactorBoss: 'forkedBarrage', trenchBoss: 'currentSink', eclipseBoss: 'eclipseCrown',
    raptorBoss: 'thunderStoop', stagBoss: 'prismAntlers', mantaBoss: 'inversionTide',
    cerberusBoss: 'gateSprint', mothBoss: 'moonMirrors', serpentBoss: 'rootSnare',
    tortoiseBoss: 'cinderQuake', chronosBoss: 'hourHand',
    scorpionBoss: 'solarStinger', whaleBoss: 'auroraCollapse',
  };
  const SKY_BOSS_STYLES = {
    raptorBoss: { partner: 'thunderSaber', distance: 209 },
    stagBoss: { partner: 'prismaticStampede', distance: 242 },
    mantaBoss: { partner: 'mantaWake', distance: 311 },
    scorpionBoss: { partner: 'heliosPincers', distance: 206 },
    cerberusBoss: { partner: 'tripleHowl', distance: 245 },
    mothBoss: { partner: 'frostVeil', distance: 318 },
    serpentBoss: { partner: 'jadePounce', distance: 258 },
    tortoiseBoss: { partner: 'slagOrbit', distance: 229 },
    chronosBoss: { partner: 'midnight', distance: 289 },
    whaleBoss: { partner: 'whaleBore', distance: 281 },
  };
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
    undertowGrasp: {
      name: '沉潮缚索', mode: 'vortex', range: 580, width: 109, offsetTarget: -72, pull: 238, pullRadius: 240,
      detonation: 0.35, jumpHeight: 61, windup: 1.02, recovery: 1.51, power: 0.87,
    },
    deadManCurve: {
      name: '终铃回膛', mode: 'volley', range: 720, windup: 0.98, recovery: 1.64, power: 0.91,
      lanes: [{ height: 24, speed: 570, radius: 15, bounce: 1, travelRange: 2230 },
        { height: 121, speed: 730, radius: 10, delay: 0.28, returnAfter: 360, travelRange: 798 }],
    },
    reflectiveTwin: {
      name: '镜骸归轨', mode: 'volley', range: 660, width: 34, offsets: [-245, 245], crossfire: true,
      windup: 1.02, recovery: 1.55, power: 0.87,
      lanes: [{ height: 22, speed: 520, radius: 13, returnAfter: 305, travelRange: 683 },
        { height: 124, speed: 590, radius: 13, delay: 0.18, returnAfter: 297, travelRange: 652 }],
    },
    weightlessSeal: {
      name: '倒悬震印', mode: 'columns', range: 565, width: 117, detonation: 0.30, launch: 435,
      windup: 0.99, recovery: 1.45, power: 0.88,
    },
    kernelCollapse: {
      name: '碎核四锁', mode: 'columns', range: 630, width: 81, offsets: [-305, -108, 92, 282], stagger: 0.19,
      jumpHeights: [58, Infinity, 58, Infinity], windup: 1.13, recovery: 1.61, power: 0.87,
    },
    moltenSpine: {
      name: '断炉火脊', mode: 'columns', range: 560, width: 58, offsets: [55, 196, 337, 478], directional: true,
      bossAnchor: true, stagger: 0.16, jumpHeight: 55, windup: 0.94, recovery: 1.57, power: 0.82,
    },
    marrowVault: {
      name: '骨冕飞城', mode: 'slam', range: 610, width: 72, offsets: [0, -155, 155], stagger: 0.17,
      detonation: 0.63, arcHeight: 194, jumpHeight: 64, windup: 1.01, recovery: 1.52, power: 0.9,
    },
    forkedBarrage: {
      name: '逆相雷叉', mode: 'volley', range: 675, windup: 1.06, recovery: 1.68, power: 0.89,
      lanes: [{ height: 54, speed: 745, radius: 12 }, { height: 125, speed: 618, radius: 13, bounce: 1, travelRange: 2380 },
        { height: 22, speed: 635, radius: 13, delay: 0.41 }],
    },
    currentSink: {
      name: '倒灌潜潮', mode: 'columns', range: 580, width: 104, offsetTarget: 126, detonation: 0.25, drift: -330,
      activeTime: 1.06, jumpHeight: 59, windup: 0.98, recovery: 1.60, power: 0.88,
    },
    eclipseCrown: {
      name: '冠蚀扩域', mode: 'columns', range: 615, width: 89, offsetTarget: 26, detonation: 0.32, growth: 117,
      activeTime: 0.76, windup: 1.18, recovery: 1.67, power: 0.92,
    },
    gateSprint: {
      name: '巡轨奔袭', mode: 'rush', range: 665, width: 78, travel: 630, jumpHeight: 61, arcHeight: 26,
      route: [.85,.52,.18], zoneDelay: .65, stagger: .23, zoneWidth: 56,
      detonation: .69, windup: 1.04, recovery: 1.66, power: 1.06,
    },
    tripleHowl: {
      name: '三重啸波', mode: 'volley', range: 800, windup: .95, recovery: 1.79, power: .94,
      lanes: [{height: 128, speed: 642, radius: 14}, {height: 30, speed: 580, radius: 18, delay: .26},
        {height: 98, speed: 544, radius: 12, delay: .66, lift: 55}],
    },
    moonMirrors: {
      name: '双月对映', mode: 'volley', range: 690, width: 25, offsets: [-286,286], crossfire: true,
      windup: 1.12, recovery: 1.78, power: .93,
      lanes: [{emitter: 0, height: 29, speed: 520, radius: 14, travelRange: 677},
        {emitter: 1, height: 137, speed: 540, radius: 11, delay: .22, travelRange: 700},
        {emitter: 1, height: 45, speed: 592, radius: 13, delay: .59, returnAfter: 398, travelRange: 806}],
    },
    frostVeil: {
      name: '落霜帷幕', mode: 'columns', range: 680, width: 45, offsets: [0,-188,188,-334,334],
      growth: 48, stagger: .19, activeTime: .53, jumpHeights: [62,Infinity,Infinity,74,74],
      windup: 1.08, recovery: 1.76, power: 1.02,
    },
    rootSnare: {
      name: '缠根锁日', mode: 'vortex', range: 610, width: 61, offsets: [-228,228,0],
      pull: 175, pullRadius: 302, detonation: .3, stagger: .24, drifts: [172,-172,0], relativeDrift: false,
      activeTime: .8, jumpHeights: [60,60,83], launch: 417, windup: 1.12, recovery: 1.81, power: 1.03,
    },
    jadePounce: {
      name: '青虺破云', mode: 'slam', range: 621, width: 85, offsets: [0,-196], directional: true,
      destinationShift: 93, stagger: .32, detonation: .71, arcHeight: 223, jumpHeight: 64,
      followup: 'tripleHowl', followupDelay: .45, windup: 1.13, recovery: 1.95, power: 1.09,
    },
    cinderQuake: {
      name: '熔轨地鸣', mode: 'slam', range: 565, width: 76, offsets: [0,176,-176,345,-345],
      stagger: .18, detonation: .58, jumpHeight: 68, arcHeight: 66, windup: 1.18, recovery: 1.94, power: 1.13,
    },
    slagOrbit: {
      name: '火轮回返', mode: 'volley', range: 885, windup: 1.04, recovery: 1.76, power: .96,
      lanes: [{height: 27, speed: 556, radius: 17, returnAfter: 461, travelRange: 978},
        {height: 136, speed: 630, radius: 14, delay: .42, bounce: 1, travelRange: 1500}],
    },
    hourHand: {
      name: '逆行时针', mode: 'beam', range: 815, width: 14, windup: 1.1, recovery: 1.76, power: 1.09,
      beams: [{start: 460,end: 815,height: 32,delay: .09},{start: 205,end: 470,height: 131,delay: .36},
        {start: 0,end: 222,height: 28,delay: .6},{start: 0,end: 815,height: 136,delay: 1.04}],
    },
    midnight: {
      name: '零时归环', mode: 'columns', range: 735, width: 54, offsets: [-338,338,-166,166,0],
      stagger: .22, growth: 46, drifts: [74,-74,32,-32,0], relativeDrift: false, activeTime: .64,
      jumpHeights: [Infinity,Infinity,65,65,79], windup: 1.17, recovery: 1.98, power: 1.08,
    },
    thunderStoop: {
      name: '雷翼覆冲', mode: 'slam', range: 625, width: 96, offsets: [0, -159], directional: true,
      destinationShift: 164, stagger: 0.31, detonation: 0.74, arcHeight: 236, jumpHeight: 67,
      followup: 'thunderSaber', followupDelay: 0.24, windup: 0.98, recovery: 1.59, power: 1.1,
    },
    thunderSaber: {
      name: '落雷回刃', mode: 'volley', range: 690, windup: 0.88, recovery: 1.62, power: 0.99,
      lanes: [{ height: 23, speed: 620, radius: 15 }, { height: 123, speed: 740, radius: 12, delay: 0.24 }],
    },
    prismAntlers: {
      name: '虹棱折返', mode: 'volley', range: 620, width: 29, offsets: [-241, 241], crossfire: true,
      windup: 0.98, recovery: 1.65, power: 0.96,
      lanes: [{ emitter: 0, height: 64, speed: 650, lift: 52, radius: 10, travelRange: 720 },
        { emitter: 0, height: 64, speed: 610, lift: -144, radius: 9, travelRange: 695 },
        { emitter: 1, height: 83, speed: 585, lift: 64, radius: 12, delay: 0.28, travelRange: 620 },
        { emitter: 1, height: 83, speed: 594, lift: -78, radius: 10, delay: 0.28, returnAfter: 351, travelRange: 780 }],
    },
    prismaticStampede: {
      name: '踏霞碎阵', mode: 'rush', range: 610, width: 88, travel: 594, jumpHeight: 63, arcHeight: 37,
      route: [0.22, 0.48, 0.73, 0.95], zoneDelay: 0.55, stagger: 0.18, zoneWidth: 45,
      detonation: 0.72, windup: 0.98, recovery: 1.61, power: 1.1,
    },
    inversionTide: {
      name: '倒悬裂云潮', mode: 'vortex', range: 600, width: 83, offsets: [0, 220], directional: true,
      offsetTarget: 58, pull: 208, pullRadius: 259, detonation: 0.28, stagger: 0.28,
      drifts: [-233, 116], activeTime: 0.96, jumpHeights: [63, 82], launch: 425,
      windup: 1.02, recovery: 1.72, power: 1.06,
    },
    mantaWake: {
      name: '逆潮长幕', mode: 'volley', range: 868, windup: 0.97, recovery: 1.68, power: 1.04,
      lanes: [{ height: 24, speed: 545, radius: 19, pull: 96 }, { height: 132, speed: 660, radius: 18, delay: 0.33 },
        { height: 32, speed: 490, radius: 13, delay: 0.49, side: -1 }],
    },
    solarStinger: {
      name: '日冕尾针', mode: 'beam', range: 718, width: 13,
      beams: [{ start: 0, end: 251, height: 32, delay: 0.12 }, { start: 231, end: 509, height: 135, delay: 0.34 },
        { start: 493, end: 718, height: 27, delay: 0.61 }],
      windup: 1.06, recovery: 1.72, power: 1.16,
    },
    heliosPincers: {
      name: '焚星合螯', mode: 'slam', range: 550, width: 86, offsets: [-112, 112], stagger: 0.21,
      offsetTarget: 62, detonation: 0.53, arcHeight: 28, jumpHeight: 70, windup: 0.91, recovery: 1.54, power: 1.1,
    },
    auroraCollapse: {
      name: '坠星吞光', mode: 'columns', range: 670, width: 58, offsets: [-318, -110, 124, 332], stagger: 0.24,
      offsetTarget: 27, growth: 72, drifts: [84, 9, -8, -74], relativeDrift: false,
      activeTime: 0.83, jumpHeights: [Infinity, 59, 63, Infinity],
      windup: 1.08, recovery: 1.86, power: 1.08,
    },
    whaleBore: {
      name: '极昼涌波', mode: 'volley', range: 822, windup: 1.04, recovery: 1.72, power: 0.98,
      lanes: [{ height: 27, speed: 515, radius: 21 }, { height: 140, speed: 648, radius: 17, delay: 0.35 },
        { height: 21, speed: 555, radius: 15, delay: 0.51, side: -1, returnAfter: 435, travelRange: 930 }],
    },
  };

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const direction = (distance, fallback = 1) => Math.sign(distance) || fallback;
  const alive = (actor) => actor.hp > 0;
  function normalizeCycle(cycle) {
    const value = Number(cycle);
    return Number.isFinite(value) ? clamp(Math.floor(value), 1, Number.MAX_SAFE_INTEGER) : 1;
  }

  class NeonEngine {
    constructor({ levels, fighters, enemyTypes, cycles = [], bossRushCount = 10, bossScale = 1.08, onEvent = () => {} }) {
      this.levels = levels;
      this.fighters = fighters;
      this.enemyTypes = enemyTypes;
      this.cycles = cycles;
      this.bossRushCount = clamp(Math.floor(bossRushCount), 1, levels.length);
      this.bossScale = Number.isFinite(bossScale) && bossScale > 0 ? bossScale : 1.08;
      this.onEvent = onEvent;
      this.state = null;
    }

    reset(fighterId, cycle = 1, stage = 0, { bossRush = false, developerMode = false, upgrades = {}, shieldState } = {}) {
      const fighter = this.fighters.find((entry) => entry.id === fighterId) || this.fighters[0];
      const player = {
        fighter, name: fighter.name, kind: fighter.id, color: fighter.color,
        x: 222, y: FLOOR, vx: 0, vy: 0, facing: 1,
        energy: 54, maxEnergy: 100,
        action: 'idle', actionTime: 0, actionDuration: 0, hitFlash: 0,
        invulnerable: 0, parryWindow: 0, dashCooldown: 0, skillCooldown: 0,
        comboStep: 0, comboExpires: 0, jumpBuffer: 0, attackBuffer: 0,
        strike: null, comboMove: null, actionOrigin: null, actionPattern: null,
      };
      this.setPlayerUpgrades(player, upgrades, shieldState);
      player.hp = player.maxHp;
      const stageCount = bossRush ? this.bossRushCount : this.levels.length;
      this.state = {
        player, cycle: bossRush ? 1 : normalizeCycle(cycle), bossRush: Boolean(bossRush), stage: 0, status: 'playing',
        developerMode: Boolean(developerMode), stageCount,
        score: 0, combo: 0, bestCombo: 0, comboTimer: 0, time: 0, defeated: 0,
      };
      this.loadStage(clamp(Math.floor(stage), 0, stageCount - 1));
      return this.state;
    }

    setPlayerUpgrades(player, upgrades, shieldState) {
      player.upgrades = Object.fromEntries(UPGRADE_TYPES.map((type) => {
        const value = Number(upgrades?.[type]);
        const count = Number.isFinite(value) ? clamp(Math.floor(value), 0, Number.MAX_SAFE_INTEGER) : 0;
        return [type, count];
      }));
      const { attack, health, attackSpeed, dodge, shield } = player.upgrades;
      player.maxHp = player.fighter.stats.hp * (1 + health * 0.1);
      player.attackPower = 1 + attack * 0.1;
      player.attackRate = 1 + attackSpeed * 0.1;
      player.dodgeDistance = 1 + dodge * 0.2;
      const savedLayers = Number(shieldState?.layers);
      const savedRatio = Number(shieldState?.ratio);
      let layers = Number.isFinite(savedLayers) ? clamp(Math.floor(savedLayers), 0, shield) : 0;
      let ratio = Number.isFinite(savedRatio) ? clamp(savedRatio, 0, SHIELD_LAYER_RATIO) : SHIELD_LAYER_RATIO;
      if (layers > 0 && ratio === 0) {
        layers -= 1;
        ratio = SHIELD_LAYER_RATIO;
      }
      player.shieldLayers = layers;
      player.maxShield = layers > 0 ? player.maxHp * SHIELD_LAYER_RATIO : 0;
      player.shield = layers > 0 ? player.maxHp * ratio : 0;
    }

    loadStage(stage) {
      const state = this.state;
      const level = this.levels[stage];
      const cycleIndex = Math.min(state.cycle - 1, this.cycles.length - 1);
      this.modifiers = this.cycles[cycleIndex] || {};
      const extraCycles = Math.max(0, state.cycle - Math.max(1, this.cycles.length));
      const difficulty = {
        health: (this.modifiers.health || 1) * (1 + extraCycles * 0.12),
        damage: (this.modifiers.damage || 1) * (1 + extraCycles * 0.10),
        speed: (this.modifiers.speed || 1) * (1 + extraCycles * 0.016),
      };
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
      this.firstWaveTrigger = entryX + FIRST_WAVE_WALK;
      const camera = state.bossRush ? clamp(entryX - VIEW_WIDTH * 0.42, 0, width - VIEW_WIDTH) : 0;
      Object.assign(state, {
        level, stage, status: 'playing', wave: 0, camera, ground: FLOOR, difficulty,
        width, enemies: [],
        projectiles: [], effects: [], hazards: [], pickups: [], boss: null, arena: null,
        nextX: this.waves[0]?.x ?? (level.boss ? this.bossX : null), shake: 0, combo: 0, comboTimer: 0,
        totalWaves: this.waves.length + Number(Boolean(level.boss)),
        stageTime: 0, timeStopRemaining: 0, timeStopDuration: TIME_STOP_DURATION,
      });
      Object.assign(state.player, {
        x: entryX, y: FLOOR, vx: 0, vy: 0, facing: 1, action: 'idle', actionTime: 0,
        actionDuration: 0, hitFlash: 0, strike: null, invulnerable: 0, parryWindow: 0,
        comboStep: 0, comboExpires: 0, dashCooldown: 0, jumpBuffer: 0, attackBuffer: 0,
        comboMove: null, actionOrigin: null, actionPattern: null,
      });
      this.emit('stage', { stage, level });
      this.updateEncounter(0);
    }

    advance(options) {
      const state = this.state;
      if (!state || state.status !== 'clear' || state.stage + 1 >= state.stageCount) return false;
      const player = state.player;
      if (options) {
        const remainingShield = { layers: player.shieldLayers, ratio: player.shield / player.maxHp };
        this.setPlayerUpgrades(player, options.upgrades ?? player.upgrades, options.shieldState ?? remainingShield);
      }
      player.hp = player.maxHp;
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
      if (state.timeStopRemaining > 0) {
        const frozenTime = Math.min(dt, state.timeStopRemaining);
        this.advanceTimeStop(frozenTime);
        dt -= frozenTime;
        if (dt <= 1e-9) return;
        input = {};
      }
      state.time += dt;
      state.stageTime += dt;
      state.shake = Math.max(0, state.shake - dt * 30);
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;

      this.updatePlayer(dt, input);
      if (state.timeStopRemaining > 0) return;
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

    advanceTimeStop(dt) {
      const state = this.state;
      state.timeStopRemaining = Math.max(0, state.timeStopRemaining - dt);
      if (state.timeStopRemaining < 1e-9) state.timeStopRemaining = 0;
      state.shake = Math.max(0, state.shake - dt * 30);
      state.player.actionTime = Math.max(0, state.player.actionTime - dt);
      state.player.invulnerable = Math.max(0, state.player.invulnerable - dt);
      this.resolveReadyStrike();
      this.updateEffects(dt);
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
      if (actor.kind === 'boss' && duration > 0) {
        actor.turnDirection = 0;
        actor.turnTime = 0;
      }
      if (name !== 'attack' && actor === this.state.player) {
        actor.comboMove = null;
        if (name !== 'skill' && name !== 'ultimate') {
          actor.actionOrigin = null;
          actor.actionPattern = null;
        }
      }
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

      this.resolveReadyStrike();

      const free = player.actionTime <= 0;
      const canCancel = player.action === 'attack' && !player.strike;
      const chainWindow = canCancel && player.comboStep < 3 && player.actionTime <= 0.039 / player.attackRate;
      const grounded = player.y >= state.ground;
      if (input.ultimate && player.energy >= player.maxEnergy && player.action !== 'ultimate') {
        this.startSkill(true, movement);
        return;
      } else if (input.dash && player.dashCooldown === 0 && (free || canCancel)) {
        player.facing = movement || player.facing;
        player.vx = 820 * player.facing * player.dodgeDistance;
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
      } else if ((free || chainWindow) && player.attackBuffer > 0 && !input.guard) {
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

    resolveReadyStrike() {
      const { player } = this.state;
      const strike = player.strike;
      if (!strike || player.actionTime > strike.hitAt) return;
      player.strike = null;
      this.resolveStrike(strike);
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
      const { id, stats } = player.fighter;
      const combo = FIGHTER_COMBOS[id] ?? FIGHTER_COMBOS.ninja;
      player.comboStep = player.comboExpires > 0 ? player.comboStep % combo.length + 1 : 1;
      player.comboExpires = 0.67;
      player.attackBuffer = 0;
      const move = combo[player.comboStep - 1];
      const duration = move.duration / player.attackRate;
      const delay = move.delay / player.attackRate;
      const firearm = Boolean(move.speed);
      const finisher = player.comboStep === combo.length;
      player.comboMove = { ...move, duration, delay, step: player.comboStep };
      player.actionOrigin = { x: player.x, y: player.y, facing: player.facing };
      player.actionPattern = move.id;
      player.vx = player.facing * move.impulse;
      this.action(player, 'attack', duration);
      player.strike = {
        type: firearm ? 'projectile' : 'melee', color: player.color,
        damage: Math.round(stats.damage * move.power * player.attackPower), range: stats.range + move.reach,
        hitAt: duration - delay, push: move.push, heavy: finisher, basic: firearm,
        moveId: move.id, comboStep: player.comboStep, sourceAction: 'attack',
        speed: move.speed, pierce: move.pierce, spread: move.spread, backwards: move.backwards,
        splash: move.splash, projectileRadius: move.projectileRadius,
        height: move.height, knockup: move.lift, hop: move.hop, fx: move.fx,
      };
      this.emit('attack', { source: player, comboStep: player.comboStep, move: player.comboMove, moveId: move.id, ranged: firearm });
    }

    startSkill(ultimate, movement) {
      const player = this.state.player;
      const ability = ultimate ? player.fighter.ultimate : player.fighter.skill;
      const duration = (ultimate ? 0.67 : 0.41) / player.attackRate;
      const delay = (ultimate ? 0.25 : 0.11) / player.attackRate;
      const color = ultimate ? player.fighter.secondary : player.color;
      player.energy -= ultimate ? player.maxEnergy : ability.cost;
      if (ultimate) this.state.timeStopRemaining = TIME_STOP_DURATION;
      else player.skillCooldown = SKILL_COOLDOWN;
      player.facing = movement || player.facing;
      player.attackBuffer = 0;
      player.parryWindow = 0;
      player.vx = ability.type === 'lunge' ? player.facing * (ultimate ? 990 : 750) : 0;
      player.invulnerable = ultimate ? duration + 0.12 : ability.type === 'lunge' ? 0.32 : 0.12;
      const sourceAction = ultimate ? 'ultimate' : 'skill';
      player.actionOrigin = { x: player.x, y: player.y, facing: player.facing };
      player.actionPattern = ability.type;
      this.action(player, sourceAction, duration);
      player.strike = {
        type: ability.type, color, damage: Math.round(ability.power * player.attackPower), range: ability.range,
        hitAt: duration - delay, push: ultimate ? 365 : 228,
        heavy: true, ultimate, origin: player.x, sourceAction, ability,
        speed: ability.speed, splash: ability.splash, pierce: ability.pierce,
        projectileRadius: ability.projectileRadius,
      };
      this.effect(ultimate ? 'burst' : 'ring', player.x, player.y - 48, color,
        duration, ultimate ? 126 : 48, {
          facing: player.facing, fighterId: player.fighter.id, sourceAction, abilityType: ability.type, ultimate, castStage: 'charge',
        });
      this.emit(sourceAction, { source: player, ability });
    }

    resolveStrike(strike) {
      const state = this.state;
      const player = state.player;
      if (!alive(player)) return;
      const centerY = player.y - 48;
      const metadata = {
        fighterId: player.fighter.id, moveId: strike.moveId, comboStep: strike.comboStep,
        sourceAction: strike.sourceAction, abilityType: strike.ability?.type, ultimate: Boolean(strike.ultimate), origin: player.actionOrigin,
      };
      if (strike.hop && player.y >= state.ground) player.vy = -strike.hop;
      if (strike.type === 'projectile') {
        const speed = strike.speed ?? (strike.ultimate ? 1120 : 920);
        const muzzle = player.x + player.facing * (strike.basic ? 18 : 39);
        const spreads = strike.spread ? [-65, 65] : [0];
        spreads.forEach((lift, index) => {
          const damage = index ? Math.floor(strike.damage / spreads.length) : Math.ceil(strike.damage / spreads.length);
          this.addProjectile(muzzle, centerY + lift * 0.085, player.facing * speed, lift, {
            damage, color: strike.color, range: strike.range, radius: strike.projectileRadius ?? (strike.ultimate ? 28 : strike.basic ? 6 : 10),
            pierce: Boolean(strike.pierce ?? strike.ultimate), push: strike.push, heavy: strike.heavy, splash: strike.splash,
            knockup: strike.knockup, ranged: true, energyGain: (strike.heavy ? 8 : 6) / spreads.length, ...metadata,
          });
        });
        this.effect('burst', muzzle, centerY, strike.color, 0.24, strike.ultimate ? 90 : strike.basic ? 28 : 43, metadata);
      } else {
        const radial = strike.type === 'burst' || (strike.ultimate && strike.type === 'sweep');
        let backwards = strike.backwards ?? (radial ? strike.range : strike.type === 'sweep' ? strike.range * 0.6 : 19);
        if (strike.type === 'lunge') backwards += Math.abs(player.x - strike.origin);
        this.effect(strike.fx ?? (radial ? 'burst' : 'slash'), player.x, centerY, strike.color,
          strike.ultimate ? 0.42 : 0.24, strike.range, { facing: player.facing, ...metadata });
        for (const enemy of state.enemies) {
          const offset = (enemy.x - player.x) * player.facing;
          const heightReach = strike.height ?? (radial ? 140 : strike.type === 'sweep' ? 115 : 85);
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
      const boss = enemy.kind === 'boss';
      const deflecting = !state.developerMode && enemy.kind === 'guard' && enemy.action === 'guard' && facing !== enemy.facing && !strike.heavy;
      const damage = state.developerMode ? enemy.hp : deflecting ? Math.max(1, Math.round(amount * 0.3)) : amount;
      enemy.hp = Math.max(0, enemy.hp - damage);
      enemy.hitFlash = enemy.hitFlashDuration;
      if (boss) {
        this.trackBossPressure(enemy, 0, true);
      } else if (enemy.y >= state.ground - 50) {
        const lift = strike.knockup ?? (strike.heavy ? 302 : 245);
        const strength = deflecting ? 0.6 : enemy.y < state.ground - 8 ? 0.78 : 1;
        enemy.vy = Math.min(enemy.vy, -lift * strength);
      }
      state.combo += 1;
      state.comboTimer = 2.15;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      state.score += damage * (6 + Math.min(6, Math.floor(state.combo / 3)));
      const recovery = strike.heavy ? 0.32 : 0.21;
      if (!deflecting) {
        if (!boss || strike.ultimate) {
          enemy.vx = facing * (strike.push || 110) * (boss ? 0.24 : 1);
          enemy.telegraph = null;
          this.action(enemy, 'hurt', recovery);
          enemy.cooldown = Math.max(enemy.cooldown, recovery + 0.18);
        }
      }
      if (!strike.ultimate && (alive(enemy) || boss)) {
        player.energy = Math.min(player.maxEnergy, player.energy + (strike.energyGain ?? (strike.heavy ? 8 : 6)));
      }
      state.shake = Math.max(state.shake, strike.heavy ? 9.5 : 4.4);
      this.impact(enemy.x, enemy.y - 53, strike.color || player.color, deflecting ? 4 : strike.heavy ? 13 : 8, facing);
      this.effect('text', enemy.x + facing * 7, enemy.y - 106, deflecting ? '#b7c6df' : '#fff2fc', 0.64, 19, { text: String(damage), vy: -50 });
      this.emit('hit', {
        source: player, target: enemy, amount: damage, blocked: deflecting, heavy: Boolean(strike.heavy),
        enemyKind: enemy.kind, attackKind: strike.pattern || strike.type || (strike.ranged ? 'projectile' : 'melee'), ranged: Boolean(strike.ranged),
        moveId: strike.moveId, airborne: !boss && enemy.vy < 0,
      });
      if (enemy.hp === 0) {
        this.lastEnemyX = enemy.x;
        enemy.telegraph = null;
        enemy.vx = facing * 160;
        this.action(enemy, 'death', 0.48);
        state.defeated += 1;
        state.score += boss ? 2500 : 250;
        this.effect('burst', enemy.x, enemy.y - 53, enemy.color, 0.5, boss ? 155 : 67);
        this.emit('kill', { source: player, target: enemy });
      } else if (boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.48) {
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
      if (state.developerMode) return 'evaded';
      const blocked = frontal && player.action === 'guard';
      const damage = Math.max(1, Math.round(amount * (blocked ? 0.24 : 1)));
      const shieldActive = player.shieldLayers > 0;
      const shieldDamage = shieldActive ? Math.min(player.shield, damage) : 0;
      const hpDamage = shieldActive ? 0 : damage;
      player.shield -= shieldDamage;
      player.hp = Math.max(0, player.hp - hpDamage);
      const shieldBroken = shieldActive && player.shield <= 1e-9;
      if (shieldBroken) {
        player.shieldLayers -= 1;
        if (player.shieldLayers === 0) player.maxShield = 0;
        player.shield = player.maxShield;
      }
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
      if (shieldDamage > 0) this.effect('ring', player.x, player.y - 56, '#f4faff', 0.31, shieldBroken ? 105 : 79);
      this.impact(player.x, player.y - 52, blocked ? player.color : '#ff467c', 9, -player.facing);
      this.emit(blocked ? 'guard' : 'damage', {
        source, target: player, amount: damage, enemyKind: source?.kind, attackKind, ranged, hpDamage, shieldDamage, shieldBroken,
      });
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
      if (boss) {
        enemy.counterLock = Math.max(0, enemy.counterLock - dt);
        this.trackBossPressure(enemy, dt);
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
          const offset = (player.x - enemy.x) * enemy.facing;
          const inRange = boss ? offset >= -24 && offset < reach : Math.abs(offset) < reach;
          if (inRange && Math.abs(player.y - enemy.y) < 85) {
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
      const aimReady = !boss || this.updateBossFacing(enemy, distance, dt);
      if (boss && this.tryBossRetreat(enemy, facing, left, right)) return;
      if (boss && gap > (enemy.pursuing ? BOSS_PURSUIT_RANGE - 140 : BOSS_PURSUIT_RANGE)) {
        enemy.pursuing = true;
        enemy.charge = false;
        enemy.vx = facing * Math.max(405, enemy.speed * 1.8);
        this.action(enemy, 'run');
        this.moveActor(enemy, dt, left, right);
        return;
      }
      enemy.pursuing = false;
      const counter = Boolean(enemy.counterQueued);
      const pattern = counter ? enemy.signature : this.enemyPattern(enemy);
      const move = BOSS_MOVES[pattern];
      const reach = move?.range ?? (pattern === 'shot' ? Math.max(enemy.range, 480) : enemy.range);
      const startRange = pattern === 'charge' ? Math.max(reach, 395) : pattern === 'leap' ? Math.max(reach, 265) : reach;
      const skySpacing = enemy.skyStyle?.distance;
      if (!boss) enemy.facing = facing;
      enemy.charge = false;
      if (aimReady && gap <= startRange && enemy.cooldown === 0 && (pattern !== 'sweep' || Math.abs(player.y - enemy.y) < 107)) {
        const pace = boss ? (enemy.phase === 2 ? 1.06 : 1.2) : 1;
        const duration = (move?.windup ?? enemy.windup) * pace;
        const warningRange = pattern === 'charge' ? startRange : pattern === 'leap' ? startRange : reach;
        enemy.telegraph = move ? this.prepareBossTell(enemy, move, pattern, duration) : { kind: pattern, range: warningRange, duration, facing: enemy.facing };
        if (counter) {
          enemy.telegraph.counter = true;
          enemy.counterQueued = false;
        }
        enemy.vx = 0;
        this.action(enemy, 'windup', duration);
        return;
      }

      const spaceBehind = facing > 0 ? enemy.x - left : right - enemy.x;
      if (skySpacing && enemy.cooldown > 0.46 && gap < skySpacing * 0.69 && spaceBehind > 48) {
        enemy.vx = -facing * enemy.speed * (enemy.phase === 2 ? 0.92 : 0.76);
      } else if (enemy.kind === 'shot' && gap < Math.min(204, reach * 0.52)) {
        enemy.vx = -facing * enemy.speed * 0.85;
      } else if (gap > Math.max(49, Math.min(startRange * 0.83, skySpacing ?? (enemy.kind === 'shot' ? 390 : 116)))) {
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

    updateBossFacing(enemy, distance, dt) {
      const target = Math.abs(distance) > BOSS_TURN_DEAD_ZONE ? direction(distance) : enemy.facing;
      if (target === enemy.facing) {
        enemy.turnDirection = 0;
        enemy.turnTime = 0;
        return true;
      }
      if (target !== enemy.turnDirection) {
        enemy.turnDirection = target;
        enemy.turnTime = 0;
      }
      enemy.turnTime += dt;
      if (enemy.turnTime + 1e-9 < BOSS_TURN_DELAY) return false;
      enemy.facing = target;
      enemy.turnDirection = 0;
      enemy.turnTime = 0;
      return true;
    }

    trackBossPressure(enemy, dt, hit = false) {
      const { player, ground } = this.state;
      const pressure = enemy.pressure;
      const near = Math.abs(player.x - enemy.x) <= enemy.hurtbox.radius + 126;
      if (!near || player.y < ground - 105 || Math.abs(player.x - pressure.x) > 53) {
        pressure.x = player.x;
        pressure.time = 0;
        pressure.hits = 0;
        return;
      }
      pressure.time += dt;
      if (hit) pressure.hits += 1;
    }

    tryBossRetreat(enemy, facing, left, right) {
      const { player } = this.state;
      const { pressure } = enemy;
      if (!enemy.signature || enemy.counterQueued || enemy.counterLock > 0 || enemy.cooldown > 0.44) return false;
      if (pressure.time < (enemy.skyStyle ? 2.16 : 2.5) && pressure.hits < 4) return false;
      const away = clamp(enemy.x - facing * 162, left, right);
      const destination = Math.abs(away - enemy.x) >= 66 ? away : clamp(enemy.x + facing * 109, left, right);
      const duration = 0.32;
      enemy.counterQueued = true;
      enemy.counterLock = enemy.skyStyle ? 5.4 : 5.75;
      pressure.time = 0;
      pressure.hits = 0;
      pressure.x = player.x;
      enemy.vx = (destination - enemy.x) / duration;
      enemy.vy = -255;
      this.action(enemy, 'retreat', duration);
      this.effect('trail', enemy.x, enemy.y - 64, enemy.secondary || enemy.color, 0.44, 128, {
        facing: direction(enemy.vx), pattern: enemy.signature,
      });
      this.emit('bossCounter', { source: enemy, enemy, attackKind: enemy.signature, destination });
      return true;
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
      const left = arena?.left ?? PLAYER_EDGE;
      const right = arena?.right ?? width - PLAYER_EDGE;
      const offsets = move.offsets || (spacing ? [-spacing, 0, spacing] : [0]);
      const margin = Math.max(...offsets.map(Math.abs)) + 24;
      const facing = enemy.facing;
      const predict = kind === 'laserGrid' ? clamp(player.vx * 0.26, -85, 85) : 0;
      const lockX = player.x + predict + (move.offsetTarget || 0) * facing;
      const center = clamp(lockX, (arena?.left ?? 32) + margin, (arena?.right ?? width - 32) - margin);
      const beam = mode === 'beam';
      const path = mode === 'rush' || mode === 'phaseBlink' || beam;
      const bossCentered = path || (mode === 'volley' && !move.crossfire) || kind === 'gravityPalm' || move.bossAnchor;
      const bounds = this.enemyBounds(enemy);
      const aim = mode === 'rush' ? enemy.x + facing * move.travel : center + facing * (move.destinationShift || 0);
      const destination = beam ? clamp(enemy.x + facing * move.range, left, right)
        : path || mode === 'slam' ? clamp(aim, bounds.left, bounds.right) : undefined;
      const x = bossCentered ? enemy.x : destination ?? center;
      let targets = path ? [destination] : offsets.map((offset) => x + offset * (move.directional ? facing : 1));
      if (move.route) targets = move.route.map((fraction) => x + (destination - x) * fraction);
      if (move.bossAnchor || mode === 'slam') {
        targets = [...new Set(targets.map((target) => clamp(target, left + 18, right - 18)))];
      }
      const beams = move.beams?.map(({ start, end, height, delay }) => ({
        from: clamp(x + facing * start, left, right), to: clamp(x + facing * end, left, right),
        y: this.state.ground - height, delay,
      })).filter(({ from, to }) => Math.abs(to - from) > 4);
      const aftermath = BOSS_MOVES[move.followup];
      const followup = aftermath ? {
        kind: move.followup, origin: destination, facing: direction(lockX - destination, -facing),
        delay: move.detonation + move.followupDelay,
        range: aftermath.range, lanes: aftermath.lanes, cancelOnInterrupt: true,
      } : undefined;
      return {
        kind, range: move.range, duration, x, width: move.width || 0, targets,
        name: move.name, color: enemy.color, facing, playerFacing: player.facing, destination, lanes: move.lanes,
        beamY: beams?.[0]?.y, beams, followup, zoneWidth: move.zoneWidth, jumpHeights: move.jumpHeights,
      };
    }

    applyGravityPull(enemy, dt) {
      const { player, arena, width } = this.state;
      const { x, duration, kind } = enemy.telegraph;
      const move = BOSS_MOVES[kind];
      if (this.state.developerMode || player.invulnerable > 0 || enemy.actionTime > duration * 0.65) return;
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
      enemy.facing = tell.facing ?? enemy.facing;
      if (!tell.counter) enemy.patternIndex += 1;
      enemy.attackKind = kind;
      const pace = enemy.skyStyle ? (enemy.phase === 2 ? 1.16 : 1.36) : boss ? (enemy.phase === 2 ? 1.45 : 1.65) : 1;
      enemy.cooldown = (move?.recovery ?? enemy.recovery) * pace;
      enemy.vx = 0;
      const ranged = kind === 'shot' || Boolean(move && move.mode !== 'rush'
        && (move.detonation || ['volley', 'columns', 'ground', 'beam'].includes(move.mode)));
      this.emit('enemyAttack', { source: enemy, attackKind: kind, enemyKind: enemy.kind, ranged, telegraph: tell, counter: Boolean(tell.counter) });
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

      if (move.mode === 'beam') {
        this.performBossBeam(enemy, move, tell, damage);
        return;
      }

      if (move.mode === 'slam' || move.mode === 'rush') {
        const release = Math.max(move.detonation + 0.22, (tell.followup?.delay ?? 0) + 0.26);
        this.action(enemy, 'attack', release);
        enemy.arc = {
          from: enemy.x, to: tell.destination, duration: move.detonation, elapsed: 0,
          height: move.arcHeight ?? (move.mode === 'rush' ? 0 : 153),
        };
        if (tell.followup) {
          const aftermath = BOSS_MOVES[tell.followup.kind];
          const followupDamage = Math.round(enemy.damage / BOSS_DAMAGE_MULTIPLIER * aftermath.power) * BOSS_DAMAGE_MULTIPLIER;
          this.fireBossVolley(enemy, aftermath, tell.followup, followupDamage);
        }
        if (move.mode === 'rush') {
          enemy.arc.contact = { damage, width: move.width, jumpHeight: move.jumpHeight };
          if (move.route) this.queueBossHazards(enemy, move, tell, Math.round(damage * 0.84));
          this.effect('trail', enemy.x, ground - 54, enemy.color, move.detonation, 130, extra);
          return;
        }
      }
      if (move.stagger || move.detonation) {
        this.queueBossHazards(enemy, move, tell, damage);
        return;
      }

      if (move.mode === 'blink') {
        const { left, right } = this.enemyBounds(enemy);
        const behind = x - tell.playerFacing * 104;
        const destination = behind >= left && behind <= right ? behind : x + tell.playerFacing * 104;
        this.effect('trail', enemy.x, ground - 88, enemy.secondary || enemy.color, 0.43, 145, extra);
        enemy.x = clamp(destination, left, right);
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

    queueBossHazards(enemy, move, tell, damage) {
      const { ground, hazards } = this.state;
      const { targets, kind, facing } = tell;
      const width = move.zoneWidth ?? move.width;
      const start = move.zoneDelay ?? move.detonation ?? 0.16;
      targets.forEach((spot, index) => {
        const warning = start + index * (move.stagger ?? 0);
        const drift = (move.drifts?.[index] ?? move.drift ?? 0) * (move.relativeDrift === false ? 1 : facing);
        hazards.push({
          x: spot, y: ground, range: width, width, kind, color: enemy.color,
          damage, source: enemy, life: warning, maxLife: warning, active: false,
          jumpHeight: move.jumpHeights?.[index] ?? move.jumpHeight, launch: move.launch,
          cancelOnInterrupt: move.mode === 'slam' || move.mode === 'rush', activeTime: move.activeTime,
          drift, growth: move.growth ?? 0,
        });
      });
    }

    performBossBeam(enemy, move, tell, damage) {
      const { ground, hazards } = this.state;
      const lastBeam = tell.beams.at(-1);
      if (lastBeam) this.action(enemy, 'attack', lastBeam.delay + 0.22);
      for (const beam of tell.beams) {
        hazards.push({
          x: (beam.from + beam.to) / 2, y: ground, range: Math.abs(beam.to - beam.from) / 2, width: move.width,
          beam, kind: tell.kind, color: enemy.color, damage, source: enemy,
          life: beam.delay, maxLife: beam.delay, active: false, cancelOnInterrupt: true,
        });
      }
    }

    performPhaseBlink(enemy, move, tell, damage) {
      const { player, ground } = this.state;
      const from = enemy.x;
      const to = tell.destination;
      enemy.x = to;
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
        const emitter = move.crossfire ? tell.targets[lane.emitter ?? index] : undefined;
        const heading = move.crossfire ? direction(tell.x - emitter) : tell.facing * (lane.side || 1);
        const origin = emitter ?? (tell.origin ?? enemy.x) + heading * enemy.hurtbox.radius * 0.64;
        const returnAt = lane.returnAfter ? clamp(origin + heading * lane.returnAfter, left, right) : undefined;
        this.addProjectile(origin, ground - lane.height, heading * lane.speed, lane.lift || 0, {
          enemy: true, source: enemy, color: enemy.color, damage, delay: (tell.delay ?? 0) + (lane.delay ?? 0),
          range: lane.travelRange ?? move.range, radius: lane.radius || 10, pattern: tell.kind,
          pull: lane.pull, bounceRemaining: lane.bounce || 0, returning: false, returnAt, left, right,
          cancelOnInterrupt: tell.cancelOnInterrupt,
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
          if (bullet.cancelOnInterrupt && (!alive(bullet.source) || bullet.source.action === 'hurt')) return false;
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
            bullet.damage = Math.round(bullet.damage * 2 * player.attackPower);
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
        const heading = direction(bullet.x - oldX, direction(bullet.vx));
        const entryPoint = (enemy) => (enemy.x - oldX) * heading - (enemy.hurtbox?.radius ?? HUMAN_HURTBOX.radius);
        const targets = state.enemies.filter(contacts).sort((a, b) => entryPoint(a) - entryPoint(b));
        for (const enemy of targets) {
          if (bullet.hit.has(enemy)) continue;
          bullet.hit.add(enemy);
          this.hitEnemy(enemy, bullet.damage, heading, bullet);
          if (bullet.splash > 0) this.explodeMagic(bullet);
          if (!bullet.pierce) return false;
        }
        return true;
      });
    }

    explodeMagic(bullet) {
      const { x, y, splash } = bullet;
      this.effect('burst', x, y, bullet.color, 0.5, splash, {
        pattern: 'magicSplash', splash, fighterId: bullet.fighterId, moveId: bullet.moveId,
        ultimate: bullet.ultimate, sourceAction: bullet.sourceAction,
      });
      for (const target of this.state.enemies) {
        if (!alive(target) || bullet.hit.has(target)) continue;
        const body = target.hurtbox || HUMAN_HURTBOX;
        const dx = Math.max(0, Math.abs(x - target.x) - body.radius);
        const dy = Math.max(0, target.y - body.height - y, y - target.y);
        if (Math.hypot(dx, dy) > splash) continue;
        bullet.hit.add(target);
        const facing = direction(target.x - x, direction(bullet.vx));
        this.hitEnemy(target, Math.ceil(bullet.damage * 0.72), facing, bullet);
      }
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
          if (area.beam) {
            const { from, to, y } = area.beam;
            this.effect('trail', area.x, y, area.color, 0.45, Math.abs(to - from), {
              pattern: area.kind, width: area.width, from, to, facing: direction(to - from),
            });
            state.shake = Math.max(state.shake, 8);
          } else {
            const fx = area.source ? { pattern: area.kind, width: area.width, jumpHeight: area.jumpHeight } : undefined;
            this.effect('burst', area.x, area.y - 25, area.color, 0.34, area.range * 1.35, fx);
          }
        } else if (!area.activeTime || area.life <= 0) continue;
        if (area.drift) {
          const left = state.arena?.left ?? PLAYER_EDGE;
          const right = state.arena?.right ?? state.width - PLAYER_EDGE;
          area.x = clamp(area.x + area.drift * dt, left, right);
        }
        if (area.growth) {
          area.range += area.growth * dt;
          area.width = area.range;
        }
        if (area.connected) continue;
        const player = state.player;
        const jumpHeight = area.jumpHeight ?? (area.source ? Infinity : 58);
        const inHeight = area.beam ? player.y >= area.beam.y - area.width && player.y - HUMAN_HURTBOX.height <= area.beam.y + area.width
          : player.y > state.ground - jumpHeight;
        if (Math.abs(player.x - area.x) < area.range && inHeight) {
          const result = this.receiveDamage(area.damage, area.source || null, area.beam?.from ?? area.x, { attackKind: area.kind, ranged: true });
          area.connected = result === 'hit' || result === 'parried';
          if (area.launch && result === 'hit' && player.action === 'hurt') player.vy = Math.min(player.vy, -area.launch);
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

    dropHealthBottle() {
      const state = this.state;
      const player = state.player;
      const dropX = this.lastEnemyX ?? player.x + 95 * player.facing;
      const pickup = {
        id: `${state.stage}-${state.wave}`, kind: 'health', wave: state.wave, boss: false,
        x: clamp(dropX, 44, state.width - 44), y: state.ground, color: '#6effb9',
        age: 0, healAmount: player.maxHp / 3,
      };
      state.pickups.push(pickup);
      this.effect('ring', pickup.x, pickup.y - 12, pickup.color, 0.5, 38);
      this.emit('drop', { pickup, boss: false, wave: state.wave });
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
        else this.dropHealthBottle();
      }
      if (this.nextWave >= state.totalWaves) {
        this.finishTimer += dt;
        if (this.finishTimer >= 0.65) this.end(state.stage === state.stageCount - 1 ? 'victory' : 'clear');
        return;
      }

      const wave = this.waves[this.nextWave];
      const boss = !wave;
      const x = wave?.x ?? this.bossX;
      const trigger = x - (boss ? 185 : 245);
      const firstWave = !boss && this.nextWave === 0;
      const gate = firstWave ? Math.max(trigger, this.firstWaveTrigger) : trigger;
      state.nextX = firstWave ? gate : x;
      if (player.x < gate) return;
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
      const scaledHp = Math.round(config.hp * state.difficulty.health);
      const scaledDamage = Math.round(config.damage * state.difficulty.damage);
      const maxHp = scaledHp * (boss ? 10 : 2);
      const signature = boss ? BOSS_SIGNATURES[type] : null;
      const skyStyle = boss ? SKY_BOSS_STYLES[type] : null;
      const corePattern = config.pattern?.length ? config.pattern : ['sweep', 'charge', 'shot', 'leap'];
      const pattern = skyStyle ? [signature, skyStyle.partner, ...corePattern]
        : signature ? [...corePattern.slice(0, 2), signature, ...corePattern.slice(2)] : corePattern;
      const size = BOSS_HURTBOXES[type] || HUMAN_HURTBOX;
      const hitFlashDuration = boss ? 0.22 : 0.19;
      const enemy = {
        id: ++this.spawnSequence, type, name: config.name, kind, color: config.color,
        secondary: config.secondary, config, phase: 1, patternIndex: 0,
        hurtbox: boss ? { radius: Math.round(size.radius * this.bossScale), height: Math.round(size.height * this.bossScale) } : null,
        pattern, signature, skyStyle, pressure: boss ? { x: state.player.x, time: 0, hits: 0 } : null, counterQueued: false, counterLock: 0,
        turnDirection: 0, turnTime: 0,
        x, y: state.ground, vx: 0, vy: 0, facing: direction(state.player.x - x),
        hp: maxHp, maxHp, speed: config.speed * state.difficulty.speed,
        damage: boss ? scaledDamage * BOSS_DAMAGE_MULTIPLIER : scaledDamage,
        range: config.range, windup: config.windup || (boss ? 0.65 : kind === 'shot' ? 0.68 : 0.43),
        recovery: config.recovery || (boss ? 0.9 : kind === 'shot' ? 1.68 : 1.05),
        cooldown: (skyStyle ? 0.72 : boss ? 0.96 : kind === 'shot' ? 0.85 : 0.53) + index * 0.24,
        action: 'idle', actionDuration: 0, actionTime: 0, attackRange: config.range, hitFlash: 0, hitFlashDuration, telegraph: null,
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
