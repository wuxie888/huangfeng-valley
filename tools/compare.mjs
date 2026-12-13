// Optional. Make a portable before/after viewer from two real viewport JPEGs.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
const sources = process.argv.slice(2)
if (sources.length !== 2) throw Error('Usage: node tools/compare.mjs before.jpg after.jpg')
const [before, after] = sources.map((x) => 'data:image/jpeg;base64,' + readFileSync(x).toString('base64'))
mkdirSync('成品', { recursive: true })
writeFileSync(
  '成品/山谷新旧对照.html',
  `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"/>
<title>黄枫谷 · 山谷新旧对照</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:radial-gradient(ellipse at 54% 5%, #1a3132,#0a1516 74%);color:#f5eddb;min-height:100dvh;display:grid;place-items:center;font-family:"Songti SC","Noto Serif CJK SC",STSong,serif}
main{width:min(96vw,calc((100dvh - 175px) * 16 / 9),1510px);padding-block:18px}
header,footer,nav,button{display:flex;align-items:center}
header,footer{justify-content:space-between;gap:10px}
h1{font-weight:500;font-size:clamp(22px,2.75vw,38px);letter-spacing:.09em;margin:0}
small{color:#d8b87d;font-size:13px;letter-spacing:.14em}
section{position:relative;aspect-ratio:16/9;margin:16px 0 13px;background:#131f20;isolation:isolate;overflow:hidden;outline:1px solid #b79b613f;box-shadow:0 18px 50px #0006;--split:35%}
img{position:absolute;inset:0;width:100%;display:block;user-select:none}
#old{clip-path:inset(0 calc(100% - var(--split)) 0 0)}
aside{position:absolute;top:0;height:100%;width:2px;background:#ffedbf;box-shadow:0 1px 8px #2018085e;left:var(--split);transform:translateX(-50%)}
aside span{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);height:42px;width:42px;background:#102522ed;display:grid;place-items:center;border:1px solid #f0da9e;border-radius:50%;color:#f9e9c8}
input{appearance:none;position:absolute;inset:0;width:100%;height:100%;margin:0;cursor:ew-resize;opacity:.001;touch-action:pan-y}
input::-webkit-slider-thumb{appearance:none;width:1px;height:100%}
input::-moz-range-thumb{width:1px;height:28px}
section:focus-within{outline:2px solid #eccf8b}
em{position:absolute;font-style:normal;font-size:14px;letter-spacing:.13em;top:0;left:0;padding:12px 21px 13px;background:#14211fdb;color:#ffecc3}
em.end{right:0;left:auto}
nav{gap:4px}
button{justify-content:center;background:none;border:1px solid transparent;color:inherit;font:inherit;padding:8px 17px;cursor:pointer;letter-spacing:.06em;min-height:40px}
button:hover,button:focus-visible,button[aria-pressed=true]{border-color:#dcbc7d88;color:#f3d390;background-color:#bd9c5514}
footer{position:relative}
p{max-width:55%;margin:0;color:#dccfb5;font-size:14px;line-height:1.8}
@media(max-width:760px){main{width:min(95vw,calc((100dvh - 198px) * 16 / 9))}header,footer{padding:0 3px}footer{flex-direction:column-reverse}p{max-width:100%;font-size:13px;text-align:center}small{font-size:11px}em{font-size:12px;padding:6px 9px}aside span{width:35px;height:35px}}
@media(max-height:480px){main{width:min(95vw,calc((100dvh - 65px) * 16 / 9));padding:6px 0}header,footer p{display:none}section{margin:0 0 4px}footer{justify-content:center}}
</style></head>
<body><main>
<header><h1>黄枫谷 · 云海</h1><small>同一机位实机画面</small></header>
<section>
<img src="${after}" alt="第三版，接引舟横过山谷，瀑布落入湖泊，两岸满是秋林" draggable="false">
<img id="old" src="${before}" alt="第二版，桥梁连接云雾间的几座山峰" draggable="false">
<em>第二版</em><em class="end">第三版</em>
<aside aria-hidden="true"><span><svg viewBox="0 0 26 22" width="26" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 5 3 11l6 6m8-12 6 6-6 6"/></svg></span></aside>
<input aria-label="第二版画面所占比例" type="range" min="0" max="100" value="35" step=".1" />
</section>
<footer><p>拖动竖线，对照桥下水面、远处山脊与接引舟。</p>
<nav aria-label="查看画面"><button data-x="100">第二版</button><button data-x="50">左右对照</button><button data-x="0">第三版</button></nav></footer></main>
<script>
const s=document.querySelector('section'),r=s.querySelector('input'),actions=document.querySelectorAll('button')
function show(v){
 const n=Number(v)
 r.value=v
 s.style.setProperty('--split',n+'%')
 s.querySelector('aside').hidden=n===0||n===100
 s.querySelector('em').hidden=n<17
 s.querySelector('.end').hidden=n>83
 r.setAttribute('aria-valuetext','第二版 '+Math.round(n)+'%，第三版 '+Math.round(100-n)+'%')
 actions.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.x===n)))
}
r.oninput=()=>show(r.value)
actions.forEach(b=>b.onclick=()=>show(b.dataset.x))
show(r.value)
</script></body></html>`,
)
