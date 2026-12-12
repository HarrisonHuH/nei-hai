(() => {
  'use strict';
  const tau = Math.PI * 2;
  const ink = '#090f24';
  // All joints are relative to the feet. Positive x points toward the player.
  function rig(c, p) {
    const {primary:a, secondary:b, white:w, pulse, motion:m, enemy, time:t} = p;
    const hot = enemy.phase === 2;
    const metal = c.createLinearGradient(-60,-280,100,-30);
    metal.addColorStop(0,b);
    metal.addColorStop(.21,a+'ac');
    metal.addColorStop(.24,'#435374');
    metal.addColorStop(.64,'#1c2341');
    metal.addColorStop(1,ink);
    function at(x,y,angle,scale,draw) {
      c.save();
      c.translate(x,y);
      c.rotate(angle);
      c.scale(scale,scale);
      draw();
      c.restore();
    }
    const plate = (pts,fill=metal,edge=ink,width=3) => p.poly(c,pts,fill,edge,width);
    const wire = (pts,color=a,width=2) => p.line(c,pts,color,width);
    const oval = (x,y,rx,ry,fill,edge=a,width=2,angle=0) => p.oval(c,x,y,rx,ry,fill,edge,width,angle);
    function gem(x,y,r) {
      p.halo(c,x,y,r*(hot ? 4 : 2.9),a,.85+m);
      oval(x,y,r*1.2,r*1.2,ink,b,2);
      plate([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],hot ? b : a,w,1.3);
      oval(x,y,r*.25,r*.64,w,null);
    }
    function feather(x,y,angle,len,width) {
      at(x,y,angle,1,()=>{
        plate([[0,0],[len*.26,-width],[len*.71,-width*.73],[len,0],[len*.28,width*.63]],metal,a,2);
        plate([[len*.23,0],[len*.64,-width*.5],[len*.94,0],[len*.36,width*.32]],hot ? b : a+'b0',ink,1);
        wire([[0,0],[len*.43,0],[len*.78,-width*.17]],w,1.2);
      });
    }
    function mask(x,y,angle,scale) {
      at(x,y,angle,scale,()=>{
        plate([[-43,-18],[-62,-81],[-9,-51],[30,-40],[48,-9],[78,3],[60,26],[9,41],[-44,9]]);
        plate([[-38,-17],[-49,-59],[-7,-32],[27,-25],[-14,-8]],ink,a,2);
        plate([[-13,-16],[38,-7],[25,5],[6,2]],a,w,1);
        wire([[22,18],[65,12],[53,30],[13,36]],b,3);
        for (let i=0;i<3;i++) plate([[20+i*13,17],[31+i*13,15],[26+i*13,29+m*12]],w,ink,1);
        gem(-26,4,9);
      });
    }
    function limb(x,y,dx,dy,width) {
      const k = [x+dx*.5-14,y+dy*.46];
      wire([[x,y],k,[x+dx,y+dy-width*.53]],ink,width+9);
      wire([[x,y],k,[x+dx,y+dy-width*.53]],'#415373',width);
      wire([[x,y],k,[x+dx,y+dy-width*.53]],a,2);
      gem(...k,width*.35);
      plate([[x+dx-width,y+dy],[x+dx-6,y+dy-22],[x+dx+width+9,y+dy-4],[x+dx+width+6,y+dy]],metal,b,1.5);
    }
    function dial(x,y,r,n) {
      oval(x,y,r,r,ink+'91',a,2);
      oval(x,y,r-9,r-9,null,b,1);
      at(x,y,t*(hot ? -.52 : -.21),1,()=>{
        for(let i=0;i<n;i++) {
          c.rotate(tau/n);
          wire([[0,r-14],[0,r+6]],i%3 ? a : b,i%3 ? 2 : 5);
          if (i%3===0) gem(0,r,6);
        }
      });
    }
    return {a,b,w,pulse,m,t,hot,at,plate,wire,oval,gem,feather,mask,limb,dial};
  }

  function cerberusBoss(c,p) {
    const {a,b,m,t,pulse,plate,limb,feather,mask,gem,wire} = rig(c,p);
    const stride = Math.sin(t*9)*Math.min(23,Math.abs(p.enemy.vx)*.14);
    for(let i=0;i<3;i++) feather(-86,-113,-2.7+i*.34+pulse*.12,111+i*8,13);
    limb(-59,-84,32-stride,81,24);
    limb(66,-96,-12+stride,93,21);
    plate([[-136,-114],[-89,-162],[24,-165],[95,-126],[59,-58],[-62,-65]]);
    for(let i=0;i<5;i++) feather(-86+i*28,-138,-2.35+m*.33,58+i*7,17);
    limb(-81,-90,-28+stride,90,29);
    limb(61,-104,44-stride,104,32);
    for(const [i,x,y] of [[0,-28,-172],[1,41,-194],[2,90,-127]]) {
      const tilt = pulse*4+Math.sin(t*3+i)*6;
      wire([[16,-109],[x,y+tilt]],ink,53);
      wire([[16,-110],[x,y+tilt]],a,4);
      mask(x+m*21,y+tilt-m*9,.18*i-.21,.8+i*.1);
    }
    wire([[-98,-115],[-34,-94],[21,-121]],b,3);
    gem(4,-103,20);
  }

  function mothBoss(c,p) {
    const {a,b,t,m,pulse,hot,at,plate,oval,gem,feather,wire} = rig(c,p);
    at(0,-151+pulse*9,0,1,()=>{
      for(const sign of [-1,1]) {
        c.save();
        c.scale(sign*(.87+.1*pulse),1);
        for (let i=0;i<4;i++) feather(12,16,.4+i*.22+m*.24,166-i*12,22);
        at(12,-12,-.14-m*.38,1,()=>{
          plate([[0,0],[52,-78],[213,-143],[188,-49],[140,5],[62,28]],'#28204d',b);
          for(let i=0;i<6;i++) {
            const x=177-i*15;
            wire([[0,0],[x,-114+i*20],[x+18,-118+i*20]],i%2 ? a : b,2);
          }
          oval(117,-48,38,27,ink,a,4,-.52);
          gem(117,-48,hot ? 25 : 17);
        });
        wire([[7,-58],[29,-102],[61,-122+Math.sin(t*4)*7]],b,3);
        gem(61,-122+Math.sin(t*4)*7,5);
        c.restore();
      }
      for(let i=5;i>=0;i--) oval(0,i*18,24-i*2,18,ink,a,2);
      plate([[-37,-36],[0,-78],[37,-36],[24,4],[0,38],[-24,4]]);
      gem(0,-28,21);
    });
  }

  function serpentBoss(c,p) {
    const {a,b,m,pulse,t,oval,gem,feather,at,plate,wire} = rig(c,p);
    for(let j=0;j<3;j++) {
      oval(-17+j*13,-23-j*21,137-j*18,26,ink,a,3);
      oval(-17+j*13,-29-j*21,117-j*18,11,null,b,1.5);
    }
    let x=0,y=0;
    for(let i=0;i<17;i++) {
      const f=i/16;
      x=Math.sin(f*5.9+1.5+pulse*.35)*61+f*m*41;
      y=-55-f*181+Math.sin(i*.42+t*2)*6;
      if(i%2===0) feather(x-20,y,-2.7+f*.56,54+f*33,12);
      oval(x,y,49-i*.63,26,ink,a,2);
      wire([[x-28,y+4],[x,y+20],[x+27,y+4]],b,2);
      if(i%3===0) gem(x,y+13,7);
    }
    for(let i=0;i<5;i++) feather(x,y,-2.83+i*.32,92,13);
    // A split jade crest and two flowing whiskers distinguish the serpent.
    for(const sign of [-1,1]) {
      wire([[x+46,y+1],[x+85,y+sign*26],[x+128,y+sign*42+pulse*9],[x+139,y+sign*21]],b,2);
    }
    at(x+14,y,m*.4,1,()=>{
      plate([[-56,-24],[-23,-52],[38,-36],[93,-10],[80,8],[10,10],[-44,1]],ink,a);
      plate([[-14,-25],[51,-13],[9,-7]],b,a,2);
      plate([[12,12],[75,12+m*12],[34,24+m*16],[-8,17]],ink,b,2);
      for(let i=0;i<3;i++) feather(-12,-33,-2.74+i*.4,75-i*10,10);
      gem(-25,-10,10);
    });
    gem(x+72,y+52+m*22,18);
  }

  function tortoiseBoss(c,p) {
    const {a,b,m,pulse,at,plate,gem,limb,feather,oval,wire} = rig(c,p);
    for(const x of [-102,-59,49,101]) limb(x,-81,Math.sign(x)*19,81,32);
    at(0,-79+m*17,0,1,()=>{
      for(let i=0;i<5;i++) {
        const x=i*45-95;
        const h=131+(2-Math.abs(i-2))*24+pulse*5;
        plate([[x-18,-42],[x-13,-h],[x+14,-h],[x+19,-39]],ink,b,2);
        oval(x,-h,14,6,a,b,2);
        feather(x,-h,-1.57,22+m*41,8);
      }
      plate([[-169,0],[-134,-81],[-62,-135],[45,-137],[118,-94],[154,-14],[92,17],[-112,18]]);
      for(let i=0;i<3;i++) {
        const y=-110+i*12;
        wire([[-93-i*8,y+21],[-55,y],[44,y],[89+i*8,y+18]],i===1 ? b : a,1.8);
      }
      for(let i=-2;i<=2;i++) {
        const x=i*50,y=-66+Math.abs(i)*16;
        plate([[x-24,y-24],[x,y-46],[x+24,y-24],[x+23,y+12],[x,y+31],[x-23,y+12]],ink,a,2);
        gem(x,y-6,18-Math.abs(i)*4);
      }
      plate([[92,4],[123,-54],[169,-46],[199,-19],[171,19],[127,27]],ink,b,3);
      wire([[123,-29],[161,-19],[171,-26]],a,6);
      wire([[153,5],[184,-6]],b,3);
    });
  }

  function chronosBoss(c,p) {
    const {a,b,m,pulse,t,hot,dial,at,feather,gem,plate,wire} = rig(c,p);
    dial(0,-170,155,36);
    at(0,-170+pulse*6,0,1,()=>{
      for(const sign of [-1,1]) {
        c.save();
        c.scale(sign,1);
        for(let i=0;i<3;i++) {
          const angle=-.76+i*.74-m*.32+pulse*.08;
          for(let j=0;j<4;j++) feather(19,-34+i*22,angle+j*.1,206-j*17,13);
          gem(117*Math.cos(angle),-34+i*22+117*Math.sin(angle),8);
        }
        feather(15,16,1.23+m*.22,148,23);
        wire([[32,-44],[64,4],[83,-22-m*67]],b,8);
        gem(83,-22-m*67,14);
        c.restore();
      }
      plate([[-51,-61],[0,-85],[51,-61],[36,5],[0,106],[-36,5]],ink,b);
      for(let i=0;i<4;i++) wire([[-30+i*4,8+i*16],[0,29+i*16],[30-i*4,8+i*16]],a,2);
      dial(0,-30,39,12);
      gem(0,-30,19);
      plate([[-37,-128],[-16,-109],[0,-155],[16,-109],[37,-128],[21,-80],[0,-64],[-21,-80]],ink,a);
      gem(0,-96,11);
      at(0,-30,hot ? -t*1.7 : -t*.61,1,()=>feather(0,0,0,128,8));
    });
  }

  function sentinel(c,p) {
    const {a,b,m,pulse,at,plate,oval,feather,gem,limb,dial,mask} = rig(c,p);
    const kind=p.enemy.kind;
    if (kind==='rush') {
      limb(-21,-37,-8+pulse*7,37,6);
      limb(12,-37,8-pulse*7,37,6);
      oval(-5,-42,33,16,ink,a);
      feather(-23,-46,-2.5,47,10);
      mask(21,-55,.16,.43);
    } else if (kind==='shot') {
      at(0,-56+pulse*6,0,1,()=>{
        dial(0,0,35,12);
        feather(0,12,1.57,38,9);
        plate([[-22,-12],[0,-39],[22,-12],[17,17],[0,29],[-17,17]],ink,b,2);
        gem(0,0,11+m*6);
      });
    } else {
      const heavy=kind==='heavy';
      const leap=kind==='leap';
      for(const sign of [-1,1]) limb(sign*12,-43,sign*(9+pulse*5),43,heavy ? 13 : 8);
      if(heavy) dial(0,-68,51,18);
      plate([[-34,-72],[0,-95],[34,-72],[20,-33],[-20,-33]],ink,b,2);
      feather(-13,-76,-2.25,42,11);
      gem(4,-67,12);
      if (leap) {
        feather(12,-49,-.96+m,61,10);
        feather(-16,-51,-2.45-m,48,10);
      } else if (heavy) {
        for(const sign of [-1,1]) oval(sign*36,-50-m*26,19,32,ink,a,3,sign*.27);
      } else {
        plate([[12,-82],[44,-92],[51,-41],[30,-11],[14,-36]],ink,a,3);
        gem(33,-53,9);
      }
    }
  }

  Object.assign(window.NeonSkyCreatures,{cerberusBoss,mothBoss,serpentBoss,tortoiseBoss,chronosBoss});
  Object.assign(window.NeonSkyMinions,{orbitHound:sentinel,frostWisp:sentinel,jadeMantis:sentinel,slagShell:sentinel,sunIdol:sentinel});
})();
