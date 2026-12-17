import {modules,showModule} from './catalog.mjs';
const css=`
.pc-demo{box-sizing:border-box;width:100%;color:#142647;font:14px/1.5 system-ui;letter-spacing:0}
.pc-demo *{box-sizing:border-box}
.pc-demo .pc-surface{background:#ffffffed;border:1px solid #fff;border-radius:18px;box-shadow:0 5px 16px #29466912,inset 0 0 0 1px #4266a210;overflow:hidden}
.pc-demo .pc-search{display:flex;gap:9px;align-items:center;padding:0 14px;height:44px;border-radius:30px}
.pc-demo .pc-search:focus-within{outline:2px solid #588aed}
.pc-demo :is(input,button){appearance:none;margin:0;min-width:0;height:auto;font:inherit;color:inherit;border:none;background:none;padding:0}
.pc-demo input{flex:1;width:100%;outline:none}
.pc-demo button{cursor:pointer}
.pc-demo .pc-filter{display:flex;gap:4px}
.pc-demo .pc-filter button{flex:auto;padding:8px 4px;border-radius:22px;font-size:13px}
.pc-demo .pc-filter button[aria-pressed=true]{background:#245edf!important;color:white!important}
.pc-demo .pc-card{width:100%;display:block;text-align:left;padding:0 0 14px}
.pc-demo .pc-art{display:block;position:relative;height:85px;background:linear-gradient(126deg,#071e50,#2459cd 60%,#85e4ff);overflow:hidden}
.pc-demo .pc-art i{position:absolute;inset:14px -20% -70% 20%;transform:rotate(-24deg);border-radius:50%;border:1px solid #a7e9ff;box-shadow:0 -5px 12px #bffbff90,0 -13px 40px #69cfff;background:linear-gradient(#a7faffaa,transparent 28%)}
.pc-demo .pc-art b{position:absolute;left:14px;top:10px;color:white;letter-spacing:2px;font-size:11px}
.pc-demo .pc-title,.pc-demo .pc-meta{display:block;margin:11px 14px 0;font-weight:600}
.pc-demo .pc-meta{font-size:11px;opacity:.7;font-weight:400;margin-top:5px}
.pc-demo .pc-meta strong{float:right;color:#195cec}
.pc-instance{position:absolute;box-sizing:border-box;z-index:99990;width:min(300px,94vw);padding:6px;border-radius:20px;background:#e3edffec;box-shadow:0 8px 28px #0b275a24}
.pc-instance .pc-grip{display:flex;align-items:center;justify-content:space-between;cursor:move;touch-action:none;padding:0 8px 5px;font:12px system-ui;color:#325183}
.pc-instance .pc-grip{min-height:26px;gap:6px}
.pc-instance .pc-grip button{font-size:17px}
.pc-instance .pc-grip .pin{margin-left:auto;font-size:11px;color:#2356c8;white-space:nowrap}
.pc-instance:focus-within,.pc-instance:hover{outline:1.5px solid #4689ff;z-index:99994}
.pc-instance .pc-width{position:absolute;width:15px;height:32px;right:-6px;top:50%;border-radius:10px;background:white;box-shadow:0 1px 6px #1234;color:#2368dd;cursor:ew-resize;touch-action:none;transform:translateY(-50%);font:12px system-ui}
.pc-instance [data-native]{display:block;overflow:visible}
.pc-instance .pc-grip:focus-visible{outline:2px solid #377ef2}
.pc-instance:has(.pc-grip:active){user-select:none}
`;
const demos={
 search:'<label class="pc-surface pc-search"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg><input type="search" aria-label="标准搜索栏" placeholder="搜索产品、案例或资料"></label>',
 filter:'<div class="pc-filter">'+['全部','操作指南','画质校准'].map((v,i)=>'<button class="pc-surface" aria-pressed="'+(!i)+'">'+v+'</button>').join('')+'</div>',
 card:'<button class="pc-surface pc-card"><span class="pc-art"><i></i><b>AOTO</b></span><span class="pc-title">云屿控制台上手指南</span><span class="pc-meta">PDF　·　中文　·　2.4 MB <strong>↗</strong></span></button>'
};
// Only the instance list for a rendered board slot. Style history, cloud
// drafts and page data have separate owners and never enter this journal.
function instanceJournal(store,allowed){
 const key=id=>'canvas:visual-instances:v1:'+id;
 const seen=new Map(),last=new Map(),unverified=new Map();
 function parse(raw){
  const a=raw===null?[]:JSON.parse(raw);
  if(!Array.isArray(a))throw Error('schema');
  const uids=new Set();
  for(const v of a){
   if(!v||typeof v!=='object'||Array.isArray(v)||typeof v.k!=='string'||!Object.hasOwn(allowed,v.k)||
     typeof v.uid!=='string'||!/^pc-[a-f0-9-]+$/.test(v.uid)||uids.has(v.uid)||
     !Number.isFinite(v.x)||!Number.isFinite(v.y)||
     (v.width!==undefined&&(!Number.isFinite(v.width)||v.width<=0))||
     (v.pinned!==undefined&&typeof v.pinned!=='boolean'))throw Error('schema');
   uids.add(v.uid);
  }
  return a;
 }
 function view(id){
  if(unverified.has(id))throw Error('unverified');
  const raw=store().getItem(key(id));
  if(last.has(id)&&raw!==last.get(id).after)last.delete(id);
  const list=parse(raw);
  seen.set(id,raw);
  return list;
 }
 function guard(id,expected){
  if(unverified.has(id))throw Error('unverified');
  if(!id||!seen.has(id)||seen.get(id)!==expected||store().getItem(key(id))!==expected)throw Error('stale');
 }
 function begin(id){
  const raw=seen.get(id);guard(id,raw);
  return {id,before:raw,items:parse(raw)};
 }
 function save(id,value,uid){
  // A thrown write or a failed readback cannot prove that nothing changed.
  const storage=store(),name=key(id);
  unverified.set(id,{before:seen.get(id),after:value,uid});
  try{
   if(value===null)storage.removeItem(name);else storage.setItem(name,value);
   if(storage.getItem(name)!==value)throw Error('unverified');
  }catch{
   last.delete(id);
   throw Error('unverified');
  }
  seen.set(id,value);
  unverified.delete(id);
 }
 function verify(id){
  const entry=unverified.get(id);
  if(!entry)throw Error('stale');
  const raw=store().getItem(key(id));
  parse(raw);
  if(unverified.get(id)!==entry)throw Error('stale');
  seen.set(id,raw);unverified.delete(id);
  // Even an exact match proves only today's value, not which tab wrote it.
  return {state:raw===entry.after?'match':raw===entry.before?'prior':'other',uid:entry.uid};
 }
 function commit(tx,op,uid,k,repeat=false){
  const {id,before,items}=tx;
  const after=JSON.stringify(items);
  parse(after);guard(id,before);
  if(after===JSON.stringify(parse(before)))return false;
  const previous=last.get(id);
  const grouped=repeat&&previous?.after===before&&previous.uid===uid&&previous.op===op;
  save(id,after,uid);
  last.set(id,{before:grouped?previous.before:before,after,op,uid,k});
  return true;
 }
 function undo(id){
  const operation=last.get(id);
  if(!operation)throw Error('stale');
  guard(id,operation.after);
  save(id,operation.before,operation.uid);
  last.delete(id);
  return operation;
 }
 return {view,begin,commit,undo,verify,pending:id=>unverified.has(id),last:id=>last.get(id)};
}
export function mountGallery({box,at,lib,active,canvas,identity,update}){
 const launch=document.createElement('button');
 launch.id='pcOpen';launch.textContent='◇　组件';
 box.before(launch);
 const dialog=document.createElement('dialog');
 dialog.id='pcGallery';
 const names={...Object.fromEntries(Object.entries(modules).map(([k,v])=>[k,v[0]])),search:'搜索栏',filter:'筛选器',card:'资料卡片'};
 const categories={search:'检索',filter:'检索',card:'列表'};
 for(const [id,def] of Object.entries(modules))categories[id]=def[3];
 const groupNames=['全部','检索','导航','列表','操作'];
 dialog.innerHTML=`<header><strong>项目组件　<small>${Object.keys(names).length}</small></strong><button aria-label="关闭项目组件">×</button></header>
 <nav>${groupNames.map((v,i)=>`<button aria-pressed="${i===0}">${v}</button>`).join('')}<input type="search" placeholder="搜索组件" aria-label="搜索组件"></nav>
 <div class="pc-grid">${Object.keys(names).map(k=>`<section data-part="${k}"><b>${names[k]}</b><div class="pc-stage"><div class="pc-demo">${demos[k]||''}</div></div><footer><button data-edit>编辑主组件</button><button data-add aria-label="插入${names[k]}">＋ 插入</button></footer></section>`).join('')}</div>
 <div role="status">可直接试用组件。插入的实例保存在本浏览器当前画板。</div>`;
 document.body.append(dialog);
 const query=dialog.querySelector('nav input');
 let group='全部';
 const filterList=()=>{
  let total=0;
  for(const sec of dialog.querySelectorAll('section')){
   const k=sec.dataset.part;
   sec.hidden=!(group==='全部'||categories[k]===group)||!names[k].includes(query.value.trim());
   if(!sec.hidden)total++;
  }
  dialog.querySelector('small').textContent=total;
  dialog.querySelector('.pc-grid').scrollTop=0;
  dialog.querySelector('.pc-grid').classList.toggle('sorted',group!=='全部'||!!query.value.trim());
  if(history.pending(identity(frame())))note.textContent='核对只读取本机当前值，不会再次写入。';
  else dialog.querySelector('[role=status]').textContent=total?'选择「编辑主组件」同步样式，或插入当前画板。':'没有匹配组件，请尝试其他名称。';
 };
 query.oninput=filterList;
 for(const tab of dialog.querySelectorAll('nav button'))tab.onclick=()=>{
  group=tab.textContent;
  for(const b of dialog.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(tab===b));
  filterList();
 };
 const sheet=document.createElement('style');
 sheet.textContent=css+`
 #pcCheckInstance[hidden]{display:none!important}
 #pcUndoInstance[hidden]{display:none!important}
 #pcUndoInstance:not([hidden]){display:block;width:100%;min-height:44px;border:1px solid #b2cdf8;border-radius:9px;color:#214783;background:#f5f8ff;padding:6px;cursor:pointer;font-size:13px;overflow-wrap:anywhere;margin:6px 0}
 #pcInstanceStatus:not(:empty){display:block;overflow-wrap:anywhere;padding:5px 0;color:#9e3310;font-size:12px}
 #pcOpen{display:block;width:100%;padding:9px;border:1px solid #d0dcfa;color:#204ec1;background:#eef4ff;border-radius:9px;font:600 14px system-ui;cursor:pointer}
 #pcGallery{position:fixed;margin:auto;padding:20px;width:min(1110px,95vw);max-height:90vh;overflow:auto;background:#fbfcff;color:#162644;border:none;border-radius:21px;box-shadow:0 24px 80px #0e245030;font:14px system-ui}
 #pcGallery::backdrop{background:#14244255;backdrop-filter:blur(4px)}
 #pcGallery :is(header,footer){display:flex;align-items:center;justify-content:space-between;gap:6px}
 #pcGallery header{font-size:19px;margin-bottom:16px}
 #pcGallery :is(header,footer) button{cursor:pointer;font:13px system-ui;border:0;border-radius:9px;padding:7px 10px;background:#edf2fb;color:#29436d}
 #pcGallery header button{font-size:18px}
 #pcGallery footer button[data-add]{background:#2358d6;color:#fff}
 #pcGallery button:disabled{opacity:.45;cursor:default}
 #pcGallery .pc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:12px}
 #pcGallery section{border:1px solid #dde5f0;background:white;padding:12px;border-radius:16px}
 #pcGallery .pc-stage{display:grid;align-items:center;min-height:194px;background:radial-gradient(ellipse at top right,#c7efff,transparent 72%),linear-gradient(125deg,#edf3ff,#d9e2fc);padding:12px;border-radius:12px;margin:12px 0}
 #pcGallery small{font-weight:500;color:#62769a;font-size:13px}
 #pcGallery nav{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin:0 0 13px}
 #pcGallery nav button,#pcGallery nav input{border:0;background:#eef2fa;color:#355071;padding:8px 14px;border-radius:10px;font:13px system-ui;cursor:pointer}
 #pcGallery nav input{margin-left:auto;max-width:100%;cursor:text}
 #pcGallery nav button[aria-pressed=true]{background:#1d56cf;color:white}
 #pcGallery .pc-grid{max-height:calc(88vh - 175px);overflow:auto;overscroll-behavior:contain;grid-template-columns:repeat(3,minmax(0,1fr));padding-right:5px;align-items:stretch}
 #pcGallery section:not([hidden]){display:flex;flex-direction:column;min-width:0}
 #pcGallery .pc-stage{flex:1;min-height:88px;min-width:0;grid-template-columns:minmax(0,1fr);background:linear-gradient(120deg,#edf4fe,#e0ebfc);overflow:auto;padding:14px}
 #pcGallery .pc-stage:has([data-native]){cursor:default}
 #pcGallery [data-part=versions],#pcGallery [data-part=queryPanel]{grid-column:1/-1}
 #pcGallery :is([data-part=dock],[data-part=context],[data-part=heading],[data-part=row],[data-part=group],[data-part=actions]){grid-column:span 2}
 #pcGallery [data-part=directory]{grid-row:span 3}
 #pcGallery .pc-grid{grid-auto-flow:dense} #pcGallery .pc-stage [data-native]{align-self:center}
 #pcGallery .sorted [data-part=directory]{grid-row:span 2}
 #pcGallery [data-part=directory] .pc-stage{max-height:470px}
 #pcGallery section>b{font-size:13px}
 #pcGallery [data-native]{min-width:0}
 @media(max-width:780px){#pcGallery .pc-grid{display:flex;flex-direction:column;max-height:calc(84vh - 190px)}#pcGallery section{flex:none}#pcGallery nav input{flex:1;min-width:105px}#pcGallery nav button{padding:7px}}
 #pcGallery [role=status]{color:#546481;font-size:12px;margin-top:14px}`;
 document.head.append(sheet);
 const note=dialog.querySelector('[role=status]');
 const frame=()=>canvas.querySelector('.frame.focused iframe')??(canvas.querySelectorAll('.frame iframe').length===1?canvas.querySelector('.frame iframe'):null);
 function paint(root,part,id){
  const {fontSize,color,...outer}=lib.resolve(part,id)||{};
  for(const el of root.querySelectorAll('.pc-surface')){
   for(const k of ['fontSize','color','backgroundColor','borderRadius'])el.style[k]=({fontSize,color,...outer})[k]||'';
  }
 }
 function wire(root,k,d){
  const input=root.querySelector('input');
  if(input)input.oninput=()=>{
   if(!d){note.textContent=input.value?'搜索内容　'+input.value:'输入关键词试用搜索栏';return}
   const target=d.querySelector('.inline-search-input,.dock-search-input');
   if(target){target.value=input.value;target.dispatchEvent(new d.defaultView.Event('input',{bubbles:true}))}
  };
  for(const btn of root.querySelectorAll('.pc-filter button'))btn.onclick=()=>{
   for(const b of root.querySelectorAll('.pc-filter button'))b.setAttribute('aria-pressed',String(b===btn));
   if(!d){note.textContent='已选　'+btn.textContent;return}
   const control=[...d.querySelectorAll('.glass-select-btn')].find(b=>b.textContent.includes('资料类别'));
   if(control){
    if(!control.parentElement.querySelector('.glass-select-opt'))control.click();
    [...d.querySelectorAll('.glass-select-opt')].find(b=>b.textContent.trim()===btn.textContent)?.click();
   }
  };
  if(k==='card')root.querySelector('.pc-card').onclick=()=>{
   const target=d?.getElementById('entry-DOC-001');
   if(target){target.click();return}
   const meta=root.querySelector('.pc-meta');
   meta.hidden=!meta.hidden;meta.style.display=meta.hidden?'none':'block';
   if(!d)note.textContent='点击卡片展开或收起文件信息';
  };
 }
 const history=instanceJournal(()=>localStorage,names);
 const check=document.createElement('button');
 check.type='button';check.id='pcCheckInstance';check.hidden=true;
 check.textContent='本页实例变更待核对，点此读取当前值';
 check.style.cssText='width:100%;min-height:44px;margin:0 0 10px;padding:7px 10px;border:1px solid #b2cdf8;border-radius:10px;background:#eff5ff;color:#214783;cursor:pointer';
 dialog.querySelector('nav').before(check);
 const checkMessage='实例变更尚未核实，请打开组件核对，勿重复操作。';
 let shown=null;
 function pendingUI(){
  const f=frame(),id=identity(f),pending=history.pending(id);
  if(shown?.id!==id&&feedback.textContent===checkMessage)feedback.textContent='';
  if(shown?.id!==id)check.textContent='本页实例变更待核对，点此读取当前值';
  shown=pending?{f,id}:null;
  check.hidden=check.disabled=!pending;
  if(dialog.open&&pending&&note.textContent!=='核对只读取本机当前值，不会再次写入。')note.textContent='核对只读取本机当前值，不会再次写入。';
  if(pending&&feedback.textContent!==checkMessage)feedback.textContent=checkMessage;
  for(const b of dialog.querySelectorAll('[data-add]'))b.disabled=!id||pending;
 }
 check.onclick=event=>{
  if(!event.isTrusted||moving||!dialog.open||check.hidden||!shown)return;
  const {f,id}=shown;
  if(frame()!==f||identity(f)!==id||!history.pending(id)){sync();return}
  let result;
  try{result=history.verify(id)}catch{
   check.textContent='仍无法读取本页实例，点此重新核对';
   return;
  }
  check.textContent='本页实例变更待核对，点此读取当前值';
  feedback.textContent=result.state==='match'?'已核对，本机当前值与这次操作相符。':
   result.state==='prior'?'已核对，本机仍是操作前的值。':'已核对，本机已有其他更改。';
  sync();dialog.close();focusInstance(f,result.uid);
 };
 const owned=new WeakMap();
 const mounted=new WeakMap();
 const undo=document.createElement('button'),feedback=document.createElement('small');
 undo.id='pcUndoInstance';undo.type='button';undo.hidden=true;
 feedback.id='pcInstanceStatus';feedback.setAttribute('role','status');
 launch.after(undo,feedback);
 let moving=null;
 function undoLabel(){
  const recent=history.last(identity(frame()));
  undo.hidden=!recent;
  undo.textContent=recent?'撤销'+recent.op+'「'+names[recent.k]+'」':'';
 }
 function warn(error){
  if(error?.message==='unverified'){
   pendingUI();
   if(dialog.open&&!check.hidden)check.focus();
   return;
  }
  const message=error?.message==='stale'?'实例已更改，请核对后重试。':
     error?.message==='schema'?'实例记录无法读取，未覆盖原记录。':'无法保存到本机，请检查存储设置。';
  feedback.textContent=message;
  if(dialog.open)note.textContent=message;
 }
 function here(f,id){
  if(!id||identity(f)!==id)throw Error('stale');
 }
 function focusInstance(f,uid){
  const target=f?.contentDocument?.getElementById(uid);
  if(owned.has(target)&&!target.hidden)target.firstElementChild.focus({preventScroll:true});
  else if(!undo.hidden)undo.focus({preventScroll:true});
  else launch.focus({preventScroll:true});
 }
 undo.onclick=()=>{
  if(moving)return;
  const f=frame(),id=identity(f);
  try{
   here(f,id);const change=history.undo(id);feedback.textContent='';
   sync();focusInstance(f,change.uid);
  }catch(error){warn(error);sync()}
 };
 function sync(){
  pendingUI();
  if(dialog.open&&identity(frame())&&note.textContent.startsWith('当前可'))note.textContent='插入后可拖动顶部移动，点 × 移除。实例保存在本机。';
  if(dialog.open)for(const section of dialog.querySelectorAll('section')){
   const k=section.dataset.part;
   if(modules[k])showModule(section.querySelector('.pc-demo'),k,lib,'__master__');
   else paint(section,k,'__master__');
  }
  for(const f of canvas.querySelectorAll('.frame iframe')){
   const id=identity(f),d=f.contentDocument;
   if(!id||!d?.body)continue;
   if(!d.getElementById('pcShared')){
    const s=d.createElement('style');s.id='pcShared';s.textContent=css;d.head.append(s);
   }
   if(history.pending(id))continue;
   let items;try{items=history.view(id)}catch(error){warn(error);continue}
   if(moving?.tx.id===id)continue;
   for(const node of d.querySelectorAll('.pc-instance'))if(owned.has(node)&&!items.some(i=>i.uid===node.id&&i.k===owned.get(node)))node.remove();
   for(const {uid,k,x,y,width,pinned} of items){
    if(!Object.hasOwn(names,k)||!/^pc-[a-f0-9-]+$/.test(uid))continue;
    let root=d.getElementById(uid);
    if(root&&owned.get(root)!==k)continue;
    if(!root){
     root=d.createElement('div');root.className='pc-instance pc-demo';root.id=uid;
     root.innerHTML='<div class="pc-grip">⠿　'+names[k]+'<button aria-label="移除'+names[k]+'">×</button></div>'+(demos[k]||'<div data-native></div>');
     mounted.set(root,{f,d,id,uid});
     owned.set(root,k);d.body.append(root);
     if(modules[k]){
      root.style.width='min('+(modules[k][4]+14)+'px,94vw)';
      root.style.boxSizing='border-box';
      root.style.top='0';
      if(id!=='public-toolkit')root.querySelector('.pc-grip').firstChild.appendData(' · 外观');
     }else wire(root,k,d);
     const grip=root.firstChild;
     grip.tabIndex=0;
     grip.title='拖动或使用方向键移动，按住 Shift 加速';
     function begin(){
       here(f,id);
       if(!root.isConnected||f.contentDocument!==d||owned.get(root)!==k)throw Error('stale');
       const txn=history.begin(id);
       if(!txn.items.some(it=>it.uid===uid&&it.k===k))throw Error('stale');
       return txn;
     }
     function adjust(operation,change,repeat=false,gesture){
       if(moving&&!gesture)return;
       const before=root.style.cssText;
       try{
         const tx=gesture||begin();
         const item=tx.items.find(v=>v.uid===uid&&v.k===k);
         change(item,tx);
         here(f,id);
         if(!root.isConnected||f.contentDocument!==d)throw Error('stale');
         if(operation!=='移除'){
           item.x=root.offsetLeft;item.y=root.offsetTop;
           if(operation==='调宽')item.width=root.offsetWidth;
           if(operation==='固定'||operation==='取消固定')item.pinned=root.style.position==='fixed';
         }
         history.commit(tx,operation,uid,k,repeat);
         feedback.textContent='';sync();
         if(operation==='移除')focusInstance(f,uid);
       }catch(error){root.style.cssText=gesture?.saved||before;warn(error);sync()}
     }
     grip.onkeydown=e=>{
       if(e.target!==grip||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
       e.preventDefault();e.stopPropagation();
       const step=e.shiftKey?10:1;
       adjust('移动',()=>place(root.offsetLeft+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),root.offsetTop+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))),e.repeat);
     };
     grip.querySelector('button').onclick=()=>adjust('移除',(_,tx)=>{tx.items=tx.items.filter(it=>it.uid!==uid)});
     const pin=d.createElement('button');
     pin.className='pin';pin.type='button';grip.insertBefore(pin,grip.firstElementChild);
     pin.onclick=()=>{
      const fixed=root.style.position!=='fixed';
      adjust(fixed?'固定':'取消固定',()=>{
       const top=root.getBoundingClientRect().top;
       root.style.position=fixed?'fixed':'absolute';
       place(root.offsetLeft,top+(fixed?0:d.defaultView.scrollY));
      });
     };
     const handle=d.createElement('button');handle.className='pc-width';
     handle.setAttribute('aria-label','调整'+names[k]+'宽度');
     handle.title='拖动或按左右键调宽';handle.textContent='↔';root.append(handle);
     function resize(w){
      root.style.width=Math.max(158,Math.min(w,d.documentElement.clientWidth-root.offsetLeft-9))+'px';
      handle.title=root.offsetWidth+' px';
      place(root.offsetLeft,root.offsetTop);
     }
     handle.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      adjust('调宽',()=>resize(root.offsetWidth+(e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:1)),e.repeat);
     };
     root.onpointerdown=e=>{
      if(moving||e.button!==0||!e.isPrimary||e.target.closest('button,input,select')&&e.target!==handle)return;
      const sizing=e.target===handle;
      if(!sizing&&e.target!==grip&&e.target!==root&&!e.altKey)return;
      const target=sizing?handle:grip;
      let tx;
      try{tx=begin();tx.saved=root.style.cssText;target.setPointerCapture(e.pointerId)}
      catch(error){warn(error);sync();return}
      e.preventDefault();e.stopPropagation();target.focus({preventScroll:true});
      const startX=root.offsetLeft,startY=root.offsetTop,startWidth=root.offsetWidth;
      const id0=e.pointerId;
      const cancel=()=>end(false);
      const onKey=event=>{
       if(event.key==='Escape'){
        event.preventDefault();event.stopImmediatePropagation();cancel();
       }
      };
      function end(commit){
       if(moving?.tx!==tx)return;
       moving=null;target.onpointermove=null;target.onpointerup=null;
       target.onpointercancel=null;target.onlostpointercapture=null;
       d.removeEventListener('keydown',onKey,true);
       d.defaultView?.removeEventListener('pagehide',cancel);
       if(target.hasPointerCapture(id0))target.releasePointerCapture(id0);
       const changed=sizing?root.offsetWidth!==startWidth:root.offsetLeft!==startX||root.offsetTop!==startY;
       if(commit&&changed)adjust(sizing?'调宽':'移动',()=>{},false,tx);
       else{root.style.cssText=tx.saved;sync()}
      }
      moving={tx,cancel};
      target.onpointermove=m=>{
       if(m.pointerId!==id0)return;
       if(sizing)resize(startWidth+m.clientX-e.clientX);
       else place(startX+m.clientX-e.clientX,startY+m.clientY-e.clientY);
      };
      target.onpointerup=m=>{if(m.pointerId===id0)end(true)};
      target.onpointercancel=target.onlostpointercapture=m=>{if(m.pointerId===id0)cancel()};
      d.addEventListener('keydown',onKey,true);
      d.defaultView.addEventListener('pagehide',cancel);
     };
    }
    function place(a,b){
     const limit=root.style.position==='fixed'?d.defaultView.innerHeight:d.documentElement.scrollHeight;
     root.style.left='clamp(0px,'+Number(a)+'px, 100% - '+root.offsetWidth+'px)';
     root.style.top=Math.max(0,Math.min(b,limit-35))+'px';
    }
    root.style.maxWidth='94vw';
    root.style.width=width?Number(width)+'px':modules[k]?'min('+(modules[k][4]+14)+'px,94vw)':'';
    root.querySelector('.pc-width').title=root.offsetWidth+' px';
    root.style.position=pinned?'fixed':'absolute';
    root.querySelector('.pin').textContent=pinned?'取消固定':'固定';
    if(modules[k])showModule(root.querySelector('[data-native]'),k,lib,id,d);
    else paint(root,k,id);
    place(x,y);
   }
  }
  undoLabel();
 }
 for(const section of dialog.querySelectorAll('section')){
  const k=section.dataset.part;
  if(!modules[k])wire(section,k,null);else section.querySelector('.pc-demo').setAttribute('data-native','');
  section.querySelector('[data-edit]').onclick=event=>{
   const direct=event.isTrusted&&dialog.open&&dialog.matches(':modal')&&!section.hidden;
   dialog.close();at('Part').value=k;at('Scope').value='master';box.open=true;update();
   // A direct gallery link may start with the Pages panel hidden. Use the
   // host's own switch and leave the canvas, the inspector and its data alone.
   const field=at('Prop');
   if(direct&&field&&!field.getClientRects().length&&box.isConnected){
    const switches=document.querySelectorAll('body > nav.mobile-panel-switch > button[type="button"][data-mobile-panel="map"]');
    const map=switches[0];
    if(switches.length===1&&!map.disabled&&map.getClientRects().length&&document.body.dataset.mobilePanel!=='map')map.click();
   }
   box.scrollIntoView({block:'nearest'});
   if(direct&&field?.isConnected&&!field.disabled&&field.getClientRects().length&&!document.querySelector('dialog[open]:modal')){
    field.scrollIntoView({block:'nearest',inline:'nearest'});
    field.focus({preventScroll:true});
   }
  };
  section.querySelector('[data-add]').onclick=()=>{
   const f=frame(),id=identity(f);
   if(!id||moving)return;
   try{
    here(f,id);
    const tx=history.begin(id),list=tx.items,w=f.contentWindow;
    list.push({uid:'pc-'+crypto.randomUUID(),k,x:k==='directory'?24:Math.max(8,(w.innerWidth-(modules[k]?.[4]||300))/2),pinned:k==='dock',y:k==='dock'?w.innerHeight-130:w.scrollY+(modules[k]?66:70+list.length%5*104)});
    const item=list[list.length-1];
    if(f.contentDocument.getElementById(item.uid))throw Error('stale');
    history.commit(tx,'插入',item.uid,k);
    feedback.textContent='';sync();dialog.close();focusInstance(f,item.uid);
   }catch(error){warn(error);sync()}
  };
 }
 function open(){
  const id=identity(frame());
  for(const b of dialog.querySelectorAll('[data-add]'))b.disabled=!id;
  note.textContent=id?(id==='public-toolkit'?'组合模块取自资料中心，插入后可在画板中操作，实例保存在本机。':'组合模块在此页仅展示外观，资料中心支持交互。'):'当前可试用。请在新版首页、产品、案例或资料工具包中插入。';
  dialog.showModal();sync();
  if(!check.hidden)check.focus();
 }
 dialog.querySelector('header button').onclick=()=>dialog.close();
 dialog.onkeydown=e=>e.stopPropagation();
 launch.onclick=open;
 addEventListener('storage',e=>{
  if(e.key!==null&&!e.key?.startsWith('canvas:visual-instances:v1:'))return;
  if(moving&&(e.key===null||e.key==='canvas:visual-instances:v1:'+moving.tx.id)){
   moving.cancel();warn(new Error('stale'));
  }else{
   const id=identity(frame()),entry=history.last(id);
   if(entry&&(e.key===null||e.key==='canvas:visual-instances:v1:'+id)&&entry.after!==e.newValue)
     feedback.textContent='此页实例已更新，旧的撤销操作已失效。';
   sync();
  }
 });
 // Read only instances that the gallery rendered for *this* slot and journal.
 // The preview catalog and inert "no document" placeholders are not targets.
 sync.countOwned=(f,id,k,words)=>{
  try{
   const d=f?.contentDocument;
   if(!id||!d?.body||identity(f)!==id||moving?.tx.id===id)return 0;
   const items=history.begin(id).items;
   let count=0;
   for(const item of items){
    if(item.k!==k||!/^pc-[a-f0-9-]+$/.test(item.uid))continue;
    const hits=d.querySelectorAll('[id="'+item.uid+'"]');
    if(hits.length!==1)continue;
    const root=hits[0],ticket=mounted.get(root);
    if(!ticket||ticket.f!==f||ticket.d!==d||ticket.uid!==item.uid||
       ticket.id!==id||owned.get(root)!==k||!root.isConnected||root.parentElement!==d.body||
       !root.matches('.pc-instance.pc-demo')||root.hidden)continue;
    if(!Object.hasOwn(modules,k)){
     if(root.querySelector('.pc-surface'))count++;
     continue;
    }
    const [,selector,text]=modules[k];
    const wrap=root.querySelector(':scope > [data-native]')?.shadowRoot?.querySelector('.piece');
    const copy=wrap?.firstElementChild;
    if(!copy||!copy.matches(selector)||wrap.hasAttribute('data-no-versions'))continue;
    // Outside the toolkit, previews are deliberately inert but can be styled.
    if(!words||text===selector||copy.querySelector(text))count++;
   }
   return count;
  }catch{return 0}
 };
 if(new URLSearchParams(location.search).get('components')==='1')open();
 return sync;
}
