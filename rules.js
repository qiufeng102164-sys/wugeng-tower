'use strict';
globalThis.Tower=(function(D){
  const {items,locks,enemies,gear,shop,sets}=D;
  const size=11,area=size*size,raw=[...D.maps.flat().join('')];
  const floor=p=>Math.floor(p/area);
  const xy=p=>[p%size,Math.floor(p%area/size)];
  const index=(f,x,y)=>f*area+y*size+x;
  const label=p=>[floor(p)+1,...xy(p).map(i=>i+1)].join('.');
  const places=keys=>raw.flatMap((t,p)=>keys.includes(t)?[p]:[]);
  const cache=raw.indexOf('格'),drums=places('鼓'),bell=raw.indexOf('钟');
  const chapter=f=>f<6?0:f<12?1:f<16?2:f<20?3:4;
  const stairs={},around=[],bits=raw.map((_,p)=>1n<<BigInt(p));
  const quests=D.quests.map((q,i)=>({...q,i,homes:places(q.who),goals:places(q.targets)}));
  const people={},targets={},sources={},drops={};
  for(const q of quests){
    if(q.who!=='幼')for(const p of q.homes)people[p]=q;
    for(const p of q.goals)targets[p]=q;
    // 送药回第一层，图鉴仍归委托人的二更。领取地点和所属章节分开记。
    sources[q.prize]={p:q.auto?q.goals[0]:q.homes[0],watch:chapter(floor(q.homes[0])),source:'差事 · '+q.name};
  }
  raw.forEach((t,p)=>{
    const [x,y]=xy(p);
    around[p]=[y&&-size,x<size-1&&1,y<size-1&&size,x&&-1].filter(Boolean)
      .map(d=>p+d).filter(i=>raw[i]!=='＃');
    if(t==='上'||t==='渡'||t==='路'){
      const q=raw.indexOf('下',(floor(p)+1)*area);
      if(floor(q)!==floor(p)+1)throw Error('缺楼梯 '+label(p));
      stairs[p]=q;stairs[q]=p;
    }
    const e=enemies[t];
    if(e?.loot){
      drops[p]={};
      [...e.loot].forEach((k,i)=>{
        const [dx,dy]=e.spots[i],dest=index(floor(p),x+dx,y+dy);
        if(raw[dest]!=='．'||dest in drops[p])throw Error('落点冲突 '+label(dest));
        drops[p][dest]=k;
        if(gear[k])sources[k]={p,source:(e.boss?('巡獾'.includes(t)?'小首领':'首领'):'精英')+' · '+e.name};
      });
    }
    if(gear[t])sources[t]={p,source:raw[p+1]==='暗'||raw[p-1]==='暗'?'暗墙后':t==='钺'?'暖窝宝库':'铁门后',hidden:true};
  });
  for(const src of Object.values(sources))src.watch??=chapter(floor(src.p));
  function initial(){
    return {...D.start,p:raw.indexOf('起'),taken:0n,buys:0,won:false,kills:0,highest:1,
      gear:'',grind:0,accepted:[],done:[],bounties:'',drops:{},visited:[],
      journal:['opening','night','task'],tips:[]};
  }
  const taken=(s,p)=>!!(s.taken&bits[p]);
  function tile(s,p,legacy=false){
    if(s.drops[p])return s.drops[p];
    if(raw[p]==='鸮'&&s.waiting&&s.accepted.includes(3))return '梆';
    if(taken(s,p))return people[p]?'醒':'．';
    if(raw[p]==='格'&&!hasOldKey(s))return '．';
    if((!legacy&&'符页绯黄青'.includes(raw[p])||'药家夹炉'.includes(raw[p])||D.errands[raw[p]])&&!s.accepted.includes(targets[p].i))return '．';
    return raw[p]==='起'?'．':raw[p];
  }
  const storeAt=s=>around[s.p].some(p=>raw[p]==='祠')?D.shrine:shop;
  function price(s){
    const box=storeAt(s),count=box===shop?s.buys:s.offerings||0;
    const full=box.base+box.rise*count;
    return has(s,'折')?Math.ceil(full*7/10):full;
  }
  const has=(s,k)=>s.gear.includes(k);
  const complete=(s,i)=>[...sets[i].keys].every(k=>has(s,k));
  const remaining=(s,q)=>q.goals.filter(p=>!taken(s,p)||raw[p]==='鸮'&&s.waiting);
  const ready=(s,q)=>s.accepted.includes(q.i)&&!s.done.includes(q.i)&&!remaining(s,q).length;
  const money=(s,t)=>enemies[t].cash*(has(s,'帽')?2:1);
  const hasOldKey=s=>s.done.includes(9)&&!taken(s,cache);
  const rally=s=>has(s,'哀')&&s.hp<350?8:0;
  const keyDef=s=>has(s,'钥')?Math.min(6,s.bronze+s.silver+Number(hasOldKey(s))):0;
  const book=s=>has(s,'账')?Math.floor(s.gear.length/6):0;
  const amount=(s,k)=>items[k][1]==='hp'&&has(s,'引')?items[k][2]*7/5:items[k][2];
  function enemy(s,t){
    if(t!=='母')return enemies[t];
    const [hp,atk]=D.mother[s.cubs||0];
    return {...enemies[t],hp,atk};
  }
  function fight(s,t){
    const e=enemy(s,t),hard=e.trait==='坚固';
    const drain=e.trait==='吸血'||e.second==='吸血'?Math.floor(s.hp*15/(has(s,'糯')?200:100)):0;
    const guard=e.trait==='穿甲'?(has(s,'镜')?Math.floor(s.def/2):0):s.def;
    const blow=Math.max(e.atk-guard,0);
    const first=e.trait==='先手'?(has(s,'锣')?Math.ceil(blow/2):blow):0;
    const thorn=has(s,'荆')?6:0,combo=e.trait==='连击'?2:1;
    const base=hard?(has(s,'凿')?3:1):s.atk-rally(s)-e.def+(e.paper&&has(s,'火')?8:0)+(e.boss&&has(s,'钉')?6:0);
    const damage=loss=>drain+(e.boss&&complete(s,1)?Math.ceil(loss*4/5):loss);
    const strike=loss=>base+(!hard&&has(s,'哀')&&s.hp-damage(loss)<350?8:0);
    const power=strike(first);
    let hits=0,replies=0,hp=e.hp-(e.trait==='先手'?thorn:0),boost=false;
    // 先扣吸血，按每一下结算反伤，第二击前若怪已倒地就停。快刀照旧抢一刀。
    if(power>0){
      if(has(s,'刀')&&hp>0){hp-=power;hits++;}
      while(hp>0){
        const hit=strike(first+replies*blow);
        if(hit>base)boost=true;
        hp-=hit;hits++;
        for(let i=0;i<combo&&hp>0;i++){replies++;hp-=thorn;}
      }
    }
    const loss=power>0?damage(first+replies*blow):Infinity;
    return {power,hits,replies,first,blow,drain,boost,loss,risk:power<=0?'block':loss>=s.hp?'dead':loss>s.hp*.3?'warn':'safe'};
  }
  function critical(s,t){
    const e=enemy(s,t),f=fight(s,t);
    if(f.power<=0)return {breakArmor:1-f.power};
    if(e.trait==='坚固'||!f.replies)return null;
    for(let attack=1;attack<=e.hp;attack++){
      const next=fight({...s,atk:s.atk+attack},t);
      if(next.replies<f.replies)return {attack,fewer:f.replies-next.replies,save:f.loss-next.loss};
    }
    return null;
  }
  function line(id){
    if(id.startsWith('ask')){
      const t=id.slice(3),q=t==='幼'?quests[11]:people[raw.indexOf(t)];
      return (enemies[t]?.name||q.name)+'：'+(t==='船'?q.other:q.ask);
    }
    if(id.startsWith('done')){
      const q=quests[Number(id.slice(4))];
      return q.auto?q.end:q.name+'：'+q.end;
    }
    return D.story[id];
  }
  function record(s,id){
    if(!s.journal.includes(id))s.journal=[...s.journal,id];
  }
  function hint(s,id){
    if(id&&!s.tips.includes(id))s.tips=[...s.tips,id];
  }
  function collect(n,k){
    if(items[k]){
      const [,stat]=items[k];n[stat]+=amount(n,k);return;
    }
    const g=gear[k];
    if(has(n,k))throw Error('重复装备 '+k);
    n.gear+=k;
    if(g.stat)n[g.stat[0]]+=g.stat[1];
    hint(n,'gear');
    if('引哀钥'.includes(k))hint(n,k);
    if('火镜锣凿'.includes(k))hint(n,'counter');
    const i=sets.findIndex(set=>set.keys.includes(k));
    if(i>=0&&complete(n,i)){
      hint(n,'set');
      const bonus=sets[i].bonus;
      if(bonus)n[bonus[0]]+=bonus[1];
      if(i===2){n.hp+=60;record(n,'memory');}
    }
  }
  function accept(n,t,q){
    if(!n.accepted.includes(q.i))n.accepted=[...n.accepted,q.i];
    record(n,'ask'+t);
    if(t==='卖')hint(n,'seller');
  }
  function defeat(n,s,t,p,loss){
    n.hp-=loss;n.cash+=money(s,t);n.kills++;
    if(has(s,'葫'))n.hp+=2;
    if(has(s,'磨')&&++n.grind===8){n.atk++;n.grind=0;}
    const b=D.bounties[t];
    if(b?.test(s,loss)){n.cash+=b.cash;n.bounties+=t;}
    if(drops[p])n.drops={...s.drops,...drops[p]};
    if(people[p])accept(n,t,people[p]);
    if(enemies[t].boss)record(n,'post'+t);
  }
  function reward(n,q){
    n.done=[...n.done,q.i];record(n,'done'+q.i);
    collect(n,q.prize);
    if(q.extra)n[q.extra[0]]+=q.extra[1];
  }
  function approach(n){
    for(const p of around[n.p]){
      const t=tile(n,p),e=enemies[t];
      if(t==='木'){hint(n,'door');if(floor(p)===10)hint(n,'vault');}
      if(t==='祠')hint(n,'box');
      if(e){
        hint(n,'monster');
        if(e.loot&&!e.boss)hint(n,'pack');
        hint(n,e.trait);hint(n,e.second);
        if(t==='巡')hint(n,'chief');
        if(e.boss)record(n,'pre'+t);
      }
    }
    // 平安符、兽夹、香炉只需靠近。
    for(const i of [0,9,10])if(n.accepted.includes(i))for(const p of quests[i].goals){
      if(p===n.p||around[n.p].includes(p))n.taken|=bits[p];
    }
  }
  function obstacle(s,t){
    if(enemies[t]){
      const {loss}=fight(s,t);
      if(loss===Infinity)return '打不动'+enemies[t].name+'，还需 '+critical(s,t).breakArmor+' 攻破防';
      if(loss>=s.hp)return '会扣 '+loss+' 体力，至少还需 '+(loss-s.hp+1);
    }
    if(locks[t]&&!s[locks[t]])return '还缺一把'+(t==='木'?'铜':'银')+'钥匙。';
    return '';
  }
  function cross(n,p){
    n.p=stairs[p];
    if(raw[p]==='渡'){record(n,'end');record(n,'shore');hint(n,'shore');}
    if(!n.visited.includes(p))n.visited=[...n.visited,p,n.p];
    if(floor(n.p)+1>n.highest){
      n.highest=floor(n.p)+1;
      if(complete(n,0))n.hp+=20;
      const ch=chapter(floor(n.p));
      if(ch>=2&&ch!==chapter(floor(p)))record(n,'enter'+(ch+1));
    }
  }
  function step(s,cmd,legacy=false){
    // 旧存档的二更小结原样保留。继续是独立的一步，悔棋能退回小结。
    if(s.won&&(cmd!=='continue'||s.ending))return {error:'请先返回塔中'};
    const n={...s};
    if(typeof cmd==='string'){
      if(cmd==='continue'){
        if(!s.won||raw[s.p]!=='路')return {error:'还没走到竹林小路'};
        n.won=false;cross(n,s.p);
      }else if(cmd==='usePill'){
        if(s.pill!=='kept')return {error:'没有回春丹'};
        n.pill='used';n.hp+=3000;record(n,'used');
      }else if(cmd==='ring'||cmd==='wait'){
        if(!around[s.p].includes(bell)||!drums.every(p=>taken(s,p)))return {error:'请先敲齐五面更鼓，走到晨钟前'};
        n.ending=cmd==='ring'&&s.pill==='kept'?'spring':cmd;
        n.won=true;record(n,n.ending);
      }else if(cmd.startsWith('jump:')){
        const p=s.visited.find(i=>cmd==='jump:'+i);
        if(p===undefined||!(p in stairs)||floor(p)===floor(s.p))return {error:'只能传送到其他楼层走过的楼梯'};
        n.p=p;
      }else{
        if(!Object.hasOwn(shop.goods,cmd))return {error:'没有这种供品'};
        if(!around[s.p].some(i=>'庙祠'.includes(raw[i])))return {error:'请先到土地庙或功德箱'};
        if(s.cash<price(s))return {error:'还差 '+(price(s)-s.cash)+' 铜钱'};
        n.cash-=price(s);n[cmd]+=storeAt(s).goods[cmd];
        if(storeAt(s)===shop){n.buys++;record(n,'shrine');}
        else n.offerings=(s.offerings||0)+1;
      }
    }else{
      if(!Number.isInteger(cmd)||!around[s.p].includes(cmd)&&!(cmd===s.p&&cmd in stairs))
        return {error:'只能走相邻的通路'};
      const t=tile(s,cmd,legacy),error=obstacle(s,t);
      if(error)return {error};
      n.p=cmd;
      if(enemies[t]){
        n.taken|=bits[cmd];
        defeat(n,s,t,cmd,fight(s,t).loss);
        // 怪一直在。提前打过则在接差事时把小梆子放回原格，不重生怪或重复给钱。
        if(t==='鸮'&&!legacy&&!s.accepted.includes(3))n.waiting=true;
      }else if(items[t]||gear[t]){
        if(s.drops[cmd]){n.drops={...s.drops};delete n.drops[cmd];}
        else n.taken|=bits[cmd];
        collect(n,t);
        if(t==='攻')hint(n,'gem');
      }else if(locks[t]){
        n[locks[t]]--;n.taken|=bits[cmd];
      }else if(t==='路'&&s.highest===12){
        if(!s.journal.includes('drum2'))return {error:'请先敲响二更鼓'};
        n.won=true;record(n,'end2');
      }else if(cmd in stairs){
        const drum=drums.find(p=>floor(p)===floor(cmd));
        if(t==='上'&&drum!==undefined&&!taken(s,drum))return {error:'请先敲响本层更鼓'};
        cross(n,cmd);
      }else if(t==='祠')return {shop:true};
      else if(t==='庙'){
        if(s.journal.includes('shrine'))return {shop:true};
        n.p=s.p;record(n,'shrine');return {shop:true,state:n};
      }else if(t==='醒'||t==='碑'){
        const q=people[cmd];
        if(!s.accepted.includes(q.i))accept(n,t,q);
        else if(ready(s,q)){
          reward(n,q);
          if(t==='碑')record(n,'echo');
        }
      }else if(t==='鼓'){
        const i=drums.indexOf(cmd);
        if(!taken(s,raw.indexOf(D.drumGuards[i])))return {error:'请先打败守鼓首领'};
        n.taken|=bits[cmd];record(n,i?'drum'+(i+1):'drum');
        if(i===1)record(n,'pause');
      }else if(t==='钟'){
        return drums.every(p=>taken(s,p))?{bell:true}:{error:'请先敲齐五面更鼓'};
      }else if(t==='丹'){
        n.taken|=bits[cmd];n.pill='kept';record(n,'pill');
      }else if(t==='格'){n.taken|=bits[cmd];record(n,'letter');}
      else if(t==='家'||t==='幼'){
        const q=targets[cmd];
        if(t==='幼'){
          if(!s.cubs){accept(n,t,q);hint(n,'cub');}
          n.cubs=(s.cubs||0)+1;
        }
        n.taken|=bits[cmd];
        if(ready(n,q))reward(n,q);
      }
      else if(t==='梆')delete n.waiting;
      else if(t==='亭'){if(legacy||s.accepted.includes(5))n.taken|=bits[cmd];}
      else if('页绯黄青暗药夹炉'.includes(t)||D.errands[t])n.taken|=bits[cmd];
      else if(t!=='．'&&t!=='符')return {error:'这里是墙'};
    }
    // 状态里保存实际面板，只计本步的变化，存读、悔棋和预览共用。
    n.atk+=rally(n)-rally(s)+book(n)-book(s);
    n.def+=keyDef(n)-keyDef(s)+book(n)-book(s);
    approach(n);
    return {state:n};
  }
  // 点击可以借道普通拾取物。战斗确认时须按整段路径拾取后的面板报价。
  function path(s,goal,emptyOnly=false){
    if(raw[goal]==='＃'||!raw[goal])return null;
    if(s.p===goal)return goal in stairs?[goal]:[];
    const queue=[s.p],trails=new Map([[s.p,[]]]);
    for(const p of queue)for(const q of around[p]){
      if(trails.has(q))continue;
      const t=tile(s,q),route=[...trails.get(p),q];
      if(q===goal)return route;
      if(t==='．'||t==='醒'&&!ready(s,people[q])||!emptyOnly&&(items[t]||gear[t])){
        trails.set(q,route);queue.push(q);
      }
    }
    return null;
  }
  function advance(s,cmd){
    const r=step(s,cmd);
    if(!r.state)throw Error(label(s.p)+' → '+cmd+' '+(r.error||'土地庙'));
    return r.state;
  }
  // 选章沿用实际走法和商店价格。只缓存各章起点，悔棋不越过起点。
  const starts=new Map();
  function chapterStart(ch){
    if(ch===1)return initial();
    if(starts.has(ch))return {...starts.get(ch)};
    let s=chapterStart(ch-1);
    if(ch===2)s=D.crossing.reduce(advance,s);
    else for(const action of D.routes[ch]){
      if(typeof action==='number'){
        const p=floor(s.p)*area+action;
        const trail=path(s,p,true);
        if(!trail)throw Error('选章路线中断 '+label(p));
        s=trail.reduce(advance,s);
      }else if(action.startsWith('@')){
        const dest=s.visited.find(p=>floor(p)+1===Number(action.slice(1,-1))&&raw[p]===action.at(-1));
        s=advance(s,'jump:'+dest);
      }else s=advance(s,action);
    }
    starts.set(ch,s);
    return {...s};
  }
  function session(commands=[],undos=0,prior=0,start=1){
    if(typeof start==='boolean')start=start?2:1;
    if(!Array.isArray(commands)||!Number.isSafeInteger(undos)||undos<0||
       !Number.isInteger(start)||start<1||start>D.watches.length||
       !Number.isSafeInteger(prior)||prior<0||prior>commands.length)throw Error('存档格式错误');
    const states=[chapterStart(start)],log=[];
    const current=()=>states.at(-1);
    function play(cmd){
      const r=step(current(),cmd,log.length<prior);
      if(r.state){states.push(r.state);log.push(cmd);}
      return r;
    }
    function undo(){
      if(!log.length)return false;
      states.pop();log.pop();prior=Math.min(prior,log.length);undos++;return true;
    }
    for(const cmd of commands)if(!play(cmd).state)throw Error('存档与地图不符');
    return {current,play,undo,log,start,second:start===2,get undos(){return undos;},get prior(){return prior;}};
  }
  return {D,raw,size,area,xy,index,label,floor,chapter,drums,around,stairs,bits,places,initial,tile,taken,price,has,complete,
    storeAt,amount,hasOldKey,keyDef,rally,book,enemy,sources,drops,quests,people,targets,remaining,ready,money,fight,critical,line,obstacle,step,path,advance,session};
})(typeof module==='undefined'?Chapter:require('./data.js'));
if(typeof module!=='undefined')module.exports=Tower;
