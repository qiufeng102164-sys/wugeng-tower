'use strict';
(()=>{
// 原画和墙地纹理齐备后才启动，等待或重试期间不会读写进度或接收操作。
const loading=document.createElement('section'),message=document.createElement('p');
const track=document.createElement('progress'),retry=document.createElement('button');
const heading=document.createElement('h1');
heading.textContent='五更塔';
loading.className='art-loading frame';
loading.setAttribute('aria-label','五更塔');
message.setAttribute('role','status');
track.setAttribute('aria-label','原画加载进度');
retry.textContent='重新加载';
retry.hidden=true;
loading.append(heading,message,track,retry);
document.body.append(loading);
document.body.dataset.art='loading';
Art.ready(()=>{
  loading.remove();
  document.body.dataset.art='ready';
  start();
},(done,total,again)=>{
  if(done===null){
    message.textContent='正在载入画面…';
    return;
  }
  track.max=total;track.value=done;
  message.textContent=again?'还有 '+(total-done)+' 张原画没能加载':'正在加载原画　'+done+' / '+total;
  retry.hidden=!again;
  retry.onclick=again?()=>{
    retry.hidden=true;
    message.textContent='正在重新加载原画…';
    again();
  }:null;
});
function start(){
const {D,raw,area,xy,floor,chapter,tile,price,fight,critical,path,session,people,quests,ready,has,complete}=Tower;
const {items,locks,enemies,gear,sets,bounties}=D;
const $=id=>document.getElementById(id);
const grid=$('grid'),dialog=$('dialog'),panel=$('panel');
const names={atk:'攻击',def:'防御',hp:'体力',cash:'铜钱',bronze:'铜钥匙',silver:'银钥匙'};
const icons={atk:'刃',def:'盾',hp:'心',bronze:'铜'};

const titles={木:'木门',铁:'铁门',上:'上楼',下:'下楼',庙:'土地庙',鼓:'一更鼓',碑:'更碑',渡:'渡船',路:'通往三更的路',祠:'功德箱',
  家:'家门口',格:'旧锁暗格',幼:'走失的小狐',药:'药材',夹:'兽夹',炉:'香炉',丹:'回春丹',钟:'晨钟',...D.errands,
  醒:'街坊',符:'平安符',亭:'更亭',梆:'小梆子',页:'点名册残页',绯:'红色丝线',黄:'黄色丝线',青:'青色丝线',暗:'有裂缝的墙'};
const nameOf=(t,p)=>t==='鼓'?D.watches[chapter(floor(p))]+'鼓':t==='醒'?enemies[raw[p]].name:enemies[t]?.name||items[t]?.[0]||gear[t]?.name||titles[t]||'';
const gearCount=Object.keys(gear).length;
const floorBoss=D.maps.map(rows=>[...rows.join('')].find(t=>enemies[t]?.boss));
const vaultLock=Tower.places('木').filter(p=>floor(p)===10).at(-1);
const hidden=(s,t,p)=>gear[t]&&Tower.sources[t].hidden&&
  (t==='钺'?!Tower.taken(s,vaultLock):Tower.around[p].some(q=>'暗铁'.includes(tile(s,q))));
const floorName=f=>'第'+['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','二十一','二十二','二十三','二十四'][f]+'层';
const archive=Archive.connect(()=>window.localStorage),resume=archive.resume();
$('seal').textContent=D.name;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sound=TowerSound.create();
let peakHp=D.start.hp,previousStats;
let game=resume.game||session(),activeFloor=-1,timer,tip,shown='';
const state=()=>game.current();
function status(error='',text='✓ 已自动保存',warning=''){
  $('saved').textContent=error?'未能保存进度':text;
  $('saved').classList.toggle('bad',!!error);
  $('alert').hidden=!error&&!warning;
  $('alert').textContent=error||warning;
}
function save(old,cmd,text){
  const error=archive.save(game,old,cmd);
  status(error,text);
  return error;
}
// 台词按触发顺序轮换，不占地图格子。回退只移除已经撤销的剧情。
let speaking='',pending=[],speechTimer;

const passage=id=>Tower.line(id);
function paintStory(){
  // 留住最后一行，待透明度过渡结束再隐藏，避免开场文字突然消失。
  if(speaking)$('story').innerHTML=passage(speaking);
  $('story').setAttribute('aria-hidden',String(!speaking));
  $('story').parentElement.classList.toggle('talking',!!speaking);
  const end=$('finalStory');
  if(end)end.innerHTML=ending();
}
function nextLine(){
  clearTimeout(speechTimer);
  speaking=pending.shift()||'';
  paintStory();
  if(!speaking)return;
  function expire(){
    if(document.hidden||dialog.open&&dialog.dataset.view!=='end'){
      speechTimer=setTimeout(expire,800);
    }else nextLine();
  }
  speechTimer=setTimeout(expire,speaking==='opening'?5400:passage(speaking).length>24?4800:3500);
}
function tell(ids){
  if(!ids.length)return;
  pending.push(...ids);
  if(!speaking)nextLine();
}
function silence(){
  pending=[];$('story').replaceChildren();nextLine();
}

// 教程在棋盘远离角色的一端短暂出现，与开场对白互不排队，也不拦截输入。
const coach=document.createElement('div');
coach.className='coach';coach.setAttribute('role','status');coach.hidden=true;
grid.append(coach);
let coachTimer,teaching='',lessons=[];
function nextHint(){
  clearTimeout(coachTimer);
  teaching=lessons.shift()||'';
  coach.hidden=!teaching;
  if(!teaching)return;
  coach.textContent=D.tips[teaching];
  function expire(){
    if(dialog.open||document.hidden)coachTimer=setTimeout(expire,600);
    else nextHint();
  }
  coachTimer=setTimeout(expire,3900);
}
function teach(ids){
  if(!ids.length)return;
  lessons.push(...ids);
  if(!teaching||lessons.length>1)nextHint();
  else{
    clearTimeout(coachTimer);
    coachTimer=setTimeout(nextHint,650);
  }
}
function resetHints(){lessons=[];nextHint();}
Scene.landscape($('sky'));
function pics(root){
  root.querySelectorAll('[data-pic]').forEach(el=>el.replaceChildren(Art.icon(el.dataset.pic)));
}
pics(document);
const cells=Array.from({length:area},(_,i)=>{
  const box=document.createElement('div');box.className='cell';
  box.dataset.i=i;grid.append(box);return box;
});
const feedback=TowerFX.create({grid,cells,sound,reduced,effect});
const clearEffects=feedback.clear;
// 从第一帧开始就使用原画纹理。
let ground;
function chips(t,s=state()){
  const {hp,atk,def}=Tower.enemy(s,t);
  return '<div class="stat-chips"><span>体 <b>'+hp+'</b></span><span>攻 <b>'+atk+
    '</b></span><span>防 <b>'+def+'</b></span><span>钱 <b>'+Tower.money(s,t)+'</b></span></div>';
}
function notice(symbol,head,text,danger=false,preview=false){
  if(!preview)tip=[symbol,head,text,danger];
  $('notice').parentElement.classList.toggle('reading-task',text.includes('已办 ')||text.includes('先去塔门'));
  $('notice').innerHTML='<div class="hintHead"><i data-pic="'+symbol+'"></i><span'+(danger?' class="danger"':'')+'>'+head+'</span></div>'+
    (preview&&enemies[symbol]?chips(symbol):'')+'<p>'+text+'</p>';
  pics($('notice'));
}

function welcome(){
  notice('塔','行走与战斗','点格子行走，点怪看掉血和掉落。方向键或 WASD 移动，Z 悔棋。');
}
function effect(t,s=state()){
  if(t==='丹')return s.pill==='used'?'体力 +3000':'收好回春丹';
  if(gear[t])return gear[t].effect+(t==='磨'&&has(s,t)?'（'+s.grind+' / 8）':'');
  const [,k]=items[t];return names[k]+' +'+Tower.amount(s,t);
}
function cost(s,t){
  const {loss,risk}=fight(s,t);
  return risk==='block'?'打不动':'掉 '+loss+' 体力'+(risk==='dead'?' · 致死':'');
}

function motherCost(s){
  const loss=fight(s,'母').loss;
  return Number.isFinite(loss)?loss:'×';
}
function threshold(s,t){
  const c=critical(s,t),f=fight(s,t);
  if(!c)return enemies[t].trait==='坚固'?'每下打 '+f.power+' 点，加攻无效。':
    f.first?'只挨先手这一下。':'对方来不及还手。';
  if(c.breakArmor)return '再加 '+c.breakArmor+' 攻可破防';
  return '再加 '+c.attack+' 攻，少挨 '+c.fewer+' 下，省 '+c.save+' 体力';
}
function details(s,t){
  const e=enemies[t],b=bounties[t],lines=[],f=fight(s,t);
  if(f.power>0){
    const parts=[];
    if(e.trait==='吸血'||e.second)parts.push('先吸 '+f.drain+(has(s,'糯')?'（糯米减半）':''));
    if(e.trait==='先手')parts.push('先手 '+f.first);
    parts.push('还手 '+f.replies+' 下，每下 '+f.blow);
    if(e.boss&&complete(s,1))parts.push('无常套减两成还手伤害');
    lines.push(parts.join('，')+'，共掉 '+f.loss+'。');
    if(has(s,'荆')&&(f.replies||e.trait==='先手'))lines.push('荆条甲每挨一下反伤 6。');
    if(f.boost)lines.push('哀兵符生效，攻 +8。');
    if(e.boss&&has(s,'钉'))lines.push('镇物钉每下多打 6。');
  }
  if(t==='母')lines.push('吸血 · 小狐已找回 '+(s.cubs||0)+' / 4。');
  if(e.paper)lines.push(has(s,'火')?'纸做的 · 每下多打 8 点':'纸做的');
  if(e.trait)lines.push(e.trait+' · '+({
    先手:'先扣 '+fight(s,t).first+' 体力',坚固:'每下只打 '+fight(s,t).power+' 点',
    穿甲:has(s,'镜')?'算一半防御':'不算防御',连击:'每回合打两下',吸血:has(s,'糯')?'糯米把一成五减半':'先吸当前体力的一成五'
  })[e.trait]);
  lines.push(threshold(s,t));
  if(b)lines.push('悬赏　'+b.goal+'，另得 '+b.cash+' 铜钱。');
  if(e.loot)lines.push('掉落　'+[...e.loot].map(k=>nameOf(k)+'（'+effect(k,s).replace(/。$/,'')+'）').join('、'));
  return lines.join('<br>');
}
function progress(s,q){
  if(s.done.includes(q.i))return q.end+(q.i===9&&Tower.hasOldKey(s)?'　带旧钥匙去第 2 层开暗格。':'');
  if(q.i===11&&!s.cubs)return '在第 7 到 11 层找第一只小狐。';
  const home='第 '+(1+floor(q.homes[0]))+' 层';
  if(!s.accepted.includes(q.i))return '去'+home+(q.who==='碑'?'读石碑':'叫醒'+q.name);
  const rest=Tower.remaining(s,q);
  if(!rest.length)return '还差 0 样，回'+home+'找'+(q.i===4?'渔婆或船夫':q.name)+'领奖。';
  const floors=[...new Set(rest.map(p=>floor(p)+1))];
  return q.task+' · 还差 '+rest.length+' 样，在第 '+floors.join('、')+' 层。';
}
function acceptedHint(s,q){
  if(!q)return '';
  if(D.errands[q.targets])return progress(s,q);
  return [
    '卖油郎要的平安符在这一层，共三张。走到旁边就贴上了。',
    '教书先生要的三页点名册在二、三层，走上去拾取。',
    '绣娘要的三根丝线在三、四、五层，走上去拾取。',
    s.waiting?'徒弟要的小梆子在四层老鸮原来的位置，走上去拾取。':'徒弟要的小梆子在四层，打赢老鸮就能取回。',
    '渔婆和船夫都在五层，叫醒两人后再找其中一人。',
    '一更每层都有更亭，走上去敲梆，敲完六处回塔门找石碑。',
    ready(s,q)?'糖稀罐已找回，再找卖糖人领奖。':'打赢这一层拖糖罐的獾，回来找卖糖人。',
    '三味药在第 7、8、9 层，走过去拾取。',
    '带药包到第 1 层左边的家门口，送到就办完。',
    '第 9 到 11 层各有一只兽夹，走近就拆。',
    '三座香炉都在狐祠，走近就上香。',
    '小狐散在第 7 到 11 层，找到第四只就能领围脖。'
  ][q.i];
}
function targetInfo(s,p){
  const q=Tower.targets[p],t=tile(s,p);
  if(!q||t==='．'||t==='醒')return '';
  if(t==='亭'&&!s.accepted.includes(5))return '更亭。先去塔门看看那块石碑。';
  if(!s.accepted.includes(q.i))return '';
  return taskCount(s,q);
}
function taskCount(s,q){
  const left=Tower.remaining(s,q).length;
  return q.name+' · '+q.task+'，已办 '+(q.goals.length-left)+' 样，还差 '+left+' 样。';
}
function description(s,t,p){
  const task=targetInfo(s,p);
  if(task&&!enemies[t])return [t,titles[t],task];
  if(hidden(s,t,p))return ['书','未收的剪影',floorName(floor(p))+' · 先打开旁边的通路。'];
  if(enemies[t])return [t,nameOf(t)+' · '+cost(s,t),(enemies[t].trait||'')+' '+threshold(s,t),fight(s,t).loss>=s.hp];
  if(gear[t]||items[t])return [t,nameOf(t),effect(t)];
  if(locks[t])return [t,titles[t],'打开需要一把'+names[locks[t]]+'，现有 '+s[locks[t]]+' 把。'];
  if(t==='庙'||t==='祠')return [t,titles[t],'本次祈愿花费 '+price(s)+' 铜钱，可选攻、防、体力或铜钥匙。'];
  if(people[p])return [t,nameOf(t,p),progress(s,people[p])];
  if(t==='幼')return [t,titles[t],'走过去找回小狐。狐母会变弱。'];
  if(t==='格')return [t,titles[t],'猎户的旧钥匙正合适。'];
  if(t==='渡')return [t,titles[t],'上船去第七层，随时可以回来。'];
  if(t==='丹')return [t,titles[t],'先收在怀里。体力不支时可在小结服用，也可以留给小满。'];
  if(t==='钟')return [t,titles[t],'走到钟前，再决定敲不敲。'];
  if(t==='路')return [t,titles[t],'从竹林小路进纸扎铺，之后可以原路往返。'];
  if(titles[t])return [t,nameOf(t,p),p in Tower.stairs?'点脚下的楼梯可以原路返回。':
    t==='暗'?'走进裂缝，看看墙后有什么。':t==='鼓'?'敲响'+nameOf(t,p):''];
}
function element(cls,txt){
  const el=document.createElement('span');
  el.className=cls;el.setAttribute('aria-hidden','true');
  if(txt!==undefined)el.textContent=txt;
  return el;
}

function draw(p,box=cells[p%area]){
  const s=state(),t=tile(s,p),hero=s.p===p,k=hero?'人':t;
  const e=enemies[t],f=e&&fight(s,t),secret=hidden(s,t,p),q=people[p],target=Tower.targets[p];
  const mark=q&&ready(s,q)?'交':target&&Tower.remaining(s,target).includes(p)&&s.accepted.includes(target.i)?'!':
    q&&!s.accepted.includes(q.i)?'？':t==='醒'&&!s.done.includes(q.i)?'托':'';
  const key=[p,k,f?.risk,f?.loss,hero?t:'',mark,secret].join('.');
  if(key===box.dataset.last)return;
  box.dataset.last=key;
  box.replaceChildren();
  delete box.dataset.risk;delete box.dataset.cost;
  box.className=t==='＃'?'cell wall':'cell';
  if(!Art.sprites[k]){box.removeAttribute('aria-label');return;}
  box.setAttribute('aria-label',hero?'打更人'+(titles[t]||''):secret?'剪影':nameOf(t,p)+(e?'，'+cost(s,t):'')+mark);
  if(hero){
    box.classList.add('player');

    if(p in Tower.stairs){
      box.classList.add('on-stairs');
      box.append(Art.sprite(t,'stair-base'));
    }
    box.append(feedback.traveler);
    return;
  }

  box.append(element('entity-shadow'),e?Art.enemySprite(k,p):Art.sprite(k));
  if(s.drops[p])box.classList.add('loot-ground');
  if(secret){box.classList.add('shadow-item');return;}
  if(f){
    if(xy(p)[1]===0)box.classList.add('top-row');
    if(e.boss)box.classList.add('is-boss');
    if(e.trait)box.append(element('token trait',e.trait[0]+(e.second?'吸':'')));
    if(e.loot&&!e.boss)box.append(element('token pack','包'));
    box.dataset.cost=f.loss===Infinity?'×':f.loss;
    box.dataset.risk=f.risk;
    box.append(element('cost-badge',box.dataset.cost));
  }else if(gear[t]||items[t]){
    box.classList.add('pickup');
    box.style.setProperty('--tint',({攻:'#ff592e55',防:'#2afade52',银:'#75d4ff52'})[t]||'#ffb33844');
    if(gear[t])box.append(element('token gear-mark',t==='鼗'?'鼓':t));
  }else if('庙祠鼓渡路亭钟丹'.includes(t))box.classList.add('is-holy');
  if(mark)box.append(element('token errand',mark));
  if('醒页绯黄青暗亭渡路家格幼药夹炉祠钟丹汤'.includes(t)||D.errands[t])box.append(element('token caption',t==='醒'?nameOf(t,p).replace('你的','').slice(0,2):t==='绯'?'红':t==='暗'?'裂':t==='幼'?'小狐':t==='祠'?'功德':t));
}
function refresh(viaStair=false){
  clearPath();
  const s=state(), f=floor(s.p);
  if(activeFloor!==f){
    const entering=activeFloor!==-1;
    activeFloor=f;
    clearEffects(entering);
    ground?.remove();
    grid.prepend(ground=Scene.ground(f));
    if(entering&&!viaStair)feedback.floorFade();
    $('floor').textContent=floorName(f);$('room').textContent=D.floors[f];
    welcome();
  }
  for(let i=0;i<area;i++)draw(f*area+i);
  for(const k of Object.keys(names)){
    if(previousStats?.[k]===s[k])continue;
    $(k).textContent=s[k];
  }

  if(previousStats?.gear!==s.gear){
    $('collected').textContent=s.gear.length;
    $('latest').textContent=s.gear?nameOf(s.gear.at(-1)):'捡到就生效';
  }
  previousStats=s;
  peakHp=Math.max(peakHp,s.hp);
  const fraction=s.hp/Math.max(D.start.hp,peakHp);
  $('hpBar').style.width=fraction*100+'%';
  $('hpBar').parentElement.classList.toggle('low',fraction<=.3);

  $('rosterBadge').textContent=s.done.length+'/'+quests.length;
  $('roster').classList.toggle('urgent',quests.some(q=>ready(s,q)));
  $('undo').disabled=!game.log.length;
  $('atk').classList.toggle('rally',!!Tower.rally(s));
  $('def').classList.toggle('guard',!!Tower.keyDef(s));
  $('atk').title=Tower.rally(s)?'哀兵符 · 攻 +8':'';
  $('def').title=has(s,'钥')?'百家钥 · 防 +'+Tower.keyDef(s):'';
  $('seal').textContent=D.watches[chapter(f)];
  $('summary').textContent=s.pill==='kept'?'小结 · 丹':'小结';
  const boss=floorBoss[f],drum=Tower.drums[chapter(f)];
  const active=boss&&!Tower.taken(s,raw.indexOf(boss));
  $('objective').textContent=active?'打败'+enemies[boss].name+(bounties[boss]?'　悬赏 · '+bounties[boss].goal:'，走过去捡起掉落的装备'):
    f===5?'穿过宝库，到「渡」乘船去对岸。':
    f===6&&(!has(s,'篾')||!has(s,'蓑'))?'码头两旁有免费行头，撞开「裂」去捡。':
    f===10?'四扇木门后是宝库。往左走，到二更鼓。':
    f===19&&!s.pill?'鼓前往右，偏殿里还放着一丸药。':
    floor(drum)===f&&!Tower.taken(s,drum)?'捡起掉落，敲响'+nameOf('鼓',drum)+'。':
    f===11?'沿「路」穿过竹林，进三更纸扎铺。':
    f===23?'走到晨钟前，决定这一夜的去留。':
    f===12?'入口左手有功德箱，和狐祠同价。':
    f===1?'纸鹤可以回头再打。找上楼的台阶。':'找上楼的台阶。点差事簿查看「!」记号。';
  coach.classList.toggle('bottom',xy(s.p)[1]<5);
  feedback.scene(s);
  if(s.won)finish();
}
function stop(){clearTimeout(timer);timer=undefined;clearPath();}
function run(cmd){
  clearPath();
  const old=state(),t=typeof cmd==='number'?tile(old,cmd):null,r=game.play(cmd);
  if(r.bell){chooseEnding();return false;}
  if(r.error){
    if(enemies[t])feedback.emit('block',{p:cmd});
    notice(Art.sprites[t]?t:'塔','无法行动',r.error,true);return false;
  }
  if(r.state){
    save(old,cmd);
    tell(r.state.journal.slice(old.journal.length).filter(id=>id!=='post鬼'));
    feedback.depart(old.p,r.state.p);
    refresh(cmd in Tower.stairs||cmd==='continue');
    teach(r.state.tips.slice(old.tips.length));
  }
  if(r.shop){shop();return false;}
  const s=state(),got=s.gear.slice(old.gear.length),settled=s.done.length>old.done.length;
  const accepted=s.accepted.length>old.accepted.length?quests[s.accepted.at(-1)]:null;
  if(r.state)feedback.after(old,s,cmd,t,acceptedHint(s,accepted));
  if(enemies[t]){
    const loss=fight(old,t).loss,q=people[cmd],extra=s.bounties!==old.bounties;
    const title=q?'叫醒了'+nameOf(t):'击败'+nameOf(t);
    notice(t,title,'体力 −'+loss+(has(old,'葫')?'，回 2':'')+'，铜钱 +'+(s.cash-old.cash)+
      (extra?'（含悬赏）':'')+(q?'。'+progress(s,q):enemies[t].loot?'。走到物品上逐件拾取。':'。'));
    if(t==='鬼')summary(true);
  }else if(got){
    const set=sets.find((_,i)=>complete(s,i)&&!complete(old,i));
    const q=settled&&quests[s.done.at(-1)];
    notice(got,(settled?'交差 · ':'拾取')+gear[got].name,effect(got)+(q?.extra?'，'+names[q.extra[0]]+' +'+q.extra[1]:'')+
      (q?.i===9?'，旧钥匙可开第 2 层暗格。':'')+(set?'　凑齐'+set.name+'，'+set.effect:''));
  }else if(items[t]){
    notice(t,'拾取'+nameOf(t),effect(t)+'。');
  }else if(locks[t])notice(t,'打开'+titles[t],'消耗一把'+names[locks[t]]+'，还剩 '+s[locks[t]]+' 把。');
  else if(t==='醒'||t==='碑')notice(t,nameOf(t,cmd),progress(s,people[cmd]));
  else if(t==='格')notice('书','打开暗格',D.story.letter);
  else if(t==='幼'&&!Tower.taken(s,raw.indexOf('母')))notice(t,'找到小狐 · '+s.cubs+' / 4','狐母预计掉血 '+motherCost(old)+' → '+motherCost(s));
  else if(t==='暗')notice('书','发现暗道','墙裂开了，走进去看看。');
  else if(t==='亭'&&!s.accepted.includes(5))notice(t,titles[t],targetInfo(s,cmd));
  else if(Tower.targets[cmd]&&t!=='．')notice(t,t==='亭'?'已在更亭报更':nameOf(t),taskCount(s,Tower.targets[cmd]));
  else if(typeof cmd==='string'&&cmd.startsWith('jump:'))notice('塔','已传送至'+floorName(activeFloor)+' · '+D.floors[activeFloor],'可以继续探索了。');
  else if(t==='丹')notice('丹','收好回春丹','小结里可以服用，回 3000 体力。只此一丸，也可以留给小满。');
  else if(cmd==='usePill')notice('丹','服下回春丹','体力 +3000。怀里只剩包药的纸了。');
  else if(Object.hasOwn(D.shop.goods,cmd))notice(icons[cmd],Tower.storeAt(old)===D.shrine?'功德箱祈愿':'土地庙祈愿',names[cmd]+' +'+Tower.storeAt(old).goods[cmd]+'，花费 '+price(old)+' 铜钱。');
  for(const i of [9,10])if(Tower.remaining(s,quests[i]).length<Tower.remaining(old,quests[i]).length){
    notice(i===9?'夹':'炉',i===9?'拆掉兽夹':'已上香',taskCount(s,quests[i]));
  }
  if(Tower.remaining(s,quests[0]).length<Tower.remaining(old,quests[0]).length){
    notice('符','贴好平安符',taskCount(s,quests[0]));
  }
  return true;
}
const trail=[];
function clearPath(){
  for(const box of trail)box.classList.remove('path-step','path-goal','path-blocked');
  trail.length=0;
  if(shown!==''&&tip)notice(...tip);
  shown='';
}
function mark(q,cls){
  const box=cells[q%area];
  box.classList.add(cls);
  trail.push(box);
}
function markRoute(route){
  for(const step of route.slice(0,-1))mark(step,'path-step');
  mark(route.at(-1),'path-goal');
}
function previewPath(p){
  const s=state(),t=tile(s,p),route=path(s,p);
  if(!route||Tower.obstacle(s,t))mark(p,'path-blocked');
  else if(route.length)markRoute(route);
}

function travel(p){
  stop();const s=state(),t=tile(s,p);
  if(t==='＃')return;
  const route=path(s,p);
  const task=targetInfo(s,p);
  if(task)notice(t,nameOf(t,p),task);
  if(!route){
    if(task)return;
    if(items[t])notice(t,items[t][0],effect(t)+' · 前路受阻');
    else notice('塔','前路受阻','自动行走不会替你战斗、开门或上下楼。',true);
    return;
  }
  function walkNext(){
    timer=undefined;
    if(!route.length||dialog.open)return;
    const moved=run(route.shift());
    // 途中拾取仍会出卡片。保留玩家刚点的目标说明，直到办完或改走别处。
    if(moved&&task&&targetInfo(state(),p))notice(t,nameOf(t,p),targetInfo(state(),p));
    if(moved&&route.length){
      markRoute(route);
      timer=setTimeout(walkNext,feedback.stepMs());
    }
  }
  walkNext();
}
function combat(p){
  const now=state(),t=tile(now,p),route=path(now,p);
  const s=route?route.slice(0,-1).reduce(Tower.advance,now):now;
  const fatal=fight(s,t).loss>=s.hp;
  const task=targetInfo(now,p);
  modal('combat',nameOf(t),
    (task?'<p>'+task+'</p>':'')+
    '<div class="monster"><i data-pic="'+t+'"></i><div><b class="'+(fatal?'danger':'lit')+'">'+cost(s,t)+
    '　现有 '+s.hp+'</b>'+chips(t,s)+'<small>'+details(s,t)+'</small></div></div>'+
    (s.gear!==now.gear||s.atk!==now.atk||s.def!==now.def||s.hp!==now.hp?'<p>已算入沿途捡到的物品。</p>':'')+
    (!route?'<p>前路受阻</p>':'')+(fatal?'<p class="danger">'+Tower.obstacle(s,t)+'</p>':'')+
    '<div class="actions"><button id="fight" class="primary" '+(!route||fatal?'disabled':'')+'>战斗 · '+cost(s,t)+'</button></div>');
  if(fatal)feedback.emit('block',{p});
  $('fight').onclick=()=>{dialog.close();travel(p);};
}
function pointed(e){
  const box=e.target.closest('.cell');
  return box ? activeFloor*area+Number(box.dataset.i) : -1;
}
function chooseCell(p){
  if(p<0)return;
  dismissLootSummary();
  stop();

  if(enemies[tile(state(),p)])combat(p);
  else travel(p);
}
grid.addEventListener('click',e=>chooseCell(pointed(e)));
// 换层或滚动后，浏览器偶尔只命中外框。只在格子范围内按位置补一次点击。
document.addEventListener('click',e=>{
  if(e.target!==grid.parentElement&&e.target!==grid)return;
  const r=grid.getBoundingClientRect();
  const x=Math.floor((e.clientX-r.left)*Tower.size/r.width);
  const y=Math.floor((e.clientY-r.top)*Tower.size/r.height);
  if(x>=0&&x<Tower.size&&y>=0&&y<Tower.size)chooseCell(Tower.index(activeFloor,x,y));
});
grid.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||timer!==undefined)return;
  const p=pointed(e);
  if(p===shown||dialog.open)return;
  clearPath();
  if(p<0)return;
  shown=p;
  previewPath(p);
  const info=description(state(),tile(state(),p),p);
  if(info)notice(...info.slice(0,3),!!info[3],true);
});
grid.addEventListener('pointerleave',()=>{if(timer===undefined)clearPath();});
function undo(){
  stop();
  if(game.undo()){
    clearEffects();
    if(dialog.open)dialog.close();
    pending=pending.filter(id=>state().journal.includes(id));
    if(!state().journal.includes(speaking))nextLine();
    lessons=lessons.filter(id=>state().tips.includes(id));
    if(!state().tips.includes(teaching))nextHint();
    save();refresh();notice('塔','已悔棋','已退回上一步。可以继续悔棋，或换一条路。');
    feedback.emit('undo',{p:state().p});
  }
}
$('undo').onclick=undo;

