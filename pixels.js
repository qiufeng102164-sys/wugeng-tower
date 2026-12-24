'use strict';
// 像素原画。每个非空色块占一格，统一描边，透明色为点。
globalThis.Art=(()=>{
const colors={
  k:'#090d20',o:'#302239',b:'#223660',B:'#34558a',c:'#5599c2',C:'#95e8ef',
  t:'#16636e',T:'#1dbda9',m:'#90ffdd',s:'#607193',S:'#9aafc8',w:'#e3e6d6',W:'#fffde9',
  u:'#4a2c68',U:'#8756ab',v:'#bb8be0',V:'#eacfff',r:'#801f39',R:'#d33339',e:'#ff6453',
  h:'#6b3528',H:'#9d5430',a:'#d27c31',A:'#ffb53f',y:'#ffdd71',Y:'#fff3ae',p:'#ffb08a',
  d:'#38345d',l:'#426579',L:'#70a69c',g:'#88b64c',G:'#def273'
};
const drawings={
人:`
........aa............
.......ayyH...........
......ayYyaH..........
....aAyAyaAaH.........
..aAyAyAAaAaaHH.......
.HAAyaaaHHHHHhhH......
hhhHHHHhhhhhhhhhh.....
...kkkHHppHppk........
....kkppkppkpH........
.....kkpppppa.........
..eR..rrReeRRr..Ha....
ReeRReeRrrRrrb..H.H...
rr..rrBcBBrrBbHpH.H...
.....BcbBBcbbBbh.AAa..
....bBBbsyaHbb..ReyAR.
....bBcbbHbbbB..RAYAe.
...bBcbbbHbbbBb.RAyAR.
...bBbbbkkbbbbb..HaH..
....kkkb..bkkk....R...
...hHHhh..hhHHh...a...`,
纸:`
......Www......
.....WYYyw.....
.....WyeAw.....
......RrR......
...wwWWWWWww...
..wWYYWYYWYws..
..wWkkWWWkkws..
..wWeWWkWWeYs..
...wwWRRRWws...
......yRy......
....WWwywWw....
..WWWWRAYWWWw..
wWWWwWRyRWwWWWw
wWws.WwRww.sWWw
ws..wWWRWWw..ss
...wWWwRwWws...
....whh.hhws...`,
猫:`
...uu.......uu...
..uUvuuuuuuuvUu..
..uUVvvUUUvvVUu..
.uVwwwVvuvVwwwVu.
.uWyAyWVuVWyAyWu.
.uWAkkYvuvYkkAWu.
.uWykkYvuvYkkyWu.
.uVwYYwAaAwYYwVu.
..uVwwVHAHVwwVu..
.uUuvVVVaVVVvuUu.
uUvUuVwwwwwVuUvUu
uUuUuWVwVwVWuUuUu
duvUuwwVwVwwuUvud
.uuUuVwwVwwVuUuu.
..uuuuvVVVvuuuu..
....uUuuuuuUu....
....AaA...AaA....`,
灯:`
.......a........
......HAH.......
.....hAyah......
....hHHHHHh.....
...RRRReRRRR....
..ReReeeReeRr...
.RAReAAeeAeRer..
.ReAkkAAkkAeRr..
.RekyykkyykeRr..
.ReekAeeAkeRRr..
.RReeekkeeRRrr..
..rRekYYkeRrr...
...rrRRRRRrr....
....hHaHaHh.....
......RyR.......
.....eR.Rr......
.....R..r.......`,
石:`
....LSS....SSL....
..SLSLllSSllSLSL..
.SLlSSSLSSlSSSlLS.
.SlSwwSwSSSwSwSlS.
..lllkLSSLSSLlll..
.SLilkkkllkkklilS.
.SllkAAkllkAAkllS.
..llLllSwSlllLll..
..llSwwLllLwwSll..
...llWSkkkkSWll...
....llwSwwSwll....
...SLllLSSLLllLS..
..SlSlLlyAllLlSlS.
..LSllLlhHllLllSL.
..SwwSSllllSSwwSL.
.SSSSlllSSlllSSSS.
llllllllllllllllll`.replaceAll('i','l'),
将:`
.........eRReR.....
........eRR..rR....
.......eRr....r....
........aH......W..
....a..AyAa..a..W..
....AyHHaaHHya..w..
....aAyAAAAyAa..w..
....HhAyYYyAHh..S..
...HRAabbbbaARH.S..
...hRabAkkAbARh.S..
....HhkppppkhH..S..
.....hhrRRrhh..aya.
..AYyAHhRRhAyYAHH..
..aAaaabyybaaaaHH..
..hRRhbAyAbhRRHpH..
...HpbbbybbbpH..H..
....hAAbbbAAh......
....Rrahhharr......
...RRhHh.hHhrR.....`,
常:`
........wwww.......
.......wWWWWs......
.......wWkkWs......
.......wWwWWs......
.......wWkkWs......
.......wWWWWs......
.......wWkkWs......
......wwWWWWws.....
....wWWWWWWWWWws...
.....kwwWWWWswk....
.....kwkkwwkkwk....
..W..kwwWWWWwwk....
.wWw.kkwwrrwskk....
.WWWwkkkwRRskkk....
..SwWWkwwRRewkws...
..h.swWWsRRwwWWws..
..h..swWwrrswWWwws.
..pwwWWwsSSswWsWWWs
..hwswwWwkkwwWws.ww
..h..wWWsSSswWWws.s
..h.wWWwsWWwsWWws..
...swsWswwWWswws...`,
攻:`
......W.......
.....WYp......
....WYeep.....
...WYeeeeR....
..WYeeReeRR...
.WYeeRRReRRr..
WWeeRRRRReRRr.
.eRRReRRReRr..
..eRReRReRr...
...rReRReR....
....rReRR.....
.....rRR......
......r.......`,
防:`
....mWWWm....
..mWWmmmmmT..
.mWmTTTTTmTT.
.WmTttttTTmT.
mWmt.....tTmT
WmTt.....tTmT
mTtt.....tTTT
mTt......tTTt
.TTt....tTmT.
.TTTttttTmTt.
..tTTTmmmTt..
....ttTTt....`,
姜:`
....S...w......
...S...w.......
....w...w......
...............
..wwwwwwwwwww..
.wWyaAAAyAAAww.
wWYyyyyyyyyyyww
.SwwWWWWWWWWWs.
..BSScccccccB..
...sBcccBcBs...
....sBBBBBs....
.....wwwww.....`,
参:`
.......g.G.....
.....G.gg......
......HH.......
.....ayay......
......PPp......
.....pWWpp.....
.....pYYyp.....
....pYAAyap....
...pYAeeRAap...
..pYeReyRRAap..
..pAeRyyyRRAp..
..paRRRyRRRap..
...aRrrrrrra...
....yaaAAay....`.replaceAll('P','W'),
铜:`
.........yyyy...
........yYAAya..
.......yYAaaAah.
.......yAa..aAh.
.......yAh..aAh.
.......AyaaaAAh.
......AYAAAAah..
.....AYAhhaa....
....AYAh........
...AYAh.........
..AYAAAh........
.AYAhaAh........
yYAAh.h.........
.AaAAh..........
..haH...........`,
剑:`
.............YH.
............YAH.
...........YAAH.
..........YAaH..
.........YAaH...
........YAaH....
.......YAaH.....
..a...YAaH......
..AA.YAaH.......
...AyAaH........
....AYAa........
...HH.AAA.......
..rR....a.......
.rR.............
Ay..............
a...............`,
甲:`
...aHa....aHa...
..ayAHh..hHAya..
.ayAyaHHHHaAyAa.
.AyaAAayaaAAayA.
.HAYayAyaAyayAH.
..aAyaayaaayAa..
..yHaAyAyaAaHy..
..aHayAyaaAaHa..
..hHHHHyyHHHHh..
..yAaayAyaaaAy..
.ayAyaayaaayAya.
.AaAAayAAyaAAaA.
.hHaAHHHHHHAaHh.`,
符:`
...yYYYYYYY.
...yARRRyyA.
..yYyARAAyA.
..yYAeRyyyA.
..yYyRReyA..
..yYARyyyA..
.yYYRRReyA..
.yYYyeRyA...
.yYAeRRyA...
.yYyRyRyA...
yYyRyyReA...
yYyyyyyA....
yYAAAAAA....`,
钱:`
....yyyyy....
..yyYYYYyAa..
.yYyAAAAAyAa.
.yAyAAAAAyAa.
yYAAhhhhAAaah
yYAAh...yAaah
yYAAh...yAaah
yYAAh...yAaah
yAAayyyyyAaah
.aAAaaaaaAAh.
.aAAAAAAAAah.
..haaaaaaah..
....hhhhh....`,
心:`
..eee....eee..
.eWppe..eeReR.
eWWppeeeeeeRRr
eWpeeeeeeeRRRr
epeeeeeeeRRRRr
eeeeeeeeRRRRRr
.eeeeeeeRRRRr.
..eeeeeRRRRr..
...eeeRRRRr...
....eRRRRr....
.....RRRr.....
......rr......`,
盾:`
.....yAy.....
..yyyWWWyyy..
yyWWcccccWWyy
yWcBCCCCCcBWa
yWcBBCCCccBWa
AWcBBBCcccBWa
AWcBBBBcccBWa
aWcBBBBBccBWa
.aWcBBBBcBWa.
.aWWcBBBcWWa.
..aWWcBcWWa..
...aWWcWWa...
....aWWWa....
.....aaa.....`,
书:`
..www......www..
.yYYYywwwwyYYYy.
ayWWWWyaayWWWWya
ayWHHHyaayHHHWya
ayWWWWyaayWWWWya
ayWHHHyaayHHHWya
ayWWWWyaayWWWWya
ayWHHHyaayHHHWya
ayWWWWyaayWWWWya
ayYYYYyaayYYYYya
aHHHHHyaayHHHHHa
hhhhhhhaahhhhhhh`,
塔:`
.........y.........
........Aya........
.......AYYAa.......
....aAyYAAAYyAa....
.aAYAAAAAyaAAAAAYAa
....hhAAhhhaahh....
......AyAyAyA......
....aaAyyyyyAaa....
..aAyYAAAAAAAYyAa..
.AAAAaaAyaAaaAAAAA.
....hHhHHHHHhHh....
.....yAyAyAyAy.....
....AyAyyyyyAyA....
.aAyYAAAAAAAAAYyAa.
AAAAaaAAAyAAAaaAAAA
...hHhHHHHHHHhHh...
....yAyAyAyAyAy....
....yAyAAhAAyAy....
..aAAaaAHhHAaaAAa..
.aAAaaAAaaaAAaaAAa.`
};
drawings.暖=`
......h......
......h......
...hyyyyyh...
..RRaaaRRRr..
.RRaAAAAaRRr.
.RaAAyyAAaRr.
.RaAyyyyAaRr.
.RaAAyyAAaRr.
.RRaAAAAaRRr.
..RRaaaRRRr..
...hyyyyyh...
......A......
.....RRr.....
.....RRr.....`;
drawings.银=drawings.铜.replace(/[hyaAY]/g,c=>({h:'B',y:'C',a:'s',A:'S',Y:'W'})[c]);
drawings.刃=drawings.剑.replace(/[HaAY]/g,c=>({H:'b',a:'c',A:'S',Y:'W'})[c]);
function canvas(w,h=w){
  const el=document.createElement('canvas'); el.width=w; el.height=h; return el;
}
function painter(ctx){
  return (x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
}
const sprites={};
for(const [key,art] of Object.entries(drawings)){
  const rows=art.trim().split('\n'), w=Math.max(...rows.map(r=>r.length))+2;
  const el=canvas(w,rows.length+2), put=painter(el.getContext('2d'));
  for(const outline of [true,false])rows.forEach((row,y)=>[...row].forEach((c,x)=>{
    if(c==='.')return;
    if(outline)put(x,y,3,3,colors.k);
    else put(x+1,y+1,1,1,colors[c]);
  }));
  sprites[key]=el;
}
function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function stamp(c,key,x,y,w,h=w){
  const pic=sprites[key], scale=Math.min(w/pic.width,h/pic.height);
  c.imageSmoothingEnabled=false;
  const width=Math.round(pic.width*scale),height=Math.round(pic.height*scale);
  c.drawImage(pic,Math.round(x+(w-width)/2),Math.round(y+(h-height)/2),width,height);
}
// 机关与街坊灯盏也有本地兜底，墙砖是否就绪不影响棋子。
function roof(c,x,y,w,lit){
  const put=painter(c),h=w*.28;
  for(let i=-w;i<=w;i++){
    const t=Math.abs(i)/w, n=h*(1-(1-t)**3-.25*t**8);
    put(x+i,y-h+n,1,h-n+3,'#081024');
    put(x+i,y-h+n,1,1,lit?'#52728d':'#223452');
    if(i%4===0)put(x+i,y-h+n+1,1,h-n+1,'#182540');
  }
  put(x-w,y+2,w*2,1,lit?'#344968':'#1c2c48');
  put(x-w*.77,y+4,w*1.54,2,'#090d20');
}
function structure(t){
  const el=canvas(24), c=el.getContext('2d'),p=painter(c);
  if('上下'.includes(t)){
    p(1,1,22,22,'#080f22');p(2,2,20,20,'#273954');
    for(let i=0;i<5;i++){
      const y=t==='上'?3+i*4:19-i*4;
      p(6-i,y,12+i*2,3,'#536884');p(6-i,y,12+i*2,1,'#a6bdd1');
    }
    p(9,7,6,10,'#19182f');
    for(let i=0;i<6;i++){
      const y=t==='上'?5+i:17-i;
      p(11-i,y,2+i*2,2,'#15112b');
    }
    p(11,8,2,8,'#ffdf6e');
    for(let i=0;i<5;i++)p(11-i,t==='上'?5+i:17-i,2+i*2,1,'#ffeb90');
  }
  if('木铁'.includes(t)){
    const wood=t==='木';
    p(0,1,24,22,'#0e1223');p(1,2,22,20,wood?'#633329':'#374962');
    for(let i=2;i<22;i+=5){
      p(i,3,4,19,wood?'#ad5432':'#708eaa');p(i,3,1,18,wood?'#df8c48':'#accce3');
    }
    for(const y of [2,5,17,20]){
      p(1,y,22,2,wood?'#57232b':'#283454');p(1,y,22,1,wood?'#ca7a3c':'#73a8cc');
      for(const x of [3,8,15,20])p(x,y,1,1,wood?'#ffdf82':'#e3ffff');
    }
    p(11,3,2,19,'#221527');
    for(let i=-5;i<=5;i++){
      const k=5-Math.abs(i);p(11-k,i+11,2*k+2,1,wood?'#6f3226':'#263054');
      if(k>0)p(12-k,i+11,2*k,1,wood?'#ffca54':'#b4f3ff');
    }
    p(10,9,4,3,'#251932');p(11,12,2,3,'#251932');
  }
  if(t==='庙'){
    p(4,10,16,12,'#702435');p(7,10,10,12,'#311427');p(9,12,6,9,'#fabb4a');p(10,12,4,4,'#ffe6a3');
    roof(c,12,8,11,true);p(1,9,22,1,'#ffac35');p(11,2,2,4,'#fbb333');
    for(const x of [3,18]){p(x,11,3,6,'#e94b2a');p(x+1,12,1,4,'#ffca59');}
    p(3,21,18,2,'#e39b40');
  }
  if(t==='鼓'){
    p(4,18,3,6,'#93502d');p(17,18,3,6,'#93502d');p(3,20,18,2,'#f2a040');
    for(let i=-9;i<=9;i++){
      const w=Math.round(Math.sqrt(86-i*i));p(11-w,10+i,w*2+1,1,'#8a2823');
      if(w>3)p(13-w,10+i,w*2-3,1,'#f7ae49');
      if(Math.abs(i)<7)p(14-w,10+i,w*2-5,1,'#ffecad');
    }
    p(9,8,5,5,'#d64c24');
  }
  sprites[t]=el;
}
for(const t of '上下木铁庙鼓')structure(t);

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
function preload(paths,allowed){
  const images={};
  for(const [key,src] of Object.entries(paths)){
    if(allowed&&!allowed.has(src))continue;
    const img=new Image();
    img.src=src;
    images[key]=img;
  }
  return images;
}
const hosted=/^https?:$/.test(window.location?.protocol);
const textures=preload(textureFiles), images=preload(files,hosted?bundled:null);
const groundReady=Promise.all(Object.values(textures).map(img=>new Promise(resolve=>{
  if(img.complete)resolve();
  else img.onload=img.onerror=()=>resolve();
})));
function ready(fn){return groundReady.then(()=>fn());}
function pixel(key,cls){
  if(errandArt[key])return pixel(errandArt[key],cls);
  if(painted.has(key))return temporary(key,cls);
  if(substitutes[key])return spriteNode(substitutes[key][1],cls+' substitute');
  if(additions[key]||key==='路'||key==='渡')return temporary(key,cls);
  const el=canvas(96);
  stamp(el.getContext('2d'),sprites[key]?key:'塔',0,0,96);
  el.className=cls+' pixel-fallback';
  el.setAttribute('aria-hidden','true');
  return el;
}
function spriteNode(key,cls){
  const source=images[key];
  if(!source || (source.complete&&!source.naturalWidth))return pixel(key,cls);
  const img=new Image();
  img.className=cls;
  img.alt='';
  img.draggable=false;
  img.setAttribute('aria-hidden','true');
  let placeholder;
  img.onload=()=>{placeholder?.remove();img.hidden=false;};
  img.onerror=()=>{
    if(placeholder)img.remove();
    else img.replaceWith(pixel(key,cls));
  };
  img.src=files[key];
  // 保持同步返回 img。首次慢加载时，先用同一格、同一尺寸的像素画占位。
  if(!img.complete)queueMicrotask(()=>{
    if(!img.complete&&img.parentNode){
      placeholder=pixel(key,cls);
      img.hidden=true;
      img.before(placeholder);
    }
  });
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
return {canvas,painter,stamp,glow,icon,rng,sprites,files:images,textures,ready,sprite,enemySprite,spriteNode};
})();
