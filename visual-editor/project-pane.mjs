import {nativeParts,liveVersions} from './catalog.mjs';
import {mountGallery} from './gallery.mjs';
import {createLibrary} from './components.mjs';
import {layoutStyle} from './auto-layout.mjs';

const key='canvas:project-components:v1';
const pages=['public-home','public-cases','public-products','public-toolkit'];
const parts={
  avatar:['维护人头像','.aoto-owner > aoto-avatar','.aoto-owner > aoto-avatar'],
  ...nativeParts,
  dropdown:['下拉菜单',':not(*)',':not(*)'],
  // Map the shared directory to the real catalog panels, not the independent
  // sheet triggers. A disabled tree row, a count or a heading keeps its own state.
  directory:[nativeParts.directory[0],
    '.dir-sidebar, .dir-drawer-panel, .ag-tree-aside .ag-tree-panel',
    ':is(.dir-sidebar, .dir-drawer-panel) .tree-node-btn:not(:disabled):not([aria-disabled=true]) > .tree-node-label, '+
    '.ag-tree-aside .ag-tree-panel .ag-tree-row:not(:disabled):not([aria-disabled=true]) > span'],
  search:['搜索栏','.dock-search-wrap, .inline-search-wrap','.dock-search-input, .inline-search-input'],
  card:['资料卡片','.mat-card, .product-card, .case-card, .media-card','.entry-title-btn, .product-card-body, .case-card, .media-card-body'],
  back:['返回按钮','.dock-back-btn','.dock-back-btn'],
  filter:['筛选项','.glass-select-btn, .glass-select-trigger, :where(.search-toolbar, #search-sub-filters) .filter-pill, .cat-tabs-scroll .seg-btn','.glass-select-btn, .glass-select-trigger, :where(.search-toolbar, #search-sub-filters) .filter-pill, .cat-tabs-scroll .seg-btn'],
  nav:['导航按钮组','.dock-nav-group','.dock-pill-btn']
};
// Extra verified component instances. They do not grant insertion, content
// editing or layout control to these pages, or to detached error states.
const ownerSlot=id=>['products-list','cases-list','route-048-admin-cases-id-edit'].includes(id);
const ownerSelector='.aoto-owner > aoto-avatar[aria-hidden="true"][size="26"]';
const watched=new WeakSet();
function ownerDoc(d,href){
  return !!d&&d.URL===href&&!!d.querySelector('script[src="/visual-editor/aoto-avatar.js"]')&&
    !!d.defaultView?.customElements.get('aoto-avatar');
}
// An editor inside the case-list dialog is its own component instance, not
// another result row. For a non-matching or unloaded frame fail closed.
function editSlot(d){
  try{
    const opened=d.querySelectorAll('dialog.case-editor[open] > iframe');
    if(!opened.length)return null;
    if(opened.length!==1)return false;
    const f=opened[0],key=f.caseRow?.id,id='route-048-admin-cases-id-edit';
    if(!/^qa-figma-case-[123]$/.test(key)||!f.isConnected||f.hasAttribute('srcdoc')||
       typeof f.caseReturn!=='function')return false;
    const href=location.origin+'/gemini/'+id+'.html?caseId='+key;
    return f.src===href&&ownerDoc(f.contentDocument,href)?{frame:f,id}:false;
  }catch{return false}
}
function watchEditors(f){
  const d=f.contentDocument;
  if(watched.has(d)||!d.body)return;
  watched.add(d);
  const live=()=>identity(f)==='cases-list'&&f.contentDocument===d;
  const touch=()=>{if(live())update()};
  d.addEventListener('load',e=>{if(e.target.tagName==='IFRAME'&&e.target.closest('dialog.case-editor'))touch()},true);
  new MutationObserver(changes=>{
    if(changes.some(c=>[...c.addedNodes,...c.removedNodes].some(n=>n.matches?.('dialog.case-editor'))))touch();
  }).observe(d.body,{childList:true});
}
// The request and upload pages use the same visual dock, not the same search data.
// Only bind the read-only search area. A file selector is NOT a filter,
// and "clear filters" is NOT a return button.
const requestFormId='public-request-new', uploadFormId='route-022-admin-upload';
const uiForms=id=>id===requestFormId||id===uploadFormId;
const formDock='#fixed-dock-shell > .bottom-glass-dock';
const activeElementFilter=':not(:disabled,[aria-disabled="true"],[hidden],[inert])';
const dockInput=formDock+' .dock-search-wrap > #dock-search-input'+activeElementFilter;
const dockContainer=formDock+' .dock-search-wrap:has(> #dock-search-input'+activeElementFilter+')';
const formDockPart=[formDock,formDock+' > .dock-nav-pill'+activeElementFilter];
const listing='.filter-workbench';
const filterIds=prefix=>':is('+['category','product','app','format','visibility'].map(k=>'#gs-'+prefix+'-'+k+'[data-key="'+k+'"]').join(',')+')';
const wideChoices=listing+' '+filterIds('c')+' > .glass-select-trigger'+activeElementFilter;
const sheetChoices='#filter-sheet-backdrop.open '+filterIds('m')+' > .glass-select-trigger'+activeElementFilter;
const listingSearch=listing+' .search-input-wrap > :is(#c-kw,#m-c-kw)'+activeElementFilter;
const listingFilters=[wideChoices,sheetChoices,listing+' #btn-open-filter-sheet'+activeElementFilter].join(',');
const formStyles=new WeakMap();
// A direct upload can change its two empty-form selections without
// reloading. The original landing ticket is not a live selection.
function uploadWitness(doc,outer){
  const p=outer.searchParams,kind=p.get('uploadType'),method=p.get('uploadMode');
  const allowed=['scope','page','family','gemini','width','height','components','uploadType','uploadMode'];
  if(outer.hash||outer.username||outer.password||[...p.keys()].some(k=>!allowed.includes(k)||p.getAll(k).length!==1)||
     !['product','case','toolkit'].includes(kind)||!['single','package','ai','link','folder-link'].includes(method))return false;
  const guard=Object.getOwnPropertyDescriptor(doc.defaultView,'uploadExitGuard');
  const forms=doc.querySelectorAll('#upload-meta-form'),form=forms[0];
  if(!guard?.value||guard.writable||guard.configurable||!Object.isFrozen(guard.value)||
     forms.length!==1||!form?.isConnected||guard.value.form!==form)return false;
  const aligned=(key,name,val)=>{
    const fields=doc.querySelectorAll('#u-'+name);
    const pressed=form.querySelectorAll('button[data-upload-'+key+'][aria-pressed=true]:not([disabled])');
    return fields.length===1&&fields[0].form===form&&fields[0].type==='hidden'&&fields[0].name===name&&
       fields[0].value===val&&pressed.length===1&&pressed[0].getAttribute('data-upload-'+key)===val;
  };
  return aligned('port','packageType',kind)&&aligned('mode','uploadMode',method);
}
function formIdentity(f,id,u) {
  const doc=f.contentDocument, outer=new URL(location.href), params=outer.searchParams;
  const unique=(key,value)=>params.getAll(key).length===1&&params.get(key)===value;
  const admin=id===uploadFormId;
  if(outer.pathname!=='/visual-editor/'||!unique('page',id)||!unique('family',admin?'dam':'public')||
     !unique('scope','single')||!unique('gemini','latest')||u.hash||u.search||u.pathname!=='/gemini/'+id+'.html'||
     doc.URL!==u.href||f.src!==u.href||f.hasAttribute('srcdoc')||doc.querySelector('#j4-readback, #mr-local-owner-fixture'))return null;
  const eligible=['scope','page','family','gemini','width','height','components','q','source','searchFormat','searchSub','searchSort'];
  if(params.has('uploadType')||params.has('uploadMode')){
    if(!admin||!uploadWitness(doc,outer))return null;
    eligible.push('uploadType','uploadMode');
  }
  for(const [key,value] of params)if(!eligible.includes(key)||params.getAll(key).length!==1||
    value.length>512||/[\u0000-\u001f\u007f]/.test(value))return null;
  const matching=document.querySelectorAll('#pages button.page[data-id="'+id+'"]:not(:disabled,[aria-disabled=true])');
  if(matching.length!==1)return null;
  const one=selector=>doc.querySelectorAll(selector).length===1;
  if(!one(formDock)||!one(dockInput)||!one('#dock-search-input')||!one(formDock+' > button.dock-nav-pill'))return null;
  if(!admin){
    if(!one('#view-form form#request-form[action="/requests/new"][method="post"] #btn-submit-request[type="submit"]')||
       !one('#view-form #btn-back-toolkit[href="/toolkit"]')||!one('#view-form #btn-continue-search[href="/search"]')||
       !one('#request-form #f-title[name="title"]')||!one('#request-form #f-summary[name="summary"]')||
       !one(formDock+' > #dock-nav-btn')||!one('#request-verify')||
       !Object.isFrozen(doc.defaultView.requestVisitUI)||typeof doc.defaultView.requestVisitUI?.remember!=='function')return null;
  }else{
    if(!one('#app-frame #upload-meta-form:not([action]) #u-title[name="title"]')||
       !one('#upload-meta-form #u-registration')||!one('#upload-meta-form #u-kinds')||
       !one('#upload-meta-form #btn-cancel-upload[data-upload-path="/admin/documents"]')||
       !one('#btn-my-upload-records[data-upload-path="/admin/documents/my-records"]')||
       !one(listing)||!one(listing+' #c-kw')||!one(listing+' #m-c-kw')||
       !one('#filter-sheet-backdrop')||!one('#btn-open-filter-sheet'))return null;
  }
  return id;
}
// Only the paired PDF catalog record owns these two returns. The standalone
// detail mock, other records and the PDF toolbar are not component instances.
const readerId='public-toolkit-detail',readerCard='qa-ui-toolkit-pdf-material';
const readerBack=['#appFrame #detailView > .detail-top-bar > button.back-pill#btnBackToCatalog',
'.fixed-dock-shell > .bottom-glass-dock > button.dock-action-btn#dockActionBtn'];
// The unqualified tool reader can show a separate, synthetic list. It is
// never the pinned PDF instance: only the list's two facets may opt in.
const sampleListId='public-toolkit-detail-catalog';
const sampleListRoot='#appFrame > .app-content > main.main-shell > article#catalogView.catalog-card:not([hidden],[inert],[aria-hidden="true"])';
const sampleFields=['category','language'].map(k=>{
  const box='gs-filter-'+k,menu=box+'-choices';
  const field=sampleListRoot+' > .catalog-filters[role="region"] > .filter-field > div.glass-select#'+box+'[data-key="'+k+'"]';
  const button=field+' > button.glass-select-trigger[type="button"][aria-haspopup="listbox"][aria-controls="'+menu+'"]'+activeElementFilter;
  return {box,menu,button};
});
const sampleAnchors=sampleFields.map(f=>f.button).join(',');
const railSlot=id=>id==='public-search-result'||id==='public-profile';
const liveStyle=id=>id===centerStyleId||uiForms(id)||railSlot(id)||id===readerId||id===sampleListId||isWork(id);
function sampleListIdentity(f,u){
  const out=new URL(location.href),p=out.searchParams,d=f.contentDocument;
  const one=(key,value)=>p.getAll(key).length===1&&p.get(key)===value;
  if(out.pathname!=='/visual-editor/'||!one('scope','single')||!one('family','public')||
    !one('page',readerId)||!one('gemini','latest')||out.hash||
    u.href!==location.origin+'/gemini/'+readerId+'.html'||f.src!==u.href||d.URL!==u.href||
    f.ownerDocument!==document||f.hasAttribute('data-component-template')||d.defaultView!==f.contentWindow||
    typeof d.defaultView.bindToolkitPdf==='function'||d.querySelector('[data-toolkit-id],[data-toolkit-route],[data-file-asset-id],dialog[open]'))return null;
  const known=['scope','page','family','gemini','width','height','components'];
  for(const k of p.keys())if(!known.includes(k)||p.getAll(k).length!==1)return null;
  const slots=document.querySelectorAll('#pages button.page[data-id="'+readerId+'"]');
  const frames=canvas.querySelectorAll('.frame[data-id="'+readerId+'"] iframe');
  if(slots.length!==1||slots[0].matches(':disabled,[aria-disabled=true]')||frames.length!==1||frames[0]!==f)return null;
  for(const id of ['appFrame','catalogView','detailView','catalogList','filterSummary','btnResetFilters']){
    if(d.querySelectorAll('#'+id).length!==1)return null;
  }
  if(!d.querySelector('#appFrame > .app-content > main.main-shell > article#detailView.detail-card[hidden]')||
     !d.querySelector(sampleListRoot+' > #catalogList[role="list"]')||
     !d.querySelector(sampleListRoot+' > .catalog-filters > button#btnResetFilters[type="button"]'))return null;
  for(const {box,menu,button} of sampleFields){
    const buttons=d.querySelectorAll(button),choices=d.querySelectorAll('#'+menu);
    if(d.querySelectorAll('#'+box).length!==1||buttons.length!==1||choices.length!==1)return null;
    const trigger=buttons[0],list=choices[0],state=trigger.getAttribute('aria-expanded');
    if(!localReference(trigger,d)||!trigger.querySelector(':scope > span.glass-select-value')||
       trigger.nextElementSibling!==list||!list.matches('div.glass-select-menu[role="listbox"]')||
       !['true','false'].includes(state)||list.hidden!==(state==='false')||list.inert!==(state==='false')||
       !list.children.length||![...list.children].every(n=>n.matches('button.glass-select-option[type="button"][role="option"]:is([aria-selected="true"],[aria-selected="false"])')))return null;
  }
  return sampleListId;
}
function readerIdentity(f,u){
const out=new URL(location.href),p=out.searchParams,d=f.contentDocument;
const match=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
if(out.pathname!=='/visual-editor/'||!match('scope','single')||!match('page',readerId)||
!match('family','public')||!match('gemini','latest')||!match('toolkitCard',readerCard)||
u.href!==location.origin+'/gemini/'+readerId+'.html?boardToolkit='+readerCard||
d.URL!==u.href||f.src!==u.href||d.querySelector('#catalogView'))return null;
const keys=['scope','page','family','gemini','toolkitCard','width','height','components'];
for(const k of p.keys())if(!keys.includes(k)||p.getAll(k).length!==1)return null;
for(const id of ['public-toolkit',readerId]){
const slots=document.querySelectorAll('#pages button.page[data-id="'+id+'"]');
if(slots.length!==1||slots[0].matches(':disabled,[aria-disabled=true]'))return null;
}
const record=d.getElementById('detailView')?.dataset;
if(record?.toolkitId!==readerCard||record.toolkitRoute!=='/materials/'+readerCard||
record.fileAssetId!=='qa-ui-toolkit-pdf-file'||record.deliveryError!=='delivery_policy_blocked'||
!d.querySelector('#detailView #normalReaderPane[role=region]')||typeof d.defaultView.bindToolkitPdf!=='function')return null;
for(const id of ['detailView','btnBackToCatalog','dockActionBtn'])if(d.querySelectorAll('#'+id).length!==1)return null;
for(const selector of readerBack){
const btn=d.querySelector(selector);
if(!btn||btn.type!=='button'||btn.closest(':disabled,[aria-disabled=true],[hidden],[inert],[aria-hidden=true],.hidden')||
btn.textContent.trim()!=='返回资料中心')return null;
}
return readerId;
}
const watchedReaders=new WeakSet();
function watchReader(f){
const d=f.contentDocument;
if(watchedReaders.has(d))return;
watchedReaders.add(d);
let matched=identity(f);
const observer=new MutationObserver(()=>{
if(!f.isConnected||f.contentDocument!==d){observer.disconnect();return}
const live=identity(f);
if(live!==matched){matched=live;update()}
});
observer.observe(d.body,{childList:true,subtree:true,characterData:true,attributes:true,
attributeFilter:['id','class','role','hidden','disabled','type','inert','aria-disabled','aria-hidden',
 'data-toolkit-id','data-toolkit-route','data-file-asset-id','data-delivery-error',
 'style','data-key','open','aria-expanded','aria-controls','aria-haspopup','aria-selected']});
}
// List editors, relation pickers, row dialogs and global search have their
// own controls. Only the dedicated local query and the real facets are shared.
const tableControls={
  'products-list':{
    root:'main.main-container > section.filter-block > .filter-primary-row',
    query:' > .search-input-box > input.search-input#searchInput[type="text"]',
    group:' > #filterSelectsGroup.filter-selects',
    ids:['filterSeries','filterFrontStatus','filterCompleteness','filterDept'],
    node:key=>' > select.select-control#'+key+':not([multiple],[size])',
    action:'#btnResetFilters', modal:'#modalBackdrop.open,main.main-container[inert]'
  },
  'cases-list':{
    root:'main.main-shell > #view-list > section.filter-card > form#filter-form.filter-grid',
    query:' > .field-box > input.control-input#f-kw[type="text"]',
    group:'',
    ids:['gs-industry','gs-region','gs-status','gs-video','gs-missing'],
    node:key=>' > .field-box > .glass-select#'+key+' > button.glass-select-trigger[aria-haspopup="listbox"]',
    action:'#btn-filter-apply[type="submit"]', modal:'#modal-backdrop.open,dialog[open],#view-list[inert],#view-list[hidden]'
  }
};
const summaryPart=(id,k)=>id==='cases-list'&&k==='back';
const summaryButton='main.main-shell > #view-list[hidden] ~ section#view-subpage.subview-card:not([hidden],[inert]) > .subview-top > button#btn-back-to-list.back-pill[type="button"]'+activeElementFilter;
// Only an attested, live, list-opened work dialog. The same merge UI
// reached via a case editor belongs to that editor, not the list.
function caseDoorSelector(f){
  try{
    const d=f?.contentDocument;
    if(!d||identity(f)!=='cases-list'||!tableReady(f,'cases-list')||
       d.querySelector('#modal-backdrop.open')||d.querySelectorAll('dialog[open]').length!==1)return null;
    const box=d.querySelector('body > dialog[open]:modal');
    const k=box?.id==='case-merge'?'merge':box?.id==='case-ledger'?'ledger':null;
    if(!k||!localReference(box,d))return null;
    const path=k==='merge'?'/admin/cases/merge':'/admin/cases/import';
    const trigger=k==='merge'?'btn-merge-dup':'btn-sync-ledger';
    const first='button#'+trigger+'[type="button"][data-native-entry="'+path+'"]'+activeElementFilter;
    const sel='body > dialog#case-'+k+'[open]:modal[data-native-entry="'+path+'"] > header > button#'+
      k+'-back.btn[type="button"]'+activeElementFilter;
    for(const key of [trigger,'case-'+k,k+'-back',k+'-question'])if(d.querySelectorAll('#'+key).length!==1)return null;
    const btn=d.querySelector(sel);
    if(!localReference(btn,d)||!localReference(d.querySelector(first),d))return null;
    const proof=Object.getOwnPropertyDescriptor(btn,'isCurrentCaseReturn');
    return proof&&!proof.configurable&&!proof.writable&&typeof proof.value==='function'&&
      Object.isFrozen(proof.value)&&proof.value.call(btn)===true?sel:null;
  }catch{return null}
}
function summaryReady(f){
  try{
    if(!f||identity(f)!=='cases-list'||!tableReady(f,'cases-list'))return false;
    const d=f.contentDocument;
    if(!d||d.querySelector('#modal-backdrop.open'))return false;
    if(d.querySelector('dialog[open]'))return !!caseDoorSelector(f);
    const nodes=d.querySelectorAll(summaryButton),btn=nodes[0];
    if(nodes.length!==1||!localReference(btn,d)||!localReference(btn.querySelector(':scope > span:only-of-type'),d))return false;
    const proof=Object.getOwnPropertyDescriptor(btn,'isCurrentCaseSummary');
    return !!proof&&!proof.configurable&&!proof.writable&&typeof proof.value==='function'&&
      Object.isFrozen(proof.value)&&proof.value.call(btn)===true;
  }catch{return false}
}
const tablePart=(id,k)=>Object.hasOwn(tableControls,id)&&(k==='search'||k==='filter'||(k==='dropdown'&&id==='cases-list'));
const tableSelectors=id=>{
  const x=tableControls[id],facet=x.ids.map(key=>x.root+x.group+x.node(key)+activeElementFilter).join(',');
  return {search:[x.root+x.query+activeElementFilter],filter:[facet]};
};
function tableReady(f,id){
  try{
    const d=f.contentDocument,x=tableControls[id],p=new URL(location.href).searchParams;
    if(!d?.body||!x||f.src!==d.URL||d.URL!==location.origin+'/gemini/'+id+'.html')return false;
    const keys=['page','family','scope','gemini','components','width','height'];
    for(const k of p.keys())if(!keys.includes(k)||p.getAll(k).length!==1)return false;
    const single=(scope,selector)=>scope.querySelectorAll(selector).length===1;
    if(!single(document,'#pages button.page[data-id="'+id+'"]'+activeElementFilter)||
       !single(canvas,'.frame[data-id="'+id+'"]')||!single(d,x.root)||!single(d,x.root+x.query)||
       !single(d,x.root+' '+x.action)||!single(d,id==='products-list'?'#searchInput':'#f-kw'))return false;
    if(x.group&&!single(d,x.root+x.group))return false;
    return x.ids.every(key=>single(d,'#'+key)&&single(d,x.root+x.group+x.node(key)));
  }catch{return false}
}
// A case library displayed inside the product manager is not a product
// component instance. Neither the linked content nor its permission is inferred.
function nestedProductDialog(f,id){
  if(id!=='products-list')return false;
  try{
    const d=f?.contentDocument;
    return !d?.body||!!d.querySelector('dialog[open]');
  }catch{return true}
}
// Only the parent toolbar belongs to products. No child editor contents,
// query, or case data are used as product components.
const productReturn=(id,k)=>id==='products-list'&&k==='back';
const productReturnButton='dialog#product-case-library[open]:modal > .pc-toolbar > button#pc-library-back[type="button"]'+activeElementFilter;
const productOwners=new WeakMap();
const productVisits=new WeakMap();
function productReturnReady(f){
  try{
    const id='products-list';
    if(identity(f)!==id||!tableReady(f,id))return false;
    const d=f.contentDocument;
    const keys=['product-case-library','pc-library-back','pc-library-view','pc-library-status'];
    const nodes=keys.map(key=>d.getElementById(key));
    if(!nodes.every((node,i)=>node&&d.querySelectorAll('#'+keys[i]).length===1))return false;
    if(!productOwners.has(d))productOwners.set(d,nodes);
    if(!nodes.every((node,i)=>productOwners.get(d)[i]===node))return false;
    const [dialog,button,view,status]=nodes;
    if(!dialog.open||!dialog.matches(':modal')||d.querySelectorAll('dialog[open]').length!==1||
       d.querySelector(tableControls[id].modal)||status.textContent.trim()!==''||
       status.parentElement!==button.parentElement||view.parentElement!==dialog||
       d.querySelector(productReturnButton)!==button||!localReference(button,d))return false;
    const elem=view.firstElementChild;
    if(view.children.length!==1||!elem?.matches('iframe[src="/gemini/cases-list.html"]:not([srcdoc])')||
       !localReference(elem,d))return false;
    const room=elem.contentDocument,visit=elem.productCaseVisit,leave=elem.canGoBackToProducts;
    if(!room?.body||room.URL!==elem.src||room.defaultView?.frameElement!==elem||
       !room.documentElement.hasAttribute('data-aoto-browse-mode')||
       !Object.isFrozen(visit)||typeof visit?.current!=='function'||typeof leave!=='function')return false;
    const old=productVisits.get(elem);
    if(old&&(old.visit!==visit||old.room!==room||old.leave!==leave))return false;
    if(visit.current(room)!==true||leave.call(elem)!==true)return false;
    if(!old)productVisits.set(elem,{visit,room,leave});
    return true;
  }catch{return false}
}
function nestedBlocks(f,id,part){
  return nestedProductDialog(f,id)&&!(productReturn(id,part)&&productReturnReady(f));
}
function tableAvailable(f,id,k){
  if(!tablePart(id,k))return true;
  const d=f?.contentDocument;
  return !!d&&tableReady(f,id)&&!d.querySelector(tableControls[id].modal)&&!!d.querySelector(recordSlots[id][k][0]);
}
const watchedTables=new WeakSet();
function watchTable(f,id){
  const d=f.contentDocument;
  if(watchedTables.has(d)||!d?.body)return;
  watchedTables.add(d);
  const signature=()=>[id==='products-list'&&productReturnReady(f),id==='cases-list'&&(caseDoorSelector(f)||summaryReady(f)),tableReady(f,id),!!d.querySelector(tableControls[id].modal),nestedProductDialog(f,id),
    ...['search','filter'].map(k=>d.querySelectorAll(recordSlots[id][k][0]).length)].join(':');
  let last=signature();
  new MutationObserver(()=>{
    if(!f.isConnected||f.contentDocument!==d)return;
    const now=signature();
    if(last!==now){last=now;update()}
  }).observe(d.body,{childList:true,subtree:true,characterData:id==='cases-list',attributes:true,
    attributeFilter:['inert','disabled','aria-disabled','aria-hidden','hidden','open','class','id','type','aria-haspopup','multiple','size','data-op','data-case-id','data-focus-key','data-native-entry']});
}
// The three resource screens share the filter workbench, not its data.
// Distinguish the query from record metadata, pager, preview and dialog fields.
const workTables={
 'dam-library':['dam','#filter-workbench',['type','group']],
 'documents-list':['materials','#view-ledger',['category','status','module','format','dept']],
 'route-049-admin-documents-dashboard':['materials','#view-workbench',['category','status','format','docLang','product']]
};
// Extend only the query surfaces. Never project a control into an editor,
// an embedded case picker, the selected collection or an unverified report.
// The three audit chips filter this list; they are not status editors.
// Require the original key and button id; use neither translated labels nor position.
const nativeChips=['MissingAsset','Unpublished','Unlinked'].map(token=>
  '#filterCollapsible > .filter-chips-row > .chips-group > button#chip'+token+
  '.filter-chip[type="button"][data-quick="'+token[0].toLowerCase()+token.slice(1)+'"]');
