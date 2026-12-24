import sys
BASE = """let p = [];
function setup() {
  createCanvas(1080, 1080); background(0);
  {L4}
  for (let i = 0; i < 5000; i++)
    p.push(createVector(random(1080), random(1080)));
}
function draw() { for (let q of p) {
  {L9}
  {L10}"""
modes = {
 'rand':  ("stroke(255, 25);", "let a = random(TAU);", "point(q.add(cos(a), sin(a))); } }"),
 'white': ("stroke(255, 25);", "let a = noise(q.x / 300, q.y / 300) * 4 * PI;", "point(q.add(cos(a), sin(a))); } }"),
 'color': ("colorMode(HSB);", "let a = noise(q.x / 300, q.y / 300) * 4 * PI;", "stroke(a*60%360,90,99,.1); point(q.add(cos(a),sin(a))) }}"),
 'color2':("colorMode(HSB);", "let a = noise(q.x / 120, q.y / 120) * 4 * PI;", "stroke(a*60%360,90,99,.1); point(q.add(cos(a),sin(a))) }}"),
}
for m,(a,b,c) in modes.items():
    code = BASE.replace("{L4}",a).replace("{L9}",b).replace("{L10}",c)
    open(f"{m}.js","w").write(code)
    html = f'''<html><head><meta charset="utf-8"></head><body style="margin:0;background:#000"><script src="/tmp/p5w/node_modules/p5/lib/p5.min.js"></script>
<script>
{code}
const _s=setup; setup=function(){{ randomSeed(7); noiseSeed(7); _s(); pixelDensity(1); noLoop(); }};
window.__step = async (n)=>{{ for(let i=0;i<n;i++) await redraw(); return document.querySelector('canvas').toDataURL('image/jpeg',0.92); }};
</script></body></html>'''
    open(f"{m}.html","w").write(html)
