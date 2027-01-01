import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';

const start='<!-- mariasm-new-year-2027:start -->';
const end='<!-- mariasm-new-year-2027:end -->';
const target='2027-01-01T00:00:00+01:00';
export function countdown(now){
  const seconds=Math.max(0,Math.ceil((Date.parse(target)-now)/1000));
  return {done:now>=Date.parse(target),values:[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60]};
}
const css=`/* MariaSM — Midnight in gold */
html{--ms-ny-gold:#d9b36b}
.ms-newyear-line{height:4px;background:linear-gradient(90deg,#222337,#b99452,#f7e5b3,#b99452,#222337);pointer-events:none}
.ms-ny-hero{box-sizing:border-box;position:relative;isolation:isolate;overflow:hidden;text-align:center;max-width:1220px;margin:16px auto 20px;padding:clamp(18px,2.4vw,30px) clamp(16px,3vw,38px);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:center;gap:clamp(18px,3vw,38px);border:1px solid #bd9757;border-radius:20px;color:#fff4db;background:radial-gradient(ellipse at 50% 108%,#69516a 0%,transparent 57%),radial-gradient(circle at 8% 12%,#53445a,transparent 36%),linear-gradient(132deg,#161725,#292338 50%,#171d2d);box-shadow:0 10px 24px #22213225}
.ms-ny-hero>*:not(.ms-ny-sky){position:relative;z-index:1;min-width:0}
.ms-ny-message{text-align:left}
.ms-ny-timer{text-align:center}
.ms-ny-eyebrow{font:700 11px/1.5 system-ui;letter-spacing:.23em;text-transform:uppercase;color:#f5d490;margin:0 0 7px}
.ms-ny-hero h2{font:400 clamp(26px,3.35vw,44px)/1.1 Georgia,serif;letter-spacing:-.04em;margin:0;color:#ffefce;text-wrap:balance}
.ms-ny-hero h2 em{font-weight:400;color:#ffe0a2}
.ms-ny-hero .ms-ny-copy{font:400 clamp(13px,1.25vw,15px)/1.5 system-ui;max-width:500px;margin:9px 0 0;color:#f1e2d9}
.ms-ny-year{font:400 clamp(19px,2.5vw,26px)/1 Georgia,serif;color:#f7d28a;margin:0 0 9px}
.ms-ny-clock[hidden]{display:none}
.ms-ny-clock{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(4px,.9vw,10px);max-width:480px;margin:0 auto 8px}
.ms-ny-clock>div{min-width:0;padding:9px 2px 8px;border:1px solid #efd59b58;border-radius:10px;background:#fff3dd0d;box-shadow:inset 0 1px 0 #fff2}
.ms-ny-clock strong{display:block;color:#fff4db;font:600 clamp(23px,3.2vw,37px)/1.05 system-ui;font-variant-numeric:tabular-nums}
.ms-ny-clock span{display:block;margin-top:4px;color:#e8c581;font:700 clamp(9px,1vw,11px)/1.3 system-ui;text-transform:uppercase;letter-spacing:.06em}
.ms-ny-note{font:400 12px/1.5 system-ui;color:#e8d8c6;margin:0}
.ms-ny-status{font:500 12px/1.4 system-ui;color:#f7d28a;margin:5px 0 0}
.ms-ny-sky{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;opacity:.82}
.ms-ny-hero h2,.ms-ny-hero p,.ms-ny-year,.ms-ny-clock strong,.ms-ny-clock span{text-shadow:0 1px 5px #11101e}
.ms-ny-clock>div{background:#211e32b8}
.ms-ny-sky .ms-ny-launch,.ms-ny-sky .ms-ny-explosion,.ms-ny-sky .ms-ny-embers{transform-box:view-box;transform-origin:0 0;animation-duration:var(--cycle);animation-delay:var(--delay);animation-iteration-count:infinite;animation-timing-function:linear;opacity:0}
.ms-ny-sky .ms-ny-launch{animation-name:ms-ny-rocket}
.ms-ny-sky .ms-ny-explosion{animation-name:ms-ny-pop}
.ms-ny-sky .ms-ny-embers{animation-name:ms-ny-ember}
@keyframes ms-ny-rocket{0%,4%{opacity:0;transform:translateY(112px) scale(.8)}7%{opacity:.9}20%{opacity:1;transform:translateY(0) scale(.8)}22%,100%{opacity:0;transform:translateY(0) scale(.4)}}
@keyframes ms-ny-pop{0%,20%{opacity:0;transform:scale(.06)}23%{opacity:1;transform:scale(.26)}32%{opacity:.95;transform:scale(.76)}44%{opacity:.75;transform:scale(1.02)}66%,100%{opacity:0;transform:scale(1.18)}}
@keyframes ms-ny-ember{0%,24%{opacity:0;transform:scale(.15)}34%{opacity:.85;transform:scale(.78)}50%{opacity:.7;transform:translateY(8px) scale(1.12)}75%,100%{opacity:0;transform:translateY(30px) scale(1.28)}}
.ms-ny-motion{font:600 10px/1.3 system-ui;background:#2c263ccc;color:#ffdf9a;border:1px solid #e8c58170;border-radius:20px;cursor:pointer;padding:3px 8px;vertical-align:middle;margin-left:5px}
.ms-ny-motion:hover,.ms-ny-motion:focus-visible{background:#51425a;outline:1px solid #ffe6af}
.ms-ny-paused .ms-ny-sky .ms-ny-launch,.ms-ny-paused .ms-ny-sky .ms-ny-explosion,.ms-ny-paused .ms-ny-sky .ms-ny-embers{animation:none}
.ms-ny-paused .ms-ny-sky .ms-ny-explosion{opacity:.42;transform:scale(.85)}
.ms-ny-paused .ms-ny-sky .ms-ny-embers{opacity:.24;transform:scale(1.05)}
.ms-ny-footer{box-sizing:border-box;max-width:1220px;text-align:center;margin:26px auto;padding:18px;border:1px solid #d6bd8b;border-radius:18px;color:#4f3851;background:linear-gradient(100deg,#fff8eb,#f6edf5,#fff8eb);font:500 14px/1.6 system-ui}
.ms-ny-footer strong{color:#704c27}.ms-ny-footer span{color:#a67b33;margin:0 8px}
.ms-ny-hero:focus-within{outline:2px solid #d9b36b}
@media(max-width:1260px){.ms-ny-hero,.ms-ny-footer{margin-left:14px;margin-right:14px}}
@media(max-width:760px){.ms-ny-hero{grid-template-columns:minmax(0,1fr);gap:12px;padding:18px 14px}.ms-ny-message{text-align:center}.ms-ny-hero .ms-ny-copy{margin:7px auto 0}.ms-ny-clock strong{font-size:clamp(24px,5vw,34px)}}
@media(max-width:520px){.ms-ny-hero{margin:10px 10px 16px;border-radius:14px;padding:14px 11px}.ms-ny-clock>div{border-radius:8px;padding:8px 1px}.ms-ny-sky{opacity:.62}.ms-ny-footer{margin:20px 10px}}
@media(prefers-reduced-motion:reduce){.ms-ny-sky .ms-ny-launch,.ms-ny-sky .ms-ny-explosion,.ms-ny-sky .ms-ny-embers{animation:none}.ms-ny-sky .ms-ny-explosion{opacity:.47;transform:scale(.85)}.ms-ny-sky .ms-ny-embers{opacity:.28;transform:scale(1.05)}.ms-ny-motion{display:none}}
`;
// Original vector fireworks: separate rocket trail, expanding burst and falling embers.
const point=(angle,r)=>[Math.cos(angle)*r,Math.sin(angle)*r].map(n=>n.toFixed(2)).join(' ');
const rays=Array.from({length:24},(_,i)=>{
 const a=i*Math.PI/12,r=43+(i%4)*8;
 return '<path d="M'+point(a,15+i%3*3)+' L'+point(a,r)+'" stroke-width="'+(i%3===0?2.3:1.55)+'"/><circle cx="'+(Math.cos(a)*r).toFixed(2)+'" cy="'+(Math.sin(a)*r).toFixed(2)+'" r="'+(i%3===0?2.25:1.35)+'" fill="currentColor" stroke="none"/>';
}).join('');
const embers=Array.from({length:32},(_,i)=>{
 const a=(i+.5)*Math.PI/16,r=57+(i%5)*6;
 return '<circle cx="'+(Math.cos(a)*r).toFixed(2)+'" cy="'+(Math.sin(a)*r).toFixed(2)+'" r="'+(i%4===0?2.5:1.25)+'"/>';
}).join('');
const fireworkPositions=[
 [40,70,1.05,'#ffb83d','#fff0b0',7.4,-3.1],[156,210,.67,'#ff68b1','#ffd2ef',8.4,-7.2],
 [250,48,.84,'#5de3ff','#c6f5ff',7.1,-.8],[358,188,.60,'#a58bff','#e1d6ff',7.8,-5.7],
 [470,55,.81,'#7bf8ae','#b5ffe1',8.5,-4.5],[545,218,.56,'#ff947b','#ffe3aa',7.9,-1.7],
 [620,34,.74,'#ff70c9','#ffd0f0',8.3,-6.8],[730,190,.70,'#ffd85d','#fff0b5',7.2,-4.0],
 [840,55,.95,'#60c9ff','#e0f6ff',8.7,-2.8],[955,184,1.02,'#c092ff','#fce0ff',7.6,-5.1],
 [975,26,.58,'#ff705f','#ffdfb6',8.2,-.25]
];
const fireworks=fireworkPositions.map(([x,y,size,color,light,cycle,delay])=>
 '<g transform="translate('+x+' '+y+') scale('+size+')" style="--cycle:'+cycle+'s;--delay:'+delay+'s">'+
 '<g class="ms-ny-launch" color="'+color+'"><path d="M0 0 Q-3 15 0 42" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8"/><circle r="3" fill="'+light+'"/></g>'+
 '<g class="ms-ny-explosion" color="'+color+'"><use href="#ms-ny-burst"/><circle r="5" fill="'+light+'" opacity=".65"/></g>'+
 '<g class="ms-ny-embers" fill="'+light+'"><use href="#ms-ny-sparks"/></g></g>').join('');