const queryAreas={
  'materials-list':{
    family:'materials',
    root:'.app-shell > section#filterCard > .filter-primary-row',
    search:['#searchBox > input#searchInput.search-input[type="search"]'],
    filter:['moduleFilter','placementFilter'].map(k=>'#filterCollapsible .select-wrapper > select#'+k+'.filter-select').concat(nativeChips),
    block:'.app-shell[inert],.modal-backdrop.open,#material-leave:not([hidden])'
  },
  'route-044-admin-products-id-relations':{
    family:'products',
    root:'main.main-shell',
    search:['docs','cases'].map(k=>'.rel-workbench-grid > .rel-pane > .pool-filter-row > input#'+k+'-search-input.control-input[type="text"]'),
    filter:['docs','cases'].map(k=>'.rel-workbench-grid > .rel-pane > .pool-filter-row > #gs-'+k+'-cat.glass-select > button.glass-select-trigger[aria-haspopup="listbox"]'),
    block:'#detail-modal-backdrop.open'
  },
  'analytics-dashboard':{
    family:'analytics',
    root:'#app-frame .main-shell > details#ro18 > .ro18-stack > #ro18-filter[role="search"]',
    search:['.ro18-field > input#ro18-q[name="q"][type="text"]'],
    filter:['days','type'].map(k=>'fieldset.ro18-group > div > label > input[type="radio"][name="'+k+'"]'),
    block:'details#ro18:not([open]),#filter-sheet-backdrop.open'
  },
  'route-058-admin-real-review':{
    family:'review',
    root:'main#aoto-qa-058 > .filter-workbench > form.qa-filter-form[method="get"][action="/gemini/route-058-admin-real-review.html"]',
    search:['label > input[type="search"][maxlength="120"][name="q"]'],
    filter:['label > select[name="status"]'],
    block:'dialog[open]'
  }
};
// A picker is not the free-standing materials page: it is a read-only
// child of a verified case, with a real Close-to-list action. Give the
// original document the existing material style key, never the case key.
const pickerPage='materials-list';
const pickerBack='body > .app-shell > header.page-header > .header-left > button#btnBack.btn-back[type="button"][aria-label="返回案例管理"]'+activeElementFilter;
const pickerDocs=new WeakMap(),pickerHosts=new WeakMap();
function casePickerSlot(parent){
  try{
    if(identity(parent)!=='cases-list'||!tableReady(parent,'cases-list'))return null;
    const d=parent.contentDocument;
    const nodes=d.querySelectorAll('body > dialog.case-editor[open]:modal > iframe');
    if(nodes.length!==1||d.querySelectorAll('dialog[open]').length!==1||d.querySelector('#modal-backdrop.open'))return null;
    const frame=nodes[0],ticket=frame.casePicker;
    if(!ticket||!Object.isFrozen(ticket)||!/^qa-figma-case-[123]$/.test(ticket.id)||
       typeof ticket.current!=='function'||typeof ticket.close!=='function'||frame.hasAttribute('srcdoc')||
       frame.caseRow||frame.caseReturn||!localReference(frame,d))return null;
    const url=location.origin+'/gemini/materials-list.html?module=all&placement=all&relationCaseId='+ticket.id;
    const room=frame.contentDocument;
    if(frame.src!==url||room?.URL!==url||room.defaultView?.frameElement!==frame||!room.body||
       !room.querySelector('script[src="/visual-editor/bridge.js"]')||ticket.current()!==true)return null;
    const one=s=>room.querySelectorAll(s).length===1?room.querySelector(s):null;
    const banner=one('#case-picker-context'),back=one('#btnBack'),query=queryAreas[pickerPage];
    if(banner?.dataset.caseId!==ticket.id||!banner.contains(one('#case-picker-note'))||
       !one('#btnCreate')?.disabled||!one('#btnPreviewEdit')?.disabled||
       !back||back!==one(pickerBack)||!one(query.root))return null;
    const parts=[...query.search,...query.filter].map(p=>one(query.root+' '+p));
    const locks=[ticket,room,banner,back,...parts];
    if(parts.some(x=>!x))return null;
    let record=pickerDocs.get(frame);
    if(record&&!locks.every((x,i)=>record[i]===x))return null;
    if(!record)pickerDocs.set(frame,locks);
    return {frame,id:pickerPage,room};
  }catch{return null}
}
function pickerLive(parent){
  const slot=casePickerSlot(parent),room=slot?.room;
  if(!room||!room.documentElement.hasAttribute('data-aoto-browse-mode')||
     document.body.dataset.mode!=='browse'||queryBlocked(room,pickerPage)||room.querySelector('dialog[open]'))return null;
  return slot;
}
function observePicker(parent){
  const d=parent.contentDocument,slot=casePickerSlot(parent);
  const old=pickerHosts.get(parent);
  if(old&&(old.room!==slot?.room||old.frame!==slot?.frame)){
    const style=formStyles.get(old.frame);
    if(style?.ownerDocument===old.room){style.remove();formStyles.delete(old.frame)}
    // Duplicate/temporarily unavailable markup must disable the tool and
    // remove the style. Keep listening only to this exact, original document.
    if(!slot&&old.frame.isConnected&&old.frame.ownerDocument===d&&old.frame.contentDocument===old.room)return null;
    old.listener.disconnect();pickerHosts.delete(parent);
  }
  if(!slot||pickerHosts.has(parent))return slot;
  const {frame,room}=slot;
  const stamp=()=>!casePickerSlot(parent)?-1:+!!pickerLive(parent);
  let seen=stamp();
  const listener=new MutationObserver(()=>{
    if(!parent.isConnected||d!==parent.contentDocument||!frame.isConnected){listener.disconnect();return}
    const active=stamp();
    if(seen!==active){seen=active;update()}
  });
  listener.observe(room.documentElement,{subtree:true,attributes:true,childList:true,
    attributeFilter:['data-aoto-browse-mode','data-case-id','class','id','type','data-quick','open','inert','hidden','disabled','aria-disabled','aria-label']});
  listener.observe(frame,{attributes:true,attributeFilter:['src','srcdoc','disabled','hidden','aria-hidden','class','style','inert']});
  pickerHosts.set(parent,{frame,room,listener});
  return slot;
}
function pickerTargets(f,part){
  const empty={native:0,inserted:0,styles:0};
  try{
    if(!f||canvas.querySelectorAll('.frame.focused iframe').length!==1||!bound(pickerPage,part))return empty;
    const slot=pickerLive(f);
    if(!slot)return {...empty,parked:true};
    const d=slot.room,sel=recordSlots[pickerPage][part][0];
    const all=[...d.querySelectorAll(sel)],active=all.filter(x=>localReference(x,d));
    const label=part==='back'&&active.length===1&&active[0].querySelector(':scope > span:only-of-type');
    const iconOnly=part==='back'&&active.length===1&&!localReference(label,d)&&at('Prop').value==='fontSize';
    return {native:active.length,inserted:0,styles:iconOnly?0:active.length,hidden:all.length>0&&!active.length,iconOnly};
  }catch{return empty}
}
const scopedQuery=id=>Object.hasOwn(queryAreas,id);
// Four separate templates own their return buttons. A reused dock button
// pointing at a record on the results view is not a return-to-list action.
const returnViews={
  'materials-edit':['materials','#unsaved-modal.open'],
  'documents-detail':['materials','#action-modal-backdrop.open'],
  'route-059-admin-real-review-id':['review','dialog[open]'],
  'public-product-archive':['products','dialog[open]']
};
const returnSlot=id=>Object.hasOwn(returnViews,id);
const fieldArea='#app-frame #app-content > main.main-shell > section.filter-workbench';
const fieldHead='#app-frame .main-shell .page-header > .page-title-cluster > button#btn-header-back.back-pill';
const fieldBottom=formDock+' > button#dock-back-btn.dock-back-btn';
const accountDetail='#app-frame #app-scroll-container > main.main-shell > article#view-detail.detail-shell';
const verifyReview='#review-projection.stage-wrap[data-task="qa-hifi-review-in-progress"][data-state="in_review"]:not([hidden],[inert],[aria-hidden=true])';
const activeDetail=accountDetail+':not([hidden],.hidden,[inert],[aria-hidden="true"])';
const archiveHead='main.p-archive-notice > div.pan-container > nav.pan-top-nav > a.pan-back-link[href="/products?lang=zh"]';
const fieldFilters=side=>['access','group'].map(k=>(side?
   '#app-frame > #filter-sheet-backdrop.open:not([inert],[aria-hidden="true"]) ':fieldArea+' > form ')+
   '#gs-'+side+'filter-'+k+'.glass-select[data-key="'+k+'"] > button.glass-select-trigger[aria-haspopup="listbox"]'+activeElementFilter);
