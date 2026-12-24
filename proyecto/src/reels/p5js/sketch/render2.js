const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); 
 for (const [m,frames,per] of [['color',200,2],['color2',60,6]]) {
  const pg=await b.newPage(); pg.on('pageerror',e=>console.log('E',m,e.message)); await pg.goto('file:///tmp/p5s2/'+m+'.html'); await pg.waitForFunction(()=>window.__step&&document.querySelector('canvas'));
  const out='/home/user/ai-video-maker/proyecto/public/p5js/'+m; fs.mkdirSync(out,{recursive:true});
  for(let f=0;f<frames;f++){ const d=await pg.evaluate(n=>window.__step(n), f===0?0:per); fs.writeFileSync(`${out}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64')); }
  await pg.close(); console.log(m,'ok'); }
 await b.close(); })();
