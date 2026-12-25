'use strict';
globalThis.TowerFX=(()=>{
  const {D,area,xy,floor,around,tile,quests,remaining,complete,drops}=Tower;
  const {enemies,gear,items,sets}=D;
  const itemCue={钱:'coin',铜:'key',银:'key',姜:'water',参:'water',汤:'water',攻:'ruby',防:'jade'};
  const stats=['hp','atk','def','cash','bronze','silver','collected'];
  const value=(s,k)=>k==='collected'?s.gear.length:s[k];
  const $=id=>document.getElementById(id);
  const fade=[{opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.66},{opacity:0}];
  const halo=[{opacity:.2,transform:'scale(.52)'},{opacity:1,offset:.28},{opacity:0,transform:'scale(1.34)'}];
  const hop=[{transform:'scale(1)'},{transform:'scale(1.3)',offset:.38},{transform:'scale(1)'}];
  const glint=[{backgroundColor:'transparent'},{backgroundColor:'#f9c35988',offset:.32},{backgroundColor:'transparent'}];
  const shine={backgroundImage:'linear-gradient(110deg,transparent 30%,#ffd685a8,transparent 70%)',backgroundSize:'310% 100%'};
  function node(cls,text){
    const el=document.createElement('span');el.className=cls;el.setAttribute('aria-hidden','true');
    if(text!==undefined)el.textContent=text;
    return el;
  }
  function create({grid,cells,sound,reduced,effect}){
    const stack=node('loot-stack'),layer=node('spark-layer');
    $('notice').parentElement.append(stack);
    document.body.append(layer);
    const simple=()=>sound.prefs.motion==='simple'||sound.prefs.motion==='system'&&reduced.matches;
    const jobs=new Set(),flights=new Set(),cards=[],landing=new Map(),pluses=new Map();
    let lastPick=-Infinity,index=-1,watchCall;
    function animate(el,frames,duration,delay=0,cleanup,fill='none'){
      let job,timeout,ended=false;
      const finish=()=>{
        if(ended)return;ended=true;jobs.delete(cancel);
        if(timeout)clearTimeout(timeout);
        cleanup?.();
      };
      function cancel(){job?.cancel();finish();}
      if(el.animate){
        job=el.animate(frames,{duration,delay,fill});
        job.onfinish=finish;job.oncancel=finish;
      }else timeout=setTimeout(finish,duration+delay);
      jobs.add(cancel);
      return cancel;
    }
    function transient(el,frames,ms,delay=0,cleanup){
      return animate(el,simple()?fade:frames,ms,delay,()=>{el.remove();cleanup?.();},'backwards');
    }
    function clear(entering=false){
      for(const cancel of [...jobs])if(!entering||cancel!==watchCall)cancel();
      lastPick=-Infinity;index=-1;
    }
    function motion(){
      clear();
      document.body.dataset.motion=simple()?'simple':'full';
    }
    reduced.addEventListener('change',motion);motion();
    // 按下由按钮自身反馈。松手后在当前顶层画金芒，弹窗切换时也不会被遮掉。
    document.addEventListener('click',e=>{
      const btn=e.target?.closest?.('button:enabled');
      if(!btn)return;
      const rect=btn.getBoundingClientRect();
      if(!rect.width||!rect.height)return;
      const x=e.detail?e.clientX:rect.left+rect.width/2,y=e.detail?e.clientY:rect.top+rect.height/2;
      requestAnimationFrame(()=>{
        const burst=node('tap-burst'),dialog=$('dialog');
        burst.style.left=x+'px';burst.style.top=y+'px';
        (dialog.open?dialog:document.body).append(burst);
        transient(burst,[
          {transform:'scale(.35)',opacity:.95},
          {transform:'scale(.92)',opacity:1,offset:.26},
          {transform:'scale(1.25)',opacity:0}
        ],simple()?115:265);
      });
    },true);
    function cell(p){return cells[p%area];}
    // 同一副身架在格子间复用。手、脚、灯的轴心由原图确定，脚下影子不随抬脚离地。
    const traveler=node('traveler'),body=node('hero-piece'),shade=node('entity-shadow'),face=node('watch-facing');
    const part=name=>{
      const el=node('watch-part '+name);
      el.append(Art.sprite('人'));
      return el;
    };
    const left=part('boot-l'),right=part('boot-r'),lamp=part('watch-lamp'),baton=part('watch-baton');
    face.append(left,right,part('watch-coat'),lamp,baton);
    body.append(face);
    traveler.append(node('player-aura'),shade,body);
    const gait=new Set();
    let offset=[0,0],foot=1;
    // 逐格结算与迈步共用节拍，连续跑动不在格心停顿。
    const stepMs=()=>90;
    function pose(el,frames,ms,cleanup,delay=0){
      const cancel=animate(el,frames,ms,delay,()=>{gait.delete(cancel);cleanup?.();});
      gait.add(cancel);
    }
    // 改道时取消尚未演完的交锋。掉落与结算数字独立保留。
    function combatFx(el,frames,ms,delay){
      const cancel=transient(el,frames,ms,delay,()=>gait.delete(cancel));
      gait.add(cancel);
    }
    function depart(from,p){
      if(from===p)return;
      offset=[0,0];
      // 连点改道时从正在显示的位置接上，不能先跳到上一格的终点。
      if(gait.size&&around[from].includes(p)){
        const r=traveler.getBoundingClientRect(),q=cell(from).getBoundingClientRect();
        const dx=(r.left-q.left)/q.width,dy=(r.top-q.top)/q.height;
        if(Math.hypot(dx,dy)<1.45)offset=[dx,dy];
      }
      for(const cancel of [...gait])cancel();
      const dx=xy(p)[0]-xy(from)[0];
      if(dx)traveler.classList.toggle('facing-left',dx<0);
    }
    const shift=(x,y)=>'translate3d('+100*x+'%,'+100*y+'%,0)';
    function walk(from,p){
      const [a,b]=xy(from),[x,y]=xy(p),dx=a-x+offset[0],dy=b-y+offset[1];
      const ms=stepMs(),side=foot=-foot;
      pose(traveler,[
        {transform:shift(dx,dy)},{transform:shift(dx*.55,dy*.55),offset:.44},
        {transform:shift(dx*.08,dy*.08),offset:.86},{transform:'none'}
      ],ms);
      pose(body,[
        {transform:'none'},
        {transform:shift(side*.025,-.109)+' rotate('+(side*3+(x-a)*4)+'deg)',offset:.43},
        {transform:shift(0,.012)+' rotate('+side+'deg)',offset:.86},{transform:'none'}
      ],ms);
      pose(shade,[{transform:'none'},{transform:'scale(.73,.82)',opacity:.6},{transform:'none'}],ms);
      pose(side>0?left:right,[{transform:'none'},{transform:'translate(6%,-8%) rotate(-13deg)'},{transform:'none'}],ms);
      pose(side>0?right:left,[{transform:'none'},{transform:'translateX(-4%) rotate(10deg)'},{transform:'none'}],ms);
      pose(lamp,[{transform:'none'},{transform:'rotate('+side*21+'deg)',offset:.58},{transform:'none'}],ms);
      pose(baton,[{transform:'none'},{transform:'rotate('+(-side*10)+'deg)'},{transform:'none'}],ms);
    }
    function fx(p,cls,text){
      const el=node('fx feedback '+cls,text),[x,y]=xy(p);
      el.style.gridArea=(y+1)+' / '+(x+1)+' / span 1 / span 1';
      grid.append(el);return el;
    }
    function ring(p,cls='',ms=160,delay=0){
      transient(fx(p,'fx-ring '+cls),halo,ms,delay);
    }
    function float(p,text,cls='',delay=0){
      const el=fx(p,'float '+cls,text);
      const [x,y]=xy(p),combat=cls==='strike'||cls==='unhurt';
      // 单手连点时把拾取数值放在角色侧面，不盖住前进方向。
      if(!cls||combat){
        const left=x>5;
        el.style.left=(left?'-8%':'108%');
        el.style.transform=left?'translateX(-100%)':'none';
        el.style.top='33%';
      }else el.style.top='18%';
      const side=x===0?'34%':x===10?'-34%':'0%',rise=y===0?'95%':'-115%';
      const shiftX=cls==='awaken'?side:'0%';
      const frames=[{translate:shiftX+' 0',opacity:0},{opacity:1,offset:.14},
        {opacity:1,offset:.68},{translate:shiftX+' '+rise,opacity:0}];
      transient(el,frames,cls==='awaken'?740:combat?570:360,delay);
    }
    function stars(p,n){
      for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n-.85;
        transient(fx(p,'fleck','✦'),[{opacity:1,transform:'scale(.4)'},
          {opacity:1,offset:.4},{opacity:0,transform:'translate('+Math.cos(a)*68+'%,'+Math.sin(a)*68+'%) scale(.75)'}],n===3?230:360,i*9);
      }
    }
    function card(entry,keys,kind,ms){
      if(cards.length===3)cards[0].cancel();
      const el=node('loot-card '+kind),icons=node('loot-icons'),copy=node('loot-copy');
      for(const k of keys){
        const icon=Art.icon(k);icons.append(icon);
        if(kind==='outfit-card'){
          const dx=(keys.indexOf(k)-1)*82;
          animate(icon,simple()?fade:[{transform:'translateX('+dx+'%)',opacity:.3},
            {transform:'translateX('+(-dx*.34)+'%)',filter:'brightness(2)',offset:.68},
            {transform:'none'}],600);
        }
      }
      copy.append(node('loot-name',entry.name),node('loot-effect',entry.effect));
      if(entry.line)copy.append(node('loot-story',entry.line));
      el.append(icons,copy);stack.append(el);
      const c={};cards.push(c);
      c.cancel=transient(el,[{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none',offset:.09},
        {opacity:1,offset:.84},{opacity:0}],ms,0,()=>cards.splice(cards.indexOf(c),1));
    }
    function center(el){
      const r=el.getBoundingClientRect();
      return [r.left+r.width/2,r.top+r.height/2];
    }
    function flight(p,to,duration){
      if(simple()||flights.size>=10)return 0;
      const dot=node('travelling-star'),[x,y]=center(cell(p)),[u,v]=center(to);
      const h=Math.min(90,Math.hypot(x-u,y-v)*.24);
      const frames=Array.from({length:17},(_,i)=>{
        const t=i/16;
        return {transform:'translate('+(x+(u-x)*t)+'px,'+(y+(v-y)*t-4*h*t*(1-t))+'px)',
          opacity:i===16?.35:1};
      });
      flights.add(dot);layer.append(dot);
      transient(dot,frames,duration,0,()=>flights.delete(dot));
      return duration;
    }
    function pulse(el,delay=0){
      if(simple())animate(el,glint,260,delay);
      else{
        animate(el,hop,200,delay);
        animate(el,[{...shine,backgroundPosition:'100% 0'},{...shine,backgroundPosition:'0% 0'}],260,delay);
      }
    }
    function floorFade(){
      if(simple())animate(grid,[{opacity:.65},{opacity:1}],285);
      else animate(grid,[{opacity:.25,filter:'brightness(1.55) saturate(1.2)'},{opacity:1,filter:'none'}],500);
    }
    function changes(old,s,p,pick){
      for(const k of stats){
        let n=value(s,k)-value(old,k);
        if(!n)continue;
        const target=$(k),delay=pick&&n>0?flight(p,target,gear[pick]?280:260):0;
        pulse(target,delay);
        if(n<0)continue;
        const prev=pluses.get(k);
        if(prev){n+=prev.n;prev.cancel();}
        const el=node('stat-gain','+'+n),[x,y]=center(target);
        el.style.left=Math.max(3,Math.min(x-16,window.innerWidth-52))+'px';
        el.style.top=(y-33)+'px';
        layer.append(el);
        const cancel=transient(el,[{opacity:0},{opacity:1,offset:.22},{opacity:1,offset:.7},{opacity:0,translate:'0 -11px'}],
          350,delay,()=>pluses.delete(k));
        pluses.set(k,{n,cancel});
      }
    }
    // 一次规则结算压缩成一次交锋。先手先扑、受伤才后撤，终击后碎片沿出手方向飞散。
    function duel(p,t,from,report){
      const [x,y]=xy(p),[a,b]=xy(from),dx=x-a,dy=y-b;
      const boss=enemies[t].boss,first=!!(report.first||report.drain);
      const counter=report.loss>0;
      const ms=(counter?530:355)+(boss?80:0)+(window.innerWidth<=780?60:0),impact=counter ? .70 : .49;
      const end=Math.round(impact*ms);
      const toward=(q,h=0)=>shift(dx*q,dy*q+h);
      const start={transform:shift(-dx+offset[0],-dy+offset[1])};
      const advance=(at,q,h=0)=>({offset:at,transform:toward(q,h)});
      const clash=counter&&!first;
      pose(traveler,[start,
        ...(clash?[advance(.11,-1.04),advance(.23,-.63,-.055),advance(.29,-.63,-.055)]:[]),
        ...(counter?[advance(first ? .19 : .43,-.96),advance(.53,-1.07,.015)]:[advance(.19,-1.05)]),
        advance(impact,-.46,-.08),advance(impact+.065,-.46,-.08),
        advance(.93,-.035,.02),advance(1,0)],ms);
      const tilt=dx||1;
      const lean=(at,angle,z=0)=>({offset:at,transform:'perspective(165px) translateZ('+z+'px) rotateY('+(-tilt*angle*1.6)+'deg) rotate('+tilt*angle+'deg)'});
      pose(body,[lean(0,0),...(clash?[lean(.23,11,24)]:[]),
        ...(counter?[lean(first ? .23 : .46,-13,10)]:[]),lean(impact-.12,-8,15),lean(impact,13,34),
        lean(impact+.06,11,27),lean(.94,-3),lean(1,0)],ms);
      const swing=(at,deg)=>({offset:at,transform:'rotate('+deg+'deg)'});
      pose(baton,[swing(0,0),...(clash?[swing(.12,-31),swing(.235,65),swing(.35,45)]:[]),
        swing(impact-.14,-43),swing(impact,75),swing(impact+.08,61),swing(1,0)],ms);
      pose(lamp,[swing(0,0),swing(.28,27),swing(impact,-29),swing(.93,12),swing(1,0)],ms);
      pose(left,[swing(0,0),swing(impact,24),swing(1,0)],ms);
      pose(right,[swing(0,0),swing(impact,-20),swing(1,0)],ms);
      const kind=enemies[t].paper||'纸巡将鹤鸢'.includes(t)?'paper':
        '鸮猫鹰隼翎鸦鹫蛮'.includes(t)?'feather':'石狮卫魁像岩骨泥翁'.includes(t)?'stone':'ember';
      const foe=fx(p,'foe-echo'+(boss?' boss-echo':''));
      const pool=fx(p,'duel-pool');
      pool.style.transform=shift(-dx*.10,-dy*.10);
      pose(pool,[{opacity:0},{opacity:.9,offset:.2},{opacity:1,offset:impact},{opacity:0}],ms,()=>pool.remove());
      // 原图在受力点分成四片，近侧掠过灯光，远侧向地面消隐。
      for(let i=0;i<4;i++){
        const piece=node('impact-shard');piece.append(Art.sprite(t));foe.append(piece);
        const side=i%2?1:-1,front=i<2;
        const ux=dx*.37-dy*side*.36,uy=dy*.37+dx*side*.36;
        pose(piece,[{transform:'none',opacity:1},{transform:'none',offset:impact,filter:'brightness(1)',opacity:1},
          {transform:shift(ux*.23,uy*.23)+' scale(1.05)',filter:'brightness(2.8)',offset:impact+.055},
          {transform:shift(ux,uy+(front?-.32:.18))+' perspective(130px) rotateY('+side*66+'deg) rotateX('+(front?42:-46)+'deg) scale('+(front?1.18:.6)+')',opacity:0}
        ],ms);
      }
      const foeMove=(at,q,h=0)=>({offset:at,transform:toward(q,h)+' perspective(165px) translateZ('+
        (at===0?0:q<0?34:14)+'px) rotateX('+(-q*65)+'deg) rotateY('+q*tilt*85+'deg)'});
      const reply=first ? .18 : .425;
      pose(foe,[foeMove(0,0),...(clash?[foeMove(.21,0),foeMove(.28,.19,-.07)]:[]),
        ...(counter?[foeMove(reply,-.34,-.055),foeMove(reply+.075,-.28)]:[]),
        foeMove(impact-.065,0),foeMove(impact+.02,.08),foeMove(1,.27,-.09)
      ],ms,()=>foe.remove());

      const angle=Math.atan2(dy,dx)*180/Math.PI;
      function sweep(cell,msAt,red,heavy){
        const arc=fx(cell,'clapper-arc'+(red?' counter':'')+(heavy?' final-blow':''));
        const angle0=angle+(red?180:0);
        const frame=(deg,scale,opacity,offset)=>({offset,opacity,transform:'rotate('+deg+'deg) scale('+scale+')'});
        combatFx(arc,[frame(angle0-62,.52,0,0),frame(angle0-12,.98,1,.28),
          frame(angle0+16,1.05,1,.49),frame(angle0+68,1.15,0,1)],heavy?210:145,Math.max(0,msAt-44));
      }
      if(clash)sweep(p,ms*.23,false,false);
      if(counter){
        const when=ms*reply;
        sweep(from,when,true,false);
        pose(face,[{filter:'none'},{filter:'none',offset:reply-.01},
          {filter:'sepia(1) saturate(5) hue-rotate(-39deg) brightness(1.75)',offset:reply+.025},
          {filter:'none',offset:reply+.2},{filter:'none'}],ms);
        float(from,'−'+report.loss,'strike',when);
      }else float(from,'无伤','unhurt',end);
      sweep(p,end,false,true);
      const light=fx(p,'contact-light');
      combatFx(light,[{opacity:0,transform:'scale(.38)'},{opacity:1,transform:'scale(1)',offset:.2},
        {opacity:0,transform:'scale(1.36)'}],boss?260:184,end-12);
      for(let i=0;i<(boss?10:6);i++){
        const bit=fx(p,'chip '+kind);
        const dir=(angle+(i%2?1:-1)*(27+24*(i>>1)))*Math.PI/180;
        const u=Math.cos(dir)*(.55+(i%3)*.17),v=Math.sin(dir)*.68;
        combatFx(bit,[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.1},
          {transform:shift(u*.63,v*.64-.29)+' rotate('+(i*59)+'deg)',opacity:1,offset:.47},
          {transform:shift(u,v+.18)+' rotate('+(i*97)+'deg)',opacity:0}],245+i*11,end+i*3);
      }
      return end;
    }
    function scatter(p,wait=0){
      // 落点格始终可点。只抛一份无交互的图标，先捡走就立刻收掉它。
      const [x,y]=xy(p);
      const entries=Object.entries(drops[p]||{});
      entries.sort((a,b)=>enemies[Tower.raw[p]].loot.indexOf(a[1])-enemies[Tower.raw[p]].loot.indexOf(b[1]));
      entries.forEach(([key,k],i)=>{
        const dest=Number(key),[a,b]=xy(dest),box=cell(dest),delay=i*55;
        const el=fx(dest,'toss');el.append(Art.sprite(k));
        box.classList.add('landing');
        const frames=Array.from({length:14},(_,j)=>{
          const t=j/13;
          return {offset:260*t/360,transform:'translate('+(x-a)*(1-t)*100+'%,'+((y-b)*(1-t)-3.15*t*(1-t))*100+'%)',
            opacity:Math.min(1,t*5)};
        });
        frames.push({offset:.8,transform:'scale(1.24,.68)'},{offset:.92,transform:'scale(.93,1.12)'},{offset:1,transform:'none'});
        if(wait){
          for(const frame of frames)frame.offset=(wait+360*frame.offset)/(360+wait);
          frames.unshift({...frames[0],offset:0});
        }
        const cancel=transient(el,frames,360+wait,delay,()=>{box.classList.remove('landing');landing.delete(dest);});
        const light=fx(dest,'fx-ring land-light');
        const end=transient(light,halo,175,wait+delay+(simple()?120:260));
        landing.set(dest,()=>{cancel();end();});
      });
    }
    function banner(text,ms,cls){
      const el=node('watch-message '+cls,text);
      grid.append(el);
      const cancel=transient(el,[{opacity:0,translate:'0 9px'},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0,translate:'0 -11px'}],ms);
      if(cls==='drum-line')watchCall=cancel;
    }
    function paint(id,{p,t,got,set,quest,hint,report,extra,title,s,old}){
      switch(id){
        case 'coin':case 'key':case 'water':case 'ruby':case 'jade':case 'gear':case 'rare':{
          const k=got||t;
          landing.get(p)?.();
          if(gear[k]){
            if(id==='rare'){ring(p,'',320);ring(p,'jade-ring',320,60);stars(p,6);}
            else transient(fx(p,'pillar'),halo,200);
            card(gear[k],k,id,id==='rare'?2200:1500);
          }else if(id==='ruby'||id==='jade'){
            transient(fx(p,'gem-flash '+id),halo,150);
          }else{
            ring(p,id==='water'?'jade-ring':'');
            const el=fx(p,'vanish');el.append(Art.sprite(t));
            transient(el,[{transform:'scale(1)'},{transform:'scale(1.28)',offset:.35},{transform:'scale(.25)',opacity:0}],140);
            if(id==='water')transient(fx(p,'water-glow'),fade,210);
            if(id==='coin')stars(p,3);
          }
          float(p,gear[k]?gear[k].name+' +1':effect(k));break;
        }
        case 'hit':{
          if(simple()){
            transient(fx(p,'fx-slash'),fade,260);
            float(p,report.loss?'−'+report.loss:'无伤',report.loss?'strike':'unhurt');
          }else report.impact=duel(p,t,old.p,report);
          if(title||extra)float(p,title||'悬赏 +'+D.bounties[t].cash,'awaken',report.impact);
          if(!enemies[t].boss)scatter(p,report.impact);
          break;
        }
        case 'boss':{
          if(t==='鬼')$('dialog').style.setProperty('--drop-time',
            Math.max(640,report.impact+(enemies[t].loot.length-1)*55+320)+'ms');
          const el=fx(p,'boss-flare');el.append(Art.sprite(t));combatFx(el,fade,110,report.impact);
          if(!simple())pose(grid,[{translate:'0 0'},{translate:'2px -2px'},{translate:'-2px 1px'},{translate:'none'}],120,null,report.impact);
          scatter(p,report.impact);break;
        }
        case 'set':card(set,set.keys,'outfit-card',2500);break;
        case 'drum2':banner('关门关窗，防盗防贼',2130,'drum-line');break;
        case 'cub':
          ring(p,'jade-ring',390);stars(p,4);float(p,'小狐 '+s.cubs+' / 4','awaken');break;
        case 'weaken':{
          const before=Tower.fight(old,'母').loss,after=Tower.fight(s,'母').loss;
          const number=n=>Number.isFinite(n)?n:'×';
          banner('狐母 · 掉血 '+number(before)+' → '+number(after),2150,'cub-line'+(xy(p)[1]<5?' lower':''));
          break;
        }
        case 'gain':case 'ease':case 'guard':case 'unlock':{
          const attack=id==='gain'||id==='ease';
          pulse($(attack?'atk':'def'));
          float(p,attack?(id==='gain'?'哀兵符 · 攻 +8':'哀兵符 · 攻 −8'):'百家钥 · 防 +'+Tower.keyDef(s),'awaken');
          break;
        }
        case 'drum':{
          const call=['天干物燥，小心火烛','关门关窗，防盗防贼','三更过半，家家报平安','四更将尽，还人间时辰','五更已到，听候晨钟'];
          banner(call[Tower.chapter(floor(p))],2420,'drum-line');break;
        }
        case 'accept':
          banner(hint,3300,'task-line'+(xy(p)[1]<5?' lower':''));
          for(const dest of remaining(s,quest)){
            if(floor(dest)!==floor(p))continue;
            const token=cell(dest).querySelector('.errand');
            if(token)animate(token,[{opacity:.2},{opacity:1},{opacity:.18},{opacity:1}],500);
            ring(dest,'',230);ring(dest,'',230,250);
          }break;
        case 'reward':{
          const el=fx(p,'reward-flight');el.append(Art.sprite(got));
          transient(el,[{translate:'0 0',opacity:0},{translate:'0 -75%',opacity:1,offset:.43},{translate:'0 0',opacity:.2}],400);
          pulse($('rosterBadge'));break;
        }
        case 'wood':
          ring(p,'jade-ring',260);
          if(t==='符')float(p,'贴好平安符','awaken');
          if(t==='夹'||t==='炉'||t==='格')float(p,({夹:'拆掉兽夹',炉:'上香',格:'找到假条'})[t],'awaken');
          break;
        case 'block':
          if($('dialog').open)animate($('heading'),glint,330);
          else ring(p,'blocked-ring',330);
          break;
        case 'door':ring(p,'',230);break;
        case 'up':case 'down':floorFade();break;
        case 'undo':ring(p,'jade-ring',290);break;
        case 'buy':pulse($('panel'));break;
      }
    }
    function emit(id,payload,pitch=-1){
      sound.play(id,pitch,id==='boss'?enemies[payload.t].loot.length:0);
      api.paint(id,payload);
    }
    function after(old,s,cmd,t,hint){
      const p=s.p,got=s.gear.slice(old.gear.length),pick=got||items[t]&&t;
      if(enemies[t]){
        const report={...Tower.fight(old,t),impact:0};
        emit('hit',{p,t,old,report,loss:report.loss,title:Tower.people[cmd]?'叫醒了'+enemies[t].name:'',
          extra:s.bounties!==old.bounties});
        if(enemies[t].boss)emit('boss',{p,t,report});
      }else if(!simple()&&around[old.p].includes(p))walk(old.p,p);
      if(s.accepted.length>old.accepted.length)emit('accept',{p,s,hint,quest:quests[s.accepted.at(-1)]});
      if(s.done.length>old.done.length)emit('reward',{p,got});
      if(pick){
        const now=performance.now();
        index=now-lastPick<=1550?Math.min(index+1,TowerSound.scale.length-1):0;
        lastPick=now;
        emit(got?(gear[got].stat?'gear':'rare'):itemCue[t],{p,t,got},index);
        const set=sets.find((_,i)=>complete(s,i)&&!complete(old,i));
        if(set)emit('set',{set});
      }
      for(const q of quests){
        if(q.i===4||q.i===11||!s.accepted.includes(q.i))continue;
        for(const dest of remaining(old,q)){
          if(!remaining(s,q).includes(dest))emit('wood',{p:dest,t:Tower.raw[dest]});
        }
      }
      if(D.locks[t])emit('door',{p});
      if(t==='幼'){
        emit('cub',{p,s});
        if(!Tower.taken(old,Tower.raw.indexOf('母')))emit('weaken',{p,s,old});
      }
      if(Tower.rally(old)!==Tower.rally(s))emit(Tower.rally(s)?'gain':'ease',{p,s});
      if(Tower.keyDef(old)!==Tower.keyDef(s))emit(Tower.keyDef(old)<Tower.keyDef(s)?'guard':'unlock',{p,s});
      if(t==='格')emit('wood',{p,t});
      if(t==='鼓')emit(floor(p)===11?'drum2':'drum',{p});
      if(t==='渡'||t==='上'||t==='下'||t==='路'&&!s.won||cmd==='continue')emit(t==='下'?'down':'up',{p});
      if(t==='丹'||cmd==='usePill')emit('water',{p,t:'丹'});
      if(Object.hasOwn(D.shop.goods,cmd))emit('buy',{p});
      if(s.highest>old.highest&&s.hp>old.hp)float(p,'更夫 · 体力 +20');
      changes(old,s,p,pick);
    }
    function scene(s){
      sound.scene(floor(s.p),around[s.p].some(p=>enemies[tile(s,p)]?.boss));
    }
    const api={after,paint,scene,simple,motion,clear,emit,floorFade,traveler,depart,stepMs};
    return api;
  }
  return {create};
})();
