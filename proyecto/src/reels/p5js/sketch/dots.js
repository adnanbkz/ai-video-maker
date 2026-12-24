const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const pg=await b.newPage(); await pg.goto('file:///tmp/p5s2/dots.html'); await pg.waitForFunction(()=>window.__dots&&document.querySelector('canvas'));
const d=await pg.evaluate(()=>window.__dots()); const o='/home/user/ai-video-maker/proyecto/public/p5js/dots'; fs.mkdirSync(o,{recursive:true}); fs.writeFileSync(o+'/0000.jpg',Buffer.from(d.split(',')[1],'base64')); await b.close(); console.log('ok')})();
