import {createRequire} from 'module'; const {chromium}=createRequire('/home/user/ai-video-maker/proyecto/package.json')('playwright');
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const run = async (n, f) => { try { await f(); console.log("ok", n); } catch (e) { console.log("FALLO", n, e.message.split("\n")[0]); } };
const pg = async (url, w, scheme) => { const p = await b.newPage({ viewport: { width: w, height: 1500 }, deviceScaleFactor: 3, colorScheme: scheme, userAgent:"Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36" }); await p.goto(url, { waitUntil: "domcontentloaded", timeout: 25000 }); await p.waitForTimeout(5000); return p; };
await Promise.all([
 ...["https://nitter.gq/theo/status/2137696475215953931","https://www.teapaw.org/theo/status/2137696475215953931"].map((u,i)=>run("theo"+i,async()=>{const p=await pg(u,520,"dark"); console.log(await p.title(), (await p.evaluate(()=>document.body.innerText)).slice(0,300)); await p.locator(".main-tweet").first().screenshot({path:"/tmp/ox/theo"+i+".png",timeout:5000});})),
 run("ayuda", async()=>{const p=await pg("https://help.openai.com/en/articles/20001545-using-codex-cloud",560,"light"); await p.waitForTimeout(6000); const t=await p.evaluate(()=>document.body.innerText); console.log(t.length,t.slice(0,200)); await p.screenshot({path:"/tmp/ox/ayuda.png",fullPage:true});}),
 run("nota", async()=>{const p=await pg("https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/",560,"light");
  const S=async(name,ph,marks,extra)=>{ await p.evaluate(([ph,marks])=>{const e=[...document.querySelectorAll("p")].find(x=>x.innerText.includes(ph)); e.id="cap"+marks.length+ph.slice(0,3).replace(/\W/g,""); for(const m of marks){const w=document.createTreeWalker(e,4);for(let n;(n=w.nextNode());){const i=n.data.indexOf(m);if(i<0)continue;const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+m.length);const s=document.createElement("span");s.style.background="#ffd54a";r.surroundContents(s);break;}}},[ph,marks]);
   const h=await p.locator("#cap"+marks.length+ph.slice(0,3).replace(/\W/g,"")).evaluate(e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y+scrollY,w:b.width,h:b.height}});
   await p.screenshot({path:`public/gemini-robo/${name}.png`,fullPage:true,clip:{x:h.x-18,y:h.y-14,width:h.w+36,height:h.h+28}}); };
  await p.addStyleTag({content:"nav,header,.fixed,[class*=cookie],[class*=sticky]{visibility:hidden!important}"});
  await S("intrusion","On December 24 and 25",["December 24 and 25, 2026","employee credential","Gemini 4 Hydrogen and Gemini 4 Carbon"]);
  await S("datos","Our security teams blocked",["no signs of model tampering, insider involvement, or unauthorized access to customer, user, or training data"]);
  await p.screenshot({path:"public/gemini-robo/titular.png",fullPage:true,clip:{x:30,y:158,width:500,height:362}});
 })]);
await b.close();
