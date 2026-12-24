'use strict';
globalThis.Scene=(()=>{
const {canvas,glow,rng,textures}=Art;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function landscape(el){
  const c=el.getContext('2d'),rand=rng(84);
  const sparks=Array.from({length:34},(_,i)=>({
    x:.035+rand()*.17,side:i%2,offset:rand(),speed:.027+rand()*.045,
    size:1.1+rand()*1.7,warm:rand()>.5
  }));
  const stars=Array.from({length:36},()=>[rand(),rand()*.31,rand()*6.28]);
  // 光斑与雾带预绘一次。仅更新它们的位置和透明度。
  const light=canvas(48),fog=canvas(192);
  glow(light.getContext('2d'),24,24,24,'#ff9a39cf');
  glow(fog.getContext('2d'),96,96,96,'#aacac6');
  let frame,previous=0,time=0;
  function paint(){
    const w=el.width,h=el.height;
    c.clearRect(0,0,w,h);
    for(let i=0;i<3;i++){
      c.globalAlpha=.07;
      c.drawImage(fog,w*(.5*i-.48+Math.sin(time*.082+i*3)*.16),h*(.52+i*.083),w,h*.19);
    }
    c.fillStyle='#fff8d6';
    for(const [u,v,phase] of stars){
      const x=u*w,y=v*h;
      c.globalAlpha=.32+.24*Math.sin(phase+time*1.3);
      c.fillRect(x-1.8,y,4.6,1);
      c.fillRect(x,y-1.8,1,4.6);
    }
    for(const a of sparks){
      const t=(a.offset+time*a.speed)%1;
      const x=w*(a.side?1-a.x:a.x)+Math.sin(7*t+a.offset*31)*18,y=h*(.83-.66*t);
      const size=a.size;
      c.globalAlpha=Math.sin(Math.PI*t)*.82;
      c.drawImage(light,x-size*4,y-size*4,size*8,size*8);
      c.fillStyle=a.warm?'#ff993d':'#ffe3a0';
      c.fillRect(x-size/2,y-size*.7,size,size*1.4);
    }
    c.globalAlpha=1;
  }
  function tick(now){
    if(now-previous>=40){
      time+=Math.min(.08,(now-previous)/1000);
      previous=now;
      paint();
    }
    frame=requestAnimationFrame(tick);
  }
  function update(){
    cancelAnimationFrame(frame);
    if(document.hidden)return;
    const scale=Math.min(1,1600/innerWidth);
    el.width=Math.round(innerWidth*scale);
    el.height=Math.round(innerHeight*scale);
    paint();
    previous=performance.now();
    if(!reduced.matches)frame=requestAnimationFrame(tick);
  }
  window.addEventListener('resize',update);
  document.addEventListener('visibilitychange',update);
  reduced.addEventListener('change',update);
  update();
}

const unit=96;
function brick(c,type){
  const floor=type==='floor',face=type==='wall';
  c.fillStyle='#0b1425';
  c.fillRect(0,0,unit,unit);
  c.fillStyle=floor?'#1d2c42':'#3e5264';
  c.fillRect(1,1,94,face?60:94);
  c.strokeStyle=floor?'#29364a':'#607383';
  c.strokeRect(2.5,2.5,91,face?54:91);
  if(!floor){
    c.strokeStyle='#223549';
    c.lineWidth=3;
    c.strokeRect(12,11,72,face?36:74);
    if(face){
      c.fillStyle='#718091';c.fillRect(0,58,96,4);
      c.fillStyle='#23344a';
      c.fillRect(0,68,45,14);c.fillRect(47,68,48,14);c.fillRect(0,84,95,11);
    }
  }
}
function shadow(c,x,y){
  const g=c.createLinearGradient(0,0,x,y);
  g.addColorStop(0,'#020817bf');
  g.addColorStop(.42,'#040b1e50');
  g.addColorStop(1,'#040b1e00');
  return g;
}
function lighting(c,f,rows){
  const cast=(x,y,r,color)=>glow(c,(x+.5)*unit,(y+.5)*unit,r*unit,color);
  const wash=c.createLinearGradient(0,0,0,c.canvas.height);
  const [top,base]=[
    ['#86baff19','#1d36580a'],['#c5915821','#270d081c'],
    ['#110d253d','#0d122c32'],['#9dcfdf37','#09112416'],
    ['#86baff19','#1d36580a'],['#9dcfdf37','#09112416']
  ][f]??Tower.D.light[Tower.chapter(f)];
  wash.addColorStop(0,top);wash.addColorStop(.45,'#10213400');wash.addColorStop(1,base);
  c.fillStyle=wash;c.fillRect(0,0,c.canvas.width,c.canvas.height);
  if(f===0){
    for(const x of [0,10])for(const y of [0,10])cast(x,y,3,'#ffa64431');
  }else if(f===1){
    cast(4,3,3.4,'#f78a3435');cast(9,8,3,'#bf692331');
  }else if(f===2){
    cast(5,4,4,'#628caf2a');
    for(const x of [0,10])cast(x,4,2.7,'#ffaf503e');
  }else{
    cast(5,0,4,'#a5e4ef26');
    cast(5,5,2.4,'#74cdd62a');
  }
  rows.forEach((row,y)=>[...row].forEach((t,x)=>{
    if(t==='铁')cast(x,y,2,'#83d2ff46');
    if(t==='灯'&&f===2)cast(x,y,2.7,'#ff652a47');
    if(t==='鼓'){
      cast(x,y,3.6,'#e447225a');cast(x,y,1.65,'#ffbf544d');
    }
  }));
}
function ground(f){
  const rows=Tower.D.maps[f],size=unit*Tower.size;
  const el=canvas(size),c=el.getContext('2d'),rand=rng(f+192);
  el.setAttribute('aria-hidden','true');
  c.imageSmoothingEnabled=true;
  c.imageSmoothingQuality='high';
  const above=shadow(c,0,unit*.28),side=shadow(c,unit*.12,0);
  const wall=(x,y)=>rows[y]?.[x]==='＃';
  rows.forEach((row,y)=>[...row].forEach((t,x)=>{
    const path=t!=='＃',type=path?'floor':wall(x,y+1)?'wallTop':'wall';
    const img=textures[type];
    c.save();
    c.translate(x*unit,y*unit);
    if(img.complete&&img.naturalWidth){
      c.save();
      c.translate(unit/2,unit/2);
      if(path)c.rotate(Math.floor(rand()*4)*Math.PI/2);
      c.drawImage(img,-unit/2,-unit/2,unit,unit);
      c.restore();
    }else brick(c,type);
    c.fillStyle='rgba(3,10,20,'+(rand()*.08)+')';
    c.fillRect(0,0,unit,unit);
    if(path){
      if(wall(x,y-1)){
        c.fillStyle=above;c.fillRect(0,0,unit,unit*.28);
      }
      c.fillStyle=side;
      if(wall(x-1,y))c.fillRect(0,0,unit*.12,unit);
      if(wall(x+1,y)){
        c.translate(unit,0);c.scale(-1,1);
        c.fillRect(0,0,unit*.12,unit);
      }
    }
    c.restore();
  }));
  lighting(c,f,rows);
  return el;
}
return {landscape,ground};
})();