// 小结淡入前也允许直接点落点或按方向键。其他对话仍使用原有模态行为。
function dismissLootSummary(){
  if(dialog.open&&dialog.dataset.view==='boss-summary')dialog.close();
}
function modal(tag,title,html,closable=true){
  dismissLootSummary();
  stop();
  panel.innerHTML='<div class="heading"><h2 id="heading">'+title+'</h2>'+(closable?'<button id="close" aria-label="关闭">×</button>':'')+'</div><div class="pages">'+html+'</div>';
  if(closable)$('close').onclick=back;
  pics(panel);
  dialog.dataset.view=tag;
  if(tag==='boss-summary')dialog.show();
  else if(!dialog.open)dialog.showModal();
  panel.querySelector('.pages').scrollTop=0;
}
function back(){
  if(state().won)finish();
  else dialog.close();
}
dialog.addEventListener('cancel',e=>{e.preventDefault();back();});
dialog.addEventListener('click',e=>{if(e.target===dialog)back();});
function settings(){
  const p=sound.prefs;
  modal('settings','设置',
    '<div class="sound-options">'+
    '<label>音效<input id="effects" type="checkbox"></label>'+
    '<label>环境声<input id="ambient" type="checkbox"></label>'+
    '<label>音量<input id="volume" type="range" min="0" max="100"><output id="level"></output></label>'+
    '<label>动画<select id="motion"><option value="system">跟随系统</option><option value="full">完整</option><option value="simple">简化</option></select></label></div>'+
    '<div class="actions"><button class="primary" id="audition">试听</button></div>');
  for(const k of ['effects','ambient']){
    const el=$(k);el.checked=p[k];
    el.onchange=()=>{sound.configure(k,el.checked);soundIcon();};
  }
  $('volume').value=p.volume;
  $('level').textContent=p.volume+'%';
  $('volume').oninput=()=>{
    sound.configure('volume',Number($('volume').value));
    $('level').textContent=p.volume+'%';soundIcon();
  };
  $('motion').value=p.motion;
  $('motion').onchange=()=>{sound.configure('motion',$('motion').value);feedback.motion();};
  $('audition').onclick=()=>{
    modal('audition','试听','<div class="sound-bank">'+Object.entries(TowerSound.labels)
      .map(([id,text])=>'<button data-sample="'+id+'">'+text+'</button>').join('')+
      '</div><div class="actions"><button id="settings">设置</button></div>');
    panel.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>sound.preview(b.dataset.sample));
    $('settings').onclick=settings;
  };
}
function soundIcon(){
  const {effects,ambient,volume}=sound.prefs;
  $('sound').classList.toggle('muted',!volume||!effects&&!ambient);
}
$('sound').onclick=settings;
soundIcon();
function shop(){
  const s=state(),cost=price(s),box=Tower.storeAt(s),t=box===D.shop?'庙':'祠';
  modal('shop',titles[t],'<div class="altar"><i data-pic="'+t+'"></i><p>现有 '+s.cash+' 铜钱 · 每次原价涨 '+box.rise+' 铜钱'+(has(s,'折')?' · 已打七折，向上取整':'')+'</p></div><div class="offers">'+
    Object.entries(box.goods).map(([k,v])=>'<button class="choice" data-buy="'+k+'" '+(s.cash<cost?'disabled':'')+'><i data-pic="'+icons[k]+'"></i>'+names[k]+' +'+v+'<span>'+cost+' 铜钱</span></button>').join('')+
    '</div>'+(s.cash<cost?'<p>还差 '+(cost-s.cash)+' 铜钱，打怪后再来吧。</p>':''));
  panel.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{if(run(b.dataset.buy))shop();});
}

