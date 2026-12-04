(() => {
  'use strict';

  const { fighters, levels, cycles } = window.NeonContent;
  const $ = (id) => document.getElementById(id);
  const ui = Object.fromEntries([
    'titleScreen', 'gameScreen', 'gameCanvas', 'arena', 'fighterGrid', 'fighterDetail', 'startLabel', 'startButton',
    'heroProgress', 'heroLocation', 'rushConsole', 'rushButton', 'rushButtonText', 'rushRecord', 'routeButton', 'routeSteps', 'routePosition', 'routeCount',
    'newButton', 'resetButton', 'mapButton', 'rosterButton', 'helpButton', 'homeButton', 'soundButton', 'pauseButton', 'fullscreenButton',
    'footerProgress', 'gameChapter', 'gameStage', 'hudIcon', 'hudName', 'hudHpText', 'hudHp', 'hudEnergy', 'hudWave',
    'hudScore', 'hudBoss', 'hudBossName', 'hudBossPhase', 'hudBossHp', 'hudBossHpText', 'hudReady', 'hudCombo', 'hudComboCount', 'battleBanner',
    'hudSkill', 'hudSkillGlyph', 'hudSkillName', 'hudSkillCd',
    'bannerLabel', 'bannerTitle', 'bannerText', 'battleHint', 'combatStatus', 'combatSkill', 'combatUltimate',
    'panel', 'panelKicker', 'panelTitle', 'panelContent', 'panelActions', 'panelClose',
  ].map((id) => [id, $(id)]));

  const SAVE_KEY = 'neon-requiem-arcade-v1';
  const SKILL_COOLDOWN = 2;
  const STAGE_BASS = [55, 55, 65.4, 49, 55, 73.4, 65.4, 49];
  const BOSS_BASS = [49, 49, 58.27, 49, 49, 65.41, 58.27, 43.65, 49, 49, 73.42, 65.41, 58.27, 58.27, 51.91, 43.65];
  const BOSS_ARP = [0, 7, 12, 15, 12, 7, 10, 7];
  const BOSS_TRANSPOSE = [0, 2, -2, 3, -1, -4, 5, -5, 1, -3];
  const ordinal = (index) => String(index + 1).padStart(2, '0');
  const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const valueInRange = (value, max) => Math.min(max, Math.max(0, Math.floor(Number(value) || 0)));
  const entryHealth = (hp, max) => Number.isFinite(hp) && hp > 0 ? Math.min(hp, max) : max;
  const cycleInfo = (cycle) => cycles[Math.min(cycles.length, cycle) - 1];
  const cycleLabel = (cycle) => `第 ${cycle} 周目`;
  const formatScore = (score) => Math.floor(score).toLocaleString('zh-CN');

  function initialProfile() {
    return { selected: fighters[0].id, sound: true, bestScore: 0, clearedCycle: 0, reachedStage: 0, tenStageCleared: false, rushBest: 0, checkpoints: {} };
  }

  function readProfile() {
    let stored;
    try { stored = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch { return initialProfile(); }
    if (!stored || typeof stored !== 'object') return initialProfile();
    const checkpoints = {};
    for (const fighter of fighters) {
      const saved = stored.checkpoints?.[fighter.id];
      const cycle = valueInRange(saved?.cycle, cycles.length);
      if (cycle) checkpoints[fighter.id] = {
        cycle, stage: valueInRange(saved.stage, levels.length - 1), score: valueInRange(saved.score, 1e9),
        hp: entryHealth(saved.hp, fighter.stats.hp),
      };
    }
    return {
      selected: fighters.some((fighter) => fighter.id === stored.selected) ? stored.selected : fighters[0].id,
      sound: stored.sound !== false,
      bestScore: valueInRange(stored.bestScore, 1e9),
      clearedCycle: valueInRange(stored.clearedCycle, cycles.length),
      reachedStage: valueInRange(stored.reachedStage, levels.length),
      tenStageCleared: stored.tenStageCleared === true,
      rushBest: valueInRange(stored.rushBest, levels.length),
      checkpoints,
    };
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
  let nextBeat = 0;
  let beat = 0;
  let bossMusic = false;
  let hudStage = null;
  let pickupNotice = null;
  let rolePreview = null;
  let energyWasFull = false;

  function saveProfile() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(profile)); } catch { /* Play in memory. */ }
  }

  function updateTitle() {
    const selected = fighters.find((fighter) => fighter.id === profile.selected);
    const checkpoint = profile.checkpoints[selected.id];
    ui.startLabel.textContent = checkpoint ? '继续行动' : '开始行动';
    ui.newButton.hidden = !checkpoint;
    const stage = checkpoint?.stage ?? 0;
    const cycle = checkpoint?.cycle ?? 1;
    ui.heroProgress.textContent = `${cycleLabel(cycle)} · ${levels.length} 个战区`;
    ui.heroLocation.textContent = levels[stage].name;
    ui.routePosition.textContent = levels[stage].name;
    ui.routeCount.textContent = `${ordinal(stage)} / ${levels.length}`;
    ui.routeSteps.replaceChildren(...levels.map((level, index) => {
      const node = document.createElement('li');
      node.className = `route-step${index < stage ? ' is-done' : ''}`;
      if (index === stage) node.setAttribute('aria-current', 'step');
      node.title = level.name;
      node.setAttribute('aria-label', `第 ${index + 1} 关 · ${level.name}`);
      node.textContent = ordinal(index);
      return node;
    }));
    ui.rushConsole.classList.toggle('is-open', profile.tenStageCleared);
    ui.rushButton.querySelector('use').setAttribute('href', profile.tenStageCleared ? '#i-play' : '#i-lock');
    ui.rushButtonText.textContent = profile.tenStageCleared ? '开始连战' : '查看解锁条件';
    ui.rushRecord.textContent = profile.tenStageCleared ? `连战最佳 ${profile.rushBest} / ${levels.length}` : '通关首周目后解锁';
    ui.fighterDetail.textContent = `${selected.tagline} · ${selected.skill.name} / ${selected.ultimate.name}`;
    for (const card of ui.fighterGrid.children) card.setAttribute('aria-pressed', String(card.dataset.fighter === selected.id));
    ui.footerProgress.textContent = profile.bestScore ? `最佳行动 ${formatScore(profile.bestScore)} PTS` : '';
  }

  function selectFighter(fighter) {
    profile.selected = fighter.id;
    saveProfile();
    updateTitle();
    wakeAudio();
    cue('select');
  }

  function buildRoster() {
    for (const fighter of fighters) {
      const card = document.createElement('button');
      card.className = 'fighter-card';
      card.type = 'button';
      card.dataset.fighter = fighter.id;
      card.style.setProperty('--fighter', fighter.color);
      card.title = `${fighter.bio}\n${fighter.skill.name} · ${fighter.skill.description}\n${fighter.ultimate.name} · ${fighter.ultimate.description}`;
      card.innerHTML = `<span class="fighter-icon">${icon(fighter.id)}</span><span><strong>${fighter.name}</strong><small>${fighter.en}</small><em>${fighter.role}</em></span>`;
      card.addEventListener('click', () => selectFighter(fighter));
      ui.fighterGrid.append(card);
    }
    updateTitle();
  }

  function showPanel(kicker, title, html, actions, dismiss = () => {}) {
    releaseInputs();
    panelDismiss = dismiss;
    ui.panelKicker.textContent = kicker;
    ui.panelTitle.textContent = title;
    ui.panelContent.innerHTML = html;
    ui.panelActions.replaceChildren();
    actions.forEach(({ label, run, primary }) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `btn ${primary ? 'btn-primary' : 'btn-secondary'}`;
      button.textContent = label;
      button.addEventListener('click', run);
      ui.panelActions.append(button);
    });
    if (!ui.panel.open) ui.panel.showModal();
    (ui.panelActions.querySelector('.btn-primary') || ui.panelClose).focus({ preventScroll: true });
  }

  function closePanel(restore = false) {
    const dismiss = panelDismiss;
    panelDismiss = null;
    if (ui.panel.open) ui.panel.close();
    ui.panel.classList.remove('is-roster');
    rolePreview = null;
    if (restore) {
      dismiss?.();
      if (mode === 'game' && engine.state.status === 'playing') ui.gameCanvas.focus({ preventScroll: true });
    }
  }

  function showRoleArchive(fighterId = profile.selected) {
    const fighter = fighters.find((entry) => entry.id === fighterId);
    const tabs = fighters.map((entry) => `<button type="button" class="dossier-tab" data-dossier="${entry.id}" aria-pressed="${entry === fighter}">${icon(entry.id)}${entry.name}</button>`).join('');
    const stats = [['生命值', fighter.stats.hp], ['移动速度', fighter.stats.speed], ['基础普攻', fighter.stats.damage]];
    const abilities = [[fighter.skill, 'K', `${fighter.skill.cost} 能量 · ${SKILL_COOLDOWN} 秒冷却`], [fighter.ultimate, 'U', '满能量']];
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
            <p>${fighter.bio}</p>
            <div class="dossier-skills">${abilities.map(([ability, key, cost]) => `<div class="dossier-skill"><strong><kbd>${key}</kbd> ${ability.name}</strong><span>${ability.description}</span><small>${cost}</small></div>`).join('')}</div>
            <ul class="dossier-notes">${fighter.styleNotes.map((note) => `<li>${note}</li>`).join('')}</ul>
            <p>${fighter.controlsTip}</p>
          </div>
        </div>
      </div>`, [
      { label: `选用${fighter.name}`, primary: true, run: () => { selectFighter(fighter); closePanel(true); } },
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
    showPanel('COMBAT MANUAL', '操作指南', `<p>向右突破每个街区。攻击命中与弹反可积累能量，看到「奥义就绪」后按 U 释放。每波结束后，走到血瓶旁可回复三分之一的最大生命。进入下一关时继承剩余生命。</p><div class="guide-grid">${keyboard.map(([key, label]) => `<div>${key} ${label}</div>`).join('')}</div><h3>${fighter.name} · ${fighter.role}</h3><p>${fighter.bio}</p><p>敌人出现预警时，闪避或在命中前按下格挡。精准格挡可把远程弹丸弹回去。手机可横屏游玩，触控按钮位于战场下方。</p>`, [
      { label: '明白了', primary: true, run: () => closePanel(true) },
    ]);
  }

  function showMap() {
    const checkpoint = profile.checkpoints[profile.selected];
    const current = mode === 'game' ? engine.state.stage : checkpoint?.stage ?? 0;
    const map = levels.map((level, index) => `<li class="map-node${index === current ? ' is-current' : ''}"><span>${ordinal(index)}</span><strong>${level.name}</strong><small>${level.en}${index < profile.reachedStage ? ' · 已突破' : ''}</small></li>`).join('');
    const routes = cycles.map((cycle, index) => `<li class="cycle-node"><strong>${cycleLabel(index + 1)} · ${cycle.name}</strong><small>${cycle.description}</small></li>`).join('');
    showPanel('CITY ROUTE', '临渊城行动地图', `<ol class="map-list">${map}</ol><h3>黑潮轮回</h3><ol class="cycle-list">${routes}</ol>`, [
      { label: '返回', primary: true, run: () => closePanel(true) },
    ]);
  }

  function showBossRush() {
    if (!profile.tenStageCleared) {
      showPanel('BOSS RELAY', '首领连战尚未解锁', '<p>打通十关战役的首周目后，即可挑战首领连战。</p>', [
        { label: '返回', primary: true, run: () => closePanel(true) },
      ], () => ui.rushButton.focus());
      return;
    }
    showPanel('BOSS RELAY', '首领连战', '<p>按战役顺序挑战十名首领，采用首周目难度。每场胜利后可拾取血瓶，剩余生命带入下一战。败北后从第一战重新开始。</p>', [
      { label: '进入连战', primary: true, run: startBossRush },
      { label: '返回', run: () => closePanel(true) },
    ], () => ui.rushButton.focus());
  }

  function startBossRush() {
    if (profile.tenStageCleared) begin(1, 0, 0, undefined, true);
  }

  function rememberCheckpoint(cycle, stage, score, hp) {
    profile.checkpoints[profile.selected] = { cycle, stage, score, hp };
    saveProfile();
  }

  function resetToInitialProfile() {
    Object.assign(profile, initialProfile());
    updateSoundButton();
    returnToTitle();
  }

  function requestProfileReset() {
    if (mode !== 'title') return;
    showPanel('RESET SAVE', '归零存档？', '<p>四名斗士的续关记录、周目进度、连战解锁和最高积分将全部清空，选角与音效将恢复初始设置。</p>', [
      { label: '保留存档', primary: true, run: () => closePanel(true) },
      { label: '确认归零', run: () => {
        try { localStorage.removeItem(SAVE_KEY); } catch { /* The in-memory save is still reset. */ }
        resetToInitialProfile();
      } },
    ], () => ui.resetButton.focus());
  }

  function begin(cycle, stage, score = 0, hp, bossRush = false) {
    closePanel();
    wakeAudio();
    cue('start');
    mode = 'game';
    document.body.classList.add('playing');
    ui.titleScreen.hidden = true;
    ui.gameScreen.hidden = false;
    ui.rosterButton.hidden = true;
    ui.resetButton.hidden = true;
    endingAt = 0;
    hudStage = null;
    energyWasFull = false;
    renderer.reset?.();
    const state = engine.reset(profile.selected, cycle, stage, { bossRush });
    state.player.hp = entryHealth(hp, state.player.maxHp);
    state.score = score;
    stageEntry = { cycle, stage, score, hp: state.player.hp };
    if (!bossRush) rememberCheckpoint(cycle, stage, score, state.player.hp);
    releaseInputs();
    accumulator = 0;
    nextBeat = 0;
    beat = 0;
    bossMusic = false;
    updateHud(state);
    renderer.render(state, 0, state.time);
    window.scrollTo(0, 0);
    ui.gameCanvas.focus({ preventScroll: true });
  }

  function startSelected() {
    const saved = profile.checkpoints[profile.selected];
    begin(saved?.cycle ?? 1, saved?.stage ?? 0, saved?.score ?? 0, saved?.hp);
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
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    updateTitle();
    ui.startButton.focus();
  }

  function pause() {
    if (mode !== 'game' || ui.panel.open || engine.state.status !== 'playing') return;
    const isRush = engine.state.bossRush;
    showPanel('SIGNAL PAUSED', isRush ? '连战暂停' : '行动暂停', isRush ? '<p>重开连战将回到第一战。</p>' : '<p>返回主菜单后，可按进入本关时的生命值重新出发。</p>', [
      { label: '继续战斗', primary: true, run: () => closePanel(true) },
      { label: isRush ? '重开连战' : '重打本关', run: isRush ? startBossRush : retryStage },
      { label: '主菜单', run: returnToTitle },
    ]);
  }

  function retryStage() {
    const { cycle, stage, score, hp } = stageEntry;
    begin(cycle, stage, score, hp);
  }

  function showBanner(label, title, description, duration = 2.2) {
    ui.bannerLabel.textContent = label;
    ui.bannerTitle.textContent = title;
    ui.bannerText.textContent = description;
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
    if (type === 'boss' && detail.phase === 1) showBanner(state.bossRush ? `BOSS ${ordinal(state.stage)} / ${levels.length}` : 'TARGET ACQUIRED', detail.enemy.name, detail.enemy.config?.epithet || '首领出现 · 留意攻击预警', 2.15);
    if (type === 'boss' && detail.phase === 2) showBanner('OVERDRIVE', '首领进入过载', '留意变招与二段攻击', 1.55);
    if (type === 'parry') showBanner('PERFECT GUARD', '精准弹反', '能量回充', .8);
    if (type === 'ultimate') showBanner('OVERDRIVE', detail.ability.name, state.player.fighter.en, .9);
    if (type === 'pickup') pickupNotice = {
      text: detail.amount > 0 ? `血瓶已拾取 · +${Number(detail.amount.toFixed(1))} 生命` : '血瓶已拾取 · 生命已满',
      until: state.time + 1.6,
    };
    if (['clear', 'victory', 'defeat'].includes(type)) registerResult(state);
  }

  function registerResult(state) {
    if (state.bossRush && state.status !== 'defeat') {
      profile.rushBest = Math.max(profile.rushBest, state.stage + 1);
      saveProfile();
      if (state.status === 'clear') showBanner('BOSS RELAY', `已击破 ${state.stage + 1} / ${levels.length}`, '进入下一场', .86);
    } else if (!state.bossRush && state.status !== 'defeat') {
      profile.bestScore = Math.max(profile.bestScore, state.score);
      profile.reachedStage = Math.max(profile.reachedStage, state.stage + 1);
      if (state.status === 'clear') {
        rememberCheckpoint(state.cycle, state.stage + 1, state.score, state.player.hp);
      } else {
        profile.clearedCycle = Math.max(profile.clearedCycle, state.cycle);
        if (state.stage === levels.length - 1) profile.tenStageCleared = true;
        if (state.cycle < cycles.length) rememberCheckpoint(state.cycle + 1, 0, state.score, state.player.hp);
        else delete profile.checkpoints[profile.selected];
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
    if (!engine.advance()) return;
    const { cycle, stage, score, player } = engine.state;
    stageEntry = { cycle, stage, score, hp: player.hp };
    ui.gameCanvas.focus({ preventScroll: true });
  }

  function showResult(state) {
    const complete = state.status === 'victory';
    const lost = state.status === 'defeat';
    if (state.bossRush) {
      const beaten = complete ? levels.length : state.stage;
      showPanel('BOSS RELAY', complete ? '十首领连战完成' : '连战中断', `<p>本次击败 ${beaten} / ${levels.length} 名首领，获得 ${formatScore(state.score)} 行动积分。</p>`, [
        { label: complete ? '返回主菜单' : '重开连战', primary: true, run: complete ? returnToTitle : startBossRush },
        ...(complete ? [] : [{ label: '主菜单', run: returnToTitle }]),
      ], returnToTitle);
      return;
    }
    const nextCycle = complete && state.cycle < cycles.length ? state.cycle + 1 : null;
    const title = lost ? '行动中断' : complete ? (nextCycle ? '临渊城再次重启' : '轮回终止') : '街区突破';
    let description = `剩余生命 ${Math.ceil(state.player.hp)} / ${state.player.maxHp} 将带入下一关。`;
    let proceed = { label: '进入下一关', primary: true, run: advanceStage };
    if (lost) {
      description = `从${state.level.name}的起点重新挑战。`;
      proceed = { label: '重打本关', primary: true, run: retryStage };
    } else if (nextCycle) {
      description = `${cycleInfo(nextCycle).description} 新周目继承剩余生命与行动积分。`;
      proceed = { label: `进入${cycleLabel(nextCycle)}`, primary: true, run: () => begin(nextCycle, 0, state.score, state.player.hp) };
    } else if (complete) {
      description = '蚀日王座的重启信号终于消散，临渊城迎来一个全新的清晨。三周目全数完成。';
      proceed = { label: '返回主菜单', primary: true, run: returnToTitle };
    }
    const stats = `<div class="result-grid"><div><strong>${formatScore(state.score)}</strong>行动积分</div><div><strong>${state.bestCombo || 0}</strong>最高连击</div></div>`;
    const actions = [proceed];
    if (lost || nextCycle || !complete) actions.push({ label: '主菜单', run: returnToTitle });
    showPanel(lost ? 'SIGNAL LOST' : complete ? 'CYCLE CLEARED' : 'STAGE CLEARED', title, `<p>${description}</p>${stats}`, actions, returnToTitle);
  }

  function updateHud(state) {
    const { player, boss, level } = state;
    const stageKey = `${state.cycle}-${level.id}-${player.fighter.id}`;
    if (hudStage !== stageKey) {
      hudStage = stageKey;
      ui.gameChapter.textContent = state.bossRush ? `首领连战 · 第 ${state.stage + 1} / ${levels.length} 战` : `${cycleLabel(state.cycle)} · 第 ${state.stage + 1} 关`;
      ui.gameStage.textContent = level.name;
      ui.hudName.textContent = player.fighter.name;
      ui.hudIcon.style.setProperty('--fighter', player.fighter.color);
      ui.hudIcon.innerHTML = icon(player.fighter.id);
      ui.hudSkill.style.setProperty('--fighter', player.fighter.color);
      ui.hudSkillGlyph.innerHTML = icon(`skill-${player.fighter.id}`);
      ui.hudSkillName.textContent = player.fighter.skill.name;
      ui.combatSkill.innerHTML = `<kbd>K</kbd> ${player.fighter.skill.name} · ${player.fighter.skill.cost} 能量`;
      ui.combatUltimate.innerHTML = `<kbd>U</kbd> ${player.fighter.ultimate.name}`;
    }
    ui.hudHpText.textContent = `${Math.ceil(player.hp)} / ${player.maxHp}`;
    ui.hudHp.style.transform = `scaleX(${Math.max(0, player.hp / player.maxHp)})`;
    ui.hudEnergy.style.transform = `scaleX(${player.energy / player.maxEnergy})`;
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
    ui.hudWave.textContent = state.bossRush ? `BOSS ${ordinal(state.stage)} / ${levels.length}` : `WAVE ${ordinal(state.wave)} / ${String(state.totalWaves).padStart(2, '0')}`;
    ui.hudScore.textContent = String(Math.floor(state.score)).padStart(6, '0');
    ui.hudBoss.hidden = !boss || boss.hp <= 0;
    if (boss) {
      ui.hudBossName.textContent = boss.name;
      ui.hudBossPhase.textContent = boss.telegraph?.name || (boss.phase === 2 ? '过载' : '首领');
      ui.hudBossHp.style.transform = `scaleX(${Math.max(0, boss.hp / boss.maxHp)})`;
      ui.hudBossHpText.textContent = `${Math.ceil(boss.hp)} / ${boss.maxHp}`;
    }
    ui.hudCombo.hidden = state.combo < 2;
    ui.hudComboCount.textContent = state.combo;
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
          soundtrack(state);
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
    }
    requestAnimationFrame(frame);
  }

  function updateSoundButton() {
    ui.soundButton.setAttribute('aria-pressed', String(profile.sound));
    ui.soundButton.setAttribute('aria-label', profile.sound ? '关闭音效' : '开启音效');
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
    if (!profile.sound || audioContext?.state !== 'running' || audioContext.currentTime - lastImpactAt < .032) return;
    lastImpactAt = audioContext.currentTime;
    if (blocked) {
      impactNoise(3900, .08, .7, 2.4);
      tone(1060, 705, .11, .23, 'triangle');
      return;
    }
    const boss = target?.kind === 'boss';
    const armored = target?.kind === 'guard' || target?.kind === 'heavy';
    const shot = ranged || attackKind === 'projectile';
    const accent = amount >= 25 || heavy;
    impactNoise(shot ? 2550 : boss ? 870 : 1510, accent ? .125 : .077, accent ? .82 : .62, armored ? 1.7 : .75);
    tone(shot ? 185 : boss ? 92 : 139, boss ? 34 : 52, accent ? .17 : .107, accent ? .66 : .48, 'triangle');
    if (armored || accent) tone(armored ? 815 : 436, 155, .135, .24, 'triangle', .006);
  }

  function cue(event, detail = {}) {
    switch (event) {
      case 'select': tone(430, 670, .11, .17); break;
      case 'start': tone(145, 350, .22, .3, 'triangle'); break;
      case 'attack': tone(125 + detail.comboStep * 19, 70, .1, .14, 'sawtooth'); break;
      case 'hit': enemyImpact(detail); break;
      case 'damage': tone(130, 43, .22, .36, 'sawtooth'); break;
      case 'dash': tone(325, 66, .19, .1, 'triangle'); break;
      case 'guard': tone(310, 190, .09, .16, 'square'); break;
      case 'parry': tone(855, 1200, .25, .18, 'triangle'); break;
      case 'skill': tone(205, 610, .29, .18, 'square'); break;
      case 'ultimate': tone(70, 37, .58, .38, 'sawtooth'); tone(185, 680, .46, .21, 'triangle', .06); break;
      case 'energyReady': [523, 784, 1047].forEach((note, i) => tone(note, note * 1.04, .2, .22, 'triangle', i * .07)); break;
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
        }[detail.source.type];
        if (voice) tone(voice[0], voice[1], voice[2], .20, voice[3]);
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

  function soundtrack(state) {
    if (!profile.sound || audioContext?.state !== 'running') return;
    const now = audioContext.currentTime;
    const boss = state.boss?.hp > 0 ? state.boss : null;
    if (Boolean(boss) !== bossMusic) {
      bossMusic = Boolean(boss);
      beat = 0;
      nextBeat = now + .02;
    }
    if (nextBeat < now - .1) nextBeat = now + .015;
    if (nextBeat > now + .035) return;
    const offset = Math.max(0, nextBeat - now);
    if (boss) {
      const overdrive = boss.phase === 2;
      const note = BOSS_BASS[beat % BOSS_BASS.length] * 2 ** (BOSS_TRANSPOSE[state.stage] / 12);
      const lead = note * 4 * 2 ** (BOSS_ARP[beat % BOSS_ARP.length] / 12);
      tone(note, note * .98, .135, .16, 'sawtooth', offset);
      tone(note / 2, note / 2.03, .13, .19, 'sine', offset);
      if (beat % 4 === 0) tone(155, 32, .15, .33, 'sine', offset);
      impactNoise(beat % 4 === 2 ? 2400 : 6800, beat % 4 === 2 ? .082 : .035, beat % 4 === 2 ? .24 : .10, .8, offset);
      if (beat % 2 === 1 || overdrive) tone(lead, lead * .984, .105, overdrive ? .115 : .085, 'triangle', offset);
      if (beat % 8 === 4) tone(note * 3, note * 3.03, .23, .075, 'square', offset);
      nextBeat += overdrive ? .15 : .168;
    } else {
      const note = STAGE_BASS[beat % STAGE_BASS.length] * (1 + state.stage * .049);
      tone(note, note * .88, .19, .18, 'triangle', offset);
      if (beat % 2 === 0) tone(132, 34, .15, .20, 'sine', offset);
      if (beat % 4 === 1) tone(note * 6, note * 6.01, .27, .075, 'triangle', offset);
      nextBeat += .24;
    }
    beat += 1;
  }

  ui.startButton.addEventListener('click', startSelected);
  ui.newButton.addEventListener('click', () => showPanel('NEW RUN', '开始新的行动？', '<p>当前斗士将从第一周目的锈雨船坞出发。最佳行动积分会保留。</p>', [
    { label: '重新出发', primary: true, run: () => begin(1, 0) },
    { label: '返回', run: () => closePanel(true) },
  ]));
  ui.helpButton.addEventListener('click', showHelp);
  ui.resetButton.addEventListener('click', requestProfileReset);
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
      if (event.code === 'Enter' && !event.target.closest?.('button')) { event.preventDefault(); startSelected(); }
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

  buildRoster();
  updateSoundButton();
  requestAnimationFrame(frame);
})();
