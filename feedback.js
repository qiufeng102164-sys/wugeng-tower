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
    function cell(p){return cells[p%area];}
    function fx(p,cls,text){
      const el=node('fx feedback '+cls,text),[x,y]=xy(p);
      el.style.gridArea=(y+1)+' / '+(x+1)+' / span 1 / span 1';
      grid.append(el);return el;
    }
    function ring(p,cls='',ms=160,delay=0){
      transient(fx(p,'fx-ring '+cls),halo,ms,delay);
    }
    let lane=0;
    function float(p,text,cls=''){
      const el=fx(p,'float '+cls,text);
      el.style.top=(cls==='strike'?45:cls==='awaken'?18:(lane++%2)*32+6)+'%';
      const x=xy(p)[0],shift=x===0?'18%':x===10?'-18%':'0%';
      const frames=[{translate:shift+' 0',opacity:.5},{opacity:1,offset:.24},{translate:shift+' -115%',opacity:0}];
      transient(el,frames,cls==='awaken'?740:360);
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
    function scatter(p){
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
        frames.push({offset:.8,transform:'scale(1.24,.68)'},{offset:.92,transform:'scale(.93,1.12)'},{transform:'none'});
        const cancel=transient(el,frames,360,delay,()=>{box.classList.remove('landing');landing.delete(dest);});
        const light=fx(dest,'fx-ring land-light');
        const end=transient(light,halo,175,delay+(simple()?120:260));
        landing.set(dest,()=>{cancel();end();});
      });
    }
    function banner(text,ms,cls){
      const el=node('watch-message '+cls,text);
      grid.append(el);
      const cancel=transient(el,[{opacity:0,translate:'0 9px'},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0,translate:'0 -11px'}],ms);
      if(cls==='drum-line')watchCall=cancel;
    }
    function paint(id,{p,t,got,set,quest,hint,loss,extra,title,s,old}){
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
        case 'hit':
          transient(fx(p,'fx-slash'),[{opacity:0,transform:'scale(.65) rotate(-8deg)'},
            {opacity:1,transform:'scale(1.06) rotate(2deg)',offset:.22},{opacity:0,transform:'scale(1.2) rotate(6deg)'}],420);
          if(!simple())animate(cell(p).querySelector('.hero-piece'),[
            {filter:'brightness(2.1) drop-shadow(0 0 8px #ffe6a8)',transform:'translateX(-5%) scale(1.04)'},
            {filter:'brightness(1.25)',transform:'translateX(4%) scale(.98)',offset:.45},
            {filter:'drop-shadow(0 3px 4px rgba(0,0,0,.55))',transform:'none'}],360);
          float(p,'−'+loss,'strike');
          if(title||extra)float(p,title||'悬赏 +'+D.bounties[t].cash,'awaken');
          if(!enemies[t].boss)scatter(p);
          break;
        case 'boss':{
          const el=fx(p,'boss-flare');el.append(Art.sprite(t));transient(el,fade,110);
          if(!simple())animate(grid,[{translate:'0 0'},{translate:'2px -2px'},{translate:'-2px 1px'},{translate:'none'}],120);
          scatter(p);break;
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
        emit('hit',{p,t,loss:Tower.fight(old,t).loss,title:Tower.people[cmd]?'叫醒了'+enemies[t].name:'',
          extra:s.bounties!==old.bounties});
        if(enemies[t].boss)emit('boss',{p,t});
      }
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
    const api={after,paint,scene,simple,motion,clear,emit,floorFade};
    return api;
  }
  return {create};
})();