$('guide').onclick=()=>{
  const s=state(),start=activeFloor*area,types=[...new Set(raw.slice(start,start+area).filter(t=>enemies[t]))];
  modal('book',D.floors[activeFloor]+' · 怪物手册','<div class="bestiary">'+types.map(t=>{
    const f=fight(s,t),left=Tower.places(t).filter(i=>floor(i)===activeFloor&&tile(s,i)===t).length;
    return '<article class="monster'+(left?'':' cleared')+'"><i data-pic="'+t+'"></i><div><div class="line"><b>'+nameOf(t)+
      (left?' ×'+left:' · 已清')+'</b><span data-risk="'+f.risk+'">'+cost(s,t)+'</span></div>'+
      chips(t)+'<small>'+details(s,t)+'</small></div></article>';
  }).join('')+'</div><p>按当前攻防预估。致死或无法破防时会拦截战斗。</p>');
};
function journal(){
  modal('journal','更录','<div class="folio">'+state().journal.map(id=>'<div class="entry">'+passage(id)+'</div>').join('')+'</div>');
}
$('journal').onclick=journal;
function tabs(ch){
  return '<div class="actions">'+D.watches.map((name,i)=>'<button style="flex:1 1 56px" data-chapter="'+i+'" class="'+(ch===i?'selected':'')+'">'+name+'</button>').join('')+'</div>';
}
function bindTabs(open){
  panel.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>open(+b.dataset.chapter));
}
function album(selected,ch=chapter(activeFloor)){
  const s=state(),keys=Object.keys(gear).filter(k=>Tower.sources[k].watch===ch).sort((a,b)=>Tower.sources[a].p-Tower.sources[b].p);
  const k=selected||[...s.gear].reverse().find(t=>keys.includes(t))||keys[0];
  const entry=t=>{
    const known=has(s,t),place=floorName(floor(Tower.sources[t].p));
    return '<button data-piece="'+t+'" class="piece '+(known?'':'shadow-item ')+(t===k?'selected':'')+
      '" aria-label="'+(known?nameOf(t):place+'剪影')+'"><i data-pic="'+t+'"></i><span>'+(known?nameOf(t):place)+'</span></button>';
  };
  const group=sets.findIndex(set=>set.keys.includes(k));
  const detail=has(s,k)?'<b>'+gear[k].name+' · '+gear[k].slot+'</b>　'+effect(k)+'<br>'+gear[k].line+
    (group>=0?'<br>'+sets[group].name+'　'+[...sets[group].keys].filter(t=>has(s,t)).length+'/3　'+sets[group].effect:''):
    '剪影　·　'+floorName(floor(Tower.sources[k].p));
  modal('album','图鉴 · 已收 '+keys.filter(t=>has(s,t)).length+' / '+keys.length,tabs(ch)+
    '<div class="folio"><div class="entry">'+detail+'</div></div>'+
    '<div class="collection">'+keys.filter(t=>!sets.some(set=>set.keys.includes(t))).map(entry).join('')+'</div>'+
    sets.filter(set=>keys.includes(set.keys[0])).map(set=>'<div class="outfit"><b>'+set.name+'<br><small>'+(complete(s,sets.indexOf(set))?'已生效':[...set.keys].filter(t=>has(s,t)).length+' / 3')+'</small></b>'+
      [...set.keys].map(entry).join('')+'</div>').join(''));
  bindTabs(i=>album(null,i));
  panel.querySelectorAll('[data-piece]').forEach(b=>b.onclick=()=>album(b.dataset.piece,ch));
}
$('album').onclick=()=>album();
function reward(q){
  return gear[q.prize].name+(q.i===9?'、旧钥匙':'')+(q.extra?'、'+names[q.extra[0]]+' +'+q.extra[1]:'');
}
function roster(ch=chapter(activeFloor)){
  const s=state(),page=quests.filter(q=>chapter(floor(q.homes[0]))===ch);
  const list=Object.entries(bounties).filter(([t])=>chapter(floor(raw.indexOf(t)))===ch);
  const rows=page.map(q=>{
    const done=s.done.includes(q.i),active=s.accepted.includes(q.i);
    return '<article class="monster'+(ready(s,q)?' awake':'')+'"><i data-pic="'+(done?q.prize:q.who[0])+'"></i>'+
      '<div><div class="line"><b>'+q.name+'</b><span class="lit">'+(done?'已办':ready(s,q)?'可交':active?'在办':'未接')+
      '</span></div><p>'+progress(s,q)+'</p>'+(active?'<small>'+(done?'已得':'奖励')+'　'+reward(q)+'</small>':'')+'</div></article>';
  });
  modal('roster','差事簿 · 已办 '+page.filter(q=>s.done.includes(q.i)).length+' / '+page.length,tabs(ch)+'<p>走到「!」处办事，回「交」处领奖。'+(ch===1?'送药、找齐小狐直接领奖。':'')+'</p>'+
    rows.join('')+'<h3>首领悬赏　'+list.filter(([t])=>s.bounties.includes(t)).length+' / '+list.length+'</h3>'+list.map(([t,b])=>
      '<p>'+nameOf(t)+' · '+b.goal+'，铜钱 +'+b.cash+'　'+(s.bounties.includes(t)?'已得':Tower.taken(s,raw.indexOf(t))?'未达成':'待战')+'</p>').join(''));
  bindTabs(roster);
}
$('roster').onclick=()=>roster();
$('help').onclick=()=>{
  const steps=[
    ['人','走一格','点格子，或按方向键、WASD。点脚下楼梯可折返，点传送可直达去过的楼层。'],
    ['纸','先看脚下','数字是要掉的体力。红字致死，× 打不动。点怪看临界点和掉落，按方向键撞怪就打。'],
    ['攻','先捡再打','朱砂加攻，青玉加防。看战损变小，再决定先打谁。铜钥匙开木门，银钥匙开铁门。'],
    ['巡','捡齐战利品','「包」和首领会掉装备。打完走过去逐件捡，效果叠加。点图鉴看套装，撞裂墙找剪影。'],
    ['鸢','看特性','「先」先打一下，「坚」每下只受 1 点，「穿」无视防御。「连」每轮两下，「吸」先吸一成五。手册里看详情。'],
    ['醒','找街坊','叫醒「？」接差事，找「!」，回「交」领奖。走近贴符，走上更亭报更。更录能重读对白。'],
    ['庙','留条退路','在土地庙花钱买属性和钥匙。每次都会涨价。Z 无限悔棋，另可手动存读档。'],
    ['鼓','上楼敲鼓','更鼓在第 4、12、16、20、24 层。六层坐船，十二层走竹林小路。敲齐五面鼓，到晨钟前做决定。'],
    ['丹','回春丹','四更鼓旁的偏殿藏着一丸药。拾取后点小结可以服用，也能一直留在怀里。']
  ];
  modal('help','怎么玩',steps.map(([t,a,b])=>'<div class="monster"><i data-pic="'+t+'"></i><div><b>'+a+'</b><p>'+b+'</p></div></div>').join(''));
};
function result(interlude=false){
  const s=state();
  const counts=interlude?[12,6,52]:[quests.length,Object.keys(bounties).length,gearCount];
  return '<div class="folio">'+[['到达','第 '+s.highest+' 层'],['打怪',s.kills+' 只'],['悔棋',game.undos+' 次'],
    ['差事',s.done.length+' / '+counts[0]],['悬赏',s.bounties.length+' / '+counts[1]],['余下体力',s.hp],['图鉴',s.gear.length+' / '+counts[2]]].map(([k,v])=>
      '<div class="entry line"><span>'+k+'</span><b>'+v+'</b></div>').join('')+'</div>';
}
function summary(boss=false){
  const pill=state().pill==='kept'&&!boss;
  modal(boss?'boss-summary':'summary','本局小结',(boss?'<p>'+Tower.line('post鬼')+'</p>':'')+result()+
    (pill?'<div class="actions"><button id="pill"><i data-pic="丹"></i>服用回春丹 · 体力 +3000</button></div>':'')+
    (boss?'<p>水鬼已退。拾取散落的装备和银钥匙，沿右边的路进宝库。</p><div class="actions"><button class="primary" id="continue">继续拾取</button></div>':''));
  if(boss)$('continue').onclick=back;
  if(pill)$('pill').onclick=()=>{
    modal('pill','服用回春丹？','<p>只有这一丸。服下能恢复 3000 体力，就没法留给小满了。</p><div class="actions"><button id="keep">留给小满</button><button id="drink">现在服用</button></div>');
    $('keep').onclick=back;
    $('drink').onclick=()=>{dialog.close();run('usePill');};
  };
}
$('summary').onclick=()=>summary();
$('jump').onclick=()=>{
  const s=state(),here=floor(s.p),destinations=new Map();
  // 同层只保留一个落点。优先按来向抵达，未走过的出口始终不能用。
  for(const p of s.visited){
    const f=floor(p);
    if(f===here||!(p in Tower.stairs))continue;
    if(!destinations.has(f)||(f>here)===(raw[p]==='下'))destinations.set(f,p);
  }
  const size=24,total=D.floors.length;
  function show(page){
    const start=page*size;
    const ranges=total<=size?'':'<div class="floor-ranges" role="group" aria-label="楼层区间">'+
      Array.from({length:Math.ceil(total/size)},(_,i)=>'<button data-range="'+i+'" aria-pressed="'+(i===page)+'">'+
        (i*size+1)+'–'+Math.min(total,(i+1)*size)+'</button>').join('')+'</div>';
    const tiles=D.floors.slice(start,start+size).map((name,i)=>{
      const f=start+i,hereNow=f===here,open=destinations.has(f);
      const action=hereNow?'disabled aria-current="location"':open?'data-jump="'+destinations.get(f)+'"':'disabled';
      return '<button class="floor-tile" '+action+' aria-label="第 '+(f+1)+' 层 '+
        (hereNow?name+' 当前位置':open?name:'未到达')+'"><b>'+String(f+1).padStart(2,'0')+'</b>'+
        (hereNow||open?'<span>'+name+'</span>':'<i class="floor-lock" aria-hidden="true"></i>')+'</button>';
    }).join('');
    modal('jump','楼层传送',
      '<div class="floor-overview"><span><i data-pic="塔"></i>当前　'+(here+1)+' 层 · '+D.floors[here]+'</span>'+
      '<span>已到 '+(destinations.size+1)+' / '+total+' 层</span></div>'+ranges+
      '<div class="floor-grid">'+tiles+'</div>'+
      (destinations.size?'':'<p class="floor-hint">到达第二层后，就能点选楼层返回。</p>'));
    panel.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{
      const next=Number(b.dataset.range);
      if(next!==page){show(next);panel.querySelector('[aria-pressed="true"]').focus();}
    });
    panel.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{dialog.close();run('jump:'+b.dataset.jump);});
  }
  show(Math.floor(here/size));
};
function dateText(time){
  const d=new Date(time),two=x=>String(x).padStart(2,'0');
  return d.getFullYear()+'-'+two(d.getMonth()+1)+'-'+two(d.getDate())+' '+two(d.getHours())+':'+two(d.getMinutes())+':'+two(d.getSeconds());
}
function slotText(row,i,auto){
  const caption=(auto?'自动':'手动')+' '+String(i+1).padStart(2,'0');
  if(!row)return caption+'　空位';
  if(row.error)return caption+'　'+row.error;
  const s=row.s;
  return '<b>'+caption+'　'+(auto?row.reason+' · ':'')+'第 '+(floor(s.p)+1)+' 层'+(s.ending?' · '+D.endings[s.ending]:s.won?' · 可进三更':'')+'</b>'+
    '<span>体力 '+s.hp+'　攻 '+s.atk+'　防 '+s.def+'　图鉴 '+s.gear.length+' / '+gearCount+'</span><small>'+dateText(row.time)+'</small>';
}
function writeSlot(i,confirmed=false){
  const res=archive.manual(game,i,confirmed);
  if(res.confirm){
    modal('overwrite','覆盖手动存档 '+(i+1)+'？','<p>此格原有的进度会被替换。</p><div class="actions"><button id="keep">取消</button><button class="primary" id="confirm">确认覆盖</button></div>');
    $('keep').onclick=()=>slots(true);
    $('confirm').onclick=()=>writeSlot(i,true);
  }else if(res.error){
    status(res.error);modal('error','未能存档','<p>'+res.error+'</p>');
  }else{
    dialog.close();
    status('','✓ 已存到手动位 '+(i+1));
    notice('书','已存档','进度已保存在手动位 '+(i+1)+'。可从顶栏读档。');
  }
}
function introduceShore(){tell(['shore']);teach(['shore']);}
function loadRow(row){
  dialog.close();silence();resetHints();clearEffects();game=row.game;peakHp=D.start.hp;
  const error=save(undefined,undefined,'✓ 已读档');
  refresh();
  notice('书','已读档','已回到 '+dateText(row.time)+' 保存的位置。');
  if(row.crossed)introduceShore();
  if(error&&state().won)$('endError').textContent=error;
}
function slots(writing,auto=false){
  const rows=archive.list(auto);
  const tabs=writing?'<p>30 个手动存档位 · 选择位置保存当前进度</p>':
    '<div class="actions"><button id="manualTab" '+(!auto?'class="selected"':'')+'>手动存档</button><button id="autoTab" '+(auto?'class="selected"':'')+'>自动留档 · 最近 10 份</button></div>';
  const unavailable=rows[0]?.error===Archive.unavailable;
  const buttons=unavailable?'<p>'+Archive.unavailable+'</p>':rows.map((row,i)=>
    '<button class="slot'+(row?(row.error?' bad':''):' empty')+'" data-slot="'+i+'" '+(!writing&&(!row||row.error)?'disabled':'')+'>'+slotText(row,i,auto)+'</button>').join('');
  modal('slots',writing?'存档':'读档',tabs+(buttons?'<div class="slots">'+buttons+'</div>':'<p>还没有自动留档。换层、捡装备、交差和首领战前会自动保存。</p>'));
  if(!writing){
    $('manualTab').onclick=()=>slots(false);
    $('autoTab').onclick=()=>slots(false,true);
  }
  panel.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.slot);
    if(writing)writeSlot(i);
    else loadRow(rows[i]);
  });
}
$('save').onclick=()=>slots(true);
$('load').onclick=()=>slots(false);
function confirmReset(){
  const ids=['confirm','second','third','fourth','fifth'];
  modal('reset','从哪一更开始？','<p>重开会替换当前进度和悔棋记录，保留手动存档和自动留档。选后面的章节，会带上之前各更收齐的装备。</p>'+
    D.watches.map((name,i)=>{
      const f=D.floors.findIndex((_,j)=>chapter(j)===i);
      return '<button class="choice" id="'+ids[i]+'"><i data-pic="'+['塔','渡','书','庙','钟'][i]+'"></i>从'+name+'开始<span>'+floorName(f)+' · '+D.floors[f]+'</span></button>';
    }).join('')+'<div class="actions"><button id="keep">取消</button></div>');
  $('keep').onclick=back;
  function restart(start){
    dialog.close();silence();resetHints();clearEffects();game=session([],0,0,start);
    peakHp=D.start.hp;save();refresh();welcome();
    if(start===2)introduceShore();else tell(start===1?state().journal:['enter'+start]);
  }
  ids.forEach((id,i)=>$(id).onclick=()=>restart(i+1));
}
$('reset').onclick=confirmReset;

