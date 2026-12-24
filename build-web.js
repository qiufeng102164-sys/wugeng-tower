'use strict';
// node build-web.js 从离线入口生成单文件网页。已有 sharp 的打包环境可用 --webp 压缩两张背景图。
const fs=require('node:fs'),path=require('node:path');
const local=name=>path.join(__dirname,name);
const read=name=>fs.readFileSync(local(name),'utf8').replace(/\r\n/g,'\n');
const sharp=process.argv.includes('--webp')?require('sharp'):null;

async function build(){
  const pack=JSON.parse(read('web-art.json'));
  const icon=pack['assets/sprites/tower.png'];
  if(!icon||Object.keys(pack).length!==32)throw Error('检查网页版图包');
  const meta=[
    '<meta name="description" content="五更塔，24 层夜路，五面更鼓。点格子走路，找装备，替街坊办差事，赶在天亮前敲响晨钟。">',
    '<meta name="theme-color" content="#111324">',
    '<meta property="og:title" content="五更塔 · 留人到五更">',
    '<meta property="og:description" content="24 层夜路，五面更鼓，三种结局。用手机点开就能玩。">',
    '<meta property="og:image" content="https://qiufeng102164-sys.github.io/wugeng-tower/assets/bg-night.jpg">',
    '<meta property="og:url" content="https://qiufeng102164-sys.github.io/wugeng-tower/">',
    '<link rel="icon" type="image/webp" href="'+icon+'">'
  ].join('\n');
  let css=read('tower.css');
  for(const file of ['assets/bg-night.jpg','assets/hero-portrait.jpg']){
    const bytes=fs.readFileSync(local(file));
    const data=sharp?await sharp(bytes).webp({quality:83,effort:5}).toBuffer():bytes;
    css=css.replace(file,()=> 'data:image/'+(sharp?'webp':'jpeg')+';base64,'+data.toString('base64'));
  }
  // 保留原来各个脚本的执行顺序及独立作用域。先渲染页面框架，再解析图包。
  const art='<script>\nwindow.towerArt = Promise.resolve('+JSON.stringify(pack,null,1).replace(/</g,'\\u003c')+');\n</script>\n';
  const page=read('五更塔.html')
    .replace('<title>',()=>meta+'\n<title>')
    .replace('<link rel="stylesheet" href="tower.css">',()=>'<style>\n'+css+'</style>')
    .replace('<script src="data.js">',()=>art+'<script src="data.js">')
    .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,file)=>{
      const script=read(file);
      if(/<\/script/i.test(script))throw Error('脚本中有 HTML 结束标签 '+file);
      return '<script>\n'+script.trimEnd()+'\n</script>\n';
    });
  fs.writeFileSync(local('index.html'),page);
}
build().catch(error=>{console.error(error);process.exitCode=1;});
