(function () {
  'use strict';

  const fighters = [
    {
      id: 'ninja', name: '雾刃', en: 'WRAITH', role: '折光忍者',
      tagline: '电光抵达之前，刀已归鞘。',
      bio: '把神经信号卖给企业的忍者，带着一把能切开监控网的单分子刀逃出了镜巷。',
      color: '#53ffe0', secondary: '#8c6bff',
      stats: { hp: 100, speed: 326, damage: 13, range: 82 },
      skill: { name: '断帧闪', type: 'lunge', power: 34, range: 255, cost: 26, description: '穿过敌阵，沿途划出一道雷光。' },
      ultimate: { name: '千帧无影', type: 'burst', power: 69, range: 340, description: '将周围的时间切成无数碎片。' },
      ratings: [5, 4, 3],
    },
    {
      id: 'pirate', name: '铁潮', en: 'IRON TIDE', role: '义体海贼',
      tagline: '港口的通行税，由我来收。',
      bio: '退役打捞船长把机舱的磁力锚改装成钩刃，沿着黑潮走私线一路追查失联的船员。',
      color: '#ff4e96', secondary: '#ffd275',
      stats: { hp: 139, speed: 263, damage: 17, range: 111 },
      skill: { name: '磁锚回旋', type: 'sweep', power: 40, range: 190, cost: 31, description: '抡起磁锚，把贴身围攻的敌人扫开。' },
      ultimate: { name: '沉舰涡流', type: 'sweep', power: 87, range: 305, description: '释放磁锚里储藏的海压，掀起环形冲击。' },
      ratings: [2, 5, 5],
    },
    {
      id: 'cowboy', name: '荒轨', en: 'DEAD RAIL', role: '霓虹枪客',
      tagline: '末班车到站前，我收齐欠账。',
      bio: '废热铁路的最后一位护运员。磁轨左轮上刻着沿线每个被临渊城注销的站名。',
      color: '#ffc34c', secondary: '#ff7058',
      stats: { hp: 106, speed: 295, damage: 12, range: 238 },
      skill: { name: '跳轨弹', type: 'projectile', power: 34, range: 520, cost: 23, description: '向远处甩出一发高能磁轨弹。' },
      ultimate: { name: '无钟正午', type: 'projectile', power: 94, range: 760, description: '蓄满左轮弹巢，将贯穿弹射出街区。' },
      ratings: [3, 5, 3],
    },
    {
      id: 'monk', name: '玄拳', en: 'VOID FIST', role: '重力武术家',
      tagline: '气沉之后，重力随我落地。',
      bio: '悬空武馆的流亡教习，把习练数十年的寸劲装进一对会扭曲重力的拳套。',
      color: '#b68cff', secondary: '#67e8ff',
      stats: { hp: 120, speed: 310, damage: 15, range: 82 },
      skill: { name: '坠星寸劲', type: 'burst', power: 39, range: 168, cost: 26, description: '以自身为中心震开近身敌人。' },
      ultimate: { name: '空山震', type: 'burst', power: 85, range: 390, description: '拳风向四面扩散，震荡整个交战区域。' },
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
      color: '#ff4d95', secondary: '#56f9ff', pattern: ['anchorSlam', 'chainSweep', 'charge'],
    },
    bellBoss: {
      name: '哑钟枪客', epithet: '烬轨节肢', kind: 'boss', hp: 258, speed: 129, damage: 16, range: 132,
      color: '#ffb047', secondary: '#ff4c72', pattern: ['crossfire', 'highNoon', 'charge'],
    },
    mirrorBoss: {
      name: '镜帘夫人', epithet: '镜幕多眼体', kind: 'boss', hp: 280, speed: 142, damage: 17, range: 124,
      color: '#b08dff', secondary: '#52ffda', pattern: ['mirrorStep', 'glassRain', 'leap'],
    },
    sifuBoss: {
      name: '截律宗师', epithet: '逆重力圣蛹', kind: 'boss', hp: 312, speed: 126, damage: 19, range: 143,
      color: '#ff6387', secondary: '#ffd48a', pattern: ['gravityPalm', 'shockwave', 'sweep'],
    },
    tideBoss: {
      name: '黑潮主机', epithet: '黑潮奇点', kind: 'boss', hp: 360, speed: 148, damage: 21, range: 154,
      color: '#8b9dff', secondary: '#fa4c7e', pattern: ['laserGrid', 'corePulse', 'burst', 'leap'],
    },
  };

  const levels = [
    {
      id: 'docks', name: '锈雨船坞', en: 'RUSTFALL DOCKS', location: '临渊城 · 外海零号泊位',
      brief: '找到被扣在走私船上的潮汐密钥，夺回通往内城的航线。',
      color: '#56f9ff', secondary: '#ff4d95', width: 2460,
      waves: [
        { x: 385, enemies: ['dockRusher', 'dockRusher'] },
        { x: 985, enemies: ['dockRusher', 'railShooter', 'dockRusher'] },
        { x: 1605, enemies: ['chainGuard', 'dockRusher', 'railShooter'] },
      ],
      boss: 'anchorBoss', bossX: 2120, extraEnemy: 'chainGuard',
      hazard: { kind: 'electric', x: [1160, 1770, 2190], damage: 8, interval: 8, range: 56 },
    },
    {
      id: 'rail', name: '烬轨荒站', en: 'CINDER RAILS', location: '临渊城 · 废热货运线',
      brief: '巡线枪手封锁了最后一班货运车。穿过风沙，在信号塔接通轨道。',
      color: '#ffb047', secondary: '#ff4c72', width: 2640,
      waves: [
        { x: 405, enemies: ['railShooter', 'dockRusher', 'railShooter'] },
        { x: 1050, enemies: ['chainGuard', 'railShooter', 'chainGuard'] },
        { x: 1720, enemies: ['railShooter', 'paperLeaper', 'dockRusher', 'railShooter'] },
      ],
      boss: 'bellBoss', bossX: 2290, extraEnemy: 'railShooter',
      hazard: { kind: 'heat', x: [710, 1315, 1900, 2330], damage: 9, interval: 7.4, range: 75 },
    },
    {
      id: 'mirror', name: '镜巷禁区', en: 'MIRROR WARD', location: '临渊城 · 内环折光巷',
      brief: '折光墙会伪造你的倒影。循着识别信标深入，拆掉镜帘夫人的监控阵列。',
      color: '#b08dff', secondary: '#52ffda', width: 2800,
      waves: [
        { x: 430, enemies: ['paperLeaper', 'mirrorShooter', 'paperLeaper'] },
        { x: 1090, enemies: ['paperLeaper', 'chainGuard', 'mirrorShooter', 'paperLeaper'] },
        { x: 1790, enemies: ['mirrorShooter', 'paperLeaper', 'paperLeaper', 'mirrorShooter'] },
      ],
      boss: 'mirrorBoss', bossX: 2440, extraEnemy: 'paperLeaper',
      hazard: { kind: 'drone', damage: 10, interval: 7.3, range: 66 },
    },
    {
      id: 'dojo', name: '悬空武馆', en: 'GRAVITY DOJO', location: '临渊城 · 高空七庭',
      brief: '拳馆被接入重力发电网，执律者守着通往黑潮中枢的升降梯。',
      color: '#ff6387', secondary: '#ffd48a', width: 2900,
      waves: [
        { x: 445, enemies: ['gravityGuard', 'paperLeaper', 'gravityGuard'] },
        { x: 1120, enemies: ['gravityGuard', 'mirrorShooter', 'chainGuard', 'paperLeaper'] },
        { x: 1850, enemies: ['paperLeaper', 'gravityGuard', 'gravityGuard', 'mirrorShooter'] },
      ],
      boss: 'sifuBoss', bossX: 2535, extraEnemy: 'gravityGuard',
      hazard: { kind: 'wind', x: [570, 1260, 2000, 2570], damage: 11, interval: 8, range: 100 },
    },
    {
      id: 'core', name: '黑潮中枢', en: 'BLACKTIDE CORE', location: '临渊城 · 潮汐议会下层',
      brief: '主机保存着临渊城的每一场战斗。让它关机，或迫使它载入更危险的旧档。',
      color: '#8b9dff', secondary: '#fa4c7e', width: 3150,
      waves: [
        { x: 450, enemies: ['coreRusher', 'mirrorShooter', 'coreRusher', 'coreLeaper'] },
        { x: 1190, enemies: ['gravityGuard', 'coreRusher', 'mirrorShooter', 'coreLeaper'] },
        { x: 2010, enemies: ['coreLeaper', 'coreRusher', 'gravityGuard', 'coreRusher', 'coreLeaper'] },
      ],
      boss: 'tideBoss', bossX: 2760, extraEnemy: 'coreLeaper',
      hazard: { kind: 'drone', damage: 13, interval: 6.8, range: 85 },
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