const sky=`<svg id="ms-ny-fireworks" class="ms-ny-sky" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs><g id="ms-ny-burst" fill="none" stroke="currentColor" stroke-linecap="round">${rays}</g><g id="ms-ny-sparks">${embers}</g></defs><g fill="#fbe8b6" opacity=".55"><circle cx="200" cy="85" r="1.8"/><circle cx="420" cy="135" r="1.5"/><circle cx="580" cy="105" r="2"/><circle cx="768" cy="70" r="1.7"/><circle cx="315" cy="220" r="1.8"/><circle cx="870" cy="215" r="2"/></g>${fireworks}</svg>`;
const hero=`${start}
<section class="ms-ny-hero" id="mariasm-new-year-2027" aria-labelledby="ms-ny-title">${sky}
<div class="ms-ny-message"><p class="ms-ny-eyebrow">MariaSM · New Year's Edition</p>
<h2 id="ms-ny-title">Farewell Christmas. <em>Hello, 2027!</em></h2>
<p class="ms-ny-copy">Thank you for sharing the little joys of 2026. May the warmth of Christmas stay with us as we welcome a beautiful new year.</p></div>
<div class="ms-ny-timer">
<div class="ms-ny-year" aria-hidden="true">2026 <span>✦</span> 2027</div>
<div class="ms-ny-clock" role="timer" aria-label="Time remaining until New Year in Italy">${['Days','Hours','Minutes','Seconds'].map((label,i)=>'<div><strong data-ny-part="'+i+'">--</strong><span>'+label+'</span></div>').join('')}</div>
<p class="ms-ny-note">1 January 2027 · Italy <button class="ms-ny-motion" type="button" aria-controls="ms-ny-fireworks" hidden>Pause fireworks</button></p>
<p class="ms-ny-status" id="ms-ny-status" role="status">Wishing you a wonderful new chapter.</p>
<noscript><p class="ms-ny-note">Happy New Year from MariaSM!</p></noscript></div>
</section>
<script id="ms-ny-script">(()=>{'use strict';const target=${JSON.stringify(target)};${countdown.toString().replace('function countdown','function countdown')}const root=document.getElementById('mariasm-new-year-2027');if(!root)return;const motion=root.querySelector('.ms-ny-motion');if(motion){motion.hidden=false;motion.addEventListener('click',()=>{const paused=root.classList.toggle('ms-ny-paused');motion.textContent=paused?'Resume fireworks':'Pause fireworks';});}const digits=[...root.querySelectorAll('[data-ny-part]')],status=root.querySelector('#ms-ny-status'),heading=root.querySelector('#ms-ny-title');let announced=false;function tick(){const state=countdown(Date.now());digits.forEach((node,i)=>node.textContent=String(state.values[i]).padStart(2,'0'));if(state.done&&!announced){announced=true;heading.textContent='Happy New Year, 2027!';status.textContent='May this new year bring you health, happiness and beautiful little moments. With love, MariaSM.';const clock=root.querySelector('.ms-ny-clock');clock.setAttribute('aria-label','New Year has arrived');clock.hidden=true;}return state.done;}if(!tick()){const timer=setInterval(()=>{if(tick())clearInterval(timer)},250);}})();</script>
${end}`;
const footer='<aside class="ms-ny-footer" aria-label="New Year greeting"><span aria-hidden="true">✦</span><strong>Here’s to a beautiful 2027!</strong> Thank you for being part of the MariaSM story.<span aria-hidden="true">✦</span></aside>';
const quick='<nav class="wrap shorts-jumps" id="mariasm-quick-watch" aria-label="Jump to MariaSM video collections or New Year celebration"><a class="text-link" href="#new">Latest videos ↓</a><a class="text-link" href="#shorts-new">Latest Shorts ↓</a><a class="text-link" href="#most-watched">Most watched videos ↓</a><a class="text-link" href="#shorts-most-watched">Most watched Shorts ↓</a><a class="text-link" href="#mariasm-new-year-2027">New Year celebration ↑</a></nav>';