function chooseEnding(){
  const s=state();
  const pill=s.pill==='kept'?'怀里那一丸回春丹，还在。':s.pill==='used'?'怀里那张包药的纸，已经空了。':'你摸了摸怀里，什么也没有。';
  modal('bell','晨钟之前','<div class="altar"><i data-pic="钟"></i><p>'+passage('drum5')+'</p></div>'+
    '<p>'+pill+'</p><p>敲钟，城里的人就能醒来。放下钟槌，这一夜还能留住。</p>'+
    '<div class="actions"><button id="leave">先回塔里</button><button id="wait">放下钟槌</button><button class="primary" id="ring">敲响晨钟</button></div>');
  $('leave').onclick=back;
  for(const cmd of ['wait','ring'])$(cmd).onclick=()=>{dialog.close();run(cmd);};
}
function ending(){
  return state().ending?passage(state().ending):['drum2','pause','end2'].map(passage).join('<br>');
}
function finish(){
  const end=state().ending;
  modal('end',end?'五更 · '+D.endings[end]:'前两更小结','<div id="finalStory">'+ending()+'</div>'+
    (!end?'<div class="actions"><button class="primary" id="onward">继续三更 · 纸扎铺</button></div>':'')+
    result(!end)+'<p class="danger" id="endError"></p>'+
    '<div class="actions"><button id="rewind">'+(end?'回到钟前':'悔棋')+'</button><button id="restore">读档</button><button id="returnDown">回下面几层</button></div>'+
    '<div class="actions"><button id="review">更录</button><button id="reviewGear">图鉴</button><button id="again">重开选章</button></div>',false);
  if(!end)$('onward').onclick=()=>{dialog.close();run('continue');};
  $('reviewGear').onclick=()=>album();
  $('endError').textContent=$('alert').textContent;
  $('again').onclick=confirmReset;
  $('restore').onclick=()=>slots(false);
  $('review').onclick=()=>journal();
  $('rewind').onclick=undo;
  $('returnDown').onclick=()=>{undo();$('jump').click();};
}
document.addEventListener('keydown',e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&/^(?:Arrow\w+|[wasdz]|Escape)$/i.test(e.key))dismissLootSummary();
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  const key=e.key.toLowerCase();
  const shortcut={g:'guide',r:'roster',j:'journal',t:'jump',b:'album',h:'help',m:'summary'}[key];
  if(shortcut&&!e.shiftKey&&!e.repeat&&!e.isComposing){
    e.preventDefault();$(shortcut).click();return;
  }
  if(key==='z'){e.preventDefault();undo();return;}
  const delta={arrowleft:-1,a:-1,arrowright:1,d:1,arrowup:-11,w:-11,arrowdown:11,s:11}[key];
  if(!delta)return;
  e.preventDefault();stop();
  const s=state(), p=s.p+delta;
  if(!Tower.around[s.p].includes(p))return;
  if(e.repeat && tile(s,p)!=='．'&&!items[tile(s,p)])return;
  if(bounties[tile(s,p)]){
    combat(p);
    $('fight').focus();
    return;
  }
  run(p);
});
status(resume.error===Archive.unavailable?resume.error:'',resume.game?'✓ 已续玩':'每步自动保存',resume.warning||resume.error);
refresh();
if(resume.crossed){introduceShore();save();}
else if(!resume.game)tell(state().journal);
}
})();
