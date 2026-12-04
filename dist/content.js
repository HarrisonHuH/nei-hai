(function () {
  'use strict';

  const fighters = [
    {
      id: 'ninja', name: '雾刃', en: 'WRAITH', role: '折光忍者',
      tagline: '电光抵达之前，刀已归鞘。',
      bio: '把神经信号卖给企业的忍者，带着一把能切开监控网的单分子刀逃出了镜巷。',
      controlsTip: '轻点 J 接三段快斩，面向敌阵按 K 向前突进。',
      styleNotes: [
        '利用移动速度拉开距离，等敌人收招再贴身。',
        '被两侧夹击时，先用断帧闪突围，再转身把敌人压到同一侧。',
      ],
      color: '#53ffe0', secondary: '#8c6bff',
      stats: { hp: 100, speed: 326, damage: 13, range: 82 },
      skill: { name: '断帧闪', type: 'lunge', power: 34, range: 255, cost: 26, description: '化作一道雷光向前突进，同时斩中沿途多个敌人。' },
      ultimate: { name: '千帧无影', type: 'burst', power: 69, range: 340, description: '以残影连成环形斩击，同时命中身前身后的敌人。' },
      ratings: [5, 4, 3],
    },
    {
      id: 'pirate', name: '铁潮', en: 'IRON TIDE', role: '义体海贼',
      tagline: '港口的通行税，由我来收。',
      bio: '退役打捞船长把机舱的磁力锚改装成钩刃，沿着黑潮走私线一路追查失联的船员。',
      controlsTip: '面向敌群用 J 挥锚，敌人贴近时按 K 横扫。',
      styleNotes: [
        '挥锚比短兵器和拳击打得更远，可在敌人贴身前出招。',
        '敌人集中到周围时用沉舰涡流，一次击退两侧敌群。',
      ],
      color: '#ff4e96', secondary: '#ffd275',
      stats: { hp: 139, speed: 263, damage: 17, range: 111 },
      skill: { name: '磁锚回旋', type: 'sweep', power: 40, range: 190, cost: 31, description: '抡起磁锚扫过面前的敌人，并击退从背后贴近的对手。' },
      ultimate: { name: '沉舰涡流', type: 'sweep', power: 87, range: 305, description: '释放磁锚中储藏的海压，环形冲击向两侧等距扩散。' },
      ratings: [2, 5, 5],
    },
    {
      id: 'cowboy', name: '荒轨', en: 'DEAD RAIL', role: '霓虹枪客',
      tagline: '末班车到站前，我收齐欠账。',
      bio: '废热铁路的最后一位护运员。磁轨左轮上刻着沿线每个被临渊城注销的站名。',
      controlsTip: '面向目标点按 J，在中距离接三连射，第三枪可贯穿敌人。',
      styleNotes: [
        '敌人还在普通射程外时，可以用跳轨弹抢先命中。',
        '把敌人引到同一侧再放无钟正午，让贯穿弹打中一整排。',
      ],
      color: '#ffc34c', secondary: '#ff7058',
      stats: { hp: 106, speed: 295, damage: 12, range: 238 },
      skill: { name: '跳轨弹', type: 'projectile', power: 34, range: 520, cost: 23, description: '射出一发飞得比普攻更远的磁轨弹，击退首个命中的敌人。' },
      ultimate: { name: '无钟正午', type: 'projectile', power: 94, range: 760, description: '蓄满左轮弹巢，以一发高能子弹贯穿前方成列的敌人。' },
      ratings: [3, 5, 3],
    },
    {
      id: 'monk', name: '玄拳', en: 'VOID FIST', role: '重力武术家',
      tagline: '气沉之后，重力随我落地。',
      bio: '悬空武馆的流亡教习，把习练数十年的寸劲装进一对会扭曲重力的拳套。',
      controlsTip: '用 J 贴身接拳，敌人从两侧围上来时按 K 引发重力震荡。',
      styleNotes: [
        '拳击需要贴近目标，等敌人出招落空再上前反击。',
        '坠星寸劲和空山震都从自身向两侧扩散，面对哪边都能出手。',
      ],
      color: '#b68cff', secondary: '#67e8ff',
      stats: { hp: 120, speed: 310, damage: 15, range: 82 },
      skill: { name: '坠星寸劲', type: 'burst', power: 39, range: 168, cost: 26, description: '击出短程重力波，震开两侧的近身敌人。' },
      ultimate: { name: '空山震', type: 'burst', power: 85, range: 390, description: '将拳劲送向两侧，在比坠星寸劲更宽的范围内造成重击。' },
      ratings: [4, 4, 4],
    },
  ];

  const enemyTypes = {
    dockRusher: {
      name: '锈牙打捞兵', kind: 'rush', hp: 40, speed: 133, damage: 8, range: 61,
      color: '#fb517f', secondary: '#52ffe1',
    },
    railShooter: {
      name: '熔轨哨兵', kind: 'shot', hp: 35, speed: 93, damage: 9, range: 320,
      color: '#ffb04f', secondary: '#fc6b64',
    },
    chainGuard: {
      name: '链甲重卫', kind: 'guard', hp: 62, speed: 85, damage: 13, range: 88,
      color: '#ec61db', secondary: '#f6a766',
    },
    paperLeaper: {
      name: '纸魇追猎者', kind: 'leap', hp: 45, speed: 138, damage: 11, range: 140,
      color: '#b790ff', secondary: '#65eeff',
    },
    mirrorShooter: {
      name: '镜脉狙击手', kind: 'shot', hp: 44, speed: 103, damage: 12, range: 355,
      color: '#5ef0e9', secondary: '#ac7fff',
    },
    gravityGuard: {
      name: '金环执律者', kind: 'heavy', hp: 75, speed: 96, damage: 15, range: 108,
      color: '#ffb869', secondary: '#ff668a',
    },
    coreRusher: {
      name: '黑潮猎犬', kind: 'rush', hp: 52, speed: 167, damage: 13, range: 78,
      color: '#fb578c', secondary: '#8a98ff',
    },
    coreLeaper: {
      name: '零号拟态体', kind: 'leap', hp: 62, speed: 154, damage: 15, range: 154,
      color: '#8da3ff', secondary: '#faf0ff',
    },
    anchorBoss: {
      name: '断锚总管', epithet: '深渊锚兽', kind: 'boss', hp: 235, speed: 115, damage: 15, range: 117,
      color: '#ff4d95', secondary: '#56f9ff', pattern: ['anchorSlam', 'anchorHook', 'chainSweep', 'abyssFlood', 'charge'],
    },
    bellBoss: {
      name: '哑钟枪客', epithet: '烬轨节肢', kind: 'boss', hp: 258, speed: 129, damage: 16, range: 132,
      color: '#ffb047', secondary: '#ff4c72', pattern: ['crossfire', 'ricochet', 'highNoon', 'railSalvo', 'charge'],
    },
    mirrorBoss: {
      name: '镜帘夫人', epithet: '镜幕多眼体', kind: 'boss', hp: 280, speed: 142, damage: 17, range: 124,
      color: '#b08dff', secondary: '#52ffda', pattern: ['mirrorStep', 'prismCross', 'glassRain', 'mirrorEcho', 'leap'],
    },
    sifuBoss: {
      name: '截律宗师', epithet: '逆重力圣蛹', kind: 'boss', hp: 312, speed: 126, damage: 19, range: 143,
      color: '#ff6387', secondary: '#ffd48a', pattern: ['gravityPalm', 'orbitWell', 'shockwave', 'skyAxe', 'sweep'],
    },
    tideBoss: {
      name: '黑潮主机', epithet: '黑潮奇点', kind: 'boss', hp: 360, speed: 148, damage: 21, range: 154,
      color: '#8b9dff', secondary: '#fa4c7e', pattern: ['laserGrid', 'nullLattice', 'corePulse', 'eventHorizon', 'burst', 'leap'],
    },
    slagGuard: {
      name: '炉渣铆钉卫', kind: 'heavy', hp: 82, speed: 99, damage: 15, range: 106,
      color: '#ff985b', secondary: '#ffe082',
    },
    ossuaryStalker: {
      name: '釉骨潜影', kind: 'leap', hp: 65, speed: 149, damage: 14, range: 152,
      color: '#b9e89f', secondary: '#74dfb7',
    },
    relayShooter: {
      name: '雷网中继兵', kind: 'shot', hp: 58, speed: 105, damage: 14, range: 385,
      color: '#6af4ff', secondary: '#889dff',
    },
    trenchHunter: {
      name: '裂鳍掠食者', kind: 'rush', hp: 69, speed: 172, damage: 15, range: 81,
      color: '#54ddc2', secondary: '#ef70b8',
    },
    umbraWarden: {
      name: '暗冕守卫', kind: 'guard', hp: 91, speed: 100, damage: 16, range: 105,
      color: '#f2657a', secondary: '#ffd176',
    },
    furnaceBoss: {
      name: '熔铸蚀兽', epithet: '熔炉长颚', kind: 'boss', hp: 390, speed: 124, damage: 22, range: 157,
      color: '#ff8548', secondary: '#ffd05b', pattern: ['furnaceJet', 'anchorSlam', 'slagCrater', 'shockwave', 'charge'],
    },
    ossuaryBoss: {
      name: '瓷骨冕主', epithet: '白釉骸像', kind: 'boss', hp: 420, speed: 135, damage: 23, range: 160,
      color: '#b5e995', secondary: '#68dba9', pattern: ['boneWheel', 'mirrorStep', 'bonePincer', 'mirrorEcho', 'sweep'],
    },
    reactorBoss: {
      name: '执雷圣监', epithet: '雷冕织体', kind: 'boss', hp: 455, speed: 151, damage: 24, range: 164,
      color: '#5df7ff', secondary: '#8298ff', pattern: ['phaseArc', 'prismCross', 'relayZap', 'railSalvo', 'leap'],
    },
    trenchBoss: {
      name: '无光行者', epithet: '深渊鳐幕', kind: 'boss', hp: 495, speed: 144, damage: 25, range: 170,
      color: '#fa53b7', secondary: '#55e1ce', pattern: ['trenchBreach', 'abyssFlood', 'pressureWake', 'anchorHook', 'leap'],
    },
    eclipseBoss: {
      name: '蚀日王', epithet: '赤冕天蛹', kind: 'boss', hp: 540, speed: 154, damage: 26, range: 176,
      color: '#ff4d69', secondary: '#ffd278', pattern: ['umbraCage', 'laserGrid', 'eclipseScythe', 'eventHorizon', 'burst', 'charge'],
    },
  };

  const levels = [
    {
      id: 'docks', name: '锈雨船坞', en: 'RUSTFALL DOCKS', location: '临渊城 · 外海零号泊位',
      brief: '找到被扣在走私船上的潮汐密钥，夺回通往内城的航线。',
      color: '#56f9ff', secondary: '#ff4d95', width: 3075,
      waves: [
        { x: 385, enemies: ['dockRusher', 'dockRusher'] },
        { x: 985, enemies: ['dockRusher', 'railShooter', 'dockRusher'] },
        { x: 1605, enemies: ['chainGuard', 'dockRusher', 'railShooter'] },
        { x: 2220, enemies: ['chainGuard', 'dockRusher', 'railShooter', 'chainGuard'] },
      ],
      boss: 'anchorBoss', bossX: 2735, extraEnemy: 'chainGuard',
      hazard: { kind: 'electric', x: [1160, 1770, 2190, 2805], damage: 8, interval: 8, range: 56 },
    },
    {
      id: 'rail', name: '烬轨荒站', en: 'CINDER RAILS', location: '临渊城 · 废热货运线',
      brief: '巡线枪手封锁了最后一班货运车。穿过风沙，在信号塔接通轨道。',
      color: '#ffb047', secondary: '#ff4c72', width: 3310,
      waves: [
        { x: 405, enemies: ['railShooter', 'dockRusher', 'railShooter'] },
        { x: 1050, enemies: ['chainGuard', 'railShooter', 'chainGuard'] },
        { x: 1720, enemies: ['railShooter', 'paperLeaper', 'dockRusher', 'railShooter'] },
        { x: 2390, enemies: ['railShooter', 'chainGuard', 'paperLeaper', 'railShooter', 'chainGuard'] },
      ],
      boss: 'bellBoss', bossX: 2960, extraEnemy: 'railShooter',
      hazard: { kind: 'heat', x: [710, 1315, 1900, 2330, 3000], damage: 9, interval: 7.4, range: 75 },
    },
    {
      id: 'mirror', name: '镜巷禁区', en: 'MIRROR WARD', location: '临渊城 · 内环折光巷',
      brief: '折光墙会伪造你的倒影。循着识别信标深入，拆掉镜帘夫人的监控阵列。',
      color: '#b08dff', secondary: '#52ffda', width: 3500,
      waves: [
        { x: 430, enemies: ['paperLeaper', 'mirrorShooter', 'paperLeaper'] },
        { x: 1090, enemies: ['paperLeaper', 'chainGuard', 'mirrorShooter', 'paperLeaper'] },
        { x: 1790, enemies: ['mirrorShooter', 'paperLeaper', 'paperLeaper', 'mirrorShooter'] },
        { x: 2490, enemies: ['paperLeaper', 'mirrorShooter', 'chainGuard', 'paperLeaper', 'mirrorShooter'] },
      ],
      boss: 'mirrorBoss', bossX: 3140, extraEnemy: 'paperLeaper',
      hazard: { kind: 'drone', damage: 10, interval: 7.3, range: 66 },
    },
    {
      id: 'dojo', name: '悬空武馆', en: 'GRAVITY DOJO', location: '临渊城 · 高空七庭',
      brief: '拳馆被接入重力发电网，执律者守着通往黑潮中枢的升降梯。',
      color: '#ff6387', secondary: '#ffd48a', width: 3630,
      waves: [
        { x: 445, enemies: ['gravityGuard', 'paperLeaper', 'gravityGuard'] },
        { x: 1120, enemies: ['gravityGuard', 'mirrorShooter', 'chainGuard', 'paperLeaper'] },
        { x: 1850, enemies: ['paperLeaper', 'gravityGuard', 'gravityGuard', 'mirrorShooter'] },
        { x: 2580, enemies: ['gravityGuard', 'gravityGuard', 'mirrorShooter', 'paperLeaper', 'chainGuard'] },
      ],
      boss: 'sifuBoss', bossX: 3265, extraEnemy: 'gravityGuard',
      hazard: { kind: 'wind', x: [570, 1260, 2000, 2570, 3300], damage: 11, interval: 8, range: 100 },
    },
    {
      id: 'core', name: '黑潮中枢', en: 'BLACKTIDE CORE', location: '临渊城 · 潮汐议会下层',
      brief: '主机保存着临渊城的每一场战斗。让它关机，或迫使它载入更危险的旧档。',
      color: '#8b9dff', secondary: '#fa4c7e', width: 3890,
      waves: [
        { x: 450, enemies: ['coreRusher', 'mirrorShooter', 'coreRusher', 'coreLeaper'] },
        { x: 1190, enemies: ['gravityGuard', 'coreRusher', 'mirrorShooter', 'coreLeaper'] },
        { x: 2010, enemies: ['coreLeaper', 'coreRusher', 'gravityGuard', 'coreRusher', 'coreLeaper'] },
        { x: 2750, enemies: ['coreLeaper', 'coreRusher', 'mirrorShooter', 'gravityGuard', 'coreLeaper', 'coreRusher'] },
      ],
      boss: 'tideBoss', bossX: 3500, extraEnemy: 'coreLeaper',
      hazard: { kind: 'drone', damage: 13, interval: 6.8, range: 85 },
    },
    {
      id: 'foundry', name: '熔脉铸场', en: 'FURNACE VEINS', location: '临渊城 · 地脉深炉',
      brief: '黑潮主机失联后，城底的铸场仍在生产新躯壳。越过熔炉的泄压口，切断输送线。',
      backdrop: 'foundry.webp', color: '#ffad49', secondary: '#ff663b', width: 3975,
      waves: [
        { x: 465, enemies: ['coreRusher', 'slagGuard', 'railShooter', 'coreRusher'] },
        { x: 1200, enemies: ['slagGuard', 'paperLeaper', 'mirrorShooter', 'coreLeaper', 'slagGuard'] },
        { x: 2000, enemies: ['slagGuard', 'coreRusher', 'railShooter', 'coreLeaper', 'coreRusher'] },
        { x: 2820, enemies: ['slagGuard', 'coreLeaper', 'railShooter', 'slagGuard', 'coreRusher', 'mirrorShooter'] },
      ],
      boss: 'furnaceBoss', bossX: 3560, extraEnemy: 'slagGuard',
      hazard: { kind: 'heat', x: [690, 1370, 2240, 3130, 3590], damage: 13, interval: 6.7, range: 83 },
    },
    {
      id: 'ossuary', name: '骨瓷神骸库', en: 'PORCELAIN OSSUARY', location: '临渊城 · 釉骨封存区',
      brief: '库房里的白瓷保存着被抹去的名字。穿过绿雾，夺回通往天塔的原始档案。',
      backdrop: 'ossuary.webp', color: '#a8fec0', secondary: '#85b78c', width: 4020,
      waves: [
        { x: 460, enemies: ['ossuaryStalker', 'chainGuard', 'ossuaryStalker', 'mirrorShooter'] },
        { x: 1235, enemies: ['mirrorShooter', 'ossuaryStalker', 'slagGuard', 'ossuaryStalker', 'chainGuard'] },
        { x: 2015, enemies: ['ossuaryStalker', 'coreLeaper', 'mirrorShooter', 'ossuaryStalker', 'slagGuard'] },
        { x: 2850, enemies: ['ossuaryStalker', 'chainGuard', 'mirrorShooter', 'coreLeaper', 'ossuaryStalker', 'slagGuard'] },
      ],
      boss: 'ossuaryBoss', bossX: 3600, extraEnemy: 'ossuaryStalker',
      hazard: { kind: 'drone', damage: 13, interval: 6.7, range: 79 },
    },
    {
      id: 'reactor', name: '雷核天塔', en: 'THUNDER SPIRE', location: '临渊城 · 云层供电环',
      brief: '天塔用失踪者的神经信号为城网供电。沿安全间隙登塔，夺下跨海升降机。',
      backdrop: 'reactor.webp', color: '#5effff', secondary: '#5f85ff', width: 4110,
      waves: [
        { x: 455, enemies: ['relayShooter', 'coreRusher', 'relayShooter', 'gravityGuard', 'coreRusher'] },
        { x: 1250, enemies: ['gravityGuard', 'relayShooter', 'ossuaryStalker', 'slagGuard', 'relayShooter'] },
        { x: 2110, enemies: ['relayShooter', 'gravityGuard', 'coreRusher', 'relayShooter', 'ossuaryStalker', 'coreRusher'] },
        { x: 2910, enemies: ['relayShooter', 'slagGuard', 'coreLeaper', 'relayShooter', 'gravityGuard', 'ossuaryStalker'] },
      ],
      boss: 'reactorBoss', bossX: 3690, extraEnemy: 'relayShooter',
      hazard: { kind: 'electric', x: [740, 1460, 2390, 3160, 3750], damage: 14, interval: 6.5, range: 80 },
    },
    {
      id: 'trench', name: '无光海沟', en: 'LIGHTLESS TRENCH', location: '临渊城 · 深海换压塔',
      brief: '跨海升降机接入了废弃的换压站。追踪海床上的微光，找到最早一次轮回的记录。',
      backdrop: 'trench.webp', color: '#62ffe5', secondary: '#e65ab4', width: 4270,
      waves: [
        { x: 460, enemies: ['trenchHunter', 'ossuaryStalker', 'mirrorShooter', 'trenchHunter', 'slagGuard'] },
        { x: 1300, enemies: ['trenchHunter', 'coreLeaper', 'relayShooter', 'trenchHunter', 'ossuaryStalker'] },
        { x: 2195, enemies: ['trenchHunter', 'gravityGuard', 'ossuaryStalker', 'trenchHunter', 'mirrorShooter', 'coreLeaper'] },
        { x: 3010, enemies: ['ossuaryStalker', 'trenchHunter', 'relayShooter', 'slagGuard', 'trenchHunter', 'coreLeaper'] },
      ],
      boss: 'trenchBoss', bossX: 3820, extraEnemy: 'trenchHunter',
      hazard: { kind: 'wind', x: [750, 1530, 2475, 3250, 3880], damage: 14, interval: 6.6, range: 96 },
    },
    {
      id: 'eclipse', name: '蚀日王座', en: 'ECLIPSE THRONE', location: '临渊城 · 轮回原点',
      brief: '蚀日王藏在城市永远等不到的清晨。击碎赤冕，夺回日出。',
      backdrop: 'eclipse.webp', color: '#ff6e63', secondary: '#ffc767', width: 4380,
      waves: [
        { x: 460, enemies: ['umbraWarden', 'trenchHunter', 'relayShooter', 'ossuaryStalker', 'umbraWarden'] },
        { x: 1335, enemies: ['trenchHunter', 'relayShooter', 'umbraWarden', 'ossuaryStalker', 'slagGuard', 'trenchHunter'] },
        { x: 2205, enemies: ['umbraWarden', 'coreLeaper', 'relayShooter', 'trenchHunter', 'umbraWarden', 'ossuaryStalker'] },
        { x: 3080, enemies: ['umbraWarden', 'trenchHunter', 'relayShooter', 'slagGuard', 'ossuaryStalker', 'trenchHunter', 'umbraWarden'] },
      ],
      boss: 'eclipseBoss', bossX: 3910, extraEnemy: 'umbraWarden',
      hazard: { kind: 'drone', damage: 15, interval: 6.4, range: 88 },
    },
  ];

  const cycles = [
    {
      name: '初次潜入', en: 'INFILTRATION',
      description: '夺取潮汐密钥，沿着走私路线潜入城市中枢。',
      health: 1, damage: 1, speed: 1, hazardRate: 1, reinforcements: 0,
    },
    {
      name: '回响协议', en: 'ECHO PROTOCOL',
      description: '主机分析了你的首轮战斗记录，重启后的守军更快，也更难击倒。',
      health: 1.16, damage: 1.15, speed: 1.07, hazardRate: 0.88, reinforcements: 1,
    },
    {
      name: '过载禁令', en: 'REDLINE LOCKDOWN',
      description: '本该封存的高危战斗档案已载入，临渊城正以最高战备等级运转。',
      health: 1.32, damage: 1.26, speed: 1.13, hazardRate: 0.76, reinforcements: 2,
    },
  ];

  window.NeonContent = { fighters, enemyTypes, levels, cycles };
}());
