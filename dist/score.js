(() => {
  'use strict';
  // Eight bars per phrase. Intervals are relative to the district's tonic.
  const progressions = [
    [0,-4,3,-2,0,-4,5,-2], [0,0,-2,-4,0,3,-4,-2], [0,5,3,-4,0,7,5,3],
    [0,-4,5,3,-2,-4,0,7], [0,0,1,-2,0,-5,1,-2],
  ];
  const motifs = [
    [12,19,15,14,7,10,14,19], [7,12,19,15,12,7,10,14], [19,24,26,22,19,15,14,10],
    [24,19,14,15,22,19,10,14], [12,7,12,13,19,13,12,7],
  ];
  const pitch = n => 55 * 2 ** (n/12);

  window.NeonScore = class {
    constructor(ctx, output) {
      this.ctx = ctx;
      this.bus = ctx.createGain();
      this.bus.connect(output);
      this.echo = ctx.createDelay();
      this.echo.delayTime.value = .327;
      const feedback = ctx.createGain();
      feedback.gain.value = .26;
      feedback.connect(this.echo);
      this.echo.connect(feedback);
      feedback.connect(this.bus);
      this.noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate*.3),ctx.sampleRate);
      const samples = this.noise.getChannelData(0);
      for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
      this.reset();
    }

    reset() {
      this.step = 0;
      this.next = 0;
      this.boss = false;
    }

    setActive(active) {
      if (active === this.active) return;
      this.active = active;
      this.bus.gain.setTargetAtTime(active ? 1 : 0,this.ctx.currentTime,.045);
    }

    voice(t, wave, hz, end, duration, volume, pan=0, send=false, attack=.005) {
      const c = this.ctx;
      const noise = wave === 'noise';
      const source = noise ? c.createBufferSource() : c.createOscillator();
      const filter = c.createBiquadFilter();
      if (noise) {
        source.buffer = this.noise;
        filter.type = 'bandpass';
      } else {
        source.type = wave;
        filter.frequency.value = Math.min(8600,hz*4+280);
      }
      const freq = noise ? filter.frequency : source.frequency;
      freq.setValueAtTime(hz,t);
      freq.exponentialRampToValueAtTime(end,t+duration);
      const env = c.createGain();
      env.gain.setValueAtTime(.0001,t);
      env.gain.linearRampToValueAtTime(volume,t+attack);
      env.gain.exponentialRampToValueAtTime(.0001,t+duration);
      const stereo = c.createStereoPanner();
      stereo.pan.value = pan;
      source.connect(filter).connect(env).connect(stereo).connect(this.bus);
      if (send) stereo.connect(this.echo);
      source.start(t);
      source.stop(t+duration+.01);
    }

    tick(state) {
      const now = this.ctx.currentTime;
      const boss = state.boss?.hp > 0;
      const intense = boss && state.boss.phase === 2;
      if (boss !== this.boss) {
        this.reset();
        this.boss = boss;
      }
      if (this.next < now-.05) this.next = now+.012;
      const zone = boss ? 4 : Math.min(3,Math.floor(state.stage/5));
      const stepTime = 15/(intense ? 158 : boss ? 138 : [104,116,110,122][zone]);
      while (this.next < now+.105) {
        const t = Math.max(now,this.next);
        const i = this.step%16;
        const bar = Math.floor(this.step/16)%8;
        const key = [0,-2,3,-4,2][state.stage%5] + (boss ? -2 : 0);
        const offset = progressions[zone][bar];
        const root = key + offset;
        if (i === 0) {
          const third = [-4,-2,1,3].includes(offset) ? 4 : 3;
          [12,12+third,19,26].forEach((n,j) => {
            const hz = pitch(root+n);
            this.voice(t,'triangle',hz,hz*(j%2 ? .997 : 1.004),stepTime*21,.085,j*.4-.6,false,.24);
          });
        }
        if (i%4===0 || i===7 || (boss && i%2===0)) {
          const bass = pitch(root+(i===7 ? 12 : 0));
          this.voice(t,'sine',bass*1.04,bass,stepTime*4,.31);
          this.voice(t,'sawtooth',bass*2,bass*1.99,stepTime*2.8,.09);
        }
        if ([0,6,10].includes(i) || (boss && i%4===0) || (intense && i===14)) {
          this.voice(t,'sine',162,32,.26,.57);
          this.voice(t,'noise',3100,490,.035,.23);
        }
        if (i===4 || i===12) {
          this.voice(t,'triangle',224,110,.14,.21);
          this.voice(t+.009,'noise',2800,1250,.21,.32,-.12,true);
        }
        if (i%2===0 || intense || (bar%4===3 && i>12)) {
          this.voice(t,'noise',9400,6600,i===6 ? .16 : .061,i%4===2 ? .145 : .075,i%4 ? -.4 : .4);
        }
        if ((boss && i%2===1) || (!boss && [2,5,9,14].includes(i)) || (intense && i%4===0)) {
          const note = motifs[zone][(Math.floor(i/2)+bar*3)%8];
          const hz = pitch(key+note+12);
          this.voice(t,'triangle',hz*1.006,hz,stepTime*4,.118,i<8 ? -.35 : .35,true,.015);
          if (bar>=4) this.voice(t,'sine',hz*2,hz*2.004,.3,.042,0,true);
        }
        this.next += stepTime;
        this.step++;
      }
    }
  };
})();
