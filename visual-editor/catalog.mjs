// [label, source selector, text selector, group, design width, additional native matches]
export const modules={
 queryPanel:['搜索与多条件筛选','.filter-shell','.inline-search-input,.glass-select-v','检索',1120,'.filter-workbench'],
 directory:['多级目录','.dir-sidebar','.tree-node-label','导航',270],
 dock:['底部悬浮导航','.bottom-glass-dock','.dock-pill-btn,.dock-search-input,.dock-back-btn','导航',800],
 context:['结果与视图切换','.dir-context-bar','.dir-crumb-btn,.mini-seg-btn','列表',740],
 heading:['页头与数量','.page-header-row','.dir-title','列表',740],
 group:['分组标题','.group-header','.group-title','列表',680],
 versions:['资料版本列表','.version-list','.edition-name','列表',960],
 row:['横版资料卡','.mat-card','.entry-title-btn','列表',880],
 actions:['卡片操作栏','.card-actions-bar','button','操作',470],
 meta:['文件信息','.mat-meta-strip','span','列表',290],
 tabs:['查找方式切换','.seg-tabs','.seg-tab','导航',270],
 layoutTabs:['分组与平铺','.mini-seg','.mini-seg-btn','操作',230],
 badge:['数量标签','.result-count-pill','.result-count-pill','列表',144],
 nav:['导航按钮组','.dock-nav-group','.dock-pill-btn','导航',245],
 back:['返回按钮','.dock-back-btn','.dock-back-btn','操作',152]
};
export const nativeParts=Object.fromEntries(Object.entries(modules).map(([id,[name,sel,text,,,extra]])=>[
 id,[name,extra?sel+','+extra:sel,text===sel?sel:sel+' :is('+text+')']
]));
let source;
function template(){
 if(!source)source=new Promise(resolve=>{
  const frame=document.createElement('iframe');
  frame.setAttribute('data-component-template','');frame.setAttribute('aria-hidden','true');frame.inert=true;frame.tabIndex=-1;
  frame.style.cssText='position:fixed;left:-5000px;top:0;width:1440px;height:900px;visibility:hidden;pointer-events:none';
  frame.onload=()=>resolve(frame.contentDocument);
  frame.src='/gemini/public-toolkit.html';
  document.body.append(frame);
 });
 return source;
}
const extra=`
 :host{display:block;width:100%;min-width:0;font:14px/1.5 system-ui;color:var(--text-primary);text-align:left}
 .dir-sidebar{display:flex;position:relative;top:auto;max-height:min(58vh,445px)}
 .card-actions-bar,.page-header-row,.group-header,.mat-meta-strip{margin:0}
 .glass-select-menu{max-height:190px;overflow:auto}
 .mobile-dir-trigger{display:none}
 .four-filters-grid{grid-template-columns:repeat(4,minmax(0,1fr)) auto}
 .filter-top-row{display:flex}
 .bottom-glass-dock{max-width:100%}
 .entry-title-btn{white-space:normal}
 .pc-live-versions>.version-list{margin:0;max-block-size:min(54dvh,520px);overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable;padding:12px}
 .pc-live-versions :is(.edition-name,.edition-sub,.edition-info,.edition-info>div,.version-buttons){min-inline-size:0;overflow-wrap:anywhere}
 .pc-live-versions .edition-art{flex:0 1 64px;min-inline-size:0}
 .pc-live-versions .version-buttons :is(.btn,.edition-current){min-block-size:44px;block-size:auto;max-inline-size:100%;white-space:normal;overflow-wrap:anywhere}
 .pc-live-versions .edition-current{display:inline-flex;align-items:center}
 .pc-live-versions button:focus-visible{outline:2px solid var(--brand-blue,#06f);outline-offset:2px}
 .pc-live-versions[data-no-versions=true]{text-align:center;color:var(--text-secondary);font-size:13px;padding:8px;overflow-wrap:anywhere}
 .piece{position:relative;transform-origin:top left}
 .piece>.result-count-pill,.piece>.dock-back-btn,.piece>.mini-seg,.piece>.seg-tabs,.piece>.dock-nav-group{width:fit-content;margin:auto}
 .piece>.dir-context-bar{position:relative;top:0}
`;
// A version instance may mirror the active toolkit detail only. Directory
// mode leaves the previous #detail-mount connected; never reuse that document.
export function liveVersions(doc,host){
 try{
  const frame=doc.defaultView.frameElement;
  if(!host.isConnected||host.ownerDocument!==doc||!frame?.isConnected||frame.contentDocument!==doc||
    frame.hasAttribute('srcdoc')||frame.closest('.frame')?.dataset.id!=='public-toolkit')return null;
  const u=new URL(doc.URL);
  if(u.origin!==location.origin||u.pathname!=='/gemini/public-toolkit.html'||u.hash||
    !['','?tab=catalog'].includes(u.search)||doc.defaultView.location.href!==doc.URL)return null;
  if(doc.querySelector('#modal-backdrop.open,#dir-drawer-backdrop.open,dialog[open]'))return null;
  const view=doc.getElementById('view-detail'),mount=doc.getElementById('detail-mount');
  if(!mount||mount.closest('#view-detail')!==view||!view||
    mount.closest('.hidden,[hidden],[inert],[aria-hidden="true"]'))return null;
  const lists=mount.querySelectorAll(':scope > .version-list');
  if(lists.length!==1)return null;
  const list=lists[0];
  if(list.closest('.hidden,[hidden],[inert],[aria-hidden="true"]'))return null;
  const current=list.querySelectorAll('.edition-card[aria-current="true"]');
  const title=mount.querySelector('#detail-title-heading')?.textContent.trim();
  if(current.length!==1||!title||current[0].querySelector('.edition-name')?.textContent.trim()!==title)return null;
  return list;
 }catch{return null}
}
function versionAction(host,doc,source,markup,button,clone){
 if(!clone.isConnected||clone.disabled||liveVersions(doc,host)!==source||
   source.outerHTML!==markup||!source.contains(button)||button.disabled||
   button.closest('.hidden,[hidden],[inert],[aria-disabled="true"],[aria-hidden="true"]'))return false;
 button.click();
 return true;
}
const ready=new WeakMap();
export function showModule(host,id,lib,page,doc){
 if(ready.has(host)){ready.get(host)();return}
 ready.set(host,()=>{});
 template().then(src=>{
  if(!host.isConnected||!src?.querySelector('.filter-shell'))return;
  const [,selector,text,,width]=modules[id];
  const live=page==='public-toolkit'?doc:null;
  const shadow=host.attachShadow({mode:'open'});
  const style=host.ownerDocument.createElement('style');
  style.textContent=src.querySelector('style').textContent.replaceAll(':root',':host')+extra;
  const wrap=host.ownerDocument.createElement('div');
  wrap.className='piece'+(id==='row'?' materials-grid is-single':'');
  const versions=live&&id==='versions';
  const shell=versions?host.closest('.pc-instance'):null;
  if(versions)wrap.classList.add('pc-live-versions');
  shadow.append(style,wrap);
  function fit(){
   if(versions){wrap.style.width='100%';wrap.style.zoom='1';return}
   const zoom=Math.min(1,host.clientWidth/width)||1;
   wrap.style.width=width+'px';wrap.style.zoom=zoom;
   wrap.style.marginInline='auto';
  }
  const resizer=new ResizeObserver(fit);
  resizer.observe(host);
  let last,origin,patchKey;
  function render(){
   const node=versions?liveVersions(live,host):(live?.querySelector(selector)||src.querySelector(selector));
   if(versions){
    const modal=!!live.querySelector('#modal-backdrop.open,#dir-drawer-backdrop.open,dialog[open]');
    if(shell&&!!shell.hidden!==modal)shell.hidden=modal;
    if(!node){
     if(!wrap.inert||wrap.firstElementChild||!wrap.firstChild)wrap.textContent='未选择资料';
     wrap.setAttribute('data-no-versions','true');
     wrap.inert=true;origin=null;last=null;patchKey=null;fit();return;
    }
    wrap.removeAttribute('data-no-versions');
   }
   if(!node)return;
   const patch=lib.resolve(id,page)||{};
   const key=JSON.stringify(patch);
   if(origin===node&&last===node.outerHTML&&patchKey===key){
    const input=wrap.querySelector('input');
    if(input&&shadow.activeElement!==input)input.value=node.querySelector('input').value;
    return;
   }
   // The no-document placeholder is a Text node, never a previous component.
   const markup=node.outerHTML;
   const old=wrap.firstElementChild,scroll=old?.scrollTop||0;
   const copy=node.cloneNode(true);
   copy.classList.remove('hidden');
   const nodes=[copy,...copy.querySelectorAll('*')];
   for(const el of nodes){
    for(const attr of el.getAttributeNames())if(attr.startsWith('on'))el.removeAttribute(attr);
   }
   for(const [field,value] of Object.entries(patch)){
    const targets=['fontSize','color'].includes(field)&&text!==selector?copy.querySelectorAll(text):[copy];
    for(const t of targets)t.style[field]=value;
   }
   const original=node.querySelectorAll('input,button');
   const inputs=[...copy.querySelectorAll('input,button')];
   const focus=old?[...old.querySelectorAll('input,button')].indexOf(shadow.activeElement):-1;
   if(live&&node.ownerDocument===live){
    inputs.forEach((el,i)=>{
     const pointer=original[i];
     if(el.tagName==='INPUT'){
      el.value=pointer.value;
      el.oninput=()=>{pointer.value=el.value;pointer.dispatchEvent(new live.defaultView.Event('input',{bubbles:true}))};
      el.onkeydown=e=>{if(e.key==='Enter')pointer.dispatchEvent(new live.defaultView.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))};
     }else if(versions){
      el.onclick=e=>{
       e.preventDefault();e.stopPropagation();
       versionAction(host,live,node,markup,pointer,el);
       render();
      };
     }else el.onclick=e=>{e.stopPropagation();pointer.click();render()};
    });
    if(copy.tagName==='BUTTON')copy.onclick=e=>{e.stopPropagation();node.click();render()};
    wrap.inert=false;
   }else wrap.inert=true;
   wrap.replaceChildren(copy);copy.scrollTop=scroll;fit();
   last=markup;origin=node;patchKey=key;
   if(focus>=0&&inputs[focus]?.tagName==='INPUT')inputs[focus].focus({preventScroll:true});
  }
  ready.set(host,render);render();
  if(live){
   let pending=false;
   const observer=new MutationObserver(records=>{
    if(!host.isConnected){observer.disconnect();resizer.disconnect();return}
    if(pending||records.every(r=>r.target.closest?.('.pc-instance')))return;
    pending=true;requestAnimationFrame(()=>{pending=false;if(host.isConnected)render()});
   });
   observer.observe(live.body,{subtree:true,childList:true,attributes:true,attributeFilter:versions?['class','aria-selected','aria-current','hidden','inert','aria-hidden','disabled']:['class','aria-selected'],characterData:!!versions});
  }
 });
}
