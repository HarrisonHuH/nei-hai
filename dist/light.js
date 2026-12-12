(() => {
  'use strict';
  const tau = Math.PI * 2;
  // Each fighter leaves a different arc of light when releasing a technique.
  const signatures = {
    ninja: [5, .29, -.66], pirate: [3, .67, .18], cowboy: [6, .12, -.08],
    monk: [8, .95, .1], dragon: [4, .39, -.42], mage: [7, .82, .6], ronin: [2, .18, -.87],
  };

  function bloom(c, x, y, rx, ry, color, alpha) {
    c.save();
    c.translate(x, y);
    c.scale(rx, ry);
    c.globalAlpha *= alpha;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function orbit(c, count, r, ratio, angle, spin, color, weight) {
    c.save();
    c.rotate(angle);
    c.scale(1, ratio);
    for (let i = 0; i < count; i++) {
      const a = spin + tau * i / count;
      c.strokeStyle = i % 2 ? '#fff3e5' : color;
      c.lineWidth = weight;
      c.beginPath();
      c.arc(0, 0, r, a, a + 3.8 / count);
      c.stroke();
      c.fillStyle = color;
      c.fillRect(Math.cos(a)*r - 2, Math.sin(a)*r - 4, 4, 8);
    }
    c.restore();
  }

  window.NeonLight = class {
    constructor() {
      this.bursts = [];
      this.trail = [];
      this.dash = null;
    }

    emit(type, data) {
      const actor = type === 'hit' || type === 'damage' || type === 'kill' ? data.target : data.enemy || data.source;
      if (!actor || (type === 'enemyAttack' && actor.kind !== 'boss')) return;
      if (type === 'dash') {
        this.dash = { x:actor.x, y:actor.y, facing:actor.facing, life:.34,
          color:actor.color, charged:actor.energy >= actor.maxEnergy };
        return;
      }
      const boss = actor.kind === 'boss';
      const life = { hit:.28, damage:.33, parry:.48, skill:.48, ultimate:.79, boss:.95,
        enemyAttack:.43, kill:boss ? 1.1 : .35, attack:.21 }[type];
      if (!life) return;
      const major = type === 'ultimate' || (boss && ['kill','boss'].includes(type));
      const color = type === 'damage' ? '#ff395d' : type === 'hit' ? data.source?.color : actor.color;
      const facing = data.source?.facing || actor.facing || 1;
      this.bursts.push({ life, duration:life, major, facing, type, color:color || '#96ecff',
        id:actor.fighter?.id, x:actor.x + (type === 'attack' ? facing*49 : 0),
        y:actor.y - (boss ? Math.min(110,(actor.hurtbox?.height || 160)*.55) : 60),
        radius:major ? 235 : type === 'attack' ? 48 : data.heavy || life > .4 ? 112 : 69 });
      if (this.bursts.length > 22) this.bursts.shift();
    }

    back(c, state, time, dt, renderer, reduced) {
      const p = state.player;
      const floor = state.ground || 585;
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (const a of [p, state.boss]) {
        if (!a || a.hp <= 0) continue;
        const boss = a !== p;
        const active = ['windup','skill','ultimate'].includes(a.action);
        const color = a.color || '#acfaff';
        const height = a.hurtbox?.height || 300;
        const r = boss ? Math.min(270,Math.max(168,height*.63)) : 91;
        const centerY = a.y - (boss ? height*.57 : 62);
        bloom(c,a.x,floor+6,r*1.25,18,color,active ? .53 : .22);
        bloom(c,a.x,centerY,r,r*1.18,color,active ? .32 : .115);
        if (reduced) continue;
        c.save();
        c.translate(a.x,centerY);
        if (boss) {
          const charge = active ? 1 - a.actionTime / (a.actionDuration || 1) : 0;
          c.globalAlpha = active ? .8 : a.phase === 2 ? .45 : .2;
          orbit(c,5 + state.stage%6,r*(1.1-.31*charge),.92,0,time*(a.phase === 2 ? 1.2 : .55),color,2);
          const accent = a.secondary || color;
          if (active) orbit(c,12,r*(.92+.25*charge),.97,0,-time*1.7,accent,3);
          // The harbour, deep sea and sky have distinct silhouettes.
          c.fillStyle = accent;
          const count = 4 + state.stage%5;
          for (let i=0;i<count;i++) {
            c.save();
            c.rotate(i*tau/count + time*.23);
            c.translate(r*(1.11-charge*.13),0);
            const reach = 12 + charge*40 + (a.phase === 2 ? 14 : 0);
            c.beginPath();
            if (state.stage < 5) {
              c.moveTo(-6,-4);
              c.lineTo(reach,-4);
              c.lineTo(reach+7,4);
              c.lineTo(-6,4);
            } else if (state.stage < 10) {
              c.moveTo(-7,0);
              c.quadraticCurveTo(reach,-18,reach+9,0);
              c.quadraticCurveTo(reach,18,-7,0);
            } else {
              c.moveTo(-6,-5);
              c.lineTo(reach+15,-32);
              c.lineTo(12,4);
              c.lineTo(0,13);
            }
            c.fill();
            c.restore();
          }
        }
        c.fillStyle = color;
        const count = boss ? (a.phase === 2 ? 32 : 18) : 9;
        for (let i=0;i<count;i++) {
          const age = (time*(.38+i%4*.11) + i*.618)%1;
          const x = Math.sin(i*42 + time*.9)*r*(.42+age*.62);
          c.globalAlpha = Math.sin(age*Math.PI)*(active ? .98 : .54);
          c.fillRect(x, r*(.65-age*1.72), 2, active ? 10 : 3);
        }
        c.restore();
      }
      if (this.dash) {
        const d = this.dash;
        d.life -= dt;
        if (d.life <= 0) this.dash = null;
        else if (!reduced) this.drawDash(c, d, p);
      }
      if (!reduced) {
        this.trail = this.trail.filter(t => (t.life -= dt) > 0);
        for (const t of this.trail) {
          c.globalAlpha = t.life*1.35;
          renderer.drawCharacter(c,t.pose,true,floor,state.stage);
        }
        if (dt && ['skill','ultimate'].includes(p.action) && Math.abs((this.trail.at(-1)?.pose.x ?? p.x-30)-p.x)>18) {
          this.trail.push({pose:{...p,shield:0},life:.16});
          if (this.trail.length > 4) this.trail.shift();
        }
      }
      c.restore();
    }

    drawDash(c, d, player) {
      // Stop extending the streak once the dash ends, then fade it in place.
      if (player.action === 'dash' || d.endX == null) {
        d.endX = player.x;
        d.endY = player.y;
      }
      const length = Math.min(245, Math.max(0, (d.endX-d.x)*d.facing));
      if (length < 2) return;
      const alpha = Math.min(1,d.life/.14);
      c.save();
      c.translate(d.endX,d.endY-58);
      c.scale(d.facing,1);
      c.transform(1,(d.endY-d.y)/length,0,1,0,0);
      const tint = c.createLinearGradient(-length,0,0,0);
      tint.addColorStop(0,'transparent');
      tint.addColorStop(.68,d.color);
      tint.addColorStop(1,d.charged ? '#e0f6ff' : d.color);
      c.fillStyle = tint;
      for (let i=-2;i<=2;i++) {
        const y = i*17;
        const reach = length*(1-Math.abs(i)*.12);
        c.globalAlpha = alpha*(i===0 ? .85 : .48);
        c.beginPath();
        c.moveTo(-reach,y+6);
        c.quadraticCurveTo(-reach*.42,y-7,-6,y*.8-2);
        c.lineTo(-16,y*.8+3);
        c.fill();
      }
      if (d.charged) {
        c.globalAlpha = alpha;
        bloom(c,-length*.45,0,length*.65,29,'#468aff',.45);
        bloom(c,-length*.45,0,length*.59,4,'#eeffff',.88);
      }
      c.restore();
    }

    // Downsample the strip above the street, then break the reflection into ripples.
    reflection(c, floor, time) {
      if (!this.mirror) {
        const buffer = document.createElement('canvas');
        buffer.width = 640;
        buffer.height = 86;
        this.mirror = buffer.getContext('2d');
      }
      const src = c.canvas;
      const d = src.height / 720;
      this.mirror.drawImage(src,0,(floor-172)*d,src.width,172*d,0,0,640,86);
      c.save();
      c.translate(0,floor+3);
      c.scale(1,-1);
      for (let i=0;i<20;i++) {
        c.globalAlpha = .38*(1-i/20)**1.5;
        const drift = Math.sin(time*3+i*4)*i*.42;
        c.drawImage(this.mirror.canvas,0,82-i*4,640,4,drift-9,-(i+1)*4,1298,3.8);
      }
      c.restore();
    }

    front(c, dt, reduced) {
      this.bursts = this.bursts.filter(b => (b.life -= dt)>0);
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (const b of this.bursts) {
        const f = 1-b.life/b.duration;
        const r = b.radius*(1-(1-f)**3);
        c.save();
        c.translate(b.x,b.y);
        c.scale(b.facing,1);
        c.globalAlpha = (1-f)**1.4;
        bloom(c,0,0,b.radius*1.18,b.radius*.95,b.color,reduced ? .18 : .48);
        if (!reduced) {
          bloom(c,0,0,b.radius*1.65,5,'#fff5dc',.82);
          const sig = signatures[b.id];
          if (sig && ['skill','ultimate','attack'].includes(b.type)) {
            orbit(c,sig[0],r+23,sig[1],sig[2],f*3,b.color,b.major ? 6 : 3);
          }
          if (b.major || b.type === 'parry') orbit(c,11,r,.88,0,-f,b.color,3);
          const n = b.major ? 37 : b.type === 'attack' ? 5 : 14;
          for (let i=0;i<n;i++) {
            const angle = i*2.4 + b.x;
            const speed = .48+(i*17%13)/14;
            const x = Math.cos(angle)*speed*r;
            const y = Math.sin(angle)*speed*r*.82;
            c.strokeStyle = i%3 ? b.color : '#fffceb';
            c.lineWidth = 1+i%3;
            c.beginPath();
            c.moveTo(x*.73,y*.73+f*f*52);
            c.lineTo(x,y+f*f*60);
            c.stroke();
          }
        }
        c.restore();
      }
      c.restore();
    }
  };
})();
