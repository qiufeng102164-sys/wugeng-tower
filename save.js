'use strict';
// 本机每步续玩、手动格和自动留档分开写。旧版本只检查是否存在。
globalThis.Archive=(G=>{
  const base='wugeng-tower.'+G.D.name, oldKey=base+'.v1',second=base+'.v2.',sample=base+'.v3.',fourth=base+'.v4.',key=base+'.v5.';
  const reasons=['续玩','手动','换层前','传送前','开铁门前','拾取前','交差前','敲鼓前','战斗前','晨钟前','服丹前',
    ...Object.values(G.D.enemies).filter(e=>e.boss).map(e=>e.name+'战前')];
  const unavailable='本机存储不可用或空间不足，进度可能无法保存。';
  const damaged='存档损坏或版本不符，无法读取。';
  const updated='六层样板已重做，旧存档已保留，本次从塔门重新开始。';
  const legacy='第一版存档不适用于六层样板，原存档已保留。';
  const previous='第二版是四层地图，不能在六层样板中续玩。旧存档已保留。';
  function checkpoint(s,cmd,n){
    if(!n)return '';
    if(n.ending)return '晨钟前';
    if(cmd==='usePill')return '服丹前';
    if(G.floor(s.p)!==G.floor(n.p))return typeof cmd==='string'&&cmd.startsWith('jump:')?'传送前':'换层前';
    if(typeof cmd!=='number')return '';
    const t=G.tile(s,cmd);
    if(t==='铁')return '开铁门前';
    if(n.done.length>s.done.length)return '交差前';
    if(G.D.gear[t]||t==='丹')return '拾取前';
    if(t==='鼓')return '敲鼓前';
    if(G.D.enemies[t]?.boss)return G.D.enemies[t].name+'战前';
    return G.D.enemies[t]&&n.hp<=s.hp/2?'战斗前':'';
  }
  // 重放时校验指令以及落点、剩余资源和历史，不能直接信任保存的数值。
  function fingerprint(s){
    return JSON.stringify({...s,taken:String(s.taken)});
  }
  function encode(log,s,reason,undos,prior,start){
    return JSON.stringify({v:8,start,prior:Math.min(prior,log.length),undos,time:Date.now(),reason,log,end:fingerprint(s)});
  }
  function decode(text){
    if(text===null)return null;
    try{
      const doc=JSON.parse(text);
      if(Array.isArray(doc)||doc?.v===1)return {error:legacy};
      if(doc?.v===2)return {error:previous};
      if(doc?.v===3||doc?.v===4)return {error:updated};
      if(![5,6,7,8].includes(doc.v)||doc.v===8&&!Number.isInteger(doc.start)||doc.v===7&&typeof doc.second!=='boolean'||doc.v>=6&&!Number.isSafeInteger(doc.prior)||!Number.isSafeInteger(doc.undos) || !Array.isArray(doc.log)||!reasons.includes(doc.reason)||
         !Number.isSafeInteger(doc.time)||doc.time<=0||doc.time>8640000000000000)throw Error();
      // 保留 v5 的存储位置。只给原有指令使用旧判定，悔棋退掉的步骤不再沿用。
      const start=doc.v===8?doc.start:doc.v===7&&doc.second?2:1;
      const game=G.session(doc.log,doc.undos,doc.v===5?doc.log.length:doc.prior,start),s=game.current();
      // 旧版踏到渡口即结算。按原终点校验后，续玩位置换成同一脚上船后的对岸。
      const crossed=doc.v<7&&doc.log.at(-1)===G.raw.indexOf('渡');
      if(crossed){
        const last=G.session(doc.log.slice(0,-1),0,Math.min(game.prior,doc.log.length-1)).current();
        const oldEnd={...last,p:doc.log.at(-1),won:true,journal:[...last.journal,'end']};
        if(fingerprint(oldEnd)!==doc.end)throw Error();
      }else if(fingerprint(s)!==doc.end)throw Error();
      return {time:doc.time,reason:doc.reason,game,s,crossed};
    }catch{return {error:damaged};}
  }
  function connect(getStore){
    let store;
    try{store=getStore();}catch{}
    function write(slot,value){
      try{store.setItem(key+slot,value);return '';}catch{return unavailable;}
    }
    function read(slot){
      try{return decode(store.getItem(key+slot));}catch{return {error:unavailable};}
    }
    function resume(){
      const row=read('now');
      if(row)return row;
      try{
        const slots=['now','auto',...Array.from({length:30},(_,i)=>'slot'+i)];
        const exists=prefix=>slots.some(k=>store.getItem(prefix+k)!==null);
        const warning=exists(fourth)||exists(sample)?updated:exists(second)?previous:store.getItem(oldKey)!==null?legacy:'';
        // 仅在没有续玩记录时探测写入权限。
        store.setItem(key+'check','1');store.removeItem(key+'check');
        return {warning};
      }catch{return {error:unavailable};}
    }
    function autos(){
      const text=store.getItem(key+'auto');
      if(text===null)return [];
      const list=JSON.parse(text);
      if(!Array.isArray(list))throw new SyntaxError();
      return list.slice(0,10);
    }
    function list(auto=false){
      if(!auto)return Array.from({length:30},(_,i)=>read('slot'+i));
      try{return autos().map(value=>typeof value==='string'?decode(value):{error:damaged});}
      catch(e){return [{error:e instanceof SyntaxError?damaged:unavailable}];}
    }
    function manual(game,i,overwrite=false){
      if(!Number.isInteger(i)||i<0||i>=30)return {error:'存档位不存在'};
      const slot='slot'+i;
      if(!overwrite){
        const row=read(slot);
        if(row?.error===unavailable)return row;
        if(row)return {confirm:true};
      }
      return {error:write(slot,encode(game.log,game.current(),'手动',game.undos,game.prior,game.start))};
    }
    function save(game,old,cmd){
      let warning='';
      const s=game.current(),reason=old&&checkpoint(old,cmd,s);
      if(reason){
        let list=[];
        try{list=autos();}catch(e){warning=e instanceof SyntaxError?damaged:unavailable;}
        if(warning!==unavailable){
          list.unshift(encode(game.log.slice(0,-1),old,reason,game.undos,game.prior,game.start));
          warning=write('auto',JSON.stringify(list.slice(0,10)))||warning;
        }
      }
      return write('now',encode(game.log,s,'续玩',game.undos,game.prior,game.start))||warning;
    }
    return {resume,save,list,manual};
  }
  return {connect,checkpoint,oldKey,second,sample,fourth,key,unavailable};
})(typeof module==='undefined'?Tower:require('./rules'));
if(typeof module!=='undefined')module.exports=Archive;