export function decorate(html,rel){
  let out=html.replace(/\s*<!-- mariasm-advent-2026:start -->[\s\S]*?<!-- mariasm-advent-2026:end -->\s*/g,'\n')
    .replace(/\s*<!-- mariasm-new-year-2027:start -->[\s\S]*?<!-- mariasm-new-year-2027:end -->\s*/g,'')
    .replace(/<section\b[^>]*\bclass="christmas-welcome"[^>]*>[\s\S]*?<\/section>/gi,'')
    .replace(/<aside\b[^>]*\bclass="(?:christmas-footer|ms-ny-footer)"[^>]*>[\s\S]*?<\/aside>/gi,'')
    .replace(/<link\b[^>]*(?:christmas-2026|new-year-2027)\.css[^>]*>/gi,'')
    .replace(/<script\b[^>]*christmas-2026\.js[^>]*>\s*<\/script>/gi,'')
    .replace(/<div class="ms-newyear-line" aria-hidden="true"><\/div>/g,'');
  const prefix='../'.repeat(rel.split('/').length-1);
  assert(/<\/head>/i.test(out),'Missing head: '+rel);
  out=out.replace(/<\/head>/i,'<link rel="stylesheet" href="'+prefix+'assets/new-year-2027.css?v=20261225-fireworks-20270101"></head>');
  out=out.replace(/(<body\b[^>]*>)/i,'$1<div class="ms-newyear-line" aria-hidden="true"></div>');
  out=out.replace(/<footer\b/i,footer+'<footer');
  if(rel==='index.html'){
    out=out.replace(/<nav\b[^>]*\bid="mariasm-quick-watch"[^>]*>[\s\S]*?<\/nav>\n?/g,'');
    assert(/<main\b[^>]*\bid="main"[^>]*>/i.test(out),'Missing homepage entrance');
    out=out.replace(/(<main\b[^>]*\bid="main"[^>]*>)\s*/i,'$1\n'+hero+'\n');
    if(['new','shorts-new','most-watched','shorts-most-watched'].every(id=>out.includes('id="'+id+'"'))){
      out=out.replace(/<section\b[^>]*\bid="channel"[^>]*>/,m=>quick+'\n'+m);
    }
    out=out.replace('✦ FESTIVE NEWS · CHRISTMAS FOOD SPECIAL 2026','✦ HOLIDAY MEMORIES · CHRISTMAS 2026')
      .replace('background:linear-gradient(110deg,#143d31,#692c3a 72%,#a67535)','background:linear-gradient(110deg,#262338,#49324a 72%,#8d6a37)')
      .replace('🎄 Christmas Food Special','Christmas Food Special').replace('🎁 Discover 100 Christmas Gift Ideas','Discover 100 Christmas Gift Ideas');
    assert.equal((out.match(/id="mariasm-new-year-2027"/g)||[]).length,1);
    assert(!out.includes('id="mariasm-advent-2026"')&&!out.includes('href="#mariasm-advent-2026"'));
    for(const marker of ['id="mariasm-christmas-food-news"','christmas-food/index.html','christmas-gifts/index.html','id="photo-diary"','id="new"','id="shorts"'])assert(html.includes(marker)&&out.includes(marker),'Missing preserved homepage content: '+marker);
  }
  assert(!/christmas-2026\.(?:css|js)/.test(out),'Old seasonal assets active: '+rel);
  return out;
}
export function install(docs){
  const assets=path.join(docs,'assets');fs.mkdirSync(assets,{recursive:true});
  fs.writeFileSync(path.join(assets,'new-year-2027.css'),css);
  let pages=0;
  function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const name=path.join(dir,e.name);if(e.isDirectory())walk(name);else if(e.name.endsWith('.html')){const rel=path.relative(docs,name).split(path.sep).join('/');fs.writeFileSync(name,decorate(fs.readFileSync(name,'utf8'),rel));pages++;}}}
  walk(docs);assert(pages>0);console.log('New Year 2027 installed on '+pages+' pages; Advent calendar retired; original editorial content retained.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) install(path.resolve(process.argv[2]||path.join(path.dirname(fileURLToPath(import.meta.url)),'../docs')));
