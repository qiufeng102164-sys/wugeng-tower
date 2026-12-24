'use strict';
// 每种声音占一个声部。各分音、噪声和连击共用声部增益，可一起释放。
globalThis.TowerSound=(()=>{
  const labels={
    coin:'钱袋',key:'钥匙',water:'汤药',ruby:'朱砂',jade:'青玉',gear:'行头',rare:'奇物',chain:'连着捡',
    boss:'首领倒下',set:'凑齐套装',drum:'一更鼓',accept:'接差事',reward:'交差事',wood:'贴符 · 报更 · 差事物品',
    hit:'挥砍命中',block:'打不过',door:'开门',up:'上楼',down:'下楼',undo:'悔棋',buy:'祈愿',
    drum2:'二更鼓',cub:'找回小狐',weaken:'狐母变弱',gain:'哀兵符起效',ease:'哀兵符收起',
    guard:'百家钥加防',unlock:'百家钥减防'
  };
  const scale=[587.33,659.26,739.99,880,987.77,1174.66,1318.51,1479.98];
  const strings=[146.83,164.81,185,220,246.94,293.66,329.63,369.99,440];
  const prefKey='wugeng-tower.sound',defaults={effects:true,ambient:true,volume:65,motion:'system'};
  const vary=amount=>1+(Math.random()*2-1)*amount;
  function create(){
    const prefs={...defaults};
    try{
      const saved=JSON.parse(window.localStorage.getItem(prefKey));
      for(const k of ['effects','ambient'])if(typeof saved?.[k]==='boolean')prefs[k]=saved[k];
      if(Number.isFinite(saved?.volume))prefs.volume=Math.max(0,Math.min(100,saved.volume));
      if(['system','full','simple'].includes(saved?.motion))prefs.motion=saved.motion;
    }catch{}
    let ctx,bus,noise,wind,windFilter,music,pending,missing=false;
    let floor=0,near=false,string=3,pluckTimer,beatTimer,undoTimer,previewTimer;
    let voices=[],last=new Map(),unlocked=false;
    const safe=fn=>{try{return fn();}catch{}};
    const later=(fn,ms)=>setTimeout(()=>safe(fn),ms);
    function build(){
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      const ac=new AC(),gain=ac.createGain(),limit=ac.createDynamicsCompressor();
      limit.threshold.value=-12;limit.knee.value=5;limit.ratio.value=18;
      limit.attack.value=.002;limit.release.value=.12;
      gain.gain.value=prefs.volume/100;
      const trim=ac.createGain();trim.gain.value=.76;
      gain.connect(limit);limit.connect(trim);trim.connect(ac.destination);
      const b=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=b.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      ctx=ac;bus=gain;noise=b;
    }
    function stopVoice(v){
      v.gain.disconnect();
      for(const n of v.nodes)safe(()=>n.stop());
    }
    function prune(){
      voices=voices.filter(v=>v.until>ctx.currentTime);
    }
    function makeRoom(){
      if(voices.length>=5){
        const i=voices.findIndex(v=>!['boss','set','drum','drum2'].includes(v.id));
        stopVoice(voices.splice(Math.max(i,0),1)[0]);
      }
    }
    // 五个短声部，加一个持续的夜风或本地音乐。一个发声事件可含多个谐波。
    function synth(id,index=-1,extra=0){
      const t=ctx.currentTime,bed=['pluck','paper','drop','beat'].includes(id);
      prune();
      if(bed&&voices.length>=5)return;
      makeRoom();
      const gain=ctx.createGain(),filter=ctx.createBiquadFilter();
      const voice={id,bed,gain,nodes:[],until:t};
      voices.push(voice);
      const pitch=vary(.025),tone=vary(.08),chain=index>0;
      gain.gain.value=(bed?1/6:1)*Math.pow(10,(vary(1)-1)/20)*(chain?.86:1);
      filter.type='lowpass';filter.frequency.value=Math.min(3000,2850*tone);filter.Q.value=.45;
      filter.connect(gain);gain.connect(bus);
      function note(wave,hz,ms,amp,delay=0,attack=3,end=hz,cut=0,mod=0){
        const at=t+delay/1000,duration=ms*(chain?.79:1)/1000;
        const until=at+duration,env=ctx.createGain();
        let src;
        if(wave==='noise'){
          src=ctx.createBufferSource();src.buffer=noise;
        }else{
          src=ctx.createOscillator();src.type=wave;
          src.frequency.setValueAtTime(hz*pitch,at);
          if(end!==hz)src.frequency.exponentialRampToValueAtTime(end*pitch,at+duration*.67);
          if(mod){
            const lfo=ctx.createOscillator(),amount=ctx.createGain();
            lfo.frequency.value=mod===5?5:hz*pitch*2.41;
            amount.gain.value=mod===5?hz*.008:hz*.55;
            lfo.connect(amount);amount.connect(src.frequency);
            lfo.start(at);lfo.stop(until);voice.nodes.push(lfo);
          }
        }
        if(cut){
          const f=ctx.createBiquadFilter();
          f.type=cut<0?'highpass':wave==='noise'&&cut===hz?'bandpass':'lowpass';
          f.frequency.setValueAtTime(Math.abs(cut)*tone,at);
          if(wave==='noise'&&end!==hz)f.frequency.exponentialRampToValueAtTime(end*tone,at+duration*.65);
          src.connect(f);f.connect(env);
        }else src.connect(env);
        env.gain.setValueAtTime(0,at);
        env.gain.linearRampToValueAtTime(amp,at+Math.min(duration*.86,attack/1000));
        env.gain.exponentialRampToValueAtTime(.0001,until);
        env.connect(filter);
        if(wave==='noise')src.start(at,Math.random()*2);else src.start(at);
        src.stop(until);voice.nodes.push(src);voice.until=Math.max(voice.until,until);
      }
      const sin=(...a)=>note('sine',...a);
      const hiss=(cut,ms,amp,delay=0,end=cut,a=2)=>note('noise',cut,ms,amp,delay,a,end,cut);
      const wood=(d,low=false)=>{
        sin(low?620:780,low?45:72,.15,d,2);sin(low?940:1120,52,.075,d,2);
      };
      if(index>=0){
        // 跨材质保持同一条上行音，泛音保留原物件的质感。
        sin(scale[Math.min(index,7)],115,.092,0,3);
      }
      switch(id){
        case 'coin':case 'buy':
          for(const d of [0,35]){
            const k=id==='buy'?.73:1;
            sin(1950*k,65,.074,d,2);sin(2820*k,54,.037,d,2);hiss(-3500,26,.058,d);
          }break;
        case 'key':note('sine',1480,110,.13,0,2,1480,0,2.41);hiss(-2700,31,.046);break;
        case 'water':sin(240,73,.11,0,8,520);sin(520,116,.1,43,8,380);hiss(700,116,.12,0,1400,8);break;
        case 'ruby':case 'jade':{
          const h=id==='ruby'?880:740;
          sin(h,205,.13);sin(h*2.76,103,.044);break;
        }
        case 'gear':wood(0,true);note('triangle',587,183,.21,46,3,880,1900);break;
        case 'rare':
          [587,740,880,1175].forEach((h,i)=>{
            note('sine',h,380,.18,45*i,5,h,0,5);sin(h*2.76,204,.05,45*i,5);
          });break;
        case 'boss':
          [1,2.76,5.4].forEach((k,i)=>sin(110*k,850,.44/(i+1),0,10));
          hiss(1600,234,.23);
          for(let i=0;i<(extra||6);i++)sin(scale[i+2],58,.132,260+i*55,2);
          break;
        case 'set':
          [293.66,440,587,740].forEach(h=>{
            sin(h,650,.135,0,8);note('triangle',h,550,.072,0,8,h,940);
          });sin(607,750,.088,0,8);break;
        case 'drum':
          [0,460,680,1140,1360,1820].forEach((d,i)=>{
            sin(160,i===5?600:360,i%2?.38:.46,d,4,58);
            note('noise',100,122,.26,d,4,100,820);
          });break;
        case 'drum2':
          [0,310,1040,1350].forEach((d,i)=>{
            sin(152,i===3?660:398,i%2?.41:.46,d,4,55);
            note('noise',105,120,.22,d,4,105,800);
          });break;
        case 'cub':sin(740,110,.14,0,9,988);sin(988,190,.13,85,9,1175);break;
        case 'weaken':[740,587,440].forEach((h,i)=>sin(h,215,.13,210+i*85,6));break;
        case 'gain':case 'ease':
          note('triangle',id==='gain'?294:587,226,.19,0,7,id==='gain'?587:294,1250);break;
        case 'guard':case 'unlock':
          (id==='guard'?[880,1175]:[1175,880]).forEach((h,i)=>sin(h,132,.11,56*i));break;
        case 'accept':hiss(1200,90,.17,0,2400,28);wood(85);break;
        case 'reward':wood(0);wood(110);sin(880,200,.15,155);sin(1175,210,.128,178);break;
        case 'wood':wood(0);break;
        case 'hit':note('triangle',320,80,.194,0,2,120);hiss(1800,84,.22);break;
        case 'block':for(const d of [0,60])note('triangle',210,86,.17,d,3,155,600);break;
        case 'door':note('sawtooth',350,178,.089,0,10,800,990);sin(140,105,.2,90);break;
        case 'up':case 'down':
          (id==='up'?[150,195]:[195,150]).forEach((h,i)=>{hiss(450,94,.27,95*i);sin(h,94,.167,95*i,4);});break;
        case 'undo':hiss(-1500,88,.16,0,-1500,67);sin(660,95,.08,0,5,440);break;
        case 'pluck':
          sin(strings[string],1800,.135,0,6);sin(strings[string]*2,870,.051);sin(strings[string]*3.01,520,.027);break;
        case 'paper':hiss(1250,350,.115,0,2100,75);break;
        case 'drop':sin(630,146,.092,0,6,1180);sin(1175,295,.048,83);break;
        case 'beat':sin(102,490,.29,0,10,49);break;
      }
    }
    function stopBed(){
      clearTimeout(pluckTimer);clearTimeout(beatTimer);
      if(wind){wind.stop();wind.disconnect();wind=null;windFilter=null;}
      voices=voices.filter(v=>{if(v.bed)stopVoice(v);return !v.bed;});
    }
    function pluck(){
      if(!wind)return;
      if(Math.random()>.3){
        const candidates=[-2,-1,1,2].map(d=>string+d).filter(i=>strings[i]);
        string=candidates[Math.floor(Math.random()*candidates.length)];
        synth('pluck');
      }
      if(floor>=2&&Math.random()<.42)synth(floor<4?'paper':'drop');
      pluckTimer=later(pluck,3000+Math.random()*3500);
    }
    function beat(){
      if(!wind||!near)return;
      synth('beat');beatTimer=later(beat,1200);
    }
    function breeze(){
      if(wind||!ctx)return;
      wind=ctx.createBufferSource();wind.buffer=noise;wind.loop=true;
      const f=windFilter=ctx.createBiquadFilter(),g=ctx.createGain();
      f.type='lowpass';f.Q.value=.45;g.gain.value=.16;
      wind.connect(f);f.connect(g);g.connect(bus);wind.start();
      pluckTimer=later(pluck,3000+Math.random()*3500);
      color();
    }
    function color(){
      if(!wind)return;
      const param=windFilter.frequency,now=ctx.currentTime;
      param.cancelScheduledValues(now);
      const lo=near?100:220+Math.floor(floor/2)*30,hi=near?195:395+floor*17;
      param.setTargetAtTime(lo,now,.22);
      // 变层后只保留当前的风声调制。
      const seq=++windSeq;
      function sweep(){
        if(seq!==windSeq||windFilter?.frequency!==param)return;
        const t=ctx.currentTime;
        param.setValueAtTime(lo,t);
        param.linearRampToValueAtTime(hi,t+6);param.linearRampToValueAtTime(lo,t+12);
        later(sweep,12000);
      }
      later(sweep,650);
      clearTimeout(beatTimer);if(near)beat();
    }
    let windSeq=0;
    function background(){
      const active=unlocked&&!document.hidden&&prefs.ambient&&prefs.volume>0;
      if(!active){
        pending=null;
        if(music)music.pause();
        stopBed();return;
      }
      // file: 下媒体元素直接播放本机文件，避免把本地文件跨源接进 Web Audio 后静音。
      if(!missing&&!music&&window.location?.protocol==='file:'&&window.Audio){
        music=new window.Audio();
        music.loop=true;
        music.onerror=()=>safe(()=>{
          pending=null;missing=true;music.pause();music=null;background();
        });
        music.src='assets/audio/night.mp3';
      }
      if(music){
        music.volume=prefs.volume/100*(near?.07:.14);
        if(music.paused&&!pending){
          // 暂停后可以立即重新播放，旧 play() 的回执不能覆盖新选择。
          const track=music,request=pending={};
          const failed=()=>safe(()=>{
            if(request!==pending)return;
            pending=null;
            if(track===music&&!document.hidden&&prefs.ambient&&prefs.volume)breeze();
          });
          try{
            Promise.resolve(track.play()).then(()=>safe(()=>{
              if(request!==pending)return;
              pending=null;
              if(track!==music)return;
              if(document.hidden||!prefs.ambient||!prefs.volume)track.pause();
              else stopBed();
            }),failed);
          }catch{failed();}
        }
        if(music&&!music.paused)return;
      }
      breeze();
    }
    function scene(level,boss){
      if(level===floor&&boss===near)return;
      floor=level;near=boss;
      safe(()=>{color();if(music)music.volume=prefs.volume/100*(near?.07:.14);});
    }
    function wake(){
      if(document.hidden)return;
      unlocked=true;
      safe(()=>{
        if(!ctx||ctx.state==='closed'){
          if(ctx){stopBed();voices=[];last.clear();}
          ctx=null;build();
        }
        if(ctx&&ctx.state!=='running')ctx.resume()?.catch(()=>{});
      });
      safe(background);
    }
    function pause(){
      safe(background);
      if(document.hidden&&ctx)safe(()=>ctx.suspend()?.catch(()=>{}));
    }
    function configure(key,value){
      prefs[key]=value;
      safe(()=>window.localStorage.setItem(prefKey,JSON.stringify(prefs)));
      safe(()=>{
        if(ctx)bus.gain.setTargetAtTime(prefs.volume/100,ctx.currentTime,.012);
        if(!prefs.effects||!prefs.volume){
          clearTimeout(undoTimer);clearTimeout(previewTimer);
          voices=voices.filter(v=>{if(!v.bed)stopVoice(v);return v.bed;});
        }
        background();
      });
    }
    function play(id,index=-1,count=0,demo=false){
      if(!ctx||document.hidden||!prefs.volume||!demo&&!prefs.effects)return;
      safe(()=>{
        const now=ctx.currentTime;
        if(!demo&&id!=='undo'&&now-(last.get(id)??-1)<.045)return;
        if(!demo)last.set(id,now);
        if(id==='undo'&&!demo){
          clearTimeout(undoTimer);undoTimer=later(()=>synth(id),85);
        }else synth(id,index,count);
      });
    }
    function preview(id){
      clearTimeout(previewTimer);
      if(id!=='chain'){play(id,-1,0,true);return;}
      let i=0;
      function next(){
        play('coin',i++,0,true);
        if(i<scale.length)previewTimer=later(next,150);
      }
      next();
    }
    for(const input of ['click','keydown','pointerdown'])document.addEventListener(input,wake,true);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else if(unlocked)wake();});
    window.addEventListener?.('pageshow',()=>{if(unlocked)wake();});
    return {prefs,configure,play,preview,scene};
  }
  return {create,labels,scale};
})();
