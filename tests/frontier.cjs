'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
global.window = {};
require('../dist/content.js');
require('../dist/engine.js');
const { NeonContent, NeonEngine } = window;
const { levels, enemyTypes } = NeonContent;
const actions = new Set();
const engine = new NeonEngine({ ...NeonContent, onEvent(type, data) {
  if (type === 'enemyAttack') actions.add(data.attackKind);
} });
assert.equal(levels.length, 20);
assert.equal(new Set(levels.map(level => level.boss)).size, 20);
for (const [stage, level] of levels.entries()) {
  assert.ok(enemyTypes[level.boss]);
  for (const wave of level.waves) for (const type of wave.enemies) assert.ok(enemyTypes[type], type);
  if (stage < 15) continue;
  assert.equal(level.waves.length, 4);
  assert.ok(fs.existsSync(path.join(__dirname,'../dist',level.backdrop)));
  actions.clear();
  const state = engine.reset('ninja', 1, stage, { developerMode:true });
  state.arena = { left:10, right:1260, boss:true };
  state.player.x = 395;
  engine.spawnEnemy(level.boss, 808, true, 0);
  const boss = state.boss;
  for (let i=0;i<1100;i++) {
    if (i===540) boss.phase = 2;
    engine.step(1/60);
    assert.ok(Number.isFinite(boss.x + boss.y));
  }
  assert.ok(actions.has(boss.signature), boss.signature);
  assert.ok(actions.has(boss.skyStyle.partner), boss.skyStyle.partner);
}

// Accelerate kills while keeping encounter gates, cleanup timers and level transitions live.
function run(start, bossRush) {
  const state = engine.reset('ninja', 1, start, { developerMode:true, bossRush });
  const count = bossRush ? 10 : levels.length;
  for (let stage=start;stage<count;stage++) {
    assert.equal(state.stage,stage);
    let encounters = 0;
    for (let tick=0;tick<1800 && state.status==='playing';tick++) {
      engine.step(1/60,{right:true});
      const enemies = state.enemies.filter(a=>a.hp>0);
      if (enemies.length) encounters++;
      for (const enemy of enemies) engine.hitEnemy(enemy,enemy.hp,1,{heavy:true});
    }
    assert.equal(encounters,bossRush ? 1 : 5);
    assert.equal(state.status,stage===count-1 ? 'victory' : 'clear');
    assert.equal(engine.advance(),stage<count-1);
  }
}
run(14,false);
run(0,true);
console.log('Star frontier attacks, campaign 15-20 and original boss relay passed.');
