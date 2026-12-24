'use strict';
globalThis.Art=(()=>{
function canvas(w,h=w){
  const el=document.createElement('canvas'); el.width=w; el.height=h; return el;
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
const files={
  人:'assets/sprites/hero.png', 纸:'assets/sprites/paper.png', 猫:'assets/sprites/owl.png',
  灯:'assets/sprites/lantern.png', 石:'assets/sprites/stone.png', 将:'assets/sprites/general.png',
  常:'assets/sprites/wuchang.png', 攻:'assets/sprites/cinnabar.png', 防:'assets/sprites/jade.png',
  姜:'assets/sprites/ginger.png', 参:'assets/sprites/ginseng.png', 剑:'assets/sprites/sword.png',
  甲:'assets/sprites/armor.png', 符:'assets/sprites/charm.png', 铜:'assets/sprites/key_bronze.png',
  银:'assets/sprites/key_silver.png', 木:'assets/sprites/door_wood.png', 铁:'assets/sprites/door_iron.png',
  上:'assets/sprites/stairs_up.png', 下:'assets/sprites/stairs_down.png', 庙:'assets/sprites/shrine.png',
  鼓:'assets/sprites/drum.png', 塔:'assets/sprites/tower.png', 书:'assets/sprites/book.png',
  心:'assets/sprites/heart.png', 刃:'assets/sprites/blade.png', 盾:'assets/sprites/shield.png',
  钱:'assets/sprites/coin.png', 暖:'assets/sprites/lamp.png'
};
// 网页版只请求随包发出的原图，离线版仍可自动发现后来补入的 PNG。
const bundled=new Set(Object.values(files));
const sprites=Object.fromEntries(Object.keys(files).map(k=>[k,true]));
// 样板新物件只在对应 PNG 缺失或尚未解码时合成，不写回素材。
const additions={梆:'clapper',闸:'water_gate',水:'key_water',鬼:'drowned',船:'boatman',
  渔:'fishwife',碑:'stele',牌:'watch_token',油:'lamp_oil'};
for(const [k,file] of Object.entries(additions)){
  files[k]='assets/sprites/'+file+'.png';
  sprites[k]=true;
}
for(const [k,base] of Object.entries({朱:'攻',玉:'防',终:'上'})){
  files[k]=files[base];sprites[k]=sprites[base];
}
sprites.路=sprites.渡=true;
// 夜路上的人和物。和原稿共用本地底图，服饰、面具和法器只画在当前格里。
const portraits={
  札:['纸','剪'],吏:['纸','书'],匠:['纸','梆'],僧:['纸','钱'],嫂:['纸','灯'],铸:['纸','刃'],
  骨:['石','骨'],皮:['纸','面'],蛮:['猫','焰'],役:['将','夜'],泥:['石','陶'],盆:['石','焰'],
  游:['常','青'],翁:['石','冠'],阴:['将','青'],擂:['将','鼓'],影:['常','晷'],
  裁:['纸','剪'],判:['常','判'],黑:['常','黑'],隍:['将','隍'],金:['将','金'],夜:['人','夜']
};
const painted=new Set([...Object.keys(portraits),...'丹钟蛇汤幼母独双魇蚀']);
for(const key of painted)sprites[key]=true;
const errandArt={字:'书',姓:'符',愿:'牌',契:'书',声:'暖',砂:'钱'};
for(const [key,base] of Object.entries(errandArt)){
  files[key]=files[base];sprites[key]=true;
}
// 地图待机可以单独取出绘制层。图鉴、战斗等入口仍画整张图。
function temporary(k,cls,part){
  const el=canvas(256),c=el.getContext('2d');
  el.className=cls;
  el.setAttribute('aria-hidden','true');
  c.scale(2.56,2.56);c.lineJoin=c.lineCap='round';
  const ink='#19151c',gold='#e8b871',foam='#a5f5ee';
  function grad(a,b){
    const g=c.createLinearGradient(18,10,77,88);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function shape(d,color,line=ink,width=2){
    const path=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(path);}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(path);}
  }
  const wood=grad('#f6c57e','#824024'),stone=grad('#9dbab0','#314858');
  function waves(y){
    c.save();c.translate(0,y);
    shape('M4 0 Q18 -9 30 0 T58 0 T87 0 L97 9 Q84 18 66 13 T31 14 Q13 18 4 9Z',grad('#339aaf','#173955'));
    shape('M6 0 Q18 -9 30 0 T58 0 T88 0 M20 7 L38 7 M61 9 L80 9',null,foam,2.6);
    c.restore();
  }
  function draw(){
    c.clearRect(0,0,100,100);
    const base=(key,x,y,w,h,filter='none')=>{
      const img=images[key];
      if(!img)return;
      if(!img.complete){img.addEventListener('load',draw,{once:true});return;}
      if(img.naturalWidth){c.filter=filter;c.drawImage(img,x,y,w,h);c.filter='none';}
    };
    if(k==='钟'){
      const bronze=grad('#fff7a7','#a45111');
      shape('M39 23 C24 0 76 0 61 23Z',null,gold,7);
      shape('M25 35 Q25 15 50 16 Q75 15 75 35 L82 68 L91 77 V84 H9 V77 L18 68Z',bronze,ink,4);
      shape('M22 35 H78 V44 H22Z M17 67 H83 V74 H17Z','#93531d','#ffe99a',3);
      shape('M34 33 L38 22 M26 62 L29 47 M12 79 H85',null,'#fff5bf',4);
      shape('M50 43 L62 55 50 67 38 55Z','#9d3324','#ffdf75',3);
      shape('M43 84 Q50 103 57 84Z',gold);
    }else if(k==='丹'||k==='汤'){
      if(k==='丹'){
        shape('M13 59 L46 20 89 53 65 91 21 88Z',grad('#fee8b3','#c17439'),ink,4);
        shape('M24 52 C22 12 79 12 76 52 C76 88 25 88 24 52Z',grad('#ff9754','#8d0711'),'#ffcf69',4);
        shape('M34 45 Q36 34 47 34',null,'#fff6c7',6);
        shape('M73 7 L77 19 90 24 77 28 73 40 69 28 56 24 69 19Z','#fff7c1','#f0b12a');
      }else{
        shape('M28 33 Q21 25 31 18 T32 4 M51 33 Q42 24 55 18 T53 4 M71 32 Q66 24 76 15',null,foam,5);
        shape('M6 45 Q48 23 94 45 Q87 79 66 82 V89 H34 V82 Q13 78 6 45Z',grad('#e1ffeb','#2d8b94'),ink,4);
        shape('M7 45 Q48 23 93 45 Q51 66 7 45Z','#cc461b','#fff7cc',4);
        shape('M20 45 Q37 39 55 41 M27 66 Q45 78 71 66',null,'#ffda75',4);
      }
    }else if('幼母独双魇蚀'.includes(k)){
      const snow=k==='母',cub=k==='幼',fur=snow?grad('#fffdec','#819dd6'):k==='魇'?grad('#deafff','#711789'):
        k==='蚀'?grad('#7cdfd0','#00555c'):grad('#ffc451','#b53515');
      if(cub){c.translate(9,12);c.scale(.82,.82);}
      for(const side of [-1,1]){
        c.save();c.translate(50,0);c.scale(side,1);
        if((side===1||'母双'.includes(k))&&(!part||part===(side===1?'fox-tail':'fox-brush'))){
          shape('M0 88 Q59 95 44 29 Q36 51 21 57 Q5 62 0 88Z',fur,ink,3);
          shape('M42 34 Q51 52 40 63 L35 54 26 56Z','#fff1c8',null);
        }
        c.restore();
      }
      if(!part||part==='fox-body'){
        shape('M32 50 Q9 102 41 92 L50 89 60 93 Q88 99 68 51Z',fur,ink,3);
        shape('M26 60 L48 86 70 60Z','#fff4d5',null);
      }
      if(part&&part!=='fox-head')return;
      shape('M17 35 L13 5 Q29 9 38 21 Q50 16 62 21 Q73 9 87 5 L83 35 90 57 72 60 50 74 26 61 9 57Z',fur,ink,4);
      shape('M20 15 L34 25 23 33Z M80 15 L66 25 77 33Z','#8c3023',null);
      shape('M11 55 Q28 45 50 57 Q72 45 89 55 L50 73Z','#fff6dc',null);
      shape('M44 56 Q50 54 56 56 L50 62Z M25 39 Q38 42 40 51 Q32 52 25 39Z M75 39 Q62 42 60 51 Q68 52 75 39Z',ink);
      if(cub)shape('M34 42 V48 M66 42 V48',null,ink,8);
      else shape('M50 21 L56 32 50 42 44 32Z','#d12922','#ffe1a3');
      if(k==='独')shape('M17 30 L49 47 40 59 23 53Z',ink);
      if(snow)shape('M26 17 L23 2 42 11 50 1 58 11 77 2 74 17 50 23Z',gold);
      if(cub){c.scale(1/.82,1/.82);c.translate(-9,-12);}
    }else if(k==='蛇'){
      for(const side of [-1,1]){
        if(part&&part!==(side===1?'snake-right':'snake-left'))continue;
        c.save();c.translate(50,0);c.scale(side,1);
        shape('M-8 82 C71 76 -11 50 23 25',null,ink,21);
        shape('M-8 82 C71 76 -11 50 23 25',null,'#60be8f',14);
        shape('M4 20 Q26 -7 44 25 L36 42 17 42Z',grad('#c6d96a','#13845e'),ink,3);
        shape('M13 21 L23 25 M37 21 L31 25',null,ink,4);
        shape('M28 40 L32 54 40 58 M32 54 L29 60',null,'#ff634b',3);
        c.restore();
      }
    }else if(portraits[k]){
      const [body,sign]=portraits[k];
      const tone=({夜:'brightness(.60) saturate(.6) hue-rotate(295deg)',黑:'invert(.85) hue-rotate(160deg)',
        陶:'sepia(.95) saturate(2)',骨:'grayscale(1) brightness(1.35)',青:'hue-rotate(170deg) saturate(1.4)',
        焰:'sepia(.7) saturate(3)',金:'sepia(.9) saturate(2.6) brightness(1.12)',面:'hue-rotate(285deg)'})[sign]||'none';
      if((!part||part==='halo')&&'判隍夜'.includes(k))shape('M12 50 A38 38 0 1 1 88 50 A38 38 0 1 1 12 50Z','#a5252533',k==='夜'?'#ff4949':gold,5);
      if(part==='halo')return;
      if(part!=='prop')base(body,0,0,100,100,tone);
      if(part==='body')return;
      if('判隍冠'.includes(sign)){
        shape('M24 33 V14 Q50 -4 76 14 V33 L50 29Z',sign==='隍'?'#a83014':ink,gold,3);
        shape('M24 21 L1 14 4 24 24 28 M76 21 L99 14 96 24 76 28Z',ink,gold);
        shape('M50 9 L57 18 50 27 43 18Z','#fe5233',gold);
        if(k==='判')base('书',4,57,47,39);
      }else if(sign==='剪'){
        shape('M10 92 L38 42 34 72 20 78 M38 92 L8 44 11 72 24 78',null,'#cfebef',5);
        shape('M17 77 A8 8 0 1 1 16 77 M34 77 A8 8 0 1 1 33 77',null,'#e84524',5);
      }else if(sign==='焰'){
        shape('M18 87 Q0 74 9 43 L21 56 Q18 32 37 18 Q32 39 51 51 Q69 64 48 88Z',grad('#ffb42b','#b40b19'),gold);
        shape('M23 85 Q18 71 31 52 Q34 67 42 72 L38 86Z','#fff296',null);
      }else if(sign==='夜'){
        shape('M35 39 L45 42 M56 42 L66 39',null,'#ff7257',4);
      }else if(sign==='晷')base('钱',8,55,48,43);
      else if(files[sign]&&'鼓书梆钱灯刃'.includes(sign))base(sign,1,51,52,47);
    }else if(k==='水'){
      base('银',-1,0,95,95,'sepia(1) saturate(4) hue-rotate(110deg) brightness(1.1)');
      shape('M81 48 Q55 78 82 81 Q105 76 81 48Z','#36c9bf',foam);
    }else if(k==='闸'){
      base('铁',1,0,98,95,'sepia(.8) hue-rotate(142deg) saturate(2)');
      shape('M49 13 L66 38 49 55 32 38Z','#15495d',gold);
      shape('M49 22 Q30 45 49 46 Q66 45 49 22Z',foam);
      waves(78);
    }else if(k==='路'||k==='渡'){
      waves(38);waves(56);
      if(k==='渡')shape('M5 38 Q51 48 95 38 L78 55 24 55Z',wood);
    }else if(k==='梆'){
      c.save();c.translate(50,50);c.rotate(.5);
      shape('M-33 -36 Q-18 -46 -5 -36 L-5 29 Q-9 40 -28 37Z',wood);
      shape('M-31 -28 L-7 -29 M-28 24 L-6 22 M-20 -18 L-19 12',null,'#72381e',4);
      shape('M14 38 L15 -10 Q3 -18 10 -32 Q21 -44 31 -30 Q37 -18 24 -10 L24 38Z',wood);
      shape('M-23 34 Q-9 55 18 35 M-29 16 L-6 15 M-30 10 L-6 9',null,'#dc3c26',4);
      c.restore();
    }else if(k==='牌'){
      shape('M16 29 L28 16 65 16 78 29 78 93 16 93Z',wood);
      shape('M25 34 L69 34 69 85 25 85Z','#6e3723',gold);
      c.font='bold 37px serif';c.fillStyle=gold;c.fillText('更',28,73);
      shape('M47 23 C31 -3 85 -5 86 24 L90 52 M81 43 L94 42',null,'#e24a2f',6);
    }else if(k==='碑'){
      shape('M17 83 L17 19 Q50 -8 83 19 L83 83Z M9 83 H91 V94 H9Z',stone);
      shape('M27 75 V24 Q49 11 73 24 V75Z','#314454','#bfba93');
      shape('M41 33 L59 31 M47 28 L45 43 58 38 M41 51 L60 48 53 57 L59 62 M44 55 L41 65',null,'#b3beb0',3);
    }else if(k==='油'){
      shape('M35 32 H65 V47 C99 56 86 95 68 95 H32 C14 95 1 56 35 47Z',grad('#ffcf84','#804020'));
      shape('M30 31 H70 V40 H30Z M19 65 Q48 74 81 65 L80 77 Q49 85 20 77Z','#963323',gold);
      shape('M49 31 Q28 22 55 1 Q51 12 61 16 Q68 30 49 31Z','#fff6a6','#fd8838',4);
    }else if(k==='鬼'){
      if(part==='water'){waves(82);return;}
      if(part!=='hair')base('常',-3,-36,106,132,'brightness(.72) sepia(.8) hue-rotate(128deg) saturate(2)');
      if(part==='drowned')return;
      shape('M11 72 Q7 0 48 3 Q89 1 83 72 L67 47 67 75 54 32 46 64 43 27 23 86 28 35Z',grad('#31505b','#091321'));
      shape('M34 18 L20 53 M56 11 L68 39 M73 23 L76 45',null,'#5b8587');
      shape('M33 40 L40 39 M56 39 L62 40',null,foam,3);
      if(!part)waves(82);
    }else{
      const old=k==='船';
      if(part!=='prop'&&part!=='hat')base('纸',1,5,96,94,old?'sepia(.6) hue-rotate(135deg)':'sepia(.5) hue-rotate(303deg)');
      if(part==='body')return;
      if(old){
        if(part!=='prop'){
          shape('M6 30 L43 5 60 5 94 30 Q56 40 6 30Z',wood);
          shape('M48 9 L30 29 M54 9 L68 29 M42 49 L51 55 60 49 53 65 46 65Z','#d7cab0');
        }
        if(part!=='hat')shape('M93 8 L77 96',null,gold,5);
      }else{
        if(part!=='prop')shape('M21 40 Q23 -5 62 11 L86 25 83 56 70 31 42 20Z',grad('#cf5041','#562439'));
        if(part!=='hat')base('暖',-7,43,53,50);
      }
    }
  }
  draw();return el;
}
// 新图按对应文件名自动接替现有图。占位时沿用原本的本地图和绘制兜底。
const substitutes={"巡":["patrol","将"],
  "卖":["oil_vendor","纸"],
  "鹤":["crane","纸"],
  "鸢":["kite","纸"],
  "师":["teacher","纸"],
  "狮":["lion","石"],
  "绣":["embroiderer","纸"],
  "徒":["apprentice","纸"],
  "鸮":["old_owl","猫"],
  "鹫":["vulture","猫"],
  "卫":["sentinel","石"],
  "潮":["tide","鬼"],
  "魁":["guardian","石"],
  "鹰":["eagle","猫"],
  "亭":["pavilion","庙"],
  "醒":["neighbor","人"],
  "页":["page","书"],
  "绯":["red_silk","攻"],
  "黄":["yellow_silk","钱"],
  "青":["blue_silk","防"],
  "暗":["cracked_wall","石"],
  "终":["ferry_exit","上"],
  "糖":["sugar_vendor","纸"],
  "狸":["raccoon","猫"],
  "罐":["syrup_badger","石"],
  "狼":["wolf","猫"],
  "隼":["falcon","猫"],
  "竹":["stick_bug","石"],
  "篁":["grove","鬼"],
  "貉":["tanuki","猫"],
  "郎":["doctor","纸"],
  "掌":["owner","纸"],
  "双":["twin_fox","猫"],
  "獾":["thief","将"],
  "猎":["hunter","纸"],
  "矛":["spearman","将"],
  "翎":["red_owl","猫"],
  "刺":["hedgehog","石"],
  "岩":["rock_badger","石"],
  "独":["one_eye","常"],
  "祝":["keeper","纸"],
  "蛭":["leech","鬼"],
  "蚀":["bone_fox","鬼"],
  "像":["statue","石"],
  "棘":["thorn_badger","石"],
  "魇":["dream_fox","鬼"],
  "猿":["ape","将"],
  "鸦":["raven","猫"],
  "貔":["pixiu","石"],
  "母":["mother","常"],
  "幼":["cub","猫"],
  "药":["herbs","姜"],
  "家":["home","木"],
  "格":["compartment","铁"],
  "炉":["censer","庙"],
  "夹":["trap","银"],
  "祠":["offering","庙"],
  "渡":["ferry","上"],
  "路":["grove_exit","上"]};
for(const [k,g] of Object.entries(Chapter.gear))if(g.base)substitutes[k]=[g.file,g.base];
for(const [k,[file]] of Object.entries(substitutes)){
  files[k]='assets/sprites/'+file+'.png';
  sprites[k]=true;
}
const textureFiles={
  wall:'assets/tile-wall.png', wallTop:'assets/tile-wall-top.png', floor:'assets/tile-floor.png'
};
// 原图按路径共用。初始棋盘只用准备好的原画，选配图仍可在离线目录补入。
const cache=new Map();
const hosted=/^https?:$/.test(window.location?.protocol);
const packRequest=window.towerArt;
function preload(paths,allowed){
  const images={};
  for(const [key,src] of Object.entries(paths)){
    if(allowed&&!allowed.has(src))continue;
    if(!cache.has(src)){
      const img=new Image();
      if(!packRequest)img.src=src;
      cache.set(src,img);
    }
    images[key]=cache.get(src);
  }
  return images;
}
const textures=preload(textureFiles),images=preload(files,(hosted||packRequest)?bundled:null);
const originals=[...bundled,...Object.values(textureFiles)];
function ready(start,progress){
  const pending=new Set(originals);
  const failed=new Set();
  let stall,attempt=0;
  function update(){
    clearTimeout(stall);
    const done=originals.length-pending.size-failed.size;
    if(done===originals.length){start();return;}
    progress(done,originals.length,pending.size?null:retry);
    // 连续十秒没有进度时允许手动重试，原请求若随后成功仍可直接入塔。
    if(pending.size)stall=setTimeout(()=>progress(done,originals.length,retry),10000);
  }
  function watch(src,packed=false){
    const img=cache.get(src);
    function finish(){
      img.onload=img.onerror=null;
      // 单个条目损坏或浏览器不能解码 WebP 时，只为这张图取原始 PNG。
      if(packed&&!img.naturalWidth){
        img.src=src;
        watch(src);
        return;
      }
      if(!pending.delete(src))return;
      if(!img.naturalWidth)failed.add(src);
      update();
    }
    if(img.complete)finish();
    else img.onload=img.onerror=finish;
  }
  function retry(){
    clearTimeout(stall);
    attempt++;
    for(const src of failed)pending.add(src);
    failed.clear();
    for(const src of [...pending]){
      const img=cache.get(src);
      img.onload=img.onerror=null;
      img.src=hosted?src+'?retry='+attempt:src;
      watch(src);
    }
    if(pending.size)update();
  }
  function begin(pack){
    clearTimeout(stall);
    for(const src of originals){
      const data=pack?.[src];
      const packed=typeof data==='string'&&data.startsWith('data:image/webp;base64,');
      if(packRequest)cache.get(src).src=packed?data:src;
      watch(src,packed);
    }
    if(pending.size)update();
  }
  if(!packRequest){begin();return;}
  // 图包久未返回时允许直接切回原图，迟到的包不能覆盖已启动的画面。
  let waiting=true;
  function accept(pack){
    if(!waiting)return;
    waiting=false;
    begin(pack);
  }
  progress(null,originals.length,null);
  stall=setTimeout(()=>progress(0,originals.length,()=>accept(null)),10000);
  packRequest.then(accept,()=>accept(null));
}
function composed(key,cls){
  if(errandArt[key])return spriteNode(errandArt[key],cls);
  if(painted.has(key))return temporary(key,cls);
  if(substitutes[key])return spriteNode(substitutes[key][1],cls+' substitute');
  if(additions[key]||key==='路'||key==='渡')return temporary(key,cls);
  return spriteNode('塔',cls);
}
function spriteNode(key,cls){
  const source=images[key],original=bundled.has(files[key]);
  if(!source||(!original&&source.complete&&!source.naturalWidth))return composed(key,cls);
  const img=new Image();
  img.className=cls;
  img.alt='';
  img.draggable=false;
  img.setAttribute('aria-hidden','true');
  img.onerror=()=>{
    if(!original){img.replaceWith(composed(key,cls));return;}
    // 新节点重取失败时沿用已经加载到内存的原图。
    if(source.naturalWidth){
      const copy=canvas(source.naturalWidth,source.naturalHeight);
      copy.className=cls;
      copy.setAttribute('aria-hidden','true');
      copy.getContext('2d').drawImage(source,0,0);
      img.replaceWith(copy);
    }
  };
  img.src=source.currentSrc||source.src||files[key];
  return img;
}
function icon(key){return spriteNode(key,'art-icon');}
function sprite(key,cls=''){return spriteNode(key,('sprite '+cls).trim());}
// 毫秒、由后到前的关节。替身跟随实际底图，狐狸、双蛇和水鬼沿用上面的独立笔画。
const stances={
  纸:[2110,'paper-coat paper-left paper-right paper-face'],
  猫:[2550,'owl-chest owl-far owl-wing owl-head'],
  石:[3140,'stone-paws stone-mane stone-face'],
  将:[2440,'guard-armor guard-lance guard-plumes'],
  常:[2840,'spirit-robe spirit-sleeve spirit-streamer spirit-head'],
  人:[2390,'lord-coat lord-lamp lord-club lord-scarf'],
  鬼:[2430,'drowned hair water'],
  蛇:[2160,'snake-left snake-right'],
  狐:[2220,'fox-brush fox-tail fox-body fox-head']
};
function enemySprite(key,p=0){
  const rig=document.createElement('span'),figure=document.createElement('span');
  rig.className='foe-rig sprite';
  rig.setAttribute('aria-hidden','true');
  rig.append(figure);
  // 今后若补了独立原画，不能再按旧替身的轮廓切图。
  const custom=images[key]?.naturalWidth&&!stances[key];
  const portrait=portraits[key],river=key==='船'||key==='渔';
  const base=custom?key:'母双独魇蚀'.includes(key)?'狐':portrait?.[0]||(river?'纸':substitutes[key]?.[1]||key);
  const [pace,parts]=stances[base]||[2600,''];
  const seed=(p*137+key.charCodeAt(0)*31)>>>0;
  const ms=pace+seed%421-210;
  // 重绘战损时仍沿用当前节拍，每个位置的周期、起拍都不同。
  rig.style.setProperty('--foe-ms',ms+'ms');
  rig.style.setProperty('--foe-start',-((performance.now()+seed*17)%ms)+'ms');
  figure.className='foe-figure';
  if(!parts){figure.append(sprite(key,'foe-part'));return rig;}
  const drawn='鬼蛇狐'.includes(base);
  if('判隍夜'.includes(key))figure.append(temporary(key,'foe-part','halo'));
  for(const [i,name] of parts.split(' ').entries()){
    if(name==='fox-brush'&&!'母双'.includes(key))continue;
    const cls='foe-part '+name+(i&&!drawn?' foe-cut':'');
    if(drawn)figure.append(temporary(base==='狐'?key:base,cls,name));
    else if(portrait||river)figure.append(temporary(key,cls,'body'));
    else figure.append(sprite(key,cls));
  }
  if(base==='石'){
    const eyes=document.createElement('span');
    eyes.className='foe-part stone-eyes foe-cut';figure.append(eyes);
  }
  if(river)figure.append(temporary(key,'foe-part paper-hat','hat'));
  if(river||portrait){
    const sign=portrait?.[1]||key;
    const prop=sign==='船'?'boat-pole':sign==='焰'?'foe-flame':'剪书梆钱灯刃渔鼓晷'.includes(sign)?'foe-tool':'';
    if(prop||'隍判冠夜'.includes(sign))figure.append(temporary(key,'foe-part '+prop,'prop'));
  }
  return rig;
}
function rng(seed){
  return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
}
return {canvas,glow,icon,rng,sprites,files:images,textures,ready,sprite,enemySprite,spriteNode};
})();