function returnSelectors(id){
  const ok=activeElementFilter;
  if(id==='materials-edit'){
    const query=fieldArea+' > form .search-input-wrap > input#f-kw.control-input[type="text"]'+ok+','+
      fieldArea+' > .mobile-filter-bar .search-input-wrap > input#m-kw.control-input[type="text"]'+ok;
    return {search:[query+','+dockContainer,query+','+dockInput],
            filter:[[...fieldFilters(''),...fieldFilters('m-')].join(',')],
            back:[fieldHead+ok+','+fieldBottom+ok]};
  }
  if(id==='public-product-archive')return {back:[archiveHead+ok]};
  const fromLedger=id==='documents-detail';
  const top=(fromLedger?
    activeDetail+' > .detail-top-bar > button.back-pill#btn-back-list':
    verifyReview+' > '+activeDetail+' > .detail-top-bar > a.back-pill#btn-back-queue[href="/admin/real-review"]')+ok;
  const bottom='#app-frame #app-scroll-container:has(> main.main-shell > article#view-detail:not([hidden],.hidden,[inert],[aria-hidden="true"])) > .bottom-dock-wrap > .bottom-glass-dock > button#dock-back-list:not([data-record])'+ok;
  return {back:[fromLedger?top+','+bottom:top]};
}
// This slot has exactly three local specimens. A URL is not evidence
// that the same specimen is still selected after using the page switcher.
const ledgerKeys=['recordId','id','documentId'];
function ledgerWitness(d,outer){
  const p=outer.searchParams,keys=ledgerKeys.filter(k=>p.has(k));
  if(!keys.length)return true;
  if(keys.length!==1||p.getAll(keys[0]).length!==1||outer.hash||outer.username||outer.password)return false;
  const key=p.get(keys[0]);
  if(!/^DOC-2026-(?:0405|0412|0418)$/.test(key))return false;
  const exact=(selector,tag)=>{
    const found=d.querySelectorAll(selector);
    return found.length===1&&(tag?found[0].textContent.trim().split(' · ')[0]:found[0].textContent.trim())===key;
  };
  return exact('#card-doc-id')&&exact('#crumb-doc-id')&&exact('#gs-current-label',true)&&
    exact('#gs-menu > button[role="option"][aria-selected=true][data-rec-idx] > span:first-child',true);
}
function returnIdentity(f,id,u){
 const d=f.contentDocument,out=new URL(location.href),p=out.searchParams;
 if(!d?.body||out.origin!==location.origin||out.pathname!=='/visual-editor/'||
   u.href!==location.origin+'/gemini/'+id+'.html'||d.URL!==u.href||f.src!==u.href||
   p.get('page')!==id||p.get('family')!==returnViews[id][0]||p.get('gemini')!=='latest'||p.get('scope')!=='single')return null;
 if(id==='documents-detail'&&!ledgerWitness(d,out))return null;
 for(const k of p.keys()){
   if(p.getAll(k).length!==1)return null;
   if(['page','scope','family','components','gemini','width','height'].includes(k))continue;
   if(id==='documents-detail'&&ledgerKeys.includes(k))continue;
   if(id==='public-product-archive'&&k==='lang'&&p.get(k)==='zh')continue;
   return null;
 }
 const only=(root,s)=>root.querySelectorAll(s).length===1;
 if(!only(document,'#pages button.page[data-id="'+id+'"]'+activeElementFilter)||
    !only(canvas,'.frame[data-id="'+id+'"]'))return null;
 const one=s=>only(d,s);
 if(id==='public-product-archive'){
   if(!one(archiveHead)||!one('main.p-archive-notice > div.pan-container')||
      !one('main.p-archive-notice h1.pan-title')||
      d.querySelector('main.p-archive-notice h1.pan-title')?.textContent.trim()!=='M系列')return null;
 }else if(id==='materials-edit'){
   const ids=['#btn-header-back','#dock-back-btn','#f-kw','#m-kw','#dock-search-input','#filter-sheet-backdrop','#unsaved-modal'];
   if(!ids.every(one)||!one(fieldArea)||!one(fieldHead)||!one(fieldBottom)||
      !one(fieldArea+' #f-kw')||!one(fieldArea+' #m-kw')||!one(formDock+' #dock-search-input'))return null;
   for(const k of ['access','group']){
     if(!one(fieldArea+' > form #gs-filter-'+k+'[data-key="'+k+'"]')||
        !one('#filter-sheet-backdrop #gs-m-filter-'+k+'[data-key="'+k+'"]'))return null;
   }
 }else if(id==='route-059-admin-real-review-id'){
   // A projected governance task is not the original standalone simulation
   // or the collaboration queue. Require the actual task and its own link.
   if(!one('#review-projection')||!one(verifyReview)||!one('[data-task="qa-hifi-review-in-progress"]')||
      !one('#review-unmatched[hidden]')||!one('#view-detail')||!one('#btn-back-queue')||
      !one(verifyReview+' > '+accountDetail+' #source-queue-badge')||
      !one(verifyReview+' > '+accountDetail+' > .detail-top-bar > a#btn-back-queue.back-pill[href="/admin/real-review"]')||
      d.querySelector('#view-queue'))return null;
 }else{
   if(!one(accountDetail)||!one('#view-detail')||!one('#btn-back-list')||
      !one(accountDetail+' > .detail-top-bar > button#btn-back-list')||!one('#view-list')||
      !one('#action-modal-backdrop')||!one('#app-scroll-container .bottom-dock-wrap button#dock-back-list'))return null;
 }
 return id;
}
function returnBlocked(d,id){
  return returnSlot(id)&&!!d.querySelector(returnViews[id][1]);
}
const isWork=id=>Object.hasOwn(workTables,id)||scopedQuery(id)||returnSlot(id);
// The synthetic ranking has one actual return. Neither the unverified
// range's reset nor the separate demonstration dock is a record return.
const rankReport='analytics-dashboard';
const rankRow='#app-frame .main-shell > details#ro18[open] > .ro18-stack'+
  ':has(> #ro18-report[hidden] #ro18-ranks button#ro18-drill[aria-controls="ro18-one"])'+
  ':has(> #ro18-missing[hidden]) > #ro18-one:not([hidden],[inert],[aria-hidden="true"])'+
  ' > .section-head:has(> h3#ro18-record[tabindex="-1"]) > button#ro18-back[type="button"]'+activeElementFilter;
const rankControls=new WeakMap();
function rankTarget(d){
  const keys=['ro18-report','ro18-drill','ro18-one','ro18-record','ro18-back','ro18-missing'];
  const controls=keys.map(key=>d.querySelectorAll('#'+key));
  if(controls.some(nodes=>nodes.length!==1))return false;
  const list=controls.map(nodes=>nodes[0]);
  if(!rankControls.has(d))rankControls.set(d,list);
  return list.every((node,i)=>rankControls.get(d)[i]===node)&&
    d.querySelector(rankRow)===list[4]&&localReference(list[4],d);
}
function querySlots(id){
  const a=queryAreas[id];
  const query=(k)=>a[k].map(s=>a.root+' '+s+activeElementFilter+
    (k==='filter'&&a.family==='analytics'?' + span':'')).join(',');
  return {search:[query('search')],filter:[query('filter')],...(id===rankReport?{back:[rankRow]}:id===pickerPage?{back:[pickerBack]}:{})};
}
const queueConditions=['','draft','submitted','in_review','returned','rejected','approved','published','withdrawn','archived'];
function queryIdentity(f,id,u){
  const a=queryAreas[id], d=f.contentDocument, base=location.origin+'/gemini/'+id+'.html';
  const out=new URL(location.href), p=out.searchParams;
  if(!d?.body||!out||out.origin!==location.origin||out.pathname!=='/visual-editor/'||p.get('scope')!=='single'||
    p.get('page')!==id||p.get('family')!==a.family||p.get('gemini')!=='latest'||
    !['scope','page','family','gemini'].every(k=>p.getAll(k).length===1)||
    [...p.keys()].some(k=>!['page','scope','family','components','gemini','width','height'].includes(k)||p.getAll(k).length!==1)||
    d.URL!==u.href||f.src!==base||u.href.split('?')[0]!==base||u.hash||f.casePicker)return null;
  // The queue is the sole surface which navigates its own frame after a GET.
  if(u.href!==base){
    const q=u.searchParams;
    if(a.family!=='review'||u.href.length>1500||!q.size||/%(?![0-9a-f]{2})/i.test(u.search)||
      [...q.keys()].some(k=>!['q','status'].includes(k)||q.getAll(k).length!==1)||
      !queueConditions.includes(q.get('status')||'')||(q.get('q')||'').length>120||
      /[\x00-\x1f\x7f\ufffd]/.test(q.get('q')||''))return null;
  }
  const one=(root,k)=>root.querySelectorAll(k).length===1;
  if(!one(document,'#pages button.page[data-id="'+id+'"]'+activeElementFilter)||!one(canvas,'.frame[data-id="'+id+'"]')||
     !one(d,a.root)||!a.search.every(k=>one(d,a.root+' '+k)))return null;
  if(a.family==='analytics'){
    const wanted=[['7','30','90'],['','product','case','material','asset']];
    if(!a.filter.every((k,i)=>{
      const fields=[...d.querySelectorAll(a.root+' '+k)];
      return fields.length===wanted[i].length&&fields.every((e,j)=>e.value===wanted[i][j]&&e.nextElementSibling?.tagName==='SPAN');
    }))return null;
  }else if(!a.filter.every(k=>one(d,a.root+' '+k)))return null;
  if(a.family==='review'){
    const field=d.querySelector(a.root+' '+a.filter[0]);
    if(!field||field.options.length!==queueConditions.length||
       [...field.options].some((o,i)=>o.value!==queueConditions[i]))return null;
  }
  return id;
}
function queryBlocked(d,id){
  return scopedQuery(id)&&!!d.querySelector(queryAreas[id].block);
}
const workRoot=id=>'#app-frame .app-content main.main-shell > '+workTables[id][1]+(id==='dam-library'?'.filter-workbench':' > section.filter-workbench');
const workButton=(side,name)=>'#gs-'+side+'-'+name+'.glass-select[data-key="'+name+'"] > button.glass-select-trigger[aria-haspopup="listbox"]';
function workSelectors(id){
  const root=workRoot(id), desk=root+' > form#desktop-filter-form', mini=root+' > form.mobile-filter-bar';
  const primary=desk+' .search-input-wrap > input.control-input#f-kw'+activeElementFilter;
  const phone=mini+' .search-input-wrap > input.control-input#m-kw'+activeElementFilter;
  const controls=workTables[id][2].flatMap(name=>[
    desk+' '+workButton('f',name)+activeElementFilter,
    '#app-frame > #filter-sheet-backdrop.open:not([inert],[aria-hidden=true]) '+workButton('m',name)+activeElementFilter
  ]);
  const back='.stage-wrap:has(> #app-frame #view-detail:not(.hidden,[hidden],[inert]))~#fixed-dock-shell > .bottom-glass-dock > #dock-back-btn.dock-back-btn'+activeElementFilter;
  const head='#app-frame #view-detail:not(.hidden,[hidden],[inert]) button.back-pill'+activeElementFilter;
  return {
    search:[[primary,phone,dockContainer].join(','),[primary,phone,dockInput].join(',')],
    filter:[controls.join(',')],
    ...(id==='dam-library'?{}:{back:[[head,back].join(',')]})
  };
}
function workIdentity(f,id,u){
 if(scopedQuery(id))return queryIdentity(f,id,u);
 if(returnSlot(id))return returnIdentity(f,id,u);
 const d=f.contentDocument,out=new URL(location.href),p=out.searchParams;
 if(!d?.body||out.pathname!=='/visual-editor/'||u.href!==location.origin+'/gemini/'+id+'.html'||
   d.URL!==u.href||f.src!==u.href||p.get('page')!==id||p.get('family')!==workTables[id][0]||
   p.get('gemini')!=='latest'||p.get('scope')!=='single')return null;
 const allowed=['page','scope','family','components','gemini','width','height'];
 for(const k of p.keys())if(!allowed.includes(k)||p.getAll(k).length!==1)return null;
 const single=(doc,s)=>doc.querySelectorAll(s).length===1;
 const one=q=>single(d,q), panel=workRoot(id);
 if(!single(document,'#pages button.page[data-id="'+id+'"]'+activeElementFilter)||
   !single(canvas,'.frame[data-id="'+id+'"]')||!one(panel)||!one(panel+' > form#desktop-filter-form')||
   !one(panel+' > form.mobile-filter-bar')||!one(panel+' #btn-open-filter-sheet')||
   !one('#app-frame > #filter-sheet-backdrop')||!one('#filter-sheet-backdrop')||
   !one('input#f-kw')||!one('input#m-kw')||!one('#dock-search-input')||!one(formDock)||
   !one(formDock+' #dock-search-input')||!one(formDock+' #dock-back-btn'))return null;
 if(id!=='dam-library'&&(!one('#view-detail')||!one('#view-detail button.back-pill')))return null;
 if(id==='dam-library'&&!one('#preview-sheet-backdrop'))return null;
 for(const name of workTables[id][2]){
   for(const side of ['f','m']){
    const area=side==='f'?panel+' #desktop-filter-form':'#filter-sheet-backdrop';
    const field='#gs-'+side+'-'+name;
    if(!one(field)||!one(area+' '+field+'.glass-select[data-key="'+name+'"]'))return null;
   }
 }
 return id;
}
// These two views own a real return button above their isolated child.
// Style the strip in the parent only; do not expose the form underneath.
const workDoor=new Map([
 ['route-049-admin-documents-dashboard',['workbench-ledger','work-ledger','work',true]],
 ['documents-list',['ledger-upload','ledger-upload','ledger',false]]
]);
const doorWitness=new WeakMap();
const doorSelected=(id,k)=>k==='back'&&workDoor.has(id);
function workDoorSlot(f,id){
 try{
  const pair=workDoor.get(id),d=f?.contentDocument;
  if(!pair||!d?.body||identity(f)!==id||document.body.dataset.mode!=='browse'||!d.documentElement.hasAttribute('data-aoto-browse-mode'))return null;
  const [modal,key,name,allowsList]=pair;
  const one=(doc,s)=>doc.querySelectorAll(s).length===1?doc.querySelector(s):null;
  const layer=one(d,'dialog[open]'),exit=d.defaultView.embeddedUploadExit;
  if(!layer||!layer.matches('body > dialog#'+modal+'[open]:modal')||!localReference(layer,d)||
      !exit||!Object.isFrozen(exit)||typeof exit.changed!=='function')return null;
  const button='dialog#'+modal+'[open]:modal > .ledger-strip > button#'+key+'-back[type="button"]'+activeElementFilter;
  const back=one(d,button),area=one(layer,':scope > #'+key+'-container'),warning=one(layer,':scope > #'+name+'-discard');
  if(!back||back!==one(d,'#'+key+'-back')||!localReference(back,d)||!area||!warning?.hidden)return null;
  const child=one(area,':scope > iframe');
  if(!child||!localReference(child,d)||child.hasAttribute('srcdoc'))return null;
  const destination=child.dataset[name+'Destination'];
  const list=allowsList&&destination==='documents-list';
  if(!list&&destination!==uploadFormId)return null;
  const url=location.origin+'/gemini/'+destination+'.html';
  const doc=child.contentDocument;
  if(child.src!==url||doc?.URL!==url||!doc.body||doc.defaultView?.frameElement!==child||
     doc.documentElement.dataset.v63!=='gemini'||!doc.documentElement.hasAttribute('data-aoto-browse-mode')||
     !one(doc,'script[src="/visual-editor/bridge.js"]'))return null;
  const source=one(d,'#'+name+'-open-'+(list?'ledger':'upload'));
  if(!source||source.disabled||source.dataset.nativeEntry!==(list?'/admin/documents':'/admin/documents/upload'))return null;
  const target=one(document,'#pages button.page[data-id="'+destination+'"]'+activeElementFilter);
  if(!target)return null;
  const form=list?one(doc,'#view-ledger #desktop-filter-form'):one(doc,'#upload-meta-form');
  const guard=list?doc.defaultView.embeddedUploadExit:doc.defaultView.uploadExitGuard;
  if(!guard||!Object.isFrozen(guard)||!form||
     (list?typeof guard.changed!=='function':guard.form!==form||typeof guard.canLeave!=='function'))return null;
  const registered=[doc,layer,exit,back,warning,area,source,target,guard,form],prior=doorWitness.get(child);
  if(prior&&!registered.every((node,i)=>prior[i]===node))return null;
  if(!prior)doorWitness.set(child,registered);
  return {button,doc,child};
 }catch{return null}
}
function workDoorVisible(f,id){
 const slot=workDoorSlot(f,id);
 return slot&&!slot.doc.querySelector('dialog[open],#filter-sheet-backdrop.open,#spotlight-sheet.open,.glass-select.open,[aria-haspopup="listbox"][aria-expanded="true"]')?slot:null;
}
function watchDoor(f,id,d){
 if(!workDoor.has(id))return;
 let observed=null,listener=null,last=false;
 const check=()=>{
  if(!f.isConnected||d!==f.contentDocument){listener?.disconnect();return}
  const next=workDoorSlot(f,id);
  if(next&&next.doc!==observed){
   listener?.disconnect();
   observed=next.doc;
   listener=new MutationObserver(check);
   listener.observe(observed.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','id','data-aoto-browse-mode','open','aria-expanded']});
  }
  if(observed&&!next&&!d.querySelector('dialog[open] iframe')){listener.disconnect();observed=null}
  const live=!!workDoorVisible(f,id);
  if(last!==live){last=live;update()}
 };
 d.addEventListener('load',event=>{if(event.target.tagName==='IFRAME')check()},true);
 new MutationObserver(check).observe(d.body,{childList:true,subtree:true,attributes:true,
   attributeFilter:['aria-hidden','hidden','open','inert','disabled','aria-disabled','data-native-entry','src','srcdoc','data-work-destination','data-ledger-destination','id','type','class']});
 check();
}
// The queue may open one read-only, attested task. It has the detail
// page's component identity, never the search controls beneath the modal.
const reviewParent='route-058-admin-real-review';
const reviewPage='route-059-admin-real-review-id';
const reviewReturn=verifyReview+' > '+activeDetail+' > .detail-top-bar > button.back-pill#btn-back-queue[type="button"]'+activeElementFilter;
const reviewWitness=new WeakMap(),reviewHosts=new WeakMap();
function reviewSlot(parent){
  try{
    if(identity(parent)!==reviewParent||document.body.dataset.mode!=='browse')return null;
    const d=parent.contentDocument;
    const only=(scope,sel)=>{const list=scope.querySelectorAll(sel);return list.length===1?list[0]:null};
    const box=only(d,'dialog[open]'),frame=only(d,'#review-current-frame');
    if(!box?.matches('body > dialog#review-detail-panel[open]:modal')||only(d,'#review-detail-panel')!==box||
       !frame?.matches('iframe:not([srcdoc])')||frame.parentNode!==box||only(box,'iframe')!==frame||
       !localReference(frame,d)||frame.src!==location.origin+'/gemini/'+reviewPage+'.html')return null;
    const proof=Object.getOwnPropertyDescriptor(frame,'governanceVisit');
    const ticket=proof?.value,room=frame.contentDocument;
    if(!ticket||proof.configurable||proof.writable||!Object.isFrozen(ticket)||!room?.body||
       typeof ticket.current!=='function'||ticket.current(room)!==true||room.URL!==frame.src||
       !room.documentElement.matches('[data-aoto-browse-mode]:not([data-ui-dirty],[data-layout-editor])')||
       room.querySelector('dialog[open],#review-projection :is(form,a[href],input,select,textarea,[download])'))return null;
    const root=only(room,verifyReview),button=only(room,reviewReturn);
    const opener=only(d,'#review-current-open'),badge=only(room,'#source-queue-badge');
    if(!root||only(room,'#review-projection')!==root||only(room,'[data-task]')!==root||
       !only(room,'#review-unmatched[hidden]')||!localReference(button,room)||
       only(room,'#btn-back-queue')!==button||only(root,'button')!==button||
       !opener?.matches('button[type="button"][aria-haspopup="dialog"]'+activeElementFilter)||
       !opener.closest('tr[data-canvas-task="qa-hifi-review-in-progress"][data-status="in_review"]')||
       only(root,'#detail-title')?.textContent.trim()!=='合成审核任务 · 审核中'||
       only(root,'#crumb-record')?.textContent.trim()!=='qa-hifi-review-in-progress'||
       !root.contains(badge)||badge?.textContent.trim()!=='in_review · 第 1 版')return null;
    const fields=[parent,d,box,opener,room,root,button,badge,ticket],prior=reviewWitness.get(frame);
    if(prior&&!prior.every((x,i)=>x===fields[i]))return null;
    if(!prior)reviewWitness.set(frame,fields);
    return {frame,id:reviewPage,room,linked:true};
  }catch{return null}
}
function observeReview(parent){
  const d=parent.contentDocument,slot=reviewSlot(parent),old=reviewHosts.get(parent);
  if(old&&(old.room!==slot?.room||old.frame!==slot?.frame)){
    const tag=formStyles.get(old.frame);
    if(tag?.ownerDocument===old.room){tag.remove();formStyles.delete(old.frame)}
    if(!slot&&old.frame.isConnected&&old.frame.ownerDocument===d&&old.frame.contentDocument===old.room)return null;
    old.listener.disconnect();reviewHosts.delete(parent);
  }
  if(!slot||old?.frame===slot.frame)return slot;
  const {frame,room}=slot;
  let last=true;
  const listener=new MutationObserver(()=>{
    if(!parent.isConnected||d!==parent.contentDocument||!frame.isConnected){listener.disconnect();return}
    const ok=!!reviewSlot(parent);
    if(last!==ok){last=ok;update()}
  });
  listener.observe(room.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,
    attributeFilter:['data-aoto-browse-mode','data-layout-editor','data-ui-dirty','data-task','data-state','class','id','type','open','hidden','inert','style','aria-disabled','disabled','aria-hidden']});
  listener.observe(frame,{attributes:true,attributeFilter:['src','srcdoc','id','hidden','aria-hidden','class','style','inert']});
  reviewHosts.set(parent,{frame,room,listener});
  return slot;
}
function workAvailable(f,id,k){
 if(id===reviewPage&&identity(f)===reviewParent)return k==='back'&&!!reviewSlot(f);
 if(!isWork(id))return true;
 if(doorSelected(id,k)&&f?.contentDocument?.querySelector('dialog[open]'))return !!workDoorVisible(f,id);
 if(id===pickerPage&&identity(f)==='cases-list'){
   const d=pickerLive(f)?.room;
   return !!d&&bound(id,k)&&!!d.querySelector(recordSlots[id][k][0]);
 }
 if(id===pickerPage&&k==='back')return false;
 const d=f?.contentDocument;
 if(!d||identity(f)!==id||!bound(id,k)||queryBlocked(d,id)||returnBlocked(d,id)||d.querySelector('dialog[open],#preview-sheet-backdrop.open'))return false;
 const detail=d.querySelector('#view-detail:not(.hidden,[hidden],[inert])');
 const inFilter=k==='filter'||k==='dropdown';
 if(id===rankReport&&k==='back')return rankTarget(d);
 if(inFilter&&detail)return false;
 if(!inFilter&&d.querySelector('#filter-sheet-backdrop.open'))return false;
 return !!d.querySelector(recordSlots[id][k][0]);
}
const workSeen=new WeakSet();
function watchWork(f,id){
 const d=f.contentDocument;
 if(workSeen.has(d)||!d.body)return;
 workSeen.add(d);
 watchDoor(f,id,d);
 const marker=()=>[identity(f)===id,queryBlocked(d,id),returnBlocked(d,id),!!d.querySelector('dialog[open],#preview-sheet-backdrop.open'),
   !!d.querySelector('#filter-sheet-backdrop.open'),!!d.querySelector('#view-detail:not(.hidden,[hidden],[inert])'),
   id===rankReport&&rankTarget(d),id===reviewParent&&!!reviewSlot(f),
   ...Object.values(recordSlots[id]).map(([q])=>d.querySelectorAll(q).length)].join(':');
 let last=marker();
 new MutationObserver(()=>{
   if(!f.isConnected||f.contentDocument!==d)return;
   const next=marker();if(next!==last){last=next;update()}
 }).observe(id===reviewParent?d.documentElement:d.body,{
   subtree:true,attributes:true,childList:true,characterData:id===reviewParent,
   attributeFilter:['id','data-key','data-quick','type','class','inert','open','disabled','aria-disabled','aria-hidden','hidden','aria-haspopup','data-record','href','data-state','data-task',
      ...(id===reviewParent?['data-ui-dirty','data-layout-editor','data-canvas-task','data-status','data-title','src','srcdoc','style']:[])]});
}
const editorPage='route-048-admin-cases-id-edit';
const editorBar=(id,key)=>id===editorPage&&(key==='back'||key==='search');
const editDock='#fixed-dock-shell.fixed-dock-shell > .bottom-glass-dock[role="region"]';
// Only the live editor opened by its matching case row has a return action.
// The stand-alone demonstration deliberately has no such link.
function boundEditor(f){
  try{
    const d=f?.contentDocument;
    return !!d?.body&&f.isConnected&&!f.inert&&f.parentElement?.matches('dialog.case-editor[open]')&&
           typeof f.mayKeepCase==='function'&&f.mayKeepCase(d)===true&&
           d.querySelectorAll('#fixed-dock-shell').length===1&&d.querySelectorAll(editDock).length===1;
  }catch{return false}
}
// #23 also hosts the independent center. It consumes only the approved
// material card. Never reuse the toolkit's per-page values or insertion rights.
const centerStyleId='public-resource-center';
const centerCard='#view-directory #results-mount > .group-section:only-child > .materials-list > '+
 'article.mat-card[data-glass-material="center"][data-material-id="qa-ui-toolkit-pdf-material"]:only-child';
