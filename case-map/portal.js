(()=>{
const $=id=>document.getElementById(id);
const cover=$('atlas-cover'),entry=$('atlas-directory');
if(!cover&&!entry)return;
function launch(trigger,country=''){
 const url=new URL('/case-map/index.html',location.origin);
 if(country)url.searchParams.set('country',country);
 const lang=document.documentElement.lang;
 if(lang==='en')url.searchParams.set('lang','en');
 const modal=document.createElement('dialog');
 modal.id='atlas-modal';modal.setAttribute('aria-label','全球案例地图');
 modal.innerHTML='<header><button type="button" autofocus>‹ 返回'+(cover?'首页':'案例目录')+'</button><a target="_blank" rel="noopener noreferrer">独立打开 ↗</a></header><iframe title="AOTO 全球案例地图" allow="fullscreen; clipboard-write" allowfullscreen></iframe>';
 const frame=modal.querySelector('iframe');
 modal.querySelector('a').href=url.href;
 modal.querySelector('button').onclick=()=>modal.close();
 modal.onclose=()=>{modal.remove();trigger.focus({preventScroll:true})};
 document.body.appendChild(modal);modal.showModal();
 frame.src=url.href;
 frame.addEventListener('load',()=>{try{
   const doc=frame.contentDocument;
   doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!doc.fullscreenElement&&!doc.querySelector('dialog[open],[aria-modal=true]')&&!e.target.closest('input,textarea'))modal.close()});
 }catch{}});
}
if(entry){entry.onclick=()=>launch(entry);return}
const topic=$('topic-open'),dots=$('topic-dots'),back=$('atlas-back');
function showMap(on){
 cover.hidden=!on;topic.hidden=dots.hidden=back.hidden=on;
 (on?cover.querySelector('.atlas-launch'):topic).focus({preventScroll:true});
 // In a short preview the cover can shrink on close, leaving the focused
 // topic above the viewport. Reveal only the newly focused, offscreen topic.
 if(!on&&innerHeight<=420&&document.activeElement===topic){
   const rect=topic.getBoundingClientRect(),center=rect.top+rect.height/2;
   const top=Math.max(0,document.querySelector('.top-nav')?.getBoundingClientRect().bottom||0);
   const dock=$('fixed-dock-shell')?.getBoundingClientRect().top;
   const bottom=dock>top&&dock<innerHeight?dock:innerHeight;
   if(rect.height&&bottom>top&&(center<=top||center>=bottom))
     window.scrollBy({top:center-(top+bottom)/2,behavior:'instant'});
 }
}
cover.querySelector('.atlas-launch').onclick=e=>launch(e.currentTarget);
cover.querySelector('.atlas-topic').onclick=()=>showMap(false);back.onclick=()=>showMap(true);
const canvas=cover.querySelector('canvas'),ctx=canvas.getContext('2d');
const rad=Math.PI/180,lat=26*rad,co=Math.cos(lat),si=Math.sin(lat);
let angle=99,land=[];
const pins=[['中国',112,33],['日本',139,36],['印度',77,20],['新加坡',104,1],['澳大利亚',134,-25],['英国',0,52],['美国',-98,38],['巴西',-48,-15],['沙特阿拉伯',45,25],['土耳其',32,39]].map(([name,x,y])=>{
 const b=document.createElement('button'),label=document.createElement('span');
 b.type='button';b.className='atlas-pin';b.setAttribute('aria-label',name);b.hidden=true;
 label.textContent=name;label.setAttribute('aria-hidden','true');b.appendChild(label);
 // Ordinary taps still open their country; a touch hold inspects the hidden name.
 let hold=0,start=null,inspected=false;
 b.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  for(const p of cover.querySelectorAll('[data-peek]'))p.removeAttribute('data-peek');
  start=[e.clientX,e.clientY];inspected=false;
  hold=setTimeout(()=>{inspected=true;b.setAttribute('data-peek','')},350);
 });
 const clear=()=>{clearTimeout(hold);start=null};
 b.addEventListener('pointermove',e=>{if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])>8)clear()});
 b.addEventListener('pointercancel',()=>{clear();b.removeAttribute('data-peek')});
 b.addEventListener('pointerup',clear);
 b.addEventListener('contextmenu',e=>{if(start||inspected)e.preventDefault()});
 b.onclick=e=>{if(inspected&&e.detail){inspected=false;return}b.removeAttribute('data-peek');launch(b,name)};
 cover.appendChild(b);return {x,y,b,label}
});
function project(x,y){
 const t=(x-angle)*rad,p=y*rad,a=Math.cos(p),z=a*Math.cos(t);
 return [420+368*a*Math.sin(t),420-368*(co*Math.sin(p)-si*z),si*Math.sin(p)+co*z]
}
function draw(){
 ctx.clearRect(0,0,840,840);ctx.save();
 ctx.beginPath();ctx.arc(420,420,368,0,Math.PI*2);
 const sea=ctx.createRadialGradient(310,235,0,420,420,368);
 sea.addColorStop(0,'#f7fcff');sea.addColorStop(.85,'#b6d9ff');sea.addColorStop(1,'#91bfff');
 ctx.fillStyle=sea;ctx.shadowColor='#568fe554';ctx.shadowBlur=40;ctx.fill();ctx.shadowBlur=0;ctx.clip();
 ctx.strokeStyle='#fff8';ctx.lineWidth=1.2;
 function line(a,b){let started=false;ctx.beginPath();for(let i=a;i<=b;i+=2){let [x,y,z]=project(...point(i));if(z<0){started=false;continue}if(started)ctx.lineTo(x,y);else ctx.moveTo(x,y);started=true}ctx.stroke()}
 let point;
 for(let a=-75;a<=75;a+=15){point=i=>[i,a];line(-180,180)}
 for(let a=-180;a<180;a+=15){point=i=>[a,i];line(-90,90)}
 ctx.fillStyle='#f8fcff';ctx.strokeStyle='#b9d8f5';ctx.lineWidth=1.3;
 for(let ring of land){
  ctx.beginPath();let visible=false;
  for(let [lng,l] of ring){
   let [x,y,z]=project(lng,l);
   if(z<0){const k=369/(Math.hypot(x-420,y-420)||1);x=420+(x-420)*k;y=420+(y-420)*k}
   else visible=true;
   ctx.lineTo(x,y)
  }
  if(visible){ctx.closePath();ctx.fill();ctx.stroke()}
 }
 const pts=pins.map(p=>({...p,pos:project(p.x,p.y)}));
 const from=pts.find(p=>p.pos[2]>.45)?.pos;
 const sx=canvas.clientWidth/840,sy=canvas.offsetTop;
 const shown=[];
 for(const {b,label,pos:[x,y,z]} of pts){
  b.hidden=z<.05;
  if(b.hidden){b.removeAttribute('data-label');b.removeAttribute('data-peek');continue}
  if(from&&from[0]!==x){
   ctx.beginPath();ctx.moveTo(from[0],from[1]);ctx.quadraticCurveTo((from[0]+x)/2,Math.min(from[1],y)-90,x,y);
   ctx.setLineDash([5,5]);ctx.lineWidth=2;ctx.strokeStyle='#297cf5a6';ctx.stroke();ctx.setLineDash([])
  }
  ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fillStyle='#006aff';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke();
  let left=canvas.offsetLeft+x*sx,top=sy+y*sx;
  b.style.left=left+'px';b.style.top=top+'px';
  shown.push({b,label,left,top,z});
 }
 const placed=[],pad=5,globeLeft=canvas.offsetLeft;
 const overlaps=(a,b)=>a.x<b.x+b.w+3&&a.x+a.w+3>b.x&&a.y<b.y+b.h+3&&a.y+a.h+3>b.y;
 for(const p of shown.sort((a,b)=>b.z-a.z)){
  const {b,label,left,top,z}=p,w=label.offsetWidth,h=label.offsetHeight;
  const x0=Math.min(globeLeft,cover.clientWidth-w-pad);
  const x1=Math.max(x0,cover.clientWidth-w-pad);
  const options=[[left+9,top-h/2],[left-w-9,top-h/2],[left-w/2,top-h-8],[left-w/2,top+8]]
   .map(([x,y])=>({x:Math.round(Math.max(x0,Math.min(x1,x))),y:Math.round(Math.max(pad,Math.min(cover.clientHeight-h-pad,y))),w,h}));
  const free=options.find(a=>!placed.some(b=>overlaps(a,b))&&!shown.some(p=>overlaps(a,{x:p.left-5,y:p.top-5,w:10,h:10})));
  const show=!!free&&z>.36&&placed.length<(canvas.clientWidth<185?2:3);
  b.toggleAttribute('data-label',show);
  const pos=free||options[0];
  b.style.setProperty('--label-x',(pos.x-left+11.5)+'px');
  b.style.setProperty('--label-y',(pos.y-top+11.5)+'px');
  if(show)placed.push(pos);
 }
 ctx.restore();
}
let down=null;
canvas.onpointerdown=e=>{for(const p of cover.querySelectorAll('[data-peek]'))p.removeAttribute('data-peek');down=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(down){angle=down[1]-(e.clientX-down[0])*180/canvas.clientWidth;draw()}};
canvas.onpointerup=e=>{if(down&&Math.abs(e.clientX-down[0])<5)launch(cover.querySelector('.atlas-launch'));down=null};
canvas.onpointercancel=()=>down=null;
new ResizeObserver(()=>{if(canvas.clientWidth)draw()}).observe(canvas);
fetch('/case-map/data/world.geojson').then(r=>r.json()).then(d=>{
 for(const {geometry:g} of d.features){if(!g)continue;for(const r of g.type==='Polygon'?[g.coordinates]:g.coordinates)land.push(r[0])}
 draw()
}).catch(()=>draw());
})();

