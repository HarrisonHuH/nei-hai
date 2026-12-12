(() => {
  'use strict';

  const { fighters, levels, cycles, bossRushCount = 10 } = window.NeonContent;
  const $ = (id) => document.getElementById(id);
  const ui = Object.fromEntries([
    'titleScreen', 'gameScreen', 'gameCanvas', 'arena', 'startLabel', 'startButton',
    'pilotConsole', 'homeFighterCanvas', 'homeFighterName', 'homeFighterRole', 'homeFighterCode', 'homeFighterStatus',
    'heroProgress', 'heroLocation', 'rushConsole', 'rushButton', 'rushButtonText', 'rushRecord', 'routeButton', 'routeSteps', 'routePosition', 'routeCount',
    'newButton', 'resetButton', 'developerButton', 'developerIndicator', 'mapButton', 'rosterButton', 'helpButton', 'homeButton', 'soundButton', 'pauseButton', 'fullscreenButton',
    'footerProgress', 'gameChapter', 'gameStage', 'hudIcon', 'hudName', 'hudHpText', 'hudHp', 'hudEnergy', 'hudWave',
    'hudShieldRow', 'hudShield', 'hudShieldText',
    'hudScore', 'hudBoss', 'hudBossName', 'hudBossPhase', 'hudBossHp', 'hudBossHpText', 'hudReady', 'hudCombo', 'hudComboCount', 'battleBanner',
    'hudSkill', 'hudSkillGlyph', 'hudSkillName', 'hudSkillCd',
    'bannerLabel', 'bannerTitle', 'bannerText', 'battleHint', 'combatStatus', 'combatSkill', 'combatUltimate', 'chainSteps',
    'panel', 'panelKicker', 'panelTitle', 'panelContent', 'panelActions', 'panelClose',
  ].map((id) => [id, $(id)]));

  const SAVE_KEY = 'neon-requiem-arcade-v1';
  const SKILL_COOLDOWN = 2;
  const ordinal = (index) => String(index + 1).padStart(2, '0');
  const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const valueInRange = (value, max) => Math.min(max, Math.max(0, Math.floor(Number(value) || 0)));
  const endlessCycle = { en: 'ENDLESS SIGNAL', description: '敌军生命、攻击与速度再次提升。' };
  const cycleInfo = (cycle) => cycles[cycle - 1] || endlessCycle;
  const cycleLabel = (cycle) => `第 ${cycle} 周目`;
  const formatScore = (score) => Math.floor(score).toLocaleString('zh-CN');
  const formatHealth = (value) => Math.round(value * 10 + 1e-9) / 10;
  const REWARDS = {
    attack: { name: '断层增幅', stat: '攻击力', percent: 10, text: '永久增加初始攻击力的 10%。', tone: 'coral' },
    health: { name: '复生矩阵', stat: '最大生命', percent: 10, text: '永久增加初始最大生命的 10%。', tone: 'rose' },
    shield: { name: '白曜护盾', stat: '额外护盾', percent: 50, text: '下一关增加一层，容量为最大生命的 50%。剩余层数跨关继承。', tone: 'pearl' },
    attackSpeed: { name: '超频神经', stat: '攻速', percent: 10, text: '永久增加初始攻速的 10%。', tone: 'gold' },
    dodge: { name: '相位跃迁', stat: '闪避距离', percent: 20, text: '永久增加初始闪避距离的 20%。', tone: 'cyan' },
  };
  const shieldPerLayer = REWARDS.shield.percent / 100;
  const saveNumber = (value) => valueInRange(value, Number.MAX_SAFE_INTEGER);
  const fighterUnlocked = (fighter, save) => (
    (!fighter.requiresCampaignClear || save.campaignCleared)
    && (!fighter.requiredCycle || save.clearedCycle >= fighter.requiredCycle)
    && (!fighter.requiresRushClear || save.rushBest >= bossRushCount)
  );
  const fighterUnlockText = (fighter) => fighter.requiresRushClear ? '通关首领连战后解锁' : fighter.requiredCycle ? `通关第 ${fighter.requiredCycle} 周目后解锁` : '通关首周目后解锁';

  function readUpgrades(saved) {
    return Object.fromEntries(Object.keys(REWARDS).map((id) => [id, saveNumber(saved?.[id])]));
  }

  function readShieldState(stored, maxLayers) {
    if (stored.shieldState && typeof stored.shieldState === 'object') {
      const layers = valueInRange(stored.shieldState.layers, maxLayers);
      const previousCapacity = Number(stored.shieldLayerCapacity) || 0.3;
      const fill = Math.min(1, Math.max(0, (Number(stored.shieldState.ratio) || 0) / previousCapacity));
      const ratio = fill * shieldPerLayer;
      return layers > 0 && ratio > 0 ? { layers, ratio } : { layers: 0, ratio: 0 };
    }
    const oldCapacity = 0.2;
    const remaining = Math.min(maxLayers, Math.max(0, Number(stored.shieldRatio) || 0) / oldCapacity);
    if (remaining === 0) return { layers: 0, ratio: 0 };
    const layers = Math.max(1, Math.ceil(remaining - 1e-9));
    return { layers, ratio: Math.min(1, remaining - layers + 1) * shieldPerLayer };
  }

  function initialProfile() {
    return {
      selected: fighters[0].id, music: true, sound: true, developerMode: false, bestScore: 0, clearedCycle: 0, reachedStage: 0,
      campaignCleared: false, campaignLength: levels.length, shieldLayerCapacity: shieldPerLayer,
      rushBest: 0, checkpoint: null, upgrades: readUpgrades(), shieldState: { layers: 0, ratio: 0 },
      cycleDeaths: 0, cycleBestCombo: 0, cycleResult: null, pendingReward: null,
    };
  }

  function readCheckpoint(saved) {
    const cycle = valueInRange(saved?.cycle, Number.MAX_SAFE_INTEGER);
    if (!cycle) return null;
    return {
      cycle,
      stage: valueInRange(saved.stage, levels.length - 1),
      score: valueInRange(saved.score, Number.MAX_SAFE_INTEGER),
    };
  }

  function sharedCheckpoint(stored) {
    if (Object.hasOwn(stored, 'checkpoint')) return readCheckpoint(stored.checkpoint);
    const legacy = fighters.map((fighter) => readCheckpoint(stored.checkpoints?.[fighter.id])).filter(Boolean);
    legacy.sort((left, right) => right.cycle - left.cycle || right.stage - left.stage || right.score - left.score);
    return legacy[0] ?? null;
  }

  function readCycleResult(saved, checkpoint) {
    const cycle = saveNumber(saved?.cycle);
    if (!cycle || checkpoint?.cycle !== cycle + 1 || checkpoint.stage !== 0) return null;
    return { cycle, score: saveNumber(saved.score), combo: saveNumber(saved.combo), deaths: saveNumber(saved.deaths) };
  }

  function readPendingReward(saved, checkpoint) {
    if (!saved || !Array.isArray(saved.options) || !checkpoint) return null;
    const { cycle, stage } = saved;
    if (!Number.isSafeInteger(cycle) || cycle < 1 || !Number.isInteger(stage) || stage < 0 || stage >= levels.length) return null;
    const lastStage = stage === levels.length - 1;
    if (checkpoint.cycle !== cycle + Number(lastStage) || checkpoint.stage !== (lastStage ? 0 : stage + 1)) return null;
    const options = [...new Set(saved.options)].filter((id) => typeof id === 'string' && Object.hasOwn(REWARDS, id));
    return options.length === 3 ? { cycle, stage, options } : null;
  }

  function readProfile() {
    let stored;
    try { stored = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { return initialProfile(); }
    if (!stored || typeof stored !== 'object') return initialProfile();
    let checkpoint = sharedCheckpoint(stored);
    const upgrades = readUpgrades(stored.upgrades);
    const previousLength = saveNumber(stored.campaignLength) || 10;
    let cycleResult = readCycleResult(stored.cycleResult, checkpoint);
    let cycleDeaths = saveNumber(stored.cycleDeaths);
    let cycleBestCombo = saveNumber(stored.cycleBestCombo);
    if (previousLength < levels.length && cycleResult) {
      checkpoint = { cycle: cycleResult.cycle, stage: previousLength, score: checkpoint.score };
      cycleDeaths = cycleResult.deaths;
      cycleBestCombo = cycleResult.combo;
      cycleResult = null;
    }
    const save = {
      ...initialProfile(),
      music: stored.music !== false,
      sound: stored.sound !== false,
      developerMode: stored.developerMode === true,
      bestScore: valueInRange(stored.bestScore, Number.MAX_SAFE_INTEGER),
      clearedCycle: valueInRange(stored.clearedCycle, Number.MAX_SAFE_INTEGER),
      reachedStage: valueInRange(stored.reachedStage, levels.length),
      campaignCleared: stored.campaignCleared === true || stored.tenStageCleared === true,
      rushBest: valueInRange(stored.rushBest, bossRushCount),
      checkpoint, upgrades,
      shieldState: readShieldState(stored, upgrades.shield),
      cycleDeaths, cycleBestCombo, cycleResult,
      pendingReward: readPendingReward(stored.pendingReward, checkpoint),
    };
    const selected = fighters.find((fighter) => fighter.id === stored.selected);
    if (selected && fighterUnlocked(selected, save)) save.selected = selected.id;
    return save;
  }

  const profile = readProfile();
  const heldKeys = new Set();
  const touches = new Map();
  const pressed = new Set();
  const heldActions = new Set(['left', 'right', 'guard']);
  const bindings = {
    KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', Space: 'jump', KeyW: 'jump',
    ArrowUp: 'jump', KeyJ: 'attack', KeyK: 'skill', KeyL: 'dash', KeyI: 'guard', KeyU: 'ultimate', ShiftLeft: 'dash',
  };
  const renderer = new window.NeonRenderer(ui.gameCanvas, { backdrop: 'city.webp' });
  const homeRenderer = new window.NeonRenderer(ui.homeFighterCanvas);
  const engine = new window.NeonEngine({ ...window.NeonContent, onEvent: onBattleEvent });
  let mode = 'title';
  let panelDismiss = null;
  let bannerTimeout = 0;
  let endingAt = 0;
  let stageEntry = null;
  let lastFrame = performance.now();
  let accumulator = 0;
  let audioContext = null;
  let master = null;
  let impactBuffer = null;
  let lastImpactAt = -Infinity;
  let scoreTrack;
  let hudStage = null;
  let pickupNotice = null;
  let rolePreview = null;
  let homeFighter = fighters.find((fighter) => fighter.id === profile.selected);
  let homePreviewAt = performance.now();
  let energyWasFull = false;

  function saveProfile() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(profile)); } catch { /* Play in memory. */ }
  }

  function updateTitle() {
    const checkpoint = profile.checkpoint;
    ui.startLabel.textContent = profile.pendingReward ? '领取增益' : profile.cycleResult ? '查看周目结算' : checkpoint ? '继续行动' : '开始行动';
    ui.newButton.hidden = !checkpoint;
    const stage = checkpoint?.stage ?? 0;
    const cycle = checkpoint?.cycle ?? 1;
    ui.heroProgress.textContent = `${cycleLabel(cycle)} · ${levels.length} 个战区`;
    ui.heroLocation.textContent = levels[stage].name;
    ui.routePosition.textContent = levels[stage].name;
    ui.routeCount.textContent = `${ordinal(stage)} / ${levels.length}`;
    ui.routeSteps.style.gridTemplateColumns = `repeat(${levels.length},minmax(0,1fr))`;
    ui.routeSteps.replaceChildren(...levels.map((level, index) => {
      const node = document.createElement('li');
      node.className = `route-step${index < stage ? ' is-done' : ''}${level.skyTheme ? ' is-sky' : ''}`;
      if (index === stage) node.setAttribute('aria-current', 'step');
      node.title = level.name;
      node.setAttribute('aria-label', `第 ${index + 1} 关 · ${level.name}`);
      node.textContent = ordinal(index);
      return node;
    }));
    ui.rushConsole.classList.toggle('is-open', profile.campaignCleared);
    ui.rushButton.querySelector('use').setAttribute('href', profile.campaignCleared ? '#i-play' : '#i-lock');
    ui.rushButtonText.textContent = profile.campaignCleared ? '开始连战' : '查看解锁条件';
    ui.rushRecord.textContent = profile.campaignCleared ? `连战最佳 ${profile.rushBest} / ${bossRushCount}` : '通关首周目后解锁';
    ui.developerButton.setAttribute('aria-pressed', String(profile.developerMode));
    ui.footerProgress.textContent = profile.bestScore ? `最佳行动 ${formatScore(profile.bestScore)} PTS` : '';
  }

  function selectFighter(fighter) {
    if (!fighterUnlocked(fighter, profile)) return;
    profile.selected = fighter.id;
    showHomeFighter(fighter);
    saveProfile();
    updateTitle();
    wakeAudio();
    cue('select');
  }

  function showHomeFighter(fighter) {
    homeFighter = fighter;
    homePreviewAt = performance.now();
    ui.pilotConsole.style.setProperty('--pilot', fighter.color);
    ui.homeFighterName.textContent = fighter.name;
    ui.homeFighterRole.textContent = fighter.role;
    ui.homeFighterCode.textContent = fighter.en;
    ui.homeFighterStatus.textContent = '当前出战';
    ui.homeFighterCanvas.setAttribute('aria-label', `${fighter.name}的待机动画`);
    homeRenderer.renderFighter(fighter, 0);
  }

  function showPanel(kicker, title, html, actions, dismiss = () => {}) {
    releaseInputs();
    panelDismiss = dismiss;
    ui.panelKicker.textContent = kicker;
    ui.panelTitle.textContent = title;
    ui.panelContent.innerHTML = html;
    ui.panelActions.replaceChildren();
    actions.forEach(({ label, run, primary, disabled }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn ${primary ? 'btn-primary' : 'btn-secondary'}`;
      button.textContent = label;
      button.disabled = Boolean(disabled);
      button.addEventListener('click', run);
      ui.panelActions.append(button);
    });
    if (!ui.panel.open) ui.panel.showModal();
    (ui.panelContent.querySelector('.reward-card') || ui.panelActions.querySelector('.btn-primary:enabled') || ui.panelClose).focus({ preventScroll: true });
  }

  function closePanel(restore = false) {
    const dismiss = panelDismiss;
    panelDismiss = null;
    if (ui.panel.open) ui.panel.close();
    ui.panel.classList.remove('is-roster', 'is-city-map', 'is-reward');
    rolePreview = null;
    if (restore) {
      dismiss?.();
      if (mode === 'game' && engine.state.status === 'playing') ui.gameCanvas.focus({ preventScroll: true });
    }
  }

  function showRoleArchive(fighterId = profile.selected) {
    const fighter = fighters.find((entry) => entry.id === fighterId);
    const locked = !fighterUnlocked(fighter, profile);
    const tabs = fighters.map((entry) => `<button type="button" class="dossier-tab" data-dossier="${entry.id}" aria-pressed="${entry === fighter}">${icon(fighterUnlocked(entry, profile) ? entry.id : 'lock')}${entry.name}</button>`).join('');
    const stats = [['生命值', fighter.stats.hp], ['移动速度', fighter.stats.speed], ['基础普攻', fighter.stats.damage]];
    const abilities = [[fighter.skill, 'K', `${fighter.skill.cost} 能量 · ${SKILL_COOLDOWN} 秒冷却`], [fighter.ultimate, 'U', '满能量 · 0.5 秒时停']];
    ui.panel.classList.add('is-roster');
    showPanel('FIGHTER ARCHIVE', '角色档案', `
      <div style="--dossier-accent:${fighter.color}">
        <div class="dossier-switch" role="group" aria-label="切换角色">${tabs}</div>
        <div class="dossier-layout">
          <figure class="dossier-preview">
            <canvas id="dossierCanvas" width="560" height="380" aria-label="${fighter.name}的待机动画"></canvas>
            <dl class="dossier-stats">${stats.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
          </figure>
          <div class="dossier-copy">
            <div class="dossier-name"><h3>${fighter.name}</h3><small>${fighter.en}</small></div>
            <div class="dossier-role">${fighter.role}</div>
            ${locked ? `<p class="dossier-lock">${fighterUnlockText(fighter)}</p>` : ''}
            <p>${fighter.bio}</p>
            <div class="dossier-skills">${abilities.map(([ability, key, cost]) => `<div class="dossier-skill"><strong><kbd>${key}</kbd> ${ability.name}</strong><span>${ability.description}</span><small>${cost}</small></div>`).join('')}</div>
            <ul class="dossier-notes">${fighter.styleNotes.map((note) => `<li>${note}</li>`).join('')}</ul>
            <p>${fighter.controlsTip}</p>
          </div>
        </div>
      </div>`, [
      { label: locked ? `${fighter.name}尚未解锁` : `选用${fighter.name}`, primary: true, disabled: locked, run: () => { selectFighter(fighter); closePanel(true); } },
      { label: '返回', run: () => closePanel(true) },
    ], () => ui.rosterButton.focus());
    const previewRenderer = new window.NeonRenderer($('dossierCanvas'));
    rolePreview = { renderer: previewRenderer, fighter, startedAt: performance.now() };
    previewRenderer.renderFighter(fighter, 0);
    for (const tab of ui.panelContent.querySelectorAll('[data-dossier]')) {
      tab.addEventListener('click', () => {
        if (tab.dataset.dossier !== fighterId) showRoleArchive(tab.dataset.dossier);
      });
      if (tab.dataset.dossier === fighterId) tab.focus({ preventScroll: true });
    }
  }

  function showHelp() {
    const fighter = fighters.find((entry) => entry.id === profile.selected);
    const keyboard = [
      ['<kbd>A</kbd><kbd>D</kbd>', '移动（也可用方向键）'], ['<kbd>SPACE</kbd>', '跳跃'],
      ['<kbd>J</kbd>', '连续轻按接三段连击'], ['<kbd>K</kbd>', `技能 · ${fighter.skill.name} · ${SKILL_COOLDOWN} 秒冷却`],
      ['<kbd>L</kbd>', '无敌闪避'], ['<kbd>I</kbd>', '格挡 / 精准弹反'],
      ['<kbd>U</kbd>', `奥义 · ${fighter.ultimate.name}`], ['<kbd>ESC</kbd>', '暂停'],
    ];
    showPanel('COMBAT MANUAL', '操作指南', `<p>向右突破每个街区。攻击命中与弹反可积累能量，按 U 释放奥义会让战场暂停半秒。普通敌人每波结束掉落血瓶，拾取可回复三分之一最大生命。进入下一关时恢复满血，每过一关可从三张增益卡中选一张。</p><div class="guide-grid">${keyboard.map(([key, label]) => `<div>${key} ${label}</div>`).join('')}</div><h3>${fighter.name} · ${fighter.role}</h3><p>${fighter.bio}</p><p>敌人出现预警时，闪避或在命中前按下格挡。精准格挡可把远程弹丸弹回去。手机可横屏游玩，触控按钮位于战场下方。</p>`, [
      { label: '明白了', primary: true, run: () => closePanel(true) },
    ]);
  }

  function showMap() {
    const checkpoint = profile.checkpoint;
    const current = mode === 'game' ? engine.state.stage : checkpoint?.stage ?? 0;
    const cycle = mode === 'game' ? engine.state.cycle : checkpoint?.cycle ?? 1;
    const data = { levels, current, reached: profile.reachedStage, cycle };
    ui.panel.classList.add('is-city-map');
    showPanel('CITY ROUTE', '临渊城 · 天空之域 · 星海边境', window.NeonCityMap.render(data), [
      { label: '返回', primary: true, run: () => closePanel(true) },
    ]);
    window.NeonCityMap.bind(ui.panelContent, data);
  }

  function showBossRush() {
    if (!profile.campaignCleared) {
      showPanel('BOSS RELAY', '首领连战尚未解锁', `<p>打通 ${levels.length} 关战役的首周目后，即可挑战首领连战。</p>`, [
        { label: '返回', primary: true, run: () => closePanel(true) },
      ], () => ui.rushButton.focus());
      return;
    }
    showPanel('BOSS RELAY', '首领连战', `<p>按战役顺序挑战前 ${bossRushCount} 名首领，采用首周目难度。每一战以满血开场，通关后解锁「浪客」。</p>`, [
      { label: '进入连战', primary: true, run: startBossRush },
      { label: '返回', run: () => closePanel(true) },
    ], () => ui.rushButton.focus());
  }

  function startBossRush() {
    if (profile.campaignCleared) begin(1, 0, 0, true);
  }

  function rememberCheckpoint(cycle, stage, score) {
    profile.checkpoint = { cycle, stage, score };
  }

  function resetToInitialProfile() {
    Object.assign(profile, initialProfile());
    updateSoundButton();
    returnToTitle();
  }

  function requestProfileReset() {
    if (mode !== 'title') return;
    showPanel('RESET SAVE', '归零存档？', '<p>共享战役进度、增益、解锁和最高积分将全部清空。所选角色与音效恢复默认设置，开发者模式关闭。</p>', [
      { label: '保留存档', primary: true, run: () => closePanel(true) },
      { label: '确认归零', run: () => {
        try { localStorage.removeItem(SAVE_KEY); } catch { /* The in-memory save is still reset. */ }
        resetToInitialProfile();
      } },
    ], () => ui.resetButton.focus());
  }

  function begin(cycle, stage, score = 0, bossRush = false) {
    closePanel();
    wakeAudio();
    cue('start');
    mode = 'game';
    document.body.classList.add('playing');
    ui.titleScreen.hidden = true;
    ui.gameScreen.hidden = false;
    ui.rosterButton.hidden = true;
    ui.resetButton.hidden = true;
    ui.developerButton.hidden = true;
    endingAt = 0;
    hudStage = null;
    energyWasFull = false;
    renderer.reset?.();
    const state = engine.reset(profile.selected, cycle, stage, { bossRush, developerMode: profile.developerMode, upgrades: profile.upgrades, shieldState: profile.shieldState });
    state.score = score;
    if (!bossRush) state.bestCombo = profile.cycleBestCombo;
    stageEntry = { cycle, stage, score };
    if (!bossRush) {
      profile.cycleResult = null;
      rememberCheckpoint(cycle, stage, score);
      saveProfile();
    }
    releaseInputs();
    accumulator = 0;
    scoreTrack?.reset();
    updateHud(state);
    renderer.render(state, 0, state.time);
    window.scrollTo(0, 0);
    ui.gameCanvas.focus({ preventScroll: true });
  }

  function startCampaign() {
    if (profile.pendingReward) { showReward(); return; }
    if (profile.cycleResult) { showCycleResult(); return; }
    const saved = profile.checkpoint;
    begin(saved?.cycle ?? 1, saved?.stage ?? 0, saved?.score ?? 0);
  }

  function startNewCampaign() {
    // Keep unlock milestones and preferences separate from this run's build.
    const fresh = initialProfile();
    for (const key of ['bestScore', 'checkpoint', 'upgrades', 'shieldState', 'cycleDeaths',
      'cycleBestCombo', 'cycleResult', 'pendingReward']) {
      profile[key] = fresh[key];
    }
    begin(1, 0);
  }

  function returnToTitle() {
    closePanel();
    releaseInputs();
    mode = 'title';
    endingAt = 0;
    document.body.classList.remove('playing');
    ui.gameScreen.hidden = true;
    ui.titleScreen.hidden = false;
    ui.rosterButton.hidden = false;
    ui.resetButton.hidden = false;
    ui.developerButton.hidden = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    showHomeFighter(fighters.find((fighter) => fighter.id === profile.selected));
    updateTitle();
    ui.startButton.focus();
  }

  function pause() {
    if (mode !== 'game' || ui.panel.open || engine.state.status !== 'playing') return;
    const isRush = engine.state.bossRush;
    showPanel('SIGNAL PAUSED', isRush ? '连战暂停' : '行动暂停', isRush ? '<p>重开连战将回到第一战。</p>' : '<p>返回主菜单后，可从本关起点满血继续。</p>', [
      { label: '继续战斗', primary: true, run: () => closePanel(true) },
      { label: isRush ? '重开连战' : '重打本关', run: isRush ? startBossRush : retryStage },
      { label: '主菜单', run: returnToTitle },
    ]);
  }

  function retryStage() {
    const { cycle, stage, score } = stageEntry;
    begin(cycle, stage, score);
  }

  function showBanner(label, title, description, duration = 2.2, ultimate = false) {
    ui.bannerLabel.textContent = label;
    ui.bannerTitle.textContent = title;
    ui.bannerText.textContent = description;
    ui.battleBanner.classList.toggle('is-ultimate', ultimate);
    ui.battleBanner.hidden = false;
    bannerTimeout = duration;
  }

  function onBattleEvent(type, detail) {
    renderer.event(type, detail);
    cue(type, detail);
    const state = engine.state;
    if (type === 'stage') {
      pickupNotice = null;
      showBanner(`STAGE ${ordinal(detail.stage)} · ${cycleInfo(state.cycle).en}`, detail.level.name, detail.level.brief, 2.55);
    }
    if (type === 'boss' && detail.phase === 1) showBanner(state.bossRush ? `BOSS ${ordinal(state.stage)} / ${bossRushCount}` : 'TARGET ACQUIRED', detail.enemy.name, detail.enemy.config?.epithet || '首领出现 · 留意攻击预警', 2.15);
    if (type === 'boss' && detail.phase === 2) showBanner('OVERDRIVE', '首领进入过载', '留意变招与二段攻击', 1.55);
    if (type === 'parry') showBanner('PERFECT GUARD', '精准弹反', '能量回充', .8);
    if (type === 'ultimate') showBanner('OVERDRIVE', detail.ability.name, state.player.fighter.en, .9, true);
    if (type === 'pickup') pickupNotice = {
      text: detail.amount > 0 ? `血瓶已拾取 · +${Number(detail.amount.toFixed(1))} 生命` : '血瓶已拾取 · 生命已满',
      until: state.time + 1.6,
    };
    if ((type === 'damage' || type === 'guard') && !state.bossRush && detail.shieldDamage > 0) {
      rememberShield(state.player);
      saveProfile();
    }
    if (type === 'hit' && !state.bossRush && state.bestCombo > profile.cycleBestCombo) {
      profile.cycleBestCombo = state.bestCombo;
      saveProfile();
    }
    if (['clear', 'victory', 'defeat'].includes(type)) registerResult(state);
  }

  function rememberShield(player) {
    profile.shieldState = { layers: player.shieldLayers, ratio: player.shield / player.maxHp };
  }

  function offerReward(cycle, stage) {
    const available = Object.keys(REWARDS);
    const options = Array.from({ length: 3 }, () => available.splice(Math.floor(Math.random() * available.length), 1)[0]);
    return { cycle, stage, options };
  }

  function registerResult(state) {
    if (state.bossRush && state.status !== 'defeat') {
      profile.rushBest = Math.max(profile.rushBest, state.stage + 1);
      saveProfile();
      if (state.status === 'clear') showBanner('BOSS RELAY', `已击破 ${state.stage + 1} / ${bossRushCount}`, '进入下一场', .86);
    } else if (!state.bossRush) {
      rememberShield(state.player);
      profile.cycleBestCombo = Math.max(profile.cycleBestCombo, state.bestCombo);
      if (state.status === 'defeat') {
        profile.cycleDeaths += 1;
      } else {
        profile.bestScore = Math.max(profile.bestScore, state.score);
        profile.reachedStage = Math.max(profile.reachedStage, state.stage + 1);
        if (state.status === 'clear') {
          rememberCheckpoint(state.cycle, state.stage + 1, state.score);
        } else {
          profile.clearedCycle = Math.max(profile.clearedCycle, state.cycle);
          profile.campaignCleared = true;
          profile.cycleResult = { cycle: state.cycle, score: state.score, combo: profile.cycleBestCombo, deaths: profile.cycleDeaths };
          profile.cycleDeaths = 0;
          profile.cycleBestCombo = 0;
          rememberCheckpoint(state.cycle + 1, 0, state.score);
        }
        profile.pendingReward = offerReward(state.cycle, state.stage);
      }
      saveProfile();
    }
    releaseInputs();
    endingAt = performance.now() + 520;
  }

  function advanceStage() {
    closePanel();
    hudStage = null;
    renderer.reset?.();
    const campaignBuild = engine.state.bossRush ? undefined : { upgrades: profile.upgrades, shieldState: profile.shieldState };
    if (!engine.advance(campaignBuild)) return;
    const { cycle, stage, score } = engine.state;
    stageEntry = { cycle, stage, score };
    ui.gameCanvas.focus({ preventScroll: true });
  }

  function rewardHistory() {
    const items = Object.entries(REWARDS).filter(([id]) => profile.upgrades[id] > 0).map(([id, { stat, percent, tone: color }]) => {
      const count = profile.upgrades[id];
      const value = id === 'shield' ? `${profile.shieldState.layers} 层剩余` : `+${count * percent}%`;
      const note = id === 'shield' ? `每层 ${percent}% · 累计 ${count} 层` : `已叠加 ${count} 次`;
      return `<li class="reward-${color}">${icon(`reward-${id}`)}<span><b>${stat} ${value}</b><small>${note}</small></span></li>`;
    });
    return `<section class="reward-history" aria-labelledby="rewardHistoryTitle"><h3 id="rewardHistoryTitle">已获得的增益</h3>${items.length ? `<ul>${items.join('')}</ul>` : '<p>本存档尚未获得增益。</p>'}</section>`;
  }

  function showReward() {
    const reward = profile.pendingReward;
    if (!reward) return;
    const dismiss = mode === 'game' ? returnToTitle : () => ui.startButton.focus();
    ui.panel.classList.add('is-reward');
    const cards = reward.options.map((id) => {
      const { name, stat, percent, text, tone: color } = REWARDS[id];
      const owned = profile.upgrades[id];
      return `<button class="reward-card reward-${color}" data-reward="${id}" type="button">
        <span class="reward-type"><span>${stat}</span><small>已持有 ${owned}</small></span>
        <span class="reward-art" aria-hidden="true">${icon(`reward-${id}`)}</span>
        <strong class="reward-bonus">${id === 'shield' ? '+1 <small>层</small>' : `+${percent}%`}</strong><b class="reward-name">${name}</b>
        <span class="reward-description">${text}</span><span class="reward-pick" aria-hidden="true">选择此卡</span>
      </button>`;
    }).join('');
    showPanel('AUGMENT CACHE', '选择一张增益卡', `<p class="reward-intro">${cycleLabel(reward.cycle)} · 第 ${reward.stage + 1} 关已突破。已选增益可叠加，跨关与跨周目继承。</p><div class="reward-grid" aria-label="增益选项">${cards}</div>${rewardHistory()}`, [
      { label: '返回主菜单', run: () => closePanel(true) },
    ], dismiss);
    for (const card of ui.panelContent.querySelectorAll('[data-reward]')) {
      card.addEventListener('click', () => {
        if (profile.pendingReward !== reward) return;
        const id = card.dataset.reward;
        profile.upgrades[id] += 1;
        if (id === 'shield') {
          const { layers, ratio } = profile.shieldState;
          profile.shieldState = { layers: layers + 1, ratio: layers ? ratio : shieldPerLayer };
        }
        profile.pendingReward = null;
        saveProfile();
        wakeAudio();
        cue('reward');
        if (reward.stage === levels.length - 1) {
          closePanel();
          showCycleResult();
        } else if (mode === 'game') {
          advanceStage();
        } else {
          const { cycle, stage, score } = profile.checkpoint;
          begin(cycle, stage, score);
        }
      });
    }
  }

  function showCycleResult() {
    const result = profile.cycleResult;
    if (!result) return;
    const nextCycle = result.cycle + 1;
    const unlocks = { 1: '新斗士「游龙」与首领连战', 2: '新斗士「烛渊」' };
    const unlocked = unlocks[result.cycle] ? `<p class="cycle-unlocks">已解锁${unlocks[result.cycle]}。</p>` : '';
    const stats = `<div class="result-grid cycle-result"><div><strong>${formatScore(result.score)}</strong>行动积分</div><div><strong>${result.combo}</strong>最高连击</div><div><strong>${result.deaths}</strong>死亡次数</div></div>`;
    showPanel('CYCLE CLEARED', `${cycleLabel(result.cycle)}结算`, `<p>${cycleInfo(nextCycle).description} 新周目满血开场，行动积分与增益继续累计。</p>${stats}${unlocked}`, [
      { label: `进入${cycleLabel(nextCycle)}`, primary: true, run: () => begin(nextCycle, 0, result.score) },
      { label: '主菜单', run: returnToTitle },
    ], returnToTitle);
  }

  function showResult(state) {
    const complete = state.status === 'victory';
    const lost = state.status === 'defeat';
    if (state.bossRush) {
      const beaten = complete ? bossRushCount : state.stage;
      const unlock = complete ? '<p class="cycle-unlocks">新斗士「浪客」已解锁。</p>' : '';
      showPanel('BOSS RELAY', complete ? '首领连战完成' : '连战中断', `<p>本次击败 ${beaten} / ${bossRushCount} 名首领，获得 ${formatScore(state.score)} 行动积分。</p>${unlock}`, [
        { label: complete ? '返回主菜单' : '重开连战', primary: true, run: complete ? returnToTitle : startBossRush },
        ...(complete ? [] : [{ label: '主菜单', run: returnToTitle }]),
      ], returnToTitle);
      return;
    }
    if (profile.pendingReward) { showReward(); return; }
    if (complete) { showCycleResult(); return; }
    const description = lost ? `从${state.level.name}的起点重新挑战。` : '进入下一关后恢复满血。';
    const proceed = lost ? { label: '重打本关', primary: true, run: retryStage } : { label: '进入下一关', primary: true, run: advanceStage };
    const stats = `<div class="result-grid"><div><strong>${formatScore(state.score)}</strong>行动积分</div><div><strong>${state.bestCombo || 0}</strong>最高连击</div></div>`;
    const actions = [proceed, { label: '主菜单', run: returnToTitle }];
    showPanel(lost ? 'SIGNAL LOST' : 'STAGE CLEARED', lost ? '行动中断' : '街区突破', `<p>${description}</p>${stats}`, actions, returnToTitle);
  }

  function updateHud(state) {
    const { player, boss, level } = state;
    const stageKey = `${state.cycle}-${level.id}-${player.fighter.id}`;
    if (hudStage !== stageKey) {
      hudStage = stageKey;
      ui.gameChapter.textContent = state.bossRush ? `首领连战 · 第 ${state.stage + 1} / ${bossRushCount} 战` : `${cycleLabel(state.cycle)} · 第 ${state.stage + 1} 关`;
      ui.developerIndicator.hidden = !state.developerMode;
      ui.gameStage.textContent = level.name;
      ui.hudName.textContent = player.fighter.name;
      ui.arena.style.setProperty('--fighter', player.fighter.color);
      ui.hudIcon.style.setProperty('--fighter', player.fighter.color);
      ui.hudIcon.innerHTML = icon(player.fighter.id);
      ui.hudSkill.style.setProperty('--fighter', player.fighter.color);
      ui.hudSkillGlyph.innerHTML = icon(`skill-${player.fighter.id}`);
      ui.hudSkillName.textContent = player.fighter.skill.name;
      ui.combatSkill.innerHTML = `<kbd>K</kbd> ${player.fighter.skill.name} · ${player.fighter.skill.cost} 能量`;
      ui.combatUltimate.innerHTML = `<kbd>U</kbd> ${player.fighter.ultimate.name}`;
    }
    ui.hudHpText.textContent = `${formatHealth(player.hp)} / ${formatHealth(player.maxHp)}`;
    ui.hudHp.style.transform = `scaleX(${Math.max(0, player.hp / player.maxHp)})`;
    ui.hudEnergy.style.transform = `scaleX(${player.energy / player.maxEnergy})`;
    const shieldActive = player.shieldLayers > 0 && player.shield > 0;
    const shieldText = shieldActive ? `护盾 ×${player.shieldLayers} · ${formatHealth(player.shield)} / ${formatHealth(player.maxShield)}` : '';
    ui.hudShieldRow.hidden = !shieldActive;
    ui.hudShield.style.transform = `scaleX(${shieldActive ? Math.min(1, player.shield / player.maxShield) : 0})`;
    if (ui.hudShieldText.textContent !== shieldText) ui.hudShieldText.textContent = shieldText;
    const remaining = Math.max(0, player.skillCooldown || 0);
    const energyAvailable = player.energy >= player.fighter.skill.cost;
    const skillStatus = remaining > 0 ? `${(Math.ceil(remaining * 10) / 10).toFixed(1)}s` : energyAvailable ? '就绪' : '能量不足';
    ui.hudSkill.style.setProperty('--cooldown-progress', Math.min(1, remaining / SKILL_COOLDOWN));
    ui.hudSkill.classList.toggle('is-cooling', remaining > 0);
    ui.hudSkill.classList.toggle('is-empty', !energyAvailable && remaining === 0);
    if (ui.hudSkillCd.textContent !== skillStatus) ui.hudSkillCd.textContent = skillStatus;
    const energyFull = player.energy >= player.maxEnergy;
    ui.hudEnergy.parentElement.classList.toggle('is-full', energyFull);
    ui.hudReady.hidden = !energyFull;
    if (energyFull && !energyWasFull) cue('energyReady');
    energyWasFull = energyFull;
    ui.hudWave.textContent = state.bossRush ? `BOSS ${ordinal(state.stage)} / ${bossRushCount}` : `WAVE ${ordinal(state.wave)} / ${String(state.totalWaves).padStart(2, '0')}`;
    ui.hudScore.textContent = String(Math.floor(state.score)).padStart(6, '0');
    ui.hudBoss.hidden = !boss || boss.hp <= 0;
    if (boss) {
      ui.hudBoss.classList.toggle('is-telegraphing', Boolean(boss.telegraph?.name));
      ui.hudBossName.textContent = boss.name;
      ui.hudBossPhase.textContent = boss.telegraph?.name || (boss.phase === 2 ? '过载' : '首领');
      ui.hudBossHp.style.transform = `scaleX(${Math.max(0, boss.hp / boss.maxHp)})`;
      ui.hudBossHpText.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
    }
    ui.hudCombo.hidden = state.combo < 2;
    ui.hudComboCount.textContent = state.combo;
    const chain = player.comboExpires > 0 ? player.comboStep : 0;
    for (let index = 0; index < ui.chainSteps.children.length; index += 1) {
      ui.chainSteps.children[index].classList.toggle('is-active', index < chain);
    }
    const walking = state.status === 'playing' && state.nextX != null;
    const canCollect = state.status === 'playing' && state.pickups?.length && !state.arena;
    const notice = pickupNotice?.until > state.time ? pickupNotice.text : '';
    const hint = notice || (canCollect ? (player.hp >= player.maxHp ? '血瓶 · 靠近拾取' : '血瓶 · 靠近拾取，回复 1/3 最大生命') : walking ? '向右移动，继续突破' : '');
    ui.battleHint.hidden = !hint || !ui.battleBanner.hidden;
    ui.battleHint.classList.toggle('is-pickup', Boolean(notice || canCollect));
    if (ui.battleHint.textContent !== hint) ui.battleHint.textContent = hint;
    ui.combatStatus.textContent = `${level.location} · 能量 ${Math.floor(player.energy)}%`;
  }

  function releaseInputs() {
    heldKeys.clear();
    pressed.clear();
    for (const { button } of touches.values()) button.classList.remove('is-held');
    touches.clear();
  }

  function readInputs() {
    const input = {};
    for (const code of heldKeys) input[bindings[code]] = true;
    for (const { action } of touches.values()) if (heldActions.has(action)) input[action] = true;
    for (const action of pressed) input[action] = true;
    pressed.clear();
    return input;
  }

  function frame(now) {
    const dt = Math.min(.06, (now - lastFrame) / 1000);
    lastFrame = now;
    if (mode === 'game') {
      const state = engine.state;
      if (!ui.panel.open) {
        if (state.status === 'playing') {
          accumulator += dt;
          while (accumulator >= 1 / 60 && state.status === 'playing') {
            engine.step(1 / 60, readInputs());
            accumulator -= 1 / 60;
          }

        }
        if (bannerTimeout > 0) {
          bannerTimeout -= dt;
          if (bannerTimeout <= 0) ui.battleBanner.hidden = true;
        }
        if (endingAt && now >= endingAt) {
          endingAt = 0;
          if (state.bossRush && state.status === 'clear') advanceStage();
          else showResult(state);
        }
      }
      updateHud(state);
      renderer.render(state, ui.panel.open ? 0 : dt, state.time);
    } else if (rolePreview) {
      rolePreview.renderer.renderFighter(rolePreview.fighter, (now - rolePreview.startedAt) / 1000);
    } else if (!ui.panel.open && !document.hidden) {
      homeRenderer.renderFighter(homeFighter, (now - homePreviewAt) / 1000);
    }
    if (scoreTrack && audioContext.state === 'running') {
      const active = profile.sound && profile.music && mode === 'game' && !ui.panel.open &&
        engine.state.status === 'playing' && !(engine.state.timeStopRemaining > 0);
      scoreTrack.setActive(active);
      if (active) scoreTrack.tick(engine.state);
    }
    requestAnimationFrame(frame);
  }

  function updateSoundButton() {
    $('musicButton').setAttribute('aria-pressed', String(profile.music && profile.sound));
    ui.soundButton.setAttribute('aria-pressed', String(profile.sound));
    ui.soundButton.setAttribute('aria-label', profile.sound ? '关闭全部声音' : '开启声音');
    ui.soundButton.querySelector('use').setAttribute('href', `#i-${profile.sound ? 'sound' : 'mute'}`);
  }

  function wakeAudio() {
    if (!profile.sound) return;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      if (!audioContext) {
        audioContext = new Audio();
        master = audioContext.createGain();
        master.gain.value = .27;
        scoreTrack = new window.NeonScore(audioContext, master);
        const compressor = audioContext.createDynamicsCompressor();
        compressor.threshold.value = -17;
        compressor.knee.value = 22;
        compressor.ratio.value = 4;
        compressor.attack.value = .003;
        compressor.release.value = .12;
        master.connect(compressor);
        compressor.connect(audioContext.destination);
      }
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    } catch { /* Audio is optional. */ }
  }

  function tone(from, to, duration, volume, type = 'triangle', offset = 0) {
    if (!profile.sound || audioContext?.state !== 'running') return;
    const t = audioContext.currentTime + offset;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, t);
    oscillator.frequency.exponentialRampToValueAtTime(to, t + duration);
    envelope.gain.setValueAtTime(.001, t);
    envelope.gain.exponentialRampToValueAtTime(volume, t + .009);
    envelope.gain.exponentialRampToValueAtTime(.001, t + duration);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(t);
    oscillator.stop(t + duration + .012);
  }

  function impactNoise(frequency, duration, volume, resonance = .8, offset = 0) {
    if (!impactBuffer) {
      impactBuffer = audioContext.createBuffer(1, Math.ceil(audioContext.sampleRate * .22), audioContext.sampleRate);
      const samples = impactBuffer.getChannelData(0);
      for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;
    }
    const start = audioContext.currentTime + offset;
    const noise = audioContext.createBufferSource();
    const filter = audioContext.createBiquadFilter();
    const envelope = audioContext.createGain();
    noise.buffer = impactBuffer;
    filter.type = 'bandpass';
    filter.Q.value = resonance;
    filter.frequency.setValueAtTime(frequency, start);
    filter.frequency.exponentialRampToValueAtTime(frequency * .52, start + duration);
    envelope.gain.setValueAtTime(.001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .004);
    envelope.gain.exponentialRampToValueAtTime(.001, start + duration);
    noise.connect(filter);
    filter.connect(envelope);
    envelope.connect(master);
    noise.start(start, Math.random() * .035, duration);
  }

  function enemyImpact({ target, amount, blocked, heavy, ranged, attackKind }) {
    if (!profile.sound || audioContext?.state !== 'running' || audioContext.currentTime - lastImpactAt < .029) return;
    lastImpactAt = audioContext.currentTime;
    if (blocked) {
      impactNoise(5200, .033, .9, 1.8);
      tone(1430, 880, .085, .34, 'triangle', .005);
      return;
    }
    const boss = target?.kind === 'boss';
    const armored = target?.kind === 'guard' || target?.kind === 'heavy';
    const shot = ranged || attackKind === 'projectile';
    const accent = amount >= 25 || heavy;
    impactNoise(shot ? 4600 : 3650, accent ? .042 : .027, accent ? 1.07 : .86, .95);
    impactNoise(shot ? 1820 : boss ? 870 : 1390, accent ? .093 : .055, accent ? .8 : .57, armored ? 1.55 : .85, .004);
    tone(shot ? 171 : boss ? 110 : 152, boss ? 37 : 55, accent ? .131 : .086, accent ? .91 : .66, 'triangle', .003);
    if (armored || accent) tone(armored ? 830 : 496, 192, .081, .29, 'triangle', .009);
  }

  function cue(event, detail = {}) {
    if (!profile.sound || audioContext?.state !== 'running') return;
    const timbre = { ninja:1.24, pirate:.58, cowboy:1.48, monk:.72, mage:1.78, dragon:.9, ronin:1.08 }[detail.source?.fighter?.id] || 1;
    if (['dash','skill','ultimate','attack'].includes(event)) {
      impactNoise((detail.ranged ? 5500 : 2260)*timbre,.16,event === 'attack' ? .24 : .39,1.3);
    }
    if (event === 'boss' || event === 'ultimate' || (event === 'kill' && detail.target?.kind === 'boss')) {
      tone(114,33,.83,.56,'sine');
      for (let i=0;i<4;i++) impactNoise(1850/(i+1),.18,.37,1,i*.095);
    }
    switch (event) {
      case 'select': tone(430, 670, .11, .17); break;
      case 'start': tone(145, 350, .22, .3, 'triangle'); break;
      case 'attack': {
        const step = detail.comboStep || 1;
        tone(detail.ranged ? 192 + 33 * step : 144 + 25 * step, step === 3 ? 44 : 73, step === 3 ? .19 : .1, .11 + step * .034, 'sawtooth');
        if (step === 3 && profile.sound && audioContext?.state === 'running') impactNoise(1880, .085, .22);
        break;
      }
      case 'hit': enemyImpact(detail); break;
      case 'damage':
        if (profile.sound && audioContext?.state === 'running') impactNoise(detail.shieldDamage ? 5700 : 2100, .052, .62, 1.4);
        tone(detail.shieldDamage ? 420 : 144, detail.shieldBroken ? 65 : 48, .16, .39, 'triangle');
        if (detail.shieldBroken) tone(976, 248, .16, .2, 'square', .025);
        break;
      case 'dash': tone(325, 66, .19, .1, 'triangle'); break;
      case 'guard': tone(310, 190, .09, .16, 'square'); break;
      case 'parry':
        [855,1290,2190].forEach(hz => tone(hz,hz*.97,.52,.17,'sine'));
        impactNoise(4800,.09,.48);
        break;
      case 'skill':
        [1,1.5,2].forEach((ratio,i) => tone(180*timbre*ratio,340*timbre*ratio,.36,.18,'triangle',i*.044));
        break;
      case 'ultimate': tone(70, 37, .58, .38, 'sawtooth'); tone(185, 680, .46, .21, 'triangle', .06); break;
      case 'energyReady': [523, 784, 1047].forEach((note, i) => tone(note, note * 1.04, .2, .22, 'triangle', i * .07)); break;
      case 'reward': [392, 587, 784].forEach((note, i) => tone(note, note * 1.035, .26, .21, 'triangle', i * .06)); break;
      case 'boss': tone(76, 49, .5, .33, 'sawtooth'); break;
      case 'enemyAttack': {
        if (detail.enemyKind !== 'boss' || !detail.telegraph?.name) break;
        const voice = {
          anchorBoss: [112, 39, .33, 'triangle'], bellBoss: [475, 142, .18, 'square'],
          mirrorBoss: [570, 1020, .24, 'sine'], sifuBoss: [82, 161, .32, 'triangle'],
          tideBoss: [230, 56, .34, 'sawtooth'],
          furnaceBoss: [129, 29, .33, 'square'], ossuaryBoss: [1100, 247, .28, 'triangle'],
          reactorBoss: [220, 880, .31, 'sawtooth'], trenchBoss: [65, 33, .36, 'sine'],
          eclipseBoss: [303, 70, .42, 'triangle'],
          raptorBoss: [1410, 202, .26, 'triangle'], stagBoss: [678, 1559, .35, 'sine'],
          mantaBoss: [492, 76, .44, 'triangle'], scorpionBoss: [176, 53, .32, 'sawtooth'],
          cerberusBoss: [184,47,.38,'triangle'], mothBoss: [1412,642,.42,'sine'],
          serpentBoss: [243,893,.36,'triangle'], tortoiseBoss: [116,32,.49,'sawtooth'],
          chronosBoss: [932,233,.62,'sine'],
          whaleBoss: [98, 31, .61, 'sine'],
        }[detail.source.type];
        if (voice) tone(voice[0], voice[1], voice[2], .20, voice[3]);
        if (engine.state.level.skyTheme && profile.sound && audioContext?.state === 'running') {
          impactNoise(3240, .047, .28, 1.7);
          tone(61, 30, .27, .31, 'sine');
        }
        break;
      }
      case 'drop': tone(420, 610, .14, .16, 'triangle'); break;
      case 'pickup': [465, 698, 932].forEach((note, i) => tone(note, note * 1.05, .2, .22, 'sine', i * .055)); break;
      case 'clear':
      case 'victory': [262, 330, 392, 523].forEach((note, i) => tone(note, note * 1.02, .34, .18, 'triangle', .10 * i)); break;
      case 'defeat': tone(180, 37, .55, .4, 'triangle'); break;
      default: break;
    }
  }

  $('musicButton').addEventListener('click', () => {
    profile.music = !profile.sound || !profile.music;
    if (profile.music) profile.sound = true;
    saveProfile();
    updateSoundButton();
    wakeAudio();
    cue('select');
  });

  ui.startButton.addEventListener('click', startCampaign);
  ui.newButton.addEventListener('click', () => showPanel('NEW RUN', '开始新的行动？', '<p>从第一周目的锈雨船坞重新出发。当前积分、最高积分、全部增益和护盾将清零，死亡次数与连击纪录重新统计。已解锁角色和首领连战进度保留。</p>', [
    { label: '重新出发', primary: true, run: startNewCampaign },
    { label: '返回', run: () => closePanel(true) },
  ]));
  ui.helpButton.addEventListener('click', showHelp);
  ui.resetButton.addEventListener('click', requestProfileReset);
  ui.developerButton.addEventListener('click', () => {
    profile.developerMode = !profile.developerMode;
    saveProfile();
    updateTitle();
    wakeAudio();
    cue('select');
  });
  ui.rosterButton.addEventListener('click', () => showRoleArchive());
  ui.mapButton.addEventListener('click', showMap);
  ui.routeButton.addEventListener('click', showMap);
  ui.rushButton.addEventListener('click', showBossRush);
  ui.homeButton.addEventListener('click', () => { if (mode === 'game') pause(); });
  ui.pauseButton.addEventListener('click', pause);
  ui.panelClose.addEventListener('click', () => closePanel(true));
  ui.panel.addEventListener('cancel', (event) => { event.preventDefault(); closePanel(true); });
  ui.soundButton.addEventListener('click', () => {
    profile.sound = !profile.sound;
    saveProfile();
    updateSoundButton();
    if (profile.sound) { wakeAudio(); cue('select'); }
    else audioContext?.suspend().catch(() => {});
  });
  if (!document.fullscreenEnabled) ui.fullscreenButton.hidden = true;
  ui.fullscreenButton.addEventListener('click', () => {
    const toggle = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    toggle.catch(() => {});
  });

  window.addEventListener('keydown', (event) => {
    if (ui.panel.open || event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
    if (mode === 'title') {
      if (event.code === 'Enter' && !event.target.closest?.('button')) { event.preventDefault(); startCampaign(); }
      return;
    }
    if (event.code === 'Escape') { event.preventDefault(); pause(); return; }
    const action = bindings[event.code];
    if (!action || engine.state.status !== 'playing') return;
    if (event.code === 'Space' && event.target.closest?.('button')) return;
    event.preventDefault();
    if (heldActions.has(action)) {
      if (!heldKeys.has(event.code) && action === 'guard') pressed.add(action);
      heldKeys.add(event.code);
    } else if (!event.repeat) pressed.add(action);
  });
  window.addEventListener('keyup', (event) => heldKeys.delete(event.code));
  window.addEventListener('storage', (event) => {
    if (event.key === SAVE_KEY && event.newValue === null) resetToInitialProfile();
  });
  window.addEventListener('blur', releaseInputs);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  for (const button of document.querySelectorAll('[data-input]')) {
    const action = button.dataset.input;
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || mode !== 'game' || ui.panel.open || engine.state.status !== 'playing') return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      button.classList.add('is-held');
      touches.set(event.pointerId, { action, button });
      pressed.add(action);
    });
    const release = (event) => {
      touches.delete(event.pointerId);
      if (![...touches.values()].some((touch) => touch.button === button)) button.classList.remove('is-held');
    };
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('click', (event) => { if (event.detail === 0) pressed.add(action); });
  }

  showHomeFighter(homeFighter);
  updateTitle();
  updateSoundButton();
  requestAnimationFrame(frame);
})();