const centerLabel=centerCard+' > .mat-card-body > .mat-card-top > button#entry-qa-ui-toolkit-pdf-material.entry-title-btn'+activeElementFilter;
const recordSlots={
 [centerStyleId]:{card:[centerCard,centerLabel]},
  ...Object.fromEntries(Object.keys(workTables).map(id=>[id,workSelectors(id)])),
  ...Object.fromEntries(Object.keys(queryAreas).map(id=>[id,querySlots(id)])),
  ...Object.fromEntries(Object.keys(returnViews).map(id=>[id,returnSelectors(id)])),
[readerId]:{back:[readerBack.map(s=>s+activeElementFilter).join(',')]},
[sampleListId]:{filter:[sampleAnchors,':is('+sampleAnchors+') > span.glass-select-value'],dropdown:[sampleAnchors]},
  [requestFormId]:{
    search:[dockContainer,dockInput], dock:formDockPart,
    back:['#view-form #btn-back-toolkit[href="/toolkit"]'+activeElementFilter]
  },
  [uploadFormId]:{
    search:[dockContainer+','+listingSearch,dockInput+','+listingSearch],
    filter:[listingFilters], dock:formDockPart,
    queryPanel:[listing,listingSearch+','+listingFilters]
  },
  'products-list':{...tableSelectors('products-list'),avatar:[ownerSelector],back:[productReturnButton]},
  'cases-list':{...tableSelectors('cases-list'),avatar:[ownerSelector],back:[summaryButton]},
  'route-048-admin-cases-id-edit':{
    avatar:[ownerSelector],
    back:[editDock+' > button#dock-back-btn.dock-back-btn[type="button"][onclick="handleDockBack()"]'+activeElementFilter],
    search:[editDock+' > .dock-search-wrap:has(> input#dock-search-input.dock-search-input'+activeElementFilter+')',
            editDock+' > .dock-search-wrap > input#dock-search-input.dock-search-input'+activeElementFilter]
  },
  'public-case-detail':{
    search:['#fixed-dock-shell .dock-search-wrap:has(#dock-search-input:not(:disabled))','#fixed-dock-shell #dock-search-input:not(:disabled)'],
    back:[':is(#view-detail .back-pill, #fixed-dock-shell #dock-back-btn)[data-case-back]:not(:disabled):not([hidden])']
  },
  'public-search-result':{
    back:['#detail-view .detail-nav-bar :is(#backToSearchBtn,#backToCenterBtn):not(:disabled):not([hidden]):not(.hidden)']
  },
  'public-profile':{
    back:['#mr-record-list[role="tabpanel"] > article.mr-record-card[data-record-id][data-record-type] > '+
      '.mr-details-panel:not([hidden]):has(> dl.mr-details-data > .mr-kv[data-record-field][data-active="true"]) > '+
      '.mr-details-foot:not([hidden]) > button.mr-btn[type="button"][data-record-back]'+activeElementFilter],
    search:['#mr-global-search-form .mr-search-box','#mr-global-search-form #mr-global-search-input'],
    filter:['#mr-quick-filters .mr-filter-chip:not(:disabled):not([aria-disabled=true])']
  }
};
// A menu is a linked component, not a replacement for its filter trigger.
// Every reference is anchored to a verified, enabled button. Native select,
// autocomplete, popup actions, pagination and owner/edit menus are excluded.
const dropLinks=new Map();
dropLinks.set(sampleListId,sampleAnchors);
for(const id of [...Object.keys(workTables),'route-044-admin-products-id-relations','cases-list']){
  const [triggers]=recordSlots[id].filter;
  recordSlots[id].dropdown=[triggers];
  dropLinks.set(id,triggers);
}
dropLinks.set('public-toolkit',['business','category','industry','fileType','caseId'].map(key=>
  '#view-directory:not(.hidden,[hidden],[inert]) #four-filters-bar > .glass-select-wrap > button#tk-choice-'+key+
  '.glass-select-btn[data-tk-key="'+key+'"][aria-controls="tk-options-'+key+'"][aria-haspopup="listbox"]'+activeElementFilter
).join(','));
dropLinks.set('public-cases',['app','sub','city','country','product','yearFrom','yearTo'].flatMap(key=>
  [['#view-catalog:not(.hidden,[hidden],[inert])','f'],['dialog#filter-sheet-backdrop.open[open]:not([hidden],[inert])','m']].map(([root,side])=>
    root+' .glass-select#gs-'+side+'-'+key+'[data-key="'+key+'"] > button.glass-select-trigger[aria-haspopup="listbox"]'+activeElementFilter
  )
).join(','));
// Upload uses one popup adapter for both metadata and read-only refinements.
// Only the five pre-existing refinement ids on each surface are references.
// Never bind u-files, u-productId, u-kinds, raw select or the submission form.
const readRefinements=['category','product','app','format','visibility'].flatMap(key=>['c','m'].map(side=>{
 const group=side+'-'+key;
 const root=side==='c'?listing:'dialog#filter-sheet-backdrop.open[open]';
 const box='#gs-'+group+'.glass-select[data-key="'+key+'"]';
 const button='u-read-'+group+'-pick',options='u-read-'+group+'-options';
 const trigger='button#'+button+'.glass-select-trigger[type="button"][aria-controls="'+options+'"][aria-haspopup="listbox"]';
 return {box,button,options,trigger,link:root+' '+box+' > '+trigger+activeElementFilter};
}));
const readAnchors=readRefinements.map(row=>row.link).join(',');
recordSlots[uploadFormId].dropdown=[readAnchors];
dropLinks.set(uploadFormId,readAnchors);
function validReadRefinements(d){
 // Refuse a duplicate id or reassigned list, including a hidden second copy.
 const one=q=>{const nodes=d.querySelectorAll(q);return nodes.length===1?nodes[0]:null;};
 return readRefinements.every(({box,button,options})=>{
  const group=one(box),btn=one('#'+button),list=one('#'+options);
  return !!group&&!!btn&&!!list&&btn.parentElement===group&&
    btn.getAttribute('aria-controls')===options&&btn.getAttribute('aria-haspopup')==='listbox'&&
    list.getAttribute('role')==='listbox'&&list.parentElement===btn.nextElementSibling&&
    list.parentElement?.parentElement===group&&list.parentElement.matches('.glass-select-menu.u-opt-menu');
 });
}
// Field refinements and the editable category in the material form are
// rendered by the same component. Only permission/group on the list and
// its mobile drawer are references. Keep native editing rights untouched.
const fieldPage='materials-edit';
const fieldMenus=['','m-'].flatMap(side=>fieldFilters(side).map((anchor,index)=>{
 const key=['access','group'][index],slot='gs-'+side+'filter-'+key,target=slot+'-options';
 return {key,slot,target,anchor:anchor+'[type="button"][aria-controls="'+target+'"]'};
}));
const fieldLinks=fieldMenus.map(row=>row.anchor).join(',');
recordSlots[fieldPage].dropdown=[fieldLinks];
dropLinks.set(fieldPage,fieldLinks);
function validFieldMenus(d){
 const one=q=>{const nodes=d.querySelectorAll(q);return nodes.length===1?nodes[0]:null};
 return fieldMenus.every(({slot,key,target})=>{
   const box=one('#'+slot),button=one('button[aria-controls="'+target+'"]'),list=one('#'+target);
   return !!box&&!!button&&!!list&&box.dataset.key===key&&box.classList.contains('glass-select')&&
     button.parentElement===box&&button.nextElementSibling===list&&list.parentElement===box&&
     button.matches('button.glass-select-trigger[type="button"][aria-haspopup="listbox"]')&&
     list.matches('.glass-select-menu[role="listbox"]')&&button.getAttribute('aria-controls')===list.id;
 });
}
function dropRefs(id){
  const base=dropLinks.get(id);
  if(!base)return null;
  const anchor=':is('+base+')';
 if(id===uploadFormId){
  // These options are plain button text inside a dedicated list, without
  // the icon/label spans of the seven original pages.
  const menu=anchor+'[aria-expanded="true"] + .glass-select-menu.u-opt-menu:not([hidden],[inert],[aria-hidden="true"])';
  const option=menu+' > div[role="listbox"][id^="u-read-"] > button.glass-select-option[type="button"][role="option"]'+
    ':is([aria-selected="true"],[aria-selected="false"])'+activeElementFilter;
  return {anchor,menu,option,label:''};
 }
  const menu=anchor+'[aria-expanded="true"] + .glass-select-menu[role="listbox"]:not([hidden],[inert],[aria-hidden="true"])';
  const option=menu+' > button.'+(id==='public-toolkit'?'glass-select-opt':'glass-select-option')+
    '[type="button"][role="option"]:is([aria-selected="true"],[aria-selected="false"])'+activeElementFilter;
  return {anchor,menu,option,label:id===sampleListId?'':' > span:first-child:not([aria-hidden="true"])'};
}
function dropCSS(ref,patch){
  const shell={},type={};
  if(patch.backgroundColor)shell.backgroundColor=patch.backgroundColor;
  if(patch.borderRadius)shell.borderRadius=Math.min(22,parseFloat(patch.borderRadius))+'px';
  if(patch.fontSize){
    type.fontSize=Math.max(10,Math.min(18,parseFloat(patch.fontSize)))+'px';
    type.lineHeight='1.2';type.minInlineSize='0';
    type.whiteSpace='normal';type.overflowWrap='anywhere';
  }
  let css=style(ref.menu,shell)+style(ref.option+ref.label,type);
  // Preserve the page's checkmark, selection, focus and hover contrast.
  if(patch.color)css+=style(ref.option+':not([aria-selected="true"],.is-selected,:focus-visible,:hover)'+ref.label,{color:patch.color});
  return css;
}
// Only the case directory's verified mobile filter dialog owns these
// triggers. A sharing panel, a second dialog or a stale hidden sheet cannot.
function dropSurface(d,id){
  if(d.querySelector('#view-detail:not(.hidden,[hidden]),#dir-drawer-backdrop.open,#modal-backdrop.open,[data-share-dialog][open]'))return null;
  const panes=d.querySelectorAll('dialog[open]');
  if(!panes.length)return d;
  if(id!=='public-cases'||panes.length!==1)return null;
  const panel=panes[0];
  if(!panel.matches('dialog#filter-sheet-backdrop.filter-sheet-backdrop.open[open][role="dialog"][aria-modal="true"]:not([hidden],[inert],[aria-hidden="true"])')||
     d.querySelectorAll('#filter-sheet-backdrop').length!==1||
     !d.querySelector('#view-catalog:not(.hidden,[hidden],[inert]) #btn-open-filter-sheet[aria-expanded="true"][aria-controls="filter-sheet-backdrop"]')||
     !panel.querySelector('#btn-close-filter-sheet'))return null;
  return panel;
}
function dropAvailable(f,id){
  const refs=dropRefs(id),d=f?.contentDocument;
  if(!refs||!d?.body||identity(f)!==id)return false;
  // Avoid authoring against an aliased, hidden or nested view.
  if(f.ownerDocument!==document||!f.closest('.frame')||f.getAttribute('srcdoc')!==null)return false;
  if(id===uploadFormId)return !d.querySelector('dialog[open]:not(#filter-sheet-backdrop)')&&validReadRefinements(d)&&!!d.querySelector(refs.anchor);
  if(id===fieldPage&&!validFieldMenus(d))return false;
  if(id==='public-toolkit'&&!toolkitDropSurface(d))return false;
 if(isWork(id))return workAvailable(f,id,'dropdown');
  if(id==='cases-list')return tableAvailable(f,id,'dropdown');
  return !!dropSurface(d,id)?.querySelector(refs.anchor);
}
const seenDrops=new WeakSet();
function watchDrops(f,id){
  if(!['public-toolkit','public-cases',uploadFormId,fieldPage].includes(id))return;
  const d=f.contentDocument;
  if(!d?.body||seenDrops.has(d))return;
  seenDrops.add(d);
  const stamp=()=>[dropAvailable(f,id),d.querySelectorAll(dropRefs(id).anchor).length].join(':');
  let value=stamp(),check=0;
  function sync(){
    if(!f.isConnected||f.contentDocument!==d)return;
    const current=stamp();
    if(value===current)return;
    value=current;
    if(at('Part').value==='dropdown')update();
  }
  new MutationObserver(()=>{
    sync();
    // This host confirms the catalog URL just after a trusted input event.
    // Recheck the same document once after that commit, never poll or write a URL.
    if(id==='public-toolkit'&&!check&&f.isConnected&&f.contentDocument===d)
      check=setTimeout(()=>requestAnimationFrame(()=>{check=0;sync()}),0);
  }).observe(d.body,{subtree:true,childList:true,attributes:true,attributeFilter:['id','data-key','data-tk-key','data-choice-value','role','aria-controls','aria-haspopup','aria-expanded','aria-selected','aria-hidden','aria-disabled','aria-modal','class','disabled','open','inert','hidden']});
}
// Source and fallback are deliberately different. The original toolkit
// link is independent: never promote a newly inserted look-alike button.
const requestPairObserved=new WeakSet();
function requestBackSelector(f){
  const original=recordSlots[requestFormId].back[0];
  try{
    const d=f.contentDocument,gate=Object.getOwnPropertyDescriptor(f,'requestReturnBound');
    if(!gate||gate.writable||gate.configurable||!Object.isFrozen(gate.value)||
       typeof gate.value?.matches!=='function')return original;
    const upper='#view-form .nav-entry-group > button#rq-origin.back-pill';
    const lower=formDock+' > button#dock-back-btn.dock-back-btn';
    const a=d.querySelector(upper),b=d.querySelector(lower);
    const dest=a?.getAttribute('data-rq-return');
    if(!['public-profile','public-home','public-search','public-toolkit'].includes(dest)||b?.getAttribute('data-rq-return')!==dest||
       !localReference(a,d)||!localReference(b,d)||gate.value.matches(d,a,b)!==true)return original;
    const live='[data-rq-return="'+dest+'"]'+activeElementFilter;
    return [original,upper+live,lower+live].join(',');
  }catch{return original}
}
function boundRules(f,id,part){
  if(id===reviewPage&&part==='back'&&(f?.id==='review-current-frame'||identity(f)===reviewParent))return [reviewReturn];
  if(summaryPart(id,part))return [caseDoorSelector(f)||summaryButton];
  return id===requestFormId&&part==='back'?[requestBackSelector(f)]:recordSlots[id][part];
}
// A source can bind after iframe load, or the form can resume after an
// in-page preview. Re-check presence, never read input values or draft data.
function watchRequestPair(f){
  const d=f.contentDocument;
  if(!d?.body||requestPairObserved.has(d))return;
  requestPairObserved.add(d);
  let last=requestBackSelector(f);
  const observer=new MutationObserver(()=>{
    if(!f.isConnected||f.contentDocument!==d){observer.disconnect();return}
    const now=requestBackSelector(f);
    if(now!==last){last=now;update()}
  });
  observer.observe(d.body,{subtree:true,childList:true,attributes:true,
    attributeFilter:['id','class','data-rq-return','aria-disabled','aria-hidden','disabled','hidden','inert','style']});
}
const restricted=id=>Object.hasOwn(recordSlots,id);
const bound=(id,part)=>part==='dropdown'?(id==='master'||dropLinks.has(id)):restricted(id)?Object.hasOwn(recordSlots[id],part):part!=='avatar'||id==='master';
const lib=createLibrary();
for(const id in parts)lib.define(id,{});
let layouts={},previous=null;
const defaults=snapshot();
function snapshot(){return {library:lib.snapshot(),layouts:structuredClone(layouts)}}
function restore(data){
  if(!data?.layouts || typeof data.layouts!=='object'||Array.isArray(data.layouts))throw Error('Invalid layout');
  lib.restore(data.library);for(const id in parts)if(!lib.resolve(id,"master"))lib.define(id,{});
  layouts=data.layouts;
}
const box=document.createElement('details');
box.id='projectControls';
box.innerHTML=`<summary>组件样式与布局</summary>
<div class="pc-fields">
<small>本机样式 · 只同步已有组件，保留各页内容和操作</small>
<label>组件<select id="pcPart"><option value="search">搜索栏</option><option value="card">资料卡片</option><option value="back">返回按钮</option><option value="filter">筛选项</option><option value="nav">导航按钮组</option><option value="avatar">维护人头像</option></select></label>
<label>范围<select id="pcScope"><option value="master">所有引用页</option><option value="instance">仅当前页</option></select></label>
<label>属性<select id="pcProp"><option value="fontSize">字号</option><option value="borderRadius">圆角</option><option value="color">文字颜色</option><option value="backgroundColor">背景色</option></select></label>
<label>数值<input id="pcVal" aria-label="样式数值" type="number" min="10" max="80" value="15"></label>
<button id="pcApply">应用样式</button>
<details><summary>自动布局</summary>
<small>适用于搜索栏与导航按钮组</small>
<label>方向<select id="pcDir"><option value="row">横排</option><option value="column">竖排</option></select></label>
<label>宽度<select id="pcWidth"><option value="fill">填充</option><option value="hug">适应内容</option><option value="fixed">固定</option></select></label>
<label hidden>固定宽度<input id="pcFixed" type="number" min="1" max="4096" value="280"></label>
<label>间距<input id="pcGap" type="number" min="0" max="80" value="8"></label>
<label>内距<input id="pcPad" type="number" min="0" max="80" value="6"></label>
<label>对齐<select id="pcAlign"><option value="center">居中</option><option value="start">起点</option><option value="end">终点</option><option value="stretch">拉伸</option></select></label>
<label>换行<input id="pcWrap" type="checkbox"></label>
<button id="pcLayout">应用布局</button></details>
<button id="pcReset">恢复当前范围默认值</button>
<button id="pcUndo" disabled aria-describedby="pcUndoHelp">撤销上次修改</button>
<small id="pcUndoHelp" aria-live="polite">当前会话没有可撤销的修改，已保存样式不受影响。</small>
<small id="pcReadback" role="status" hidden></small>
<button id="pcVerifyLocal" type="button" aria-describedby="pcReadback" hidden>重新核对本机设置</button>
<small role="status" id="pcStatus"></small></div>`;
const sheet=document.createElement('style');
sheet.textContent=`#projectControls{font:13px system-ui;margin:8px 0;background:#f4f7fc;border:1px solid #dce4f2;border-radius:10px;color:#253449}
#projectControls summary{font-weight:600;padding:10px;cursor:pointer;color:#2552b4}
#projectControls .pc-fields{padding:0 10px 10px}
#projectControls label:not([hidden]){display:flex;align-items:center;justify-content:space-between;margin:6px 0}
#projectControls :is(input,select,button){background:white;border:1px solid #ccd6e7;border-radius:6px;height:30px;padding:3px 6px;color:inherit;font:12px system-ui;width:61%}
#projectControls input[type=checkbox]{width:18px}#projectControls button{width:100%;cursor:pointer;margin:3px 0}
#projectControls #pcApply,#projectControls #pcLayout{background:#2354bf;color:#fff}
#projectControls button:disabled{opacity:.5;cursor:default}
#projectControls small{font-size:11px;line-height:1.6;display:block;color:#50627e;overflow-wrap:anywhere}
#projectControls details{border-block:1px solid #dce4f2;margin:6px 0}`;
sheet.textContent+="\n@media(max-width:760px) {\n  body[data-mobile-panel=\"map\"] #projectControls > summary,\n  body[data-mobile-panel=\"map\"] #projectControls .pc-fields summary,\n  body[data-mobile-panel=\"map\"] #projectControls .pc-fields :is(button,select,input:not([type=\"checkbox\"])) {\n    min-block-size:44px;\n    max-inline-size:100%;\n    scroll-margin-block:12px;\n  }\n  body[data-mobile-panel=\"map\"] #projectControls .pc-fields label:not([hidden]) {\n    min-block-size:44px;\n    gap:6px;\n  }\n  body[data-mobile-panel=\"map\"] #projectControls .pc-fields :is(select,input) { min-inline-size:0; }\n}\r\n";
sheet.textContent+='#projectControls #pcReadback[hidden],#projectControls #pcVerifyLocal[hidden]{display:none!important}#projectControls #pcReadback{padding:6px 0;color:#744312}#projectControls #pcVerifyLocal{min-height:44px}';
document.head.append(sheet);
document.getElementById('pages').before(box);
const at=id=>box.querySelector('#pc'+id);
for(const [id,[label]] of Object.entries(parts))if(!at('Part').querySelector('[value="'+id+'"]'))at('Part').add(new Option(label,id));
const canvas=document.getElementById('canvas');
const prop=k=>k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
function style(selector,patch){
  const keys=Object.keys(patch);
  if(!keys.length)return '';
  return 'body :is('+selector+'){'+keys.map(k=>prop(k)+':'+patch[k]+'!important').join(';')+'}';
}
// The homepage, search and LX reuse one file, but never one instance.
// During navigation a frame's assigned src and displayed document can
// disagree. Only compare route identity: in-frame search state may change.
const homeSlots=new Set(['public-home','public-search','public-product-detail']);
function homeTemplateSlot(f,id,actual){
  if(!homeSlots.has(id)||f.contentDocument.URL!==actual.href||!f.getAttribute('src'))return null;
  const out=new URL(location.href),p=out.searchParams;
  const only=(params,k,v)=>params.getAll(k).length===1&&params.get(k)===v;
  if(out.pathname!=='/visual-editor/'||!only(p,'scope','single')||!only(p,'page',id)||!only(p,'gemini','latest')||
     (p.has('family')&&!only(p,'family',id==='public-product-detail'?'products':'public'))||
     ['id','caseId','recordId','productId','materialId','returnTo','caseCard','productCard','resultCard',
      'boardProduct','boardCase','boardMaterial','boardToolkit','ownerPreview'].some(k=>p.has(k)))return null;
  const assigned=new URL(f.src,location.href),d=f.contentDocument;
  const correct=u=>{
    if(u.origin!==out.origin||u.pathname!=='/gemini/public-home.html')return false;
    const q=u.searchParams;
    if(id==='public-home')return !u.search;
    if(id==='public-product-detail')return q.size===2&&only(q,'view','product')&&only(q,'product','lx');
    if(!only(q,'view','search'))return false;
    if(q.has('category'))return q.size===2&&only(q,'category','materials');
    const keys=['view','source','q','searchSub','searchFormat','searchSort'];
    return ['all','products','cases','toolkit'].includes(q.get('source'))&&
      [...q.keys()].every(k=>keys.includes(k)&&q.getAll(k).length===1);
  };
  if(!correct(assigned)||!correct(actual))return null;
  if(['view-home','view-search','view-dl'].some(key=>d.querySelectorAll('#'+key).length!==1))return null;
  return id;
}
// Directories change their own filters through replaceState(). Those
// values may diverge from src; the owning page and route must not.
const directorySlots=new Map([
  ['public-products',['products','#view-catalog']],
  ['public-cases',['cases','#view-catalog']],
  ['public-toolkit',['public','#view-directory']]
]);
// Only the ordinary toolkit's four sample cases may own this filter.
const toolkitCaseIds=['CASE-301','CASE-302','CASE-303','CASE-304'];
function toolkitScope(params){
  const modes=params.getAll('tkMode'),ids=params.getAll('tkCase');
  return (!modes.length&&!ids.length)||(modes.length===1&&modes[0]==='case'&&
    (!ids.length||ids.length===1&&toolkitCaseIds.includes(ids[0])));
}
function toolkitDropSurface(d){
  const p=new URL(location.href).searchParams;
  if(!toolkitScope(p)||d.querySelectorAll('#four-filters-bar').length!==1)return false;
  const keys=[...d.querySelectorAll('#four-filters-bar > .glass-select-wrap > button.glass-select-btn[data-tk-key]')];
  if(!p.has('tkMode'))return keys.length===4&&keys.every((node,i)=>node.dataset.tkKey===['business','category','industry','fileType'][i]);
  const btn=keys[0];
  if(keys.length!==1||!btn.matches('#tk-choice-caseId[data-tk-key="caseId"][type="button"][aria-controls="tk-options-caseId"]')||
    d.querySelectorAll('#tk-choice-caseId').length!==1||!d.querySelector('#tab-cases[aria-selected="true"]'))return false;
  const menus=d.querySelectorAll('#tk-options-caseId');
  if(btn.getAttribute('aria-expanded')==='false')return menus.length===0;
  const popup=menus[0];
  if(menus.length!==1||btn.getAttribute('aria-expanded')!=='true'||popup!==btn.nextElementSibling||
     !popup.matches('.glass-select-menu[role="listbox"]'))return false;
  const values=[...popup.children],expected=['',...toolkitCaseIds];
  return values.length===expected.length&&values.every((option,i)=>
    option.matches('button.glass-select-opt[type="button"][role="option"]')&&option.dataset.choiceValue===expected[i]&&
    option.getAttribute('aria-selected')===String(expected[i]===(p.get('tkCase')||'')));
}
function directoryInstance(f,id,u){
  if(!directorySlots.has(id)||!f.getAttribute('src')||f.contentDocument.URL!==u.href||
     f.hasAttribute('data-component-template'))return null;
  const [family,list]=directorySlots.get(id),out=new URL(location.href),p=out.searchParams;
  const one=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
  const reserved=['id','recordId','productId','materialId','caseId','ownerPreview','returnTo',
    'caseCard','productCard','resultCard','toolkitCard','boardCase','boardProduct','boardMaterial','boardToolkit'];
  if(out.pathname!=='/visual-editor/'||!one('scope','single')||!one('page',id)||!one('gemini','latest')||
     p.has('family')&&!one('family',family)||reserved.some(key=>p.has(key)))return null;
  const frames=canvas.querySelectorAll('.frame[data-id="'+id+'"] iframe');
  if(frames.length!==1||frames[0]!==f)return null;
  const path='/gemini/'+id+'.html';
  for(const url of [new URL(f.src,out),u]){
    const params=url.searchParams;
    if(url.origin!==out.origin||url.pathname!==path||reserved.some(key=>params.has(key)))return null;
    if(id==='public-toolkit'&&(!toolkitScope(p)||params.has('tkCase')||params.has('tkMode')))return null;
    if(id==='public-toolkit'&&params.has('tab')&&
       (params.getAll('tab').length!==1||params.get('tab')!=='catalog'))return null;
  }
  for(const root of [list,'#view-detail'])if(f.contentDocument.querySelectorAll(root).length!==1)return null;
  return id;
}
// Only the active public frame may own a linked return or profile filter.
// While switching templates never apply a stale public style to the owner sample.
function publicRailFrame(f,id,u,p){
  const frames=canvas.querySelectorAll('.frame[data-id="'+id+'"] iframe');
  return frames.length===1&&frames[0]===f&&f.src===u.href&&!f.hasAttribute('data-component-template')&&
    !['caseId','productId','caseCard','productCard','toolkitCard','boardCase','boardProduct',
      'boardToolkit','ownerPreview','ownerCheck','workspaceView'].some(k=>p.has(k))&&
    !f.contentDocument.querySelector('#mr-local-owner-fixture');
}
// A bare or copied center document has no project identity. Use the
// verified frame only after its host has installed its read-only bridge.
// No calls to the reader, no parameters or content inferred from the card.
function centerInstance(f,id,u){
 const d=f.contentDocument,w=f.contentWindow,out=new URL(location.href),p=out.searchParams;
 if(id!=='public-toolkit'||out.pathname!=='/visual-editor/'||out.hash||window!==top||
    u.href!==location.origin+'/gemini/public-resource-center.html'||d.URL!==u.href||f.src!==u.href||
    d.defaultView!==w||f.hasAttribute('data-component-template')||
    d.documentElement.dataset.resourceCenter!=='grid-r3')return null;
 const exact={scope:'single',family:'public',page:id,gemini:'latest',resourceCenter:'1'};
 if(!Object.entries(exact).every(([k,v])=>p.get(k)===v)||
    [...p.keys()].some(k=>p.getAll(k).length!==1||!Object.hasOwn(exact,k)&&!['width','height','components'].includes(k))||
    p.has('components')&&!['0','1'].includes(p.get('components'))||
    ['width','height'].some(k=>p.has(k)&&(!/^[1-9]\d{2,3}$/.test(p.get(k))||+p.get(k)<(k==='width'?320:240)||+p.get(k)>4096)))return null;
 const nodes=canvas.querySelectorAll('.frame[data-id="public-toolkit"] iframe');
 const bridge=Object.getOwnPropertyDescriptor(f,'resourcePreview')?.value;
 const center=Object.getOwnPropertyDescriptor(w,'resourceCenter');
 if(nodes.length!==1||nodes[0]!==f||!bridge||!Object.isFrozen(bridge)||typeof bridge.render!=='function'||
    !center||center.writable||center.configurable||!Object.isFrozen(center.value)||
    center.value?.ready?.()!==true||f.contentDocument!==d)return null;
 if(!['#view-directory','#results-mount','#top-return-btn','#dock-back-btn','#preview-modal-backdrop'].every(
    sel=>d.querySelectorAll(sel).length===1))return null;
 return centerStyleId;
}
function identity(f){
  try{
    // A Studio page is the slot, not the HTML template. Home, search and
    // product detail intentionally reuse one document, but never one override.
    const holder=f?.closest('.frame');
    if(!f?.isConnected||!holder||!canvas.contains(holder)||holder.querySelector('iframe')!==f||
       !f.contentDocument||f.hasAttribute('srcdoc'))return null;
    const id=holder.dataset.id,u=new URL(f.contentWindow.location.href);
    if(u.origin!==location.origin)return null;
    if(id===centerStyleId||u.pathname==='/gemini/public-resource-center.html'||
       id==='public-toolkit'&&new URL(location.href).searchParams.has('resourceCenter'))return centerInstance(f,id,u);
    // Cross-entry case id must agree at the host, actual URL and visible
    // detail mount. Default commissioned case detail is deliberately unbound.
    if(id==='public-case-detail'||(u.pathname==='/gemini/public-cases.html'&&u.searchParams.has('boardCase'))){
      if(id!=='public-case-detail'||u.pathname!=='/gemini/public-cases.html')return null;
      const out=new URL(location.href),p=out.searchParams,d=f.contentDocument;
      const one=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
      const key='qa-figma-case-1';
      if(out.pathname!=='/visual-editor/'||!one('page',id)||!one('scope','single')||
         !one('gemini','latest')||!one('family','cases')||!one('caseCard',key)||
         ['id','caseId','productId','recordId','materialId','returnTo','boardCase','boardProduct','productCard','resultCard','fromCase'].some(k=>p.has(k))||
         u.search!=='?boardCase='+key||u.hash||d.URL!==u.href)return null;
      const mount=d.getElementById('detail-body-mount'),view=d.getElementById('view-detail');
      if(!view||view.hidden||view.classList.contains('hidden')||!mount||!view.contains(mount)||mount.hidden||
         mount.dataset.caseId!==key||mount.dataset.caseRoute!=='/cases/'+key+'?lang=zh'||
         !view.querySelector('.back-pill[data-case-back]')||!mount.querySelector('#detail-heading')||
         !d.querySelector('#fixed-dock-shell #dock-back-btn[data-case-back]')||
         !d.querySelector('#fixed-dock-shell #dock-search-input'))return null;
      return id;
    }
    if(id===readerId||u.pathname==='/gemini/'+readerId+'.html'){
      if(id!==readerId)return null;
      return u.search?readerIdentity(f,u):sampleListIdentity(f,u);
    }
if(uiForms(id))return formIdentity(f,id,u);
    if(isWork(id))return workIdentity(f,id,u);
    if(ownerSlot(id)){
      const out=new URL(location.href),p=out.searchParams;
      const one=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
      if(out.pathname!=='/visual-editor/'||!one('scope','single')||!one('page',id)||
        !one('gemini','latest')||!one('family',id==='products-list'?'products':'cases')||
        ['id','returnTo','recordId','caseId','materialId','productCard','resultCard'].some(k=>p.has(k))||
        u.search||u.hash||u.pathname!=='/gemini/'+id+'.html'||!ownerDoc(f.contentDocument,u.href))return null;
      return id;
    }
    if(restricted(id)){
      const outer=new URL(location.href),p=outer.searchParams,d=f.contentDocument;
      const one=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
      if(outer.pathname!=='/visual-editor/'||!one('scope','single')||!one('page',id)||
         !one('gemini','latest')||!one('family','public')||u.hash||d.URL!==u.href||
         u.pathname!=='/gemini/'+id+'.html'||['id','materialId','boardMaterial','returnTo','recordId'].some(k=>p.has(k)))return null;
      if(railSlot(id)&&!publicRailFrame(f,id,u,p))return null;
      const keys=p.getAll('resultCard');
      if(id==='public-profile'){
        if(keys.length||u.search||!d.querySelector('#mr-global-search-form[data-profile-route="public-search"] #mr-global-search-input')||
           !d.querySelector('#mr-quick-filters .mr-filter-chip[data-chip-type]'))return null;
        return id;
      }
      if(keys.length>1||(keys.length&&!/^mat-[1-6]$/.test(keys[0])))return null;
      const material=keys[0]||'qa-figma-material-1',view=d.getElementById('detail-view');
      if(u.search!=='?boardMaterial='+material||!view||view.hidden||view.classList.contains('hidden')||
         view.dataset.materialId!==material||view.dataset.materialState||!view.querySelector('#backToSearchBtn'))return null;
      return id;
    }
    // The seven catalog fixtures reuse public-products.html on the independent
    // detail slot. Resolve a slot from the active holder, not the duplicate label.
    if(u.pathname==='/gemini/public-products.html'&&u.searchParams.has('boardProduct')){
      if(id!=='public-product-detail')return null;
      const out=new URL(location.href),p=out.searchParams;
      const exact=(k,v)=>p.getAll(k).length===1&&p.get(k)===v;
      const key=p.get('productCard'),d=f.contentDocument;
      if(out.origin!==u.origin||out.pathname!=='/visual-editor/'||!exact('scope','single')||
         !exact('page',id)||!exact('gemini','latest')||!exact('productCard',key)||
         (p.has('family')&&!exact('family','products'))||p.has('id')||p.has('returnTo')||
         !['chenxing-2-std','chenxing-2-hdr','chenxing-3-cmd','lingyun-s3-main','lingyun-s3-arc','yaoshi-g8','xinghe-f2','qa-figma-product-1'].includes(key)||
         u.search!=='?boardProduct='+key||d.URL!==u.href)return null;
      const mount=d.getElementById('detail-mount'),details=d.getElementById('view-detail');
      if(!mount||!details||!details.contains(mount)||details.classList.contains('hidden')||
         mount.dataset.productId!==key||mount.dataset.productRoute!==(key==='qa-figma-product-1'?'/products/qa-figma-product-1?lang=zh':'/products/'+key))return null;
      return id;
    }
    if(u.pathname==='/gemini/public-home.html')return homeTemplateSlot(f,id,u);
    if(pages.includes(id))return directoryInstance(f,id,u);
    return null;
  }catch{return null}
}
function active(){
  const f=canvas.querySelector('.frame.focused iframe');
  const id=identity(f);
  if(id===reviewParent&&reviewSlot(f))return reviewPage;
  if(id!=='cases-list')return id;
  const editor=editSlot(f.contentDocument);
  return editor===null?id:editor?.id||casePickerSlot(f)?.id||null;
}
function refresh(){
  let matched=0;
  const targets=[];
  for(const f of canvas.querySelectorAll('.frame iframe')){
    const id=identity(f);
    const inherited=formStyles.get(f);
    if(inherited&&(!(homeSlots.has(id)||directorySlots.has(id)||liveStyle(id)||Object.hasOwn(tableControls,id))||inherited.ownerDocument!==f.contentDocument)){
      inherited.remove();formStyles.delete(f);
    }
    if(f.closest('.frame')?.dataset.id===readerId&&f.contentDocument?.body)watchReader(f);
    if(!id){
      if(pickerHosts.has(f))observePicker(f);
      if(reviewHosts.has(f))observeReview(f);
      continue;
    }
    targets.push({frame:f,id});
    // Sample catalog and pinned PDF remain disjoint across view changes.
    if(Object.hasOwn(tableControls,id))watchTable(f,id);
    if(isWork(id))watchWork(f,id);
    if(id===reviewParent){
      const item=observeReview(f);
      if(item)targets.push(item);
    }
    if(id===requestFormId)watchRequestPair(f);
    if(dropLinks.has(id))watchDrops(f,id);
    if(id==='cases-list'){
      watchEditors(f);
      const extra=editSlot(f.contentDocument);
      if(extra)targets.push({...extra,linked:boundEditor(extra.frame)});
      const picked=observePicker(f);
      if(picked)targets.push({...picked,linked:true});
    }
  }
  for(const {frame:f,id,linked} of targets){
    const d=f.contentDocument;
    if(!d?.head)continue;
    let css='';
    for(const [part,[,common,textSelector]] of Object.entries(parts)){
      if((id===pickerPage&&part==='back'&&!linked)||!bound(id,part)||(editorBar(id,part)&&!linked)||(tablePart(id,part)&&!tableReady(f,id))||(summaryPart(id,part)&&!summaryReady(f))||
         (productReturn(id,part)&&!productReturnReady(f)))continue;
      if(part==='dropdown'){
        const menu=dropRefs(id);
        if(!menu||(id===uploadFormId&&!validReadRefinements(d))||(id===fieldPage&&!validFieldMenus(d)))continue;
        css+=dropCSS(menu,lib.resolve(part,id)||{});
        if(part===at('Part').value)matched+=d.querySelectorAll(menu.anchor).length;
        continue;
      }
      const strip=doorSelected(id,part)&&d.querySelector('dialog[open]');
      const anchored=strip&&workDoorVisible(f,id);
      if(strip&&!anchored)continue;
      const [sel,txt=sel]=anchored?[anchored.button]:restricted(id)?boundRules(f,id,part):[common,textSelector];
      const patch=lib.resolve(part,id)||{};
      const container={},text={};
      for(const [k,v] of Object.entries(patch))(['color','fontSize'].includes(k)?text:container)[k]=v;
      // A 38px fixed return surface cannot contain an 80px label. Bound only this instance,
// never alter the stored master used by the other pages.
if(id===centerStyleId&&parseFloat(text.fontSize)>22)text.fontSize='22px';
if(id===readerId&&part==='back'&&parseFloat(text.fontSize)>24)text.fontSize='24px';
      if(id===requestFormId&&part==='back'&&text.fontSize){
        if(parseFloat(text.fontSize)>22)text.fontSize='22px';
        text.lineHeight='1.15';
      }
      // Fit the existing 30-pixel compact button without clamping other pages.
      if(editorBar(id,part)&&text.fontSize){
        css+=style(recordSlots[id].search[0],{minInlineSize:'0'});
        if(parseFloat(text.fontSize)>20)text.fontSize='20px';
        text.lineHeight='1.15';
      }
      if((id==='public-profile'||id==='cases-list'||id==='products-list'||id===pickerPage)&&part==='back'&&text.fontSize){
        if(parseFloat(text.fontSize)>22)text.fontSize='22px';
        text.lineHeight='1.15';
      }
if((isWork(id)||tablePart(id,part)||id===sampleListId&&part==='filter')&&text.fontSize){
        // Keep the locally scoped input and compact trigger usable. Do not
        // clamp the linked public catalog or the stored master.
        if(parseFloat(text.fontSize)>22)text.fontSize='22px';
        text.lineHeight='1.15';
        text.minInlineSize='0';
        text.maxInlineSize='100%';
        text.textOverflow='ellipsis';
      }
      if(part==='avatar'){
        if(container.backgroundColor)container.backgroundImage='none';
        if(text.fontSize&&(parseFloat(text.fontSize)<10||parseFloat(text.fontSize)>18))delete text.fontSize;
      }
      css+=style(sel,container)+style(txt,text);
      // Custom colors may otherwise erase the highlighted filter, not its badge.
      if(id==='materials-list'&&part==='filter'&&(text.color||container.backgroundColor)){
        const selected=nativeChips.map(s=>queryAreas[id].root+' '+s+'.active'+activeElementFilter).join(',');
        css+=style(selected,{boxShadow:'inset 0 0 0 2px currentColor',fontWeight:'700'});
      }
      // Color overrides may never erase the currently applied analytics range.
      if(id==='analytics-dashboard'&&part==='filter'&&(text.color||container.backgroundColor)){
        css+=style('#ro18-filter .ro18-group input:checked+span',{boxShadow:'inset 0 0 0 2px currentColor',fontWeight:'700'});
      }
      const layout=layouts[part+':'+id]??layouts[part+':master'];
      if(layout&&!restricted(id)&&['nav','search'].includes(part))css+=style(sel,layoutStyle(layout));
      if(part===at('Part').value)matched+=d.querySelectorAll(sel).length;
    }
    let tag=d.getElementById('project-component-overrides');
    if(!css){tag?.remove();continue}
    if(!tag){tag=d.createElement('style');tag.id='project-component-overrides';d.head.append(tag)}
    if(homeSlots.has(id)||directorySlots.has(id)||liveStyle(id)||Object.hasOwn(tableControls,id))formStyles.set(f,tag);
    tag.textContent=css;
  }
  return matched;
}
// A pending editor value belongs to one component and one scope. It never enters
// storage until Apply, and a sibling tab's newer value needs an explicit choice.
let observed;
// A successful call is not a receipt. Never write a second time on retry.
let awaiting=null;
function notifyRead(message){
  const note=at('Readback');
  note.textContent=message;note.hidden=!message;
  at('VerifyLocal').hidden=!awaiting;
  if(message)at('Status').textContent=message;
}
function holdRead(message,ticket=null){
  previous=null;observed=undefined;
  awaiting=ticket||awaiting||{};
  at('Undo').disabled=true;
  notifyRead(message);update();
  if(ticket)at('VerifyLocal').focus();
}
function verifiedWrite(old,serialized,kind){
  const settle=kind==='Reset'?Object.values(pending).map(item=>item.receipt()):
    pending[kind]?[pending[kind].receipt(true)]:[];
  let refused=false,actual;
  try{localStorage.setItem(key,serialized)}catch{refused=true}
  try{actual=localStorage.getItem(key)}catch{}
  if(!refused&&actual===serialized){notifyRead('');return true}
  restore(old);
  if(refused&&actual===observed){
    update();notifyRead('保存失败，已保留原设置。请检查本机存储。');return false;
  }
  const message=actual===undefined?'写入后无法读回，结果未核实。':'本机读回与本次操作不一致。';
  holdRead(message+'保留刚才的输入，核对前不会再写入。',{old,serialized,settle});
  return false;
}
function verifyLocal(){
  const job=awaiting;
  if(!job||!readLocal())return;
  const exact=job.serialized!==undefined&&job.serialized===observed;
  if(exact){
    const next=snapshot();
    for(const item of Object.values(pending))item.rebase(job.old,next);
    for(const done of job.settle)done();
  }
  awaiting=null;update();
  notifyRead(exact?'已核对，本机当前值与刚才的操作一致。没有重复写入。':
     '已读取本机当前设置。未重复写入，待应用的输入仍保留。');
  at('Part').focus();
}
at('VerifyLocal').onclick=verifyLocal;
function requireCurrent(){
  if(awaiting){at('Status').textContent=at('Readback').textContent;return false}
  try{if(observed===localStorage.getItem(key))return true}
  catch{holdRead('无法读取本机组件设置，本次未写入。请重新核对。');return false}
  previous=null;at('Undo').disabled=true;
  if(readLocal())at('Status').textContent='另一页已更新，本次未保存。请核对后再操作。';
  return false;
}
function pendingControl(kind,controls){
  const isStyle=kind==='Apply',button=at(kind),panel=document.createElement('div');
  panel.id=button.id+'Conflict';panel.hidden=true;
  panel.innerHTML='<small role="alert"></small><button type="button">采用另一页的设置</button><button type="button">确认应用我的修改</button>';
  button.after(panel);
  const [note,keep,replace]=panel.children;
  // Editor-session drafts only: never serialise values for a different page,
  // component or property. A suppressed fixed width stays local to this scope.
  const entries=new Map(),hiddenWidths=new Map();
  let shown,displayed;
  function target(){
    const part=at('Part').value;
    const scope=at('Scope').value==='instance'?active():'master';
    const field=isStyle?at('Prop').value:'layout';
    const value=isStyle?lib.resolve(part,scope)?.[field]:(layouts[part+':'+scope]??layouts[part+':master']);
    const where=JSON.stringify([part,scope,field]);
    return {where,value,tag:JSON.stringify([where,value]),field};
  }
  function fill(cur,draft){
    if(isStyle){
      const field=at('Val'),color=/color/i.test(cur.field);
      field.type=color?'color':'number';
      field.min=cur.field==='fontSize'?10:0;
      field.max=at('Part').value==='dropdown'?(cur.field==='fontSize'?18:22):cur.field==='fontSize'&&at('Part').value==='avatar'?18:80;
      field.value=draft?.Val??cur.value?.replace(/px$/,'')??(color?'#2458cf':cur.field==='fontSize'?'15':'12');
    }else{
      const v=cur.value??{};
      at('Dir').value=draft?.Dir??v.direction??'row';
      const width=at('Width').value=draft?.Width??v.width??'fill';
      const localWidth=width==='fixed'?undefined:hiddenWidths.get(cur.where);
      at('Fixed').value=draft?.Fixed??localWidth??v.fixed??280;
      at('Fixed').parentNode.hidden=width!=='fixed';
      at('Gap').value=draft?.Gap??v.gap??8;
      at('Pad').value=draft?.Pad??v.padding??6;
      at('Align').value=draft?.Align??v.align??'center';
      at('Wrap').checked=draft?.Wrap??!!v.wrap;
    }
  }
  function show(){
    const cur=target(),draft=entries.get(cur.where);
    if(displayed!==cur.tag){
      fill(cur,draft?.fields);displayed=cur.tag;
    }
    if(!draft||draft.base===cur.tag){
      shown=null;panel.hidden=true;return;
    }
    if(cur.tag===shown)return;
    shown=cur.tag;
    const other=isStyle?('该项已变为 '+(cur.value??'默认值')):'自动布局已更新';
    note.textContent='另一页的'+other+'。你的修改尚未保存，请选择。';
    panel.hidden=false;
  }
  for(const n of controls)at(n).addEventListener('input',()=>{
    const cur=target();
    const fields=Object.fromEntries(controls.map(k=>[k,k==='Wrap'?at(k).checked:at(k).value]));
    entries.set(cur.where,{base:entries.get(cur.where)?.base??cur.tag,fields});
    show();
  });
  function clear(saved=false){
    const cur=target();
    if(saved&&!isStyle&&at('Width').value!=='fixed'&&at('Fixed').value!==String(cur.value?.fixed??280)){
      hiddenWidths.set(cur.where,at('Fixed').value);
    }else hiddenWidths.delete(cur.where);
    entries.delete(cur.where);
    displayed=shown=null;panel.hidden=true;
    show();
  }
  function allow(grant){
    const cur=target();
    if(grant!==undefined&&grant===cur.tag&&shown===grant)return true;
    show();
    if(panel.hidden&&grant===undefined)return true;
    at('Status').textContent='同一设置已在另一页更改，本次未保存。';
    if(!panel.hidden)keep.focus();
    return false;
  }
  keep.onclick=()=>{
    if(!requireCurrent())return;
    const cur=target();
    if(!shown||cur.tag!==shown){show();return}
    clear();button.focus();
    at('Status').textContent='保留了另一页的设置，未写入本页修改。';
  };
  replace.onclick=()=>{if(shown)act(kind,shown)};
  // An Undo or a local master change is not another tab. Move only the
  // drafts still based on our pre-save state; genuine sibling conflicts stay.
  function rebase(before,after){
    function tag(where,snap){
      const [part,scope,field]=JSON.parse(where);
      const inherited=snap.library.styles[part]?.[field];
      const value=isStyle
        ?(scope==='master'?inherited:(snap.library.instances[part]?.[scope]?.[field]??inherited))
        :(snap.layouts[part+':'+scope]??snap.layouts[part+':master']);
      return JSON.stringify([where,value]);
    }
    for(const [where,draft] of entries){
      if(draft.base===tag(where,before))draft.base=tag(where,after);
    }
  }
  // Only retire the exact draft already present on disk. Newer typing,
  // a different property, or another scope belongs to the person editing it.
  function receipt(saved=false){
    const where=target().where,held=entries.get(where);
    return ()=>{
      if(!held||entries.get(where)!==held)return;
      if(saved&&!isStyle&&held.fields.Width!=='fixed')hiddenWidths.set(where,held.fields.Fixed);
      else hiddenWidths.delete(where);
      entries.delete(where);
      if(target().where===where){displayed=shown=null;panel.hidden=true}
    };
  }
  return {show,allow,clear,rebase,receipt};
}
const pending={
  Apply:pendingControl('Apply',['Val']),
  Layout:pendingControl('Layout',['Dir','Width','Fixed','Gap','Pad','Align','Wrap'])
};
let syncGallery;
// Apply an instance edit only where it can reach the selected live slot.
// A match in another frame, or the hidden catalog template, is not evidence.
// A page can contain the other views as dormant markup. Do not use
// viewport intersection: real controls beyond the fold still belong here.
function localReference(node,d){
  if(!node?.isConnected||node.ownerDocument!==d||
     node.closest('.pc-instance,[data-component-template],[hidden],.hidden,[inert],[aria-hidden="true"],dialog:not([open])'))return false;
  const style=d.defaultView?.getComputedStyle(node);
  return style?.visibility==='visible'&&style.display!=='none'&&node.getClientRects().length>0;
}
// showModal() does not set an inert attribute on its siblings. Count no
// background instances while the shared dialog owns input. A real filter
// sheet, on the other hand, contains the editable menu and is not a blocker.
function parkedByPublicPanel(d,id){
  if(id==='public-profile')return !!d.querySelector('dialog[open],#mr-export-modal.is-open');
  if(![readerId,'public-products','public-cases','public-toolkit','public-search-result',
       'public-request-new','public-home','public-search','public-product-detail'].includes(id))return false;
  if(d.querySelector('dialog[open][data-public-share-dialog],dialog.preview-picks[open]'))return true;
  if(id===requestFormId&&d.querySelector('dialog#request-verify[open]'))return true;
  return !!d.querySelector('#modal-backdrop.open [data-public-share-url]');
}
// A decorative avatar is deliberately aria-hidden. Check the visibility of
// the owner label and the avatar box separately, never remove that attribute.
function localOwners(f,id,empty){
  if(!f||canvas.querySelectorAll('.frame.focused iframe').length!==1)return empty;
  try{
    const parent=identity(f),linked=parent==='cases-list'&&id==='route-048-admin-cases-id-edit';
    if(!parent||(!linked&&parent!==id))return empty;
    const d=f.contentDocument;
    if(parent!=='route-048-admin-cases-id-edit'&&!tableReady(f,parent))return empty;
    const suspended={...empty,parked:true};
    let doc=d,from='.meta-sub-row';
    if(linked){
      const edit=editSlot(d);
      if(!edit||edit.id!==id||!localReference(edit.frame,d)||
        d.querySelectorAll('dialog[open]').length!==1||d.querySelector('#modal-backdrop.open'))return suspended;
      doc=edit.frame.contentDocument;
      const row=doc.querySelectorAll('.meta-sub-row .mono');
      if(row.length!==1||row[0].textContent.trim()!=='ID: '+edit.frame.caseRow.id)return empty;
    }else if(Object.hasOwn(tableControls,id)){
      if(d.querySelector(tableControls[id].modal))return suspended;
      from=id==='products-list'?':is(#productTableBody,#mobileCardsList)':'#view-list :is(#cases-tbody,#mobile-cards-stack)';
    }
    if(doc.querySelector('dialog[open]'))return suspended;
    const all=[...doc.querySelectorAll(from+' '+ownerSelector)];
    if(linked&&all.length!==1)return empty;
    const count=all.filter(node=>localReference(node.parentElement,doc)&&
      !node.matches('[hidden],.hidden,[inert],[data-component-template],.pc-instance')&&
      doc.defaultView.getComputedStyle(node).visibility==='visible'&&node.getClientRects().length>0).length;
    return {native:count,inserted:0,styles:count,hidden:!!all.length&&!count};
  }catch{return empty}
}
function editorTargets(f,id,part){
  const none={native:0,inserted:0,styles:0};
  try{
    if(!f||identity(f)!=='cases-list'||canvas.querySelectorAll('.frame.focused iframe').length!==1)return none;
    const d=f.contentDocument,inner=editSlot(d);
    if(!inner||inner.id!==id||!boundEditor(inner.frame)||!localReference(inner.frame,d))return none;
    const child=inner.frame.contentDocument;
    if(d.querySelectorAll('dialog[open]').length!==1||d.querySelector('#modal-backdrop.open')||
        child.querySelector('dialog[open]'))return {...none,parked:true};
    const [shell,text=shell]=recordSlots[id][part];
    const containers=child.querySelectorAll(shell),labels=child.querySelectorAll(text);
    if(containers.length!==1||labels.length!==1||!containers[0].contains(labels[0])||
       !localReference(containers[0],child)||!localReference(labels[0],child))return none;
    return {native:1,inserted:0,styles:1};
  }catch{return none}
}
// On compact screens the real Pages tab hides the canvas. Pin only the
// currently visible card, before the user switches tabs; a detached result,
// a new document, a synthetic click or another panel cannot acquire a target.
// The Pages tab collapses the iframe. Count the same three already
// authenticated elements for style controls only. Appending any new CSS
// still requires requestBackSelector's full live check when Canvas returns.
const pinnedRequestBack=new WeakMap();
function rememberRequestBack(f){
  pinnedRequestBack.delete(f);
  const d=f.contentDocument;
  if(!d||!f.clientWidth||parkedByPublicPanel(d,requestFormId)||
     d.querySelector('dialog[open]')||d.documentElement.hasAttribute('data-ui-dirty'))return;
  const selector=requestBackSelector(f);
  if(selector===recordSlots[requestFormId].back[0])return;
  const nodes=[...d.querySelectorAll(selector)];
  if(nodes.length!==3||nodes.some(n=>!localReference(n,d)))return;
  pinnedRequestBack.set(f,{d,nodes,selector});
}
function sameRequestOnMap(f,d){
  const pin=pinnedRequestBack.get(f);
  if(!pin||pin.d!==d||document.body.dataset.mobilePanel!=='map'||f.clientWidth||
     !matchMedia('(max-width:760px)').matches||d.querySelector('dialog[open]')||
     d.documentElement.hasAttribute('data-ui-dirty'))return false;
  const now=d.querySelectorAll(pin.selector);
  if(now.length!==pin.nodes.length)return false;
  return pin.nodes.every((n,i)=>{
    if(now[i]!==n||n.closest('.pc-instance,[data-component-template],[hidden],.hidden,[inert],[aria-hidden="true"],[aria-disabled="true"],[disabled]'))return false;
    for(let e=n;e;e=e.parentElement){
      const s=d.defaultView.getComputedStyle(e);
      if(s.display==='none'||s.visibility!=='visible')return false;
    }
    return true;
  });
}
new MutationObserver(()=>{
  const f=currentFrame();
  if(document.body.dataset.mobilePanel==='map'||!f||!pinnedRequestBack.delete(f))return;
  requestAnimationFrame(()=>{if(f===currentFrame()&&identity(f)===requestFormId)update()});
}).observe(document.body,{attributes:true,attributeFilter:['data-mobile-panel']});
const centerBeforeMap=new WeakMap();
document.addEventListener('click',event=>{
  if(!event.isTrusted||!event.target?.closest?.('button[data-mobile-panel="map"]')||
     !matchMedia('(max-width:760px)').matches||document.body.dataset.mobilePanel!=='canvas')return;
  const f=currentFrame();
  if(f&&identity(f)===requestFormId){rememberRequestBack(f);return}
  if(!f||identity(f)!==centerStyleId)return;
  const d=f.contentDocument,card=d.querySelector(centerCard),title=d.querySelector(centerLabel);
  centerBeforeMap.delete(f);
  if(f.clientWidth>0&&localReference(card,d)&&localReference(title,d))centerBeforeMap.set(f,{card,title});
},true);
function sameCenterOnMap(f,d){
  const pin=centerBeforeMap.get(f);
  if(!pin||document.body.dataset.mobilePanel!=='map'||!matchMedia('(max-width:760px)').matches||
     f.clientWidth||d.querySelector(centerCard)!==pin.card||d.querySelector(centerLabel)!==pin.title||
     pin.title.closest('.pc-instance,[data-component-template],[hidden],.hidden,[inert],[aria-hidden="true"]'))return false;
  for(let e=pin.title;e;e=e.parentElement){
    const s=d.defaultView.getComputedStyle(e);
    if(s.display==='none'||s.visibility!=='visible')return false;
  }
  return true;
}
function localTargets(f,id,part){
  if(id===reviewPage&&identity(f)===reviewParent){
    const ok=part==='back'&&!!reviewSlot(f)&&canvas.querySelectorAll('.frame.focused iframe').length===1;
    return {native:ok?1:0,inserted:0,styles:ok?1:0};
  }
  if(id===pickerPage&&identity(f)==='cases-list')return pickerTargets(f,part);
  if(id===pickerPage&&part==='back')return {native:0,inserted:0,styles:0};
  if(summaryPart(id,part)||productReturn(id,part)){
    const ok=!!f&&canvas.querySelectorAll('.frame.focused iframe').length===1&&
      (summaryPart(id,part)?summaryReady(f):productReturnReady(f));
    return {native:ok?1:0,inserted:0,styles:ok?1:0};
  }
  if(editorBar(id,part))return editorTargets(f,id,part);
  if(doorSelected(id,part)&&f?.contentDocument?.querySelector('dialog[open]')){
    const ok=!!workDoorVisible(f,id)&&canvas.querySelectorAll('.frame.focused iframe').length===1;
    return {native:ok?1:0,inserted:0,styles:ok?1:0,parked:!ok};
  }
  if(id===rankReport&&part==='back'){
    const ok=!!f&&canvas.querySelectorAll('.frame.focused iframe').length===1&&workAvailable(f,id,part);
    return {native:ok?1:0,inserted:0,styles:ok?1:0};
  }
  if(part==='avatar'&&ownerSlot(id))return localOwners(f,id,{native:0,inserted:0,styles:0});
  const table=tablePart(id,part);
  // Only the live filter bar or the open phone sheet owns the reference,
  // never the hidden desktop controls or a form field using the same widget.
  const drawerQuery=(id===fieldPage||id===uploadFormId||Object.hasOwn(workTables,id))&&
    ['filter','dropdown','search'].includes(part);
  // A narrow filter sheet owns the live choices only. Its backing
  // workbench and bottom dock are outside that modal just like the search.
  const uploadBase=id===uploadFormId&&['dock','queryPanel'].includes(part);
  // A verified PDF now shares the pick list and page-link dialogs. Its
  // two return buttons remain in the DOM behind either native dialog.
  const scoped=id===centerStyleId||id===readerId||uploadBase||drawerQuery||table||id==='materials-list'||railSlot(id)||id===requestFormId;
  if(!id||id==='master'||(restricted(id)&&!scoped)||!bound(id,part))return null;
  const empty={native:0,inserted:0,styles:0};
  try{
    if(!f||identity(f)!==id||canvas.querySelectorAll('.frame.focused iframe').length!==1)return empty;
    const d=f.contentDocument;
    if(!d?.body)return empty;
    if(id===centerStyleId){
      if(d.querySelector('dialog[open],.modal-backdrop.open,#dir-drawer-backdrop.open,#spotlight-sheet.open,#four-filters-bar [aria-expanded=true]'))return {...empty,parked:true};
      if(d.querySelectorAll(centerCard).length!==1||d.querySelectorAll(centerLabel).length!==1||
         d.querySelectorAll('#entry-qa-ui-toolkit-pdf-material').length!==1)return empty;
      if(sameCenterOnMap(f,d))return {native:1,inserted:0,styles:1};
    }
    if(parkedByPublicPanel(d,id)||(id==='materials-list'&&queryBlocked(d,id)))return {...empty,parked:true};
    if(id===requestFormId&&part==='back'&&sameRequestOnMap(f,d))return {native:3,inserted:0,styles:3};
    if(uploadBase&&d.querySelector('dialog[open],#filter-sheet-backdrop.open'))return {...empty,parked:true};
    const layer=drawerQuery&&d.querySelector('#filter-sheet-backdrop.open');
    if(drawerQuery){
      const dialog=d.querySelector('dialog[open]:not(#filter-sheet-backdrop),#preview-sheet-backdrop.open');
      if(dialog||returnBlocked(d,id)||(layer&&part==='search'))return {...empty,parked:true};
      if(layer&&d.querySelectorAll('#filter-sheet-backdrop').length!==1)return empty;
    }
    const activeNode=node=>(!layer||layer.contains(node))&&localReference(node,d);
    if(table){
      if(!tableReady(f,id))return empty;
      if(nestedProductDialog(f,id)||d.querySelector(tableControls[id].modal))return {...empty,parked:true};
    }
    if(part==='versions'&&id==='public-toolkit'&&!liveVersions(d,d.body))return empty;
    // Menus are generated when a valid filter opens. Use the verified
    // triggers, never the :not(*) sentinel or a popup left by another view.
    if(part==='dropdown'){
      const ref=dropRefs(id);
      if(!ref||!dropAvailable(f,id))return empty;
      const n=[...d.querySelectorAll(ref.anchor)].filter(activeNode).length;
      return {native:n,inserted:0,styles:n};
    }
    if(id==='public-profile'&&part==='back'){
      const nodes=d.querySelectorAll(recordSlots[id].back[0]),b=nodes[0];
      if(nodes.length!==1||!activeNode(b))return empty;
      const attestation=Object.getOwnPropertyDescriptor(b,'isCurrentRecordReturn');
      if(!attestation||attestation.configurable||attestation.writable||
         typeof attestation.value!=='function'||!Object.isFrozen(attestation.value)||
         attestation.value.call(b)!==true)return empty;
      const row=b.closest('article'),key=row.dataset.recordId;
      if(!key||d.querySelectorAll('#mr-record-list').length!==1||
         [...d.querySelectorAll('#mr-record-list > article[data-record-id]')].filter(a=>a.dataset.recordId===key).length!==1)return empty;
      return {native:1,inserted:0,styles:1};
    }
    const [sel,text=sel]=scoped?boundRules(f,id,part):parts[part].slice(1);
    const all=[...d.querySelectorAll(sel)].filter(n=>!n.closest('.pc-instance,[data-component-template]'));
    const native=all.filter(activeNode);
    const words=['fontSize','color'].includes(at('Prop').value);
    const labels=words&&text!==sel?[...d.querySelectorAll(text)].filter(activeNode):null;
    const hosts=labels&&new Set(labels.map(l=>l.closest(sel)));
    const styled=hosts?native.filter(node=>hosts.has(node)).length:native.length;
    const inserted=scoped?0:syncGallery?.countOwned?.(f,id,part,false)||0;
    const usable=inserted&&words?syncGallery.countOwned(f,id,part,true):inserted;
    return {native:native.length,inserted,styles:styled+usable,hidden:!!all.length&&!native.length};
  }catch{return empty}
}
function canTarget(ref,kind){
  if(!ref||kind==='Undo')return true;
  if(kind==='Layout')return ref.native>0;
  if(kind==='Reset')return ref.native+ref.inserted>0;
  return ref.styles>0;
}
let sourceWatch,watchedFrame,watchedBody,watchedOwner,observedTargets='',queuedTargets=false;
function currentFrame(){return canvas.querySelector('.frame.focused iframe')}
function localStamp(id,key,ref){return JSON.stringify([id,key,ref])}
function queueTargetCheck(){
  if(queuedTargets||at('Scope').value!=='instance')return;
  queuedTargets=true;
  requestAnimationFrame(()=>{
    queuedTargets=false;
    if(at('Scope').value!=='instance')return;
    const f=currentFrame(),id=active(),part=at('Part').value;
    const ref=localTargets(f,id,part);
    if(f!==watchedFrame||observedTargets!==localStamp(id,part,ref))update();
  });
}
function watchTargets(f,id,key,ref){
  observedTargets=localStamp(id,key,ref);
  const body=ref&&f?.contentDocument?.body;
  const child=id===editorPage&&body&&identity(f)==='cases-list'?
    editSlot(f.contentDocument)?.frame?.contentDocument?.body:
    id===pickerPage&&body&&identity(f)==='cases-list'?casePickerSlot(f)?.room?.body:null;
  if(watchedFrame===f&&body===watchedBody&&child===watchedOwner)return;
  sourceWatch?.disconnect();
  for(const target of [watchedBody,watchedOwner]){
    try{target?.ownerDocument.defaultView?.removeEventListener('resize',queueTargetCheck)}catch{}
  }
  watchedOwner=child;
  watchedFrame=f;watchedBody=body;
  if(!body)return;
  for(const target of [body,child])if(target){
    target.ownerDocument.defaultView?.addEventListener('resize',queueTargetCheck);
    sourceWatch??=new MutationObserver(queueTargetCheck);
    sourceWatch.observe(target,{subtree:true,childList:true,attributes:true,
      attributeFilter:['id','class','data-active','data-record-id','data-record-read','data-record-type','data-record-field','data-record-back','data-permission-slot','data-quick','type','style','hidden','inert','open','aria-current','aria-hidden','aria-disabled','disabled','size']});
  }
}
function update(){
  syncGallery?.();
  for(const item of Object.values(pending))item.show();
  const part=at('Part').value;
  const id=active();
  at('Layout').disabled=!['nav','search'].includes(part);
  const count=refresh();
  const undoMessage=previous?'可撤销当前会话的上次组件修改。':'当前会话没有可撤销的修改，已保存样式不受影响。';
  if(at('UndoHelp').textContent!==undoMessage)at('UndoHelp').textContent=undoMessage;
  const unsupported=!!id&&!bound(id,part);
  const frame=canvas.querySelector('.frame.focused iframe');
  const nested=nestedBlocks(frame,id,part);
  const tableBlocked=nested||(part==='dropdown'&&!!id&&dropLinks.has(id)&&!dropAvailable(frame,id))||
    (tablePart(id,part)&&!tableAvailable(frame,id,part))||
    (isWork(id)&&!unsupported&&!workAvailable(frame,id,part));
  const local=at('Scope').value==='instance'?localTargets(frame,id,part):null;
  watchTargets(frame,id,part,local);
  const unavailable=!!awaiting||at('Scope').value==='instance'&&(!id||unsupported||tableBlocked||(liveStyle(id)&&!count));
  for(const k of ['Apply','Reset'])at(k).disabled=unavailable||!canTarget(local,k);
  at('Layout').disabled ||= unavailable||!canTarget(local,'Layout')||(restricted(id)&&at('Scope').value==='instance');
  for(const k of ['Apply','Layout'])document.getElementById(at(k).id+'Conflict').lastElementChild.disabled=at(k).disabled;
  if(awaiting){at('Status').textContent=at('Readback').textContent;return;}
  if(nested&&at('Scope').value==='instance'){
    at('Status').textContent=productReturn(id,part)?'请先回到案例列表，等“返回产品管理”可用后再修改。':'正在查看关联页面。请先返回产品管理，再修改本页组件。';
    return;
  }
  if(local){
    if(local.parked){
      at('Status').textContent='请先关闭当前对话框，再修改本页组件。';
      return;
    }
    if(local.iconOnly){at('Status').textContent='窄屏只显示返回图标，可调颜色。请切到宽屏修改文字大小。';return;}
    const n=local.native+local.inserted;
    if(part==='avatar'){
      at('Status').textContent=n?'当前页匹配 '+n+' 处 · 头像框 26，首字 10–18；不改照片':'当前视图没有可修改的维护人头像。';
      return;
    }
    if(part==='dropdown'){
      at('Status').textContent=n?'已连接 '+n+' 个筛选入口，展开菜单查看 · 字号10–18 px':'请先打开包含筛选菜单的列表或筛选面板。';
      return;
    }
    const reason=id===centerStyleId?'请先返回资料中心，显示可用的资料卡。':
     editorBar(id,part)?'请从案例管理打开对应记录的编辑页。单独演示不关联底栏组件。':
      id===pickerPage&&part==='back'?'请从案例管理打开关联资料。普通资料列表的返回仅重置筛选。':
      productReturn(id,part)?'请从产品管理打开案例管理，再修改“返回产品管理”。':
      summaryPart(id,part)?'请先从案例列表打开摘要、合并重复案例或台账同步，再修改返回按钮。':
      part==='back'&&id==='public-profile'?'请先查看一条资料、来源或退回说明，显示“返回原记录”后再修改。':
      part==='versions'&&id==='public-toolkit'?'请打开含版本信息的资料，关闭弹层后再修改。':
      (id==='materials-list'||id==='products-list')&&part==='filter'&&local.hidden?'请先展开“更多筛选”，再修改本页筛选项。':
      local.hidden?'当前视图未显示该组件，请先打开对应的列表或面板。':'此页暂无该组件。请先插入组件或切换到引用页。';
    const extra=id===centerStyleId?' · 资料中心，标题 10–22 px':
     id===requestFormId&&part==='back'?' · 此页返回字号上限 22 px':
      id===readerId&&part==='back'?' · 此页返回字号上限 24 px':
      !local.native&&['search','nav'].includes(part)?' · 插入项仅支持样式':'';
    at('Status').textContent=!n?reason:!local.styles?'此页暂无可修改的文字。请更换属性或组件。':'当前页匹配 '+local.styles+' 处'+(local.inserted?'（含插入项）':'')+extra;
    return;
  }
  const tableNote=part!=='dropdown'&&(isWork(id)||tablePart(id,part)||summaryPart(id,part)||productReturn(id,part)||id===sampleListId)&&count?' · 列表控件字号上限 22 px':'';
  const readerNote=id===readerId&&part==='back'&&count?' · 此页返回字号上限 24 px':'';
const avatar=part==='avatar'&&count?' · 头像框 26，首字 10–18；不改照片':'';
  if(part==='dropdown'){
    at('Status').textContent=unavailable?'请先回到有可用筛选菜单的列表':count?'已连接 '+count+' 个筛选入口，展开菜单查看 · 字号10–18 px':'仅同步筛选下拉菜单 · 字号10–18 px';
    return;
  }
  at('Status').textContent=unavailable?(tableBlocked?'请先返回可用的列表控件':unsupported?'当前页面未引用该组件':'请先选择支持的新版页面'):count?(id===uploadFormId?'已绑定 '+count+' 处（含窄屏）':'当前匹配 '+count+' 个组件'+avatar+readerNote+tableNote):'当前页面未匹配该组件';
}
function act(kind,grant){
  const part=at('Part').value;
  const id=at('Scope').value==='instance'?active():'master';
  if(kind==='Layout'&&!['search','nav'].includes(part))return;
  if(!id||(!bound(id,part)&&kind!=='Undo')||(restricted(id)&&kind==='Layout'))return;
  if(kind!=='Undo'&&nestedBlocks(currentFrame(),id,part)){update();return;}
  if(kind!=='Undo'&&!canTarget(localTargets(currentFrame(),id,part),kind)){
    update();return;
  }
  if(kind!=='Undo'&&part==='dropdown'&&id!=='master'&&!dropAvailable(canvas.querySelector('.frame.focused iframe'),id)){
    update();return;
  }
  if(kind!=='Undo'&&tablePart(id,part)&&!tableAvailable(canvas.querySelector('.frame.focused iframe'),id,part)){
    update();return;
  }
  if(kind!=='Undo'&&isWork(id)&&!workAvailable(canvas.querySelector('.frame.focused iframe'),id,part)){
    update();return;
  }
  if(liveStyle(id)&&kind!=='Undo'){
    const frame=currentFrame();
    const doc=id===reviewPage&&identity(frame)===reviewParent?reviewSlot(frame)?.room:
      id===pickerPage&&identity(frame)==='cases-list'?pickerLive(frame)?.room:frame?.contentDocument;
    const activeDoor=doorSelected(id,part)&&doc?.querySelector('dialog[open]')&&workDoorVisible(frame,id);
    if(!doc?.querySelector(activeDoor?activeDoor.button:boundRules(frame,id,part)[0])){update();return;}
  }
  if(!requireCurrent())return;
  if(pending[kind]&&!pending[kind].allow(grant))return;
  if(kind==='Reset'&&Object.values(pending).some(item=>!item.allow()))return;
  const old=snapshot(),k=part+':'+id;
  let verified=false;
  try{
    if(kind==='Undo'){if(!previous)return;restore(previous)}
    if(kind==='Reset'){
      if(id==='master'){const data=lib.snapshot();data.styles[part]={};lib.restore(data)}
      else lib.reset(part,id);
      delete layouts[k];
    }
    if(kind==='Apply'){
      const field=at('Val');
      if(part==='dropdown'&&field.type==='number'){
        const font=at('Prop').value==='fontSize',n=field.valueAsNumber;
        if(!Number.isInteger(n)||n<(font?10:0)||n>(font?18:22)){
          at('Status').textContent=font?'下拉菜单字号应为10–18 px，未保存。':'下拉菜单圆角应为0–22 px，未保存。';
          return;
        }
      }
      if(!field.reportValidity()){at('Status').textContent='输入无效，本次未保存，原设置不变。';return;}
      if((isWork(id)||tablePart(id,part)||summaryPart(id,part)||productReturn(id,part))&&at('Prop').value==='fontSize'&&field.valueAsNumber>22){
        at('Status').textContent='列表控件字号应为 10–22 px，本次未保存。';return;
      }
      if(id===requestFormId&&part==='back'&&at('Prop').value==='fontSize'&&field.valueAsNumber>22){
        at('Status').textContent='返回按钮字号应为 10–22 px，本次未保存。';return;
      }
      if(id===centerStyleId&&at('Prop').value==='fontSize'&&field.valueAsNumber>22){
        at('Status').textContent='标题字号应为 10–22 px，本次未保存。';return;
      }
      if(id===readerId&&part==='back'&&at('Prop').value==='fontSize'&&field.valueAsNumber>24){
at('Status').textContent='返回按钮字号应为 10–24 px，本次未保存。';return;
}
const patch={[at('Prop').value]:field.type==='color'?field.value:field.valueAsNumber};
      if(id==='master')lib.define(part,patch);else lib.override(part,id,patch);
    }
    if(kind==='Layout'){
      const width=at('Width').value, useFixed=width==='fixed';
      const check=useFixed?['Gap','Pad','Fixed']:['Gap','Pad'];
      if(!check.every(n=>at(n).reportValidity())){at('Status').textContent='布局输入无效，本次未保存，原布局不变。';return;}
      // Keep an inactive input's draft in the control, but never save hidden draft values.
      const prior=layouts[k]?.fixed??layouts[part+':master']?.fixed;
      const lastFixed=Number.isInteger(prior)&&prior>=1&&prior<=4096?prior:280;
      layouts[k]={direction:at('Dir').value,width,fixed:useFixed?at('Fixed').valueAsNumber:lastFixed,
        gap:at('Gap').valueAsNumber,padding:at('Pad').valueAsNumber,align:at('Align').value,wrap:at('Wrap').checked};
    }
    const next=snapshot(),serialized=JSON.stringify(next);
    if(!verifiedWrite(old,serialized,kind))return;
    verified=true;
    observed=serialized;
    for(const item of Object.values(pending))item.rebase(old,next);
    pending[kind]?.clear(true);
    if(kind==='Reset')for(const item of Object.values(pending))item.clear();
    if(grant!==undefined)at(kind).focus();
    previous=kind==='Undo'?null:old;
    at('Undo').disabled=!previous;
    update();
    at('Status').textContent='本机已保存 · '+at('Status').textContent;
  }catch{
    if(verified){holdRead('本机值已读回，但显示未更新。请重新核对。');return}
    restore(old);refresh();at('Status').textContent='保存失败，已保留原设置';
  }
}
for(const n of ['Apply','Reset','Layout','Undo'])at(n).onclick=()=>act(n);
for(const n of ['Part','Scope'])at(n).onchange=update;
at('Width').onchange=()=>at('Fixed').parentNode.hidden=at('Width').value!=='fixed';
at('Prop').onchange=update;
for(const i of box.querySelectorAll('input'))i.required=i.type==='number';
box.addEventListener('keydown',e=>e.stopPropagation());
box.addEventListener('toggle',update);
canvas.addEventListener('load',e=>{
  const f=e.target;
  if(f.tagName!=='IFRAME')return;
  update();
  // The host activates the same-record result in the target listener,
  // after this capture listener. Refresh once only for that live document.
  if((f.closest('.frame')?.dataset.id==='public-search-result'||
     f.src===location.origin+'/gemini/public-resource-center.html')&&!identity(f)){
    const d=f.contentDocument;
    if(d)requestAnimationFrame(()=>{if(f.contentDocument===d&&identity(f))update()});
  }
},true);
new MutationObserver(update).observe(canvas,{childList:true});
// A slot switch and an async gallery render can change applicability without
// replacing the iframe. Re-check a bound count, never poll layout or reload.
new MutationObserver(records=>{
  if(records.some(r=>r.target.matches?.('.frame')))queueTargetCheck();
}).observe(canvas,{subtree:true,attributes:true,attributeFilter:['class','data-id']});
document.addEventListener('load',event=>{
  if(event.target?.matches?.('iframe[data-component-template]'))queueTargetCheck();
},true);
function readLocal(){
  let raw;
  try{
    raw=localStorage.getItem(key);
    restore(raw===null?structuredClone(defaults):JSON.parse(raw));
  }catch{
    holdRead(awaiting?.serialized!==undefined?'仍无法核实上次写入，请检查本机设置。未重复写入。':
      '无法读取本机组件设置。核对前不会写入。');
    return false;
  }
  observed=raw;update();return true;
}
addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return;
  previous=null;at('Undo').disabled=true;
  if(awaiting){
    notifyRead('本机设置发生变化，请重新核对。未自动写入。');return;
  }
  if(readLocal())notifyRead('本机组件设置已变化。未自动写入。');
});
const galleryOnly=id=>restricted(id)?null:id;
syncGallery=mountGallery({box,at,lib,active:()=>galleryOnly(active()),canvas,identity:f=>galleryOnly(identity(f)),update});
readLocal();