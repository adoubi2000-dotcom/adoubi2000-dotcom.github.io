(() => {
 const root='/visual-editor/', state={map:[],frame:null,node:null,binding:null,draft:null};
 const el=(tag,text,opts={})=>Object.assign(document.createElement(tag),{textContent:text},opts);
 const button=(text,id,handler)=>{const b=el('button',text,{id,type:'button'});b.onclick=handler;return b};
 const findFrame=()=>document.querySelector('.frame.focused iframe')||document.querySelector('.frame iframe');
 const selectedFrame=e=>Array.from(document.querySelectorAll('.frame iframe')).find(frame=>frame.contentWindow===e.source);
 const sourcePath=raw=>{const p=new URL(raw,location.origin).pathname;return p==='/visual-editor/front-home'?'/':p};
 const lookup=f=>{
  if(!f?.contentWindow||!f.contentDocument)return null;
  const here=sourcePath(f.contentWindow.location.href);
  const nodes=state.map.filter(x=>sourcePath(x.route)===here);
  return nodes.length===1?nodes[0]:nodes.find(x=>x.nodeId===f.closest('.frame')?.dataset.id)||null;
 };
 const onNative=(f,entry)=>!!entry&&lookup(f)===entry;
 const thumb=button('组件源码','f456-source-open',()=>{popup.showModal();activate(findFrame())});
 thumb.style.cssText='position:fixed;right:10px;top:56px;z-index:2050;border:1px solid #ccd8ed;background:white;color:#153770;padding:7px 11px;border-radius:8px;cursor:pointer';
 thumb.setAttribute('aria-haspopup','dialog');document.body.append(thumb);
 const thumbFloat=thumb.getAttribute('style');
 // On the canvas, keep the launcher's single node out of the actual return target.
 // At other scales the floating launcher must remain available, also while panning.
 const board=document.getElementById('canvas');
 const thumbSpace=document.createElement('style');
 thumbSpace.textContent='#canvas>.frame>.frame-head:has(>#f456-source-open){gap:4px;padding-inline:6px}';
 document.head.append(thumbSpace);
 let floating,thumbFrame=0;
 const avoidBack=()=>{
  if(!board||document.body.dataset.mode!=='browse'||document.body.dataset.scope!=='single')return;
  const back=board.querySelector('.frame>.frame-head>button.open-frame:is([data-directory-return],[data-work-return],[data-profile-return],[data-tk-return],[data-request-return],[data-archive-return])');
  if(!back?.getClientRects().length)return;
  if(thumb.parentNode===document.body){
   const r=thumb.getBoundingClientRect();
   floating={top:r.top,bottom:r.bottom,right:innerWidth-r.right,left:innerWidth-r.left};
  }
  if(!floating)return;
  const b=back.getBoundingClientRect();
  if(b.top<floating.bottom+2&&b.bottom>floating.top-2&&b.right>innerWidth-floating.left-2&&b.left<innerWidth-floating.right+2)return back;
 };
 const placeThumb=()=>{
  const slot=document.getElementById('aoto-canvas-file-tools');
  const inline=document.body.dataset.mode==='design'&&slot?.isConnected;
  const back=!inline&&avoidBack();
  const target=inline?slot:back?back.parentElement:document.body;
  if(target===thumb.parentNode)return;
  const focused=document.activeElement===thumb;
  if(inline){thumb.setAttribute('style','flex:none;white-space:nowrap');slot.prepend(thumb);}
  else if(back){
   thumb.setAttribute('style','flex:none;white-space:nowrap;color:#153770;background:white;border:1px solid #ccd8ed;border-radius:8px;cursor:pointer;font-size:14px;padding:5px 3px;min-height:32px');
   back.before(thumb);
  }else{thumb.setAttribute('style',thumbFloat);document.body.append(thumb);}
  if(focused&&document.activeElement===document.body)thumb.focus({preventScroll:true});
 };
 const settleThumb=()=>{
  if(!thumbFrame)thumbFrame=requestAnimationFrame(()=>{thumbFrame=0;placeThumb()});
 };
 new MutationObserver(placeThumb).observe(document.body,{attributes:true,attributeFilter:['data-mode','data-scope']});
 if(board)new MutationObserver(settleThumb).observe(board,{childList:true,subtree:true,attributes:true,attributeFilter:['style']});
 addEventListener('resize',settleThumb);
 placeThumb();
 let parentPick=null;
 const pickOutside=button('选上层：搜索结果区','f456-pick-search-parent',useParent);
 pickOutside.hidden=true;
 pickOutside.style.cssText='position:fixed;right:10px;top:93px;z-index:2050;border:1px solid #ccd8ed;background:white;color:#153770;padding:7px 11px;border-radius:8px;cursor:pointer';
 pickOutside.setAttribute('aria-haspopup','dialog');document.body.append(pickOutside);
 const popup=el('dialog','',{id:'f456-source-panel'});
 popup.style.cssText='position:fixed;top:80px;right:10px;left:auto;bottom:auto;max-width:min(420px,calc(100vw - 24px));width:420px;max-height:calc(100dvh - 105px);margin:0;border:1px solid #ccd8ed;border-radius:12px;padding:12px;overflow:auto;color:#142642;background:#fff';
 popup.setAttribute('aria-label','组件源码与隔离改动');
 const header=el('h2','组件源码');
 const close=button('关闭','f456-source-close',()=>popup.close());
 const menu=el('select','',{id:'f456-source-binding'});
 const controls=el('div','');const read=el('pre','',{id:'f456-source-read'});
 read.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;background:#f4f7fb;padding:8px;max-height:28vh;overflow:auto';
 const status=el('p','',{id:'f456-source-status'});status.setAttribute('role','status');
 const change=el('input','',{id:'f456-css-value',type:'number',min:'-0.12',max:'0.12',step:'0.001'});change.setAttribute('aria-label','字距 em');
 const numbers=el('div','',{id:'f456-draft'});const fieldLabel=el('label','字距（em）',{htmlFor:change.id});numbers.append(fieldLabel,change);
 const highlight=button('定位到页面','f456-source-locate',()=>{
  if(leafId(state.binding?.id)&&!leafCurrent(sourceLeaf,state.binding)){releaseLeaf();return}
  if(state.binding===p12H1.binding&&!p12H1.current(state.frame,state.node)){p12H1.release();return}  if(state.binding===p22Binding&&!p22Live(p22Proof,state.frame)){status.textContent='当前页没有可信的同一标题';return}
  const f=state.frame,b=state.binding;numbers.hidden=true;popup.close();
  const matches=f?.contentDocument?.querySelectorAll(b?.selector||'bad-tag');
  if(!matches||matches.length!==1||!matches[0].getClientRects().length){popup.showModal();status.textContent='当前页没有唯一可见的对应组件';numbers.hidden=!state.draft;return}
  const item=matches[0];item.scrollIntoView({block:'center',inline:'nearest'});
  item.animate([{outline:'3px solid #005dff',outlineOffset:'4px'},{outline:'3px solid #75a8ff',outlineOffset:'1px'}],{duration:1850});
  f.focus();status.textContent='已定位到页面';numbers.hidden=!state.draft;
 });
 const save=button('写入隔离源码','f456-draft-save',()=>modify('set'));
 const undo=button('撤销源码改动','f456-draft-undo',()=>modify('undo'));
 numbers.append(save,undo);
 const pickInside=button('选上层：搜索结果区','f456-pick-search-parent-in-panel',useParent);
 pickInside.hidden=true;
 controls.append(el('label','当前页组件',{htmlFor:menu.id}),menu,highlight,pickInside);
 popup.append(header,close,controls,read,numbers,status);document.body.append(popup);
 menu.onchange=()=>show(menu.value===p12H1.binding.id?p12H1.binding:menu.value===p22Binding.id&&p22Live(p22Proof,state.frame)?p22Binding:state.node?.bindings.find(x=>x.id===menu.value)||null);
 const isDesign=()=>document.body.dataset.mode==='design';
 const leafRoutes=Object.freeze({'public-request-new':['request-title-input','/requests/new'],'public-profile':['record-tabs-all-owner','/admin/documents/my-records'],'route-058-admin-real-review':['review-queue-title-readonly','/admin/real-review'],'cases-list':['case-directory-title-readonly','/admin/cases'],'products-list':['product-home-title-readonly','/admin/products'],'analytics-dashboard':['analytics-overview-title-readonly','/admin/analytics'],'route-022-admin-upload':['upload-method-heading-readonly','/admin/upload'],'dam-library':['dam-fixed-heading-readonly','/admin/assets']});
 const nativeTableTitleSpecs=Object.freeze({
  'review-queue-title-readonly':Object.freeze({route:'/admin/real-review',panel:':scope > section.admin-panel:has(> form.real-review-queue-filters)',
   title:':scope > .panel-head.compact > div:first-child > h2',text:'审核任务队列',form:':scope > form.real-review-queue-filters',
   table:':scope > .workflow-admin-table-wrap > table.real-review-table',labels:Object.freeze(['资料','状态','版本','更新时间']),nativeNarrowHead:true}),
  'case-directory-title-readonly':Object.freeze({route:'/admin/cases',panel:':scope > section.admin-panel.product-master-panel.case-master-panel',
   title:':scope > .people-panel-head > div:first-child > h2',text:'案例管理',form:':scope > form.product-master-filters.case-master-filters',
   table:':scope > .product-master-table-wrap.case-master-table-wrap > table.product-master-table.case-master-table',
   labels:Object.freeze(['案例图','案例名称','行业 / 地区','关联产品','前台状态','素材','访问 / 下载','维护人','更新时间','操作']),nativeNarrowHead:false}),
  'product-home-title-readonly':Object.freeze({route:'/admin/products',panel:':scope > section.admin-panel.product-master-panel:not(.case-master-panel)',
   title:':scope > .people-panel-head > div:first-child > h2',text:'产品管理首页',form:':scope > form.product-master-filters',
   table:':scope > .product-master-table-wrap.product-master-list-wrap > table.product-master-table.product-master-list-table',
   labels:Object.freeze(['产品图','产品名称','系列','状态','完整度','资料数量','关联案例','维护人','更新时间','操作']),nativeNarrowHead:false}),
  'analytics-overview-title-readonly':Object.freeze({route:'/admin/analytics',
   panel:':scope > section[data-analytics-core="overview"][aria-labelledby="analytics-overview-heading"]',
   title:':scope > .analytics-overview-head > h2#analytics-overview-heading',text:'运营概览',
   formInMain:true,form:':scope > form.admin-panel.analytics-filter',
   staticPeer:Object.freeze({selector:':scope > .analytics-overview-head > span.section-kicker',text:'Operations overview'})}),
  'upload-method-heading-readonly':Object.freeze({route:'/admin/upload',panel:':scope > section[data-material-management-surface="upload"] > section.upload-wizard-layout',
   title:':scope > form.admin-upload-form.upload-wizard-card[data-admin-document-upload-form] > details.upload-method-panel > summary.upload-step-summary > div > h2',
   text:'选择文件或文件夹',form:':scope > form.admin-upload-form.upload-wizard-card[data-admin-document-upload-form]',
   staticPeer:Object.freeze({selector:':scope > form.admin-upload-form.upload-wizard-card[data-admin-document-upload-form] > details.upload-target-panel > summary.upload-step-summary > div > h2',text:'资料归属'})})
 });
 const nativeTableTitleSpec=id=>Object.hasOwn(nativeTableTitleSpecs,id)?nativeTableTitleSpecs[id]:null;
 const leafId=id=>id==='request-title-input'||id==='record-tabs-all-owner'||!!nativeTableTitleSpec(id)||id==='dam-fixed-heading-readonly';
 let sourceLeaf=null;
 function readNativeTableTitle(d,t,spec,owned=null){
  try{
   if(!spec||d.URL!==location.origin+spec.route)return false;
   const hidden='[hidden],[inert],[aria-hidden="true"]';
   if(d.readyState!=='complete'||!d.body?.matches('body.admin-body')||d.querySelector('base')||
      d.documentElement?.hasAttribute('data-ui-dirty')||d.documentElement?.hasAttribute('data-aoto-browse-mode'))return false;
   const nav=d.defaultView?.performance?.getEntriesByType('navigation')||[];
   if(nav.length!==1||nav[0].name!==d.URL||nav[0].responseStatus!==200||nav[0].redirectCount!==0)return false;
   const one=(root,s)=>{const picked=root.querySelectorAll(s);return picked.length===1?picked[0]:null};
   const visible=n=>{
    if(!n||n.ownerDocument!==d||!n.isConnected||n.closest(hidden)||!Array.from(n.getClientRects()).some(r=>r.width>0&&r.height>0))return false;
    for(let a=n;a;a=a.parentElement){
     const css=d.defaultView.getComputedStyle(a);
     if(a.ownerDocument!==d||!css||css.visibility!=='visible'||css.display==='none'||css.contentVisibility==='hidden'||Number(css.opacity)===0)return false;
    }
    return true;
   };
   const portal=one(d,'script[src="/visual-editor/portal.js"]');
   if(!portal||portal.hasAttribute('data-synth-ledger-run')||portal.hasAttribute('data-synth-member-run'))return false;
   const main=one(d,'main.admin-main'),box=main&&one(main,spec.panel);
   if(!box||box.closest(hidden))return false;
   const title=one(box,spec.title),form=one(spec.formInMain?main:box,spec.form);
   if(title!==t||!visible(t)||t.textContent.trim()!==spec.text||t.querySelector('a,button,[contenteditable],[tabindex]')||!visible(form))return false;
   if(spec===nativeTableTitleSpecs['upload-method-heading-readonly']){
    // The native upload form is only a container witness; don't inspect any actions/controls or treat it as read authorization.
    if(form.localName!=='form'||!form.hasAttribute('data-admin-document-upload-form'))return false;
   }else if(form.getAttribute('method')!=='get'||form.getAttribute('action')!==spec.route||
            form.querySelector('[formaction],[formmethod]'))return false;
   const sameFixed=(section,peer)=>!owned||(owned.title===t&&owned.form===form&&owned.table===section&&owned.head===peer);
   if(spec.staticPeer){
    const peer=one(box,spec.staticPeer.selector);
    if(!visible(peer)||peer.textContent.trim()!==spec.staticPeer.text||!sameFixed(box,peer))return false;
    return {title:t,form,table:box,head:peer};
   }
   const table=one(box,spec.table);
   const thead=table&&one(table,':scope > thead'),header=thead&&one(thead,':scope > tr'),labels=spec.labels;
   if(!visible(table)||header?.cells.length!==labels.length||!sameFixed(table,thead))return false;
   const view=d.defaultView, responsive=spec.nativeNarrowHead&&view.matchMedia('(max-width: 900px)').matches&&view.getComputedStyle(thead).display==='none';
   const cells=Array.from(header.cells), parts=[thead,header,...cells];
   if(responsive){
    if(!parts.every(n=>{const css=view.getComputedStyle(n);return n.ownerDocument===d&&n.isConnected&&!n.closest(hidden)&&
       !n.hasAttribute('style')&&!n.hasAttribute('class')&&css.visibility==='visible'&&css.contentVisibility!=='hidden'&&Number(css.opacity)>0}))return false;
   }else if(!parts.every(visible))return false;
   if(!cells.every((cell,i)=>cell.localName==='th'&&cell.textContent.trim()===labels[i]&&cell.colSpan===1&&cell.rowSpan===1))return false;
   return {title:t,form,table,head:thead};
  }catch{return false}
 }
 function watchNativeTableTitle(p,stop){
  const d=p.doc,t=p.target,owned=p.nativeTitleOwners;
  if(!owned||!readNativeTableTitle(d,t,nativeTableTitleSpec(p.binding.id),owned))return null;
  const {form,table,head}=owned,parents=new Set();
  for(const leaf of [t,head,form]){
   for(let n=leaf.parentElement;n&&n.ownerDocument===d;n=n.parentElement)parents.add(n);
  }
  const originals=new Set([t,form,table,head,...parents]);
  const attrs=['aria-hidden','hidden','inert','style','class','contenteditable','tabindex','colspan','rowspan','method','action'];
  const fixed=new MutationObserver(records=>{
   if(sourceLeaf!==p)return;
   const lost=records.some(r=>r.type==='childList'&&Array.from(r.removedNodes).some(n=>originals.has(n)));
   if(lost||!leafCurrent(p,p.binding))stop();
  });
  try{
   for(const leaf of [t,head])fixed.observe(leaf,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
   for(const n of parents){fixed.observe(n,{childList:true,attributes:true,attributeFilter:attrs});}
   fixed.observe(form,{attributes:true,attributeFilter:attrs});
   return fixed;
  }catch{fixed.disconnect();return null}
 }
 function damNativeTitleRead(d,t){
  try{
   const hidden='[hidden],[inert],[aria-hidden="true"]';
   if(d.readyState!=='complete'||!d.body?.matches('body.admin-body')||d.querySelector('base')||
      d.documentElement?.hasAttribute('data-ui-dirty')||d.documentElement?.hasAttribute('data-aoto-browse-mode'))return false;
   const one=(scope,s)=>{const matching=scope.querySelectorAll(s);return matching.length===1?matching[0]:null};
   const visible=n=>{
    const view=d.defaultView;
    if(!view||view.document!==d||!n||n.ownerDocument!==d||!n.isConnected||n.closest(hidden)||
       !Array.from(n.getClientRects()).some(r=>r.width>0&&r.height>0))return false;
    for(let a=n;a;a=a.parentElement){
     if(a.ownerDocument!==d)return false;
     const style=view.getComputedStyle(a);
     if(!style||style.visibility!=='visible'||style.display==='none'||style.contentVisibility==='hidden'||Number(style.opacity)===0)return false;
    }
    return true;
   };
   const main=one(d,'main.admin-main'), host=main&&one(main,'[data-admin-operations="assets"]');
   const titleBox=host&&one(host,':scope > section.admin-panel.asset-library-head');
   const layout=host&&one(host,':scope > .asset-library-layout');
   const title=titleBox&&one(titleBox,':scope > div:first-child > h2');
   const form=layout&&one(layout,':scope > .asset-library-main > .asset-library-toolbar > form.asset-library-search');
   return !!(title===t&&visible(title)&&visible(form)&&title.textContent.trim()==='素材库'&&
      !title.querySelector('a,button,input,[contenteditable],[tabindex]')&&form.getAttribute('action')==='/admin/assets'&&form.getAttribute('method')==='get');
  }catch{return false}
 }
 function leafCurrent(p,b){
  try{
   if(!p||p.binding!==b||!leafId(b?.id)||!isDesign())return false;
   const {frame:f,win:w,doc:d,node:n,target:t,owner}=p;
   const spec=leafRoutes[n.nodeId], frames=document.querySelectorAll('.frame.focused iframe');
   if(!spec||b.id!==spec[0]||n.route!==spec[1]||frames.length!==1||frames[0]!==f||
      !f.isConnected||f.ownerDocument!==document||f.closest('.frame.focused')!==owner||owner.dataset.id!==n.nodeId||
      f.getAttribute('src')!==spec[1]||f.hasAttribute('srcdoc')||f.contentDocument!==d||f.contentWindow!==w||
      w.frameElement!==f||w.parent!==window||d.defaultView!==w||d.location.href!==location.origin+spec[1]||
      !onNative(f,n)||!n.bindings.includes(b)||!t.isConnected||t.ownerDocument!==d||
      t.closest('[hidden],[inert],[aria-hidden="true"]')||!t.getClientRects().length)return false;
   const marks=d.querySelectorAll('[data-aoto-selected="1"]'), hits=d.querySelectorAll(b.selector), nativeSpec=nativeTableTitleSpec(b.id);
   return marks.length===1&&marks[0]===t&&hits.length===1&&hits[0]===t&&
    (b.id!=='record-tabs-all-owner'||t.textContent.trim()==='全部')&&(!nativeSpec||(!!p.nativeTitleOwners&&!!readNativeTableTitle(d,t,nativeSpec,p.nativeTitleOwners)))&&(b.id!=='dam-fixed-heading-readonly'||damNativeTitleRead(d,t));
  }catch{return false}
 }
 function proveLeaf(e,f,n){
  try{
   const spec=n&&leafRoutes[n.nodeId];if(!spec||!f||!isDesign()||e.source!==f.contentWindow||
    e.data.route!==spec[1]||typeof e.data.selector!=='string'||!e.data.selector.trim())return null;
   const d=f.contentDocument, sent=d.querySelectorAll(e.data.selector), marks=d.querySelectorAll('[data-aoto-selected="1"]');
   if(sent.length!==1||marks.length!==1||sent[0]!==marks[0]||e.data.tag!==marks[0].tagName.toLowerCase())return null;
   const bindings=n.bindings.filter(b=>b.id===spec[0]);if(bindings.length!==1)return null;
   const p={frame:f,win:e.source,doc:d,node:n,target:marks[0],owner:f.closest('.frame.focused'),binding:bindings[0]};
   const nativeSpec=nativeTableTitleSpec(p.binding.id);
   if(nativeSpec){
    const fixed=readNativeTableTitle(d,p.target,nativeSpec);if(!fixed)return null;
    p.nativeTitleOwners=Object.freeze(fixed);
   }
   return leafCurrent(p,p.binding)?p:null;
  }catch{return null}
 }
 function releaseLeaf(){
  const p=sourceLeaf;sourceLeaf=null;p?.cleanup?.();
  for(const o of Array.from(menu.options))if(leafId(o.value))o.remove();
  if(!leafId(state.binding?.id))return;
  show(null);
  const hint=document.getElementById('sourceHint');if(hint)hint.textContent='当前未单选可核实的组件。';
 }
 function acceptLeaf(p){
  if(sourceLeaf?.frame===p.frame&&sourceLeaf.doc===p.doc&&sourceLeaf.target===p.target&&sourceLeaf.binding===p.binding&&
      (!nativeTableTitleSpec(p.binding.id)||leafCurrent(sourceLeaf,p.binding)))return;
  releaseLeaf();sourceLeaf=p;
  const stop=()=>{if(sourceLeaf===p)releaseLeaf()};
  const watch=new MutationObserver(()=>{if(sourceLeaf===p&&!leafCurrent(p,p.binding))stop()});
  p.cleanup=()=>{watch.disconnect();p.nativeTitleWatch?.disconnect();p.frame.removeEventListener('load',stop);p.win.removeEventListener('pagehide',stop)};
  try{
   p.frame.addEventListener('load',stop);p.win.addEventListener('pagehide',stop);
   watch.observe(p.doc.documentElement,{subtree:true,attributes:true,attributeFilter:['data-aoto-selected']});
   watch.observe(p.owner,{attributes:true,attributeFilter:['class','data-id','hidden','aria-hidden','inert']});
   if(p.owner.parentNode)watch.observe(p.owner.parentNode,{childList:true});
   watch.observe(document.body,{attributes:true,attributeFilter:['data-mode']});
   if(nativeTableTitleSpec(p.binding.id)){p.nativeTitleWatch=watchNativeTableTitle(p,stop);if(!p.nativeTitleWatch)releaseLeaf();}
  }catch{releaseLeaf()}
 }
 function setParent(next){
  parentPick=next;
  pickOutside.hidden=!next||!isDesign();
  pickInside.hidden=pickOutside.hidden;
 }
 function useParent(event){
  if(!event.isTrusted||!isDesign()||!parentPick)return;
  const {frame,node,child,binding}=parentPick;
  const doc=frame.contentDocument, target=doc?.querySelector('#resultList');
  if(!onNative(frame,node)||!target||doc.querySelectorAll('#resultList').length!==1||!child.isConnected||child===target||!target.contains(child)||!target.getClientRects().length){
   setParent(null);return;
  }
  if(!popup.open)popup.showModal();
  activate(frame,binding);
  if(state.binding!==binding)return;
  setParent(null);
  frame.contentWindow.postMessage({type:'f456-select-search-result-list'},location.origin);
  status.textContent='已选上层：搜索结果区';
 }
 new MutationObserver(()=>{if(!isDesign())setParent(null)}).observe(document.body,{attributes:true,attributeFilter:['data-mode']});
 async function fetchData(href,init){
  const r=await fetch(root+href,{cache:'no-store',...init});const json=await r.json();
  if(!r.ok)throw Error(json.error||'读取失败');return json;
 }
 const isText=b=>b?.edit?.kind==='literal-text'&&b.edit.status==='isolated-edit';
 const keyFor=()=>state.node.nodeId+'/'+state.binding.id;
 function show(binding){
  if(leafId(binding?.id)&&!leafCurrent(sourceLeaf,binding))binding=null;
  state.binding=binding;state.draft=null;numbers.hidden=true;status.textContent='';
  if(!binding){read.textContent='当前页暂无可核实的绑定；不会显示猜测的源码。';highlight.disabled=true;return}
  menu.value=binding.id;highlight.disabled=false;if(binding===p12H1.binding){if(!p12H1.current(state.frame,state.node)){p12H1.release();return}read.textContent=[binding.renderer,...binding.assets].map(x=>[x.kind,x.file+':'+x.line,x.sourceLayer,x.anchor].join('  ')).join('\n\n');return}
  const route=state.node.routeRegistration||state.node.routeOwner||state.node.router||(function p18StaticRouteOrigin(){ try{ const node=state.node,key='public-product-archive',route='/products/official-cn-product-m-series?lang=zh'; if(node.nodeId!==key||node.route!==route||node.templateRoute!=='/products/:id (archived)'|| node.sourceContract!=='public-product-archive-native'||state.binding!==binding|| !node.bindings.includes(binding)||!["public-product-archive-disclosure","public-product-archive-product-back","public-product-archive-case-back"].includes(binding.id)|| binding.renderer?.file!=='component'|| binding.renderer.sha256!=='0000000000000000000000000000000000000000000000000000000000000000')return null; const f=state.frame,d=f.contentDocument,w=f.contentWindow,url='https://xiaoao-canvas.vercel.app'+route; if(window!==window.top||location.origin!=='https://xiaoao-canvas.vercel.app'||location.pathname!=='/visual-editor/'|| !f.isConnected||f.ownerDocument!==document||document.querySelectorAll('.frame iframe').length!==1|| f.closest('.frame')?.dataset.id!==key||f.closest('[inert],[hidden],[aria-hidden="true"]')|| f.hasAttribute('srcdoc')||f.getAttribute('src')!==route||state.doc!==d||state.href!==url||d.defaultView!==w|| w.frameElement!==f||w.parent!==window||d.URL!==url||w.location.href!==url||d.readyState!=='complete')return null; const body=d.querySelectorAll('.public-product-detail-shell > .detail-layout > section.archived-product-notice'); if(body.length!==1||!body[0].getClientRects().length||body[0].closest('[hidden],[inert],[aria-hidden="true"]'))return null; return {"file":"component","line":4667,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"R6c 归档路由定义（静态）"}; }catch{return null} })();
  const liveStyle=state.node.nodeId==='route-049-admin-documents-dashboard'?(()=>{try{const d=state.frame?.contentDocument,r=d?.documentElement,g=binding.g5Style;if(!d||d!==state.doc||d.URL!==location.origin+'/admin/documents/dashboard'||state.href!==d.URL||state.node.route!=='/admin/documents/dashboard'||!state.node.bindings?.includes(binding)||!state.frame.isConnected||state.frame.contentWindow!==d.defaultView||d.defaultView.frameElement!==state.frame||!r||r.dataset.g5!==state.node.nodeId||r.dataset.aotoVisualPolish!=='on'||r.hasAttribute('data-v63')||r.hasAttribute('data-v63-node')||!g||g.bundle!=='canvas-live/portal.css'||g.file!=='source-files/gemini-admin-a/route-049-admin-documents-dashboard.css'||g.sha256!=='0000000000000000000000000000000000000000000000000000000000000000'||g.line!=={"admin-a3-title":45,"admin-a3-workspace":44,"admin-a3-entries":46,"admin-a3-materials":52,"admin-a3-ledger":53,"admin-a3-placement":54,"admin-a3-metrics":55}[binding.id]||g.bundleLine!==g.line+1339)return null;const links=d.querySelectorAll('#canvas-polish'),l=links[0],s=l?.sheet;if(links.length!==1||l.ownerDocument!==d||!l.isConnected||l.tagName!=='LINK'||l.rel!=='stylesheet'||l.href!==location.origin+'/visual-editor/portal.css'||l.media!=='all'||l.disabled!==false||!s||s.ownerNode!==l||s.href!==l.href||s.disabled!==false||!['','all'].includes(s.media?.mediaText)||!Array.from(d.styleSheets).includes(s)||!s.cssRules?.length)return null;return g;}catch{return null}})():state.frame?.contentDocument?.documentElement.dataset.g5===state.node.nodeId?(binding.g5Style||state.node.g5Style):null;
  const p24Doc=state.frame?.contentDocument,p24Modes=p24Doc?.documentElement.dataset;
  const p24Here=state.node.nodeId==='public-toolkit'&&state.frame?.closest('.frame')?.dataset.id==='public-toolkit'&&p24Doc?.location.origin===location.origin&&p24Doc.location.pathname+p24Doc.location.search==='/toolkit?tab=catalog'&&!p24Doc.location.hash;
  const p24Native=p24Here?{"filters-disclosure":{"kind":"renderer","file":"native-text-overlays/338bdafdba8612a9.mjs","line":2196,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"R6c 运行模板"},"results-toolbar":{"kind":"renderer","file":"native-text-overlays/338bdafdba8612a9.mjs","line":2181,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"R6c 运行模板"}}[binding.id]:null;
  const p24Style=p24Here&&p24Modes.v63Node==='public-toolkit'&&p24Modes.v63==='apple'&&(!p24Doc.documentElement.hasAttribute('data-g5')||p24Modes.g5==='public-toolkit')?{"apple":{"filters-disclosure":{"kind":"style","file":"canvas-live/studio.js","line":88,"anchor":"","sourceLayer":"6.3 runtime-derived CSS 76a4e588; origin apple-public-toolkit.css ed4bfe81","sha256":"0000000000000000000000000000000000000000000000000000000000000000"},"results-toolbar":{"kind":"style","file":"canvas-live/studio.js","line":87,"anchor":"","sourceLayer":"6.3 runtime-derived CSS 76a4e588; origin apple-public-toolkit.css ed4bfe81","sha256":"0000000000000000000000000000000000000000000000000000000000000000"}},"gemini":{"filters-disclosure":{"kind":"style","file":"gemini-public-toolkit.css","line":3,"anchor":"","sourceLayer":"gemini · cec3f931","sha256":"0000000000000000000000000000000000000000000000000000000000000000"},"results-toolbar":{"kind":"style","file":"gemini-public-toolkit.css","line":2,"anchor":"","sourceLayer":"gemini · cec3f931","sha256":"0000000000000000000000000000000000000000000000000000000000000000"}}}[p24Modes.v63]?.[binding.id]:null;
  const p16Visible=state.node.nodeId==='public-products'&&state.frame?.closest('.frame')?.dataset.id==='public-products'&&state.doc===p24Doc&&p24Doc?.location.origin===location.origin&&p24Doc.location.pathname==='/products'&&p24Modes?.v63Node==='public-products'&&['gemini','apple'].includes(p24Modes.v63)&&(!p24Doc.documentElement.hasAttribute('data-g5')||p24Modes.g5==='public-products');
  const p16Native=p16Visible?{"product-directory-heading":{"kind":"renderer","file":"native-text-overlays/a5576f03cbfec1c2.mjs","line":15,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"R6c 运行模板"},"results-main":{"kind":"renderer","file":"native-text-overlays/a5576f03cbfec1c2.mjs","line":30,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"R6c 运行模板"}}[binding.id]:null;
  const p16Style=p16Native?{"gemini":{"product-directory-heading":{"kind":"style","file":"canvas-live/studio.js","line":477,"anchor":"","sourceLayer":"R6c gemini · 41cd6179"},"results-main":{"kind":"style","file":"canvas-live/studio.js","line":488,"anchor":"","sourceLayer":"R6c gemini · 41cd6179"}},"apple":{"product-directory-heading":{"kind":"style","file":"canvas-live/studio.js","line":571,"anchor":"","sourceLayer":"R6c apple · 3704f3b1"},"results-main":{"kind":"style","file":"canvas-live/studio.js","line":582,"anchor":"","sourceLayer":"R6c apple · 3704f3b1"}}}[p24Modes.v63]?.[binding.id]:null;
  const a1Style01=state.node.nodeId!=='materials-list'?null:(()=>{
   try{
    // Source readout only. The original authorized host, never this lookup, owns presentation.
    const f=state.frame,d=f?.contentDocument,u="/admin/materials?module=toolkit&placement=all&sort=title-asc&listView=compact&page=2";
    const isGemini=!!d&&d.documentElement.matches('html[data-v63="gemini"][data-v63-node="materials-list"][data-aoto-visual-polish="off"]:not([data-g5])');
    if(!d||state.doc!==d||state.href!==d.location.href||state.binding!==binding||!f.isConnected||f.ownerDocument!==document||d.defaultView!==f.contentWindow||
      d.defaultView.frameElement!==f||d.readyState!=='complete'||f.closest('.frame')?.dataset.id!=='materials-list'||
      document.querySelectorAll('.frame iframe').length!==1||document.querySelector('.frame iframe')!==f||
      f.closest('[hidden],[inert],[aria-hidden="true"]')||!onNative(f,state.node)||
      state.node.route!==u||state.node.templateRoute!=='/admin/materials'||d.location.href!==location.origin+u||
      d.querySelector('base')||!state.node.bindings.includes(binding)||
      !(isGemini||d.documentElement.matches('html[data-v63="apple"][data-v63-node="materials-list"][data-aoto-visual-polish="off"]:not([data-g5])')))return null;
    const one=q=>{const hits=d.querySelectorAll(q);return hits.length===1?hits[0]:null};
    if(!['canvas-gemini','canvas-polish'].every(k=>one('link#'+k+'[rel=stylesheet]')?.media==='not all'))return null;
    const work=one('[data-material-list-workbench]'),target=one(binding.selector);
    if(!work||!target||!work.contains(target)||target.closest('[hidden],[inert],[aria-hidden="true"]')||!target.getClientRects().length)return null;
    if(document.body?.dataset.mode==='design'||!d.documentElement.hasAttribute('data-aoto-browse-mode')||d.documentElement.hasAttribute('data-ui-dirty')||!d.body?.matches('body.admin-body')||d.URL!==d.location.href||f.src!==location.origin+u)return null;
    const note=one('[data-material-list-workbench] .material-list-heading > div > p');
    if(!note||!work.contains(note)||!note.textContent.trim()||note.textContent.includes('数量暂不可用')||d.querySelector('.db-blocked-guide'))return null;
    const owned=Array.from(d.head.querySelectorAll('style')).filter(n=>n.textContent.includes('[data-v63-node="materials-list"]'));
    if(owned.length!==1)return null;
    const s=owned[0];
    if(s.textContent!==(isGemini?"html[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel .material-list-heading > div > h2 { font-size:16px; line-height:1.3; color:#111827; font-weight:600; }\nhtml[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel > form.admin-tools[method=\"get\"][action=\"/admin/materials\"] > input.admin-search[name=\"q\"]:not([type=\"hidden\"]):not([hidden]):not(:disabled) { border-radius:8px; color:#111827; }\nhtml[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel > form.admin-tools[method=\"get\"][action=\"/admin/materials\"] > select.material-list-sort[name=\"sort\"]:not([hidden]):not(:disabled) { border-radius:8px; font-size:13px; }\nhtml[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section[data-cms-field=\"card\"] table.material-admin-table > thead > tr > th { font-size:12px; font-weight:600; color:#6b7280; background:#f7f8fa; border-color:#eaecef; }\n@media (max-width:900px){html[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section[data-cms-field=\"card\"] > div.admin-table-wrap.material-admin-table-wrap[data-material-list-view=\"compact\"] > table.admin-table.material-admin-table:only-of-type:has(> thead:only-of-type > tr:only-child > th:nth-child(10):last-child) > tbody:only-of-type > tr:has(> td:first-child + td + td[data-label=\"\\005DE5\\005177\\005305\\005165\\0053E3\"] + td[data-label=\"\\0072B6\\006001\"] + td + td + td + td[data-label=\"\\0066F4\\0065B0\\0065F6\\0095F4\"] + td + td:last-child):not(:has(> td:is([colspan],[rowspan]))):not([hidden],[inert],[data-loading],[aria-hidden],[aria-busy],[role],[class]):not(:is([hidden],[inert],[aria-hidden=\"true\"],[aria-busy=\"true\"],[data-loading],.loading,.error-inline,.is-loading,[role=\"alert\"]) *) > td:is(:nth-child(3),:nth-child(4),:nth-child(8)):not([class],[role],[style],[tabindex],[contenteditable],[hidden],[inert],[aria-hidden],[aria-busy],[data-loading])::before{color:#374151}}@media (max-width:900px){\nhtml[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) > body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide,.relation-empty-guide,.error-inline,[role=\"alert\"],>p.info-inline[role=\"status\"])) > section[data-cms-field=\"card\"] > .material-admin-table-wrap[data-material-list-view=\"compact\"] > table.material-admin-table > tbody > tr:not([hidden],[inert],[aria-hidden=\"true\"]):has(>td.material-title-cell:nth-child(2)):has(>td.material-row-actions:nth-child(10):last-child>a.material-edit-action[href]) > td:is(.material-title-cell:nth-child(2),:nth-child(4):not(.material-row-actions)) > details.material-row-detail:not([hidden],[inert],[aria-hidden=\"true\"]):not(:has(a,button,input,select,form,[tabindex],[contenteditable])) > summary:first-child{box-sizing:border-box;min-height:44px;padding-block:11px;font-size:.875rem;line-height:1.5;white-space:normal;overflow-wrap:anywhere;}\nhtml[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) > body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide,.relation-empty-guide,.error-inline,[role=\"alert\"],>p.info-inline[role=\"status\"])) > section[data-cms-field=\"card\"] > .material-admin-table-wrap[data-material-list-view=\"compact\"] > table.material-admin-table > tbody > tr:not([hidden],[inert],[aria-hidden=\"true\"]):has(>td.material-title-cell:nth-child(2)):has(>td.material-row-actions:nth-child(10):last-child>a.material-edit-action[href]) > td:is(.material-title-cell:nth-child(2),:nth-child(4):not(.material-row-actions)) > details.material-row-detail:not([hidden],[inert],[aria-hidden=\"true\"]):not(:has(a,button,input,select,form,[tabindex],[contenteditable])) > summary:first-child:not(:hover,:focus-visible){color:#41587a;text-decoration:underline;text-decoration-color:#b8cae4;text-underline-offset:.18em;}\nhtml[data-v63=\"gemini\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) > body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide,.relation-empty-guide,.error-inline,[role=\"alert\"],>p.info-inline[role=\"status\"])) > section[data-cms-field=\"card\"] > .material-admin-table-wrap[data-material-list-view=\"compact\"] > table.material-admin-table > tbody > tr:not([hidden],[inert],[aria-hidden=\"true\"]):has(>td.material-title-cell:nth-child(2)):has(>td.material-row-actions:nth-child(10):last-child>a.material-edit-action[href]) > td:is(.material-title-cell:nth-child(2),:nth-child(4):not(.material-row-actions)) > details.material-row-detail:not([hidden],[inert],[aria-hidden=\"true\"]):not(:has(a,button,input,select,form,[tabindex],[contenteditable]))[open] > small:last-child:not([hidden],[inert],[aria-hidden=\"true\"]){color:#41587a;font-size:.875rem;line-height:1.5;white-space:normal;overflow-wrap:anywhere;}\n}\n":"html[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel .material-list-heading > div > h2 { font-size:19px; line-height:1.3; font-weight:650; letter-spacing:-.02em; }\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel > form.admin-tools[method=\"get\"][action=\"/admin/materials\"] > input.admin-search[name=\"q\"]:not([type=\"hidden\"]):not([hidden]):not(:disabled) { color:#1d1d1f; font-size:16px; background:#f6f7f9; }\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel > form.admin-tools[method=\"get\"][action=\"/admin/materials\"] > select.material-list-sort[name=\"sort\"]:not([hidden]):not(:disabled) { border-radius:11px; font-size:14px; background:white; color:#515156; }\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section.toolbar-panel > form.admin-tools[method=\"get\"][action=\"/admin/materials\"] > select.material-list-sort[name=\"sort\"]:not([hidden]):not(:disabled):not(:focus-visible) { border:1px solid #c7cbd3; box-shadow:none; }\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"]:not([data-g5]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section[data-cms-field=\"card\"] table.material-admin-table > thead > tr > th { background:#f6f7f9; color:#515156; font-weight:600; }\n@media (max-width:900px){html[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide)) > section[data-cms-field=\"card\"] > div.admin-table-wrap.material-admin-table-wrap[data-material-list-view=\"compact\"] > table.admin-table.material-admin-table:only-of-type:has(> thead:only-of-type > tr:only-child > th:nth-child(10):last-child) > tbody:only-of-type > tr:has(> td:first-child + td + td[data-label=\"\\005DE5\\005177\\005305\\005165\\0053E3\"] + td[data-label=\"\\0072B6\\006001\"] + td + td + td + td[data-label=\"\\0066F4\\0065B0\\0065F6\\0095F4\"] + td + td:last-child):not(:has(> td:is([colspan],[rowspan]))):not([hidden],[inert],[data-loading],[aria-hidden],[aria-busy],[role],[class]):not(:is([hidden],[inert],[aria-hidden=\"true\"],[aria-busy=\"true\"],[data-loading],.loading,.error-inline,.is-loading,[role=\"alert\"]) *) > td:is(:nth-child(3),:nth-child(4),:nth-child(8)):not([class],[role],[style],[tabindex],[contenteditable],[hidden],[inert],[aria-hidden],[aria-busy],[data-loading])::before{color:#515156}}@media (max-width:900px){\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) > body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide,.relation-empty-guide,.error-inline,[role=\"alert\"],>p.info-inline[role=\"status\"])) > section[data-cms-field=\"card\"] > .material-admin-table-wrap[data-material-list-view=\"compact\"] > table.material-admin-table > tbody > tr:not([hidden],[inert],[aria-hidden=\"true\"]):has(>td.material-title-cell:nth-child(2)):has(>td.material-row-actions:nth-child(10):last-child>a.material-edit-action[href]) > td:is(.material-title-cell:nth-child(2),:nth-child(4):not(.material-row-actions)) > details.material-row-detail:not([hidden],[inert],[aria-hidden=\"true\"]):not(:has(a,button,input,select,form,[tabindex],[contenteditable])) > summary:first-child{box-sizing:border-box;min-height:44px;padding-block:11px;font-size:.875rem;line-height:1.5;white-space:normal;overflow-wrap:anywhere;}\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) > body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide,.relation-empty-guide,.error-inline,[role=\"alert\"],>p.info-inline[role=\"status\"])) > section[data-cms-field=\"card\"] > .material-admin-table-wrap[data-material-list-view=\"compact\"] > table.material-admin-table > tbody > tr:not([hidden],[inert],[aria-hidden=\"true\"]):has(>td.material-title-cell:nth-child(2)):has(>td.material-row-actions:nth-child(10):last-child>a.material-edit-action[href]) > td:is(.material-title-cell:nth-child(2),:nth-child(4):not(.material-row-actions)) > details.material-row-detail:not([hidden],[inert],[aria-hidden=\"true\"]):not(:has(a,button,input,select,form,[tabindex],[contenteditable])) > summary:first-child:not(:hover,:focus-visible){color:#515156;text-decoration:underline;text-decoration-color:#c7cbd3;text-underline-offset:.18em;}\nhtml[data-v63=\"apple\"][data-v63-node=\"materials-list\"][data-aoto-visual-polish=\"off\"][data-aoto-browse-mode]:not([data-g5],[data-ui-dirty]) > body.admin-body main.admin-main [data-material-list-workbench]:not(:has(.db-blocked-guide,.relation-empty-guide,.error-inline,[role=\"alert\"],>p.info-inline[role=\"status\"])) > section[data-cms-field=\"card\"] > .material-admin-table-wrap[data-material-list-view=\"compact\"] > table.material-admin-table > tbody > tr:not([hidden],[inert],[aria-hidden=\"true\"]):has(>td.material-title-cell:nth-child(2)):has(>td.material-row-actions:nth-child(10):last-child>a.material-edit-action[href]) > td:is(.material-title-cell:nth-child(2),:nth-child(4):not(.material-row-actions)) > details.material-row-detail:not([hidden],[inert],[aria-hidden=\"true\"]):not(:has(a,button,input,select,form,[tabindex],[contenteditable]))[open] > small:last-child:not([hidden],[inert],[aria-hidden=\"true\"]){color:#515156;font-size:.875rem;line-height:1.5;white-space:normal;overflow-wrap:anywhere;}\n}\n")||s.media||!s.isConnected||s.ownerDocument!==d||s.disabled||!s.sheet||s.sheet.ownerNode!==s||s.sheet.disabled||s.sheet.cssRules.length!==(isGemini?6:7))return null;
    const readsMounted01=()=>{
     try{
      if('aoto337Material01Seen_5acc69212ffe73e6d9ce57df_b7df15c67d56b047' in window||typeof aoto337Material01Seen_5acc69212ffe73e6d9ce57df_b7df15c67d56b047!=='function'||!Object.isFrozen(aoto337Material01Seen_5acc69212ffe73e6d9ce57df_b7df15c67d56b047)||Function.prototype.toString.call(aoto337Material01Seen_5acc69212ffe73e6d9ce57df_b7df15c67d56b047)!=="(f,d,s,mode)=>{try{const x=live,m=mounted;if(!x||!m||(mode!=='gemini'&&mode!=='apple')||x.f!==f||x.d!==d||m.d!==d||m.mode!==mode||m.style!==s||inspect(x)!==d)return false;return live===x&&mounted===m&&x.w===f.contentWindow&&d===f.contentDocument&&d.documentElement.dataset.v63Node===id&&d.documentElement.dataset.v63===mode&&s.isConnected===true&&s.ownerDocument===d&&s.parentNode===d.head&&s.textContent===css[mode]&&s.media===''&&!s.disabled&&s.sheet?.ownerNode===s&&!s.sheet.disabled&&p01LiveSheet(s,mode)}catch{return false}}")return false;
      const at=location.origin+'/visual-editor/',scripts=Array.from(document.scripts).filter(k=>k.src===at+'studio.js'||k.src===at+'source-pane.js');
      if(scripts.length!==2||scripts[0].src!==at+'studio.js'||scripts[1].src!==at+'source-pane.js'||scripts[0].defer!==false||scripts[1].defer!==true||scripts.some(k=>k.ownerDocument!==document||k.parentElement!==document.body||k.isConnected!==true||k.type||k.hasAttribute('async')||k.hasAttribute('nomodule')))return false;
      return aoto337Material01Seen_5acc69212ffe73e6d9ce57df_b7df15c67d56b047(f,d,s,isGemini?'gemini':'apple')===true;
     }catch{return false}
    };
    if(!readsMounted01())return null;
    const refs=isGemini?{"admin-a1-title":{"selector":".admin-main [data-material-list-workbench] .material-list-heading h2","file":"component","line":761,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · Gemini","file":"canvas-live/studio.js","line":2614,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · Gemini · 资料列表 · 窄版样式","sheetLine":1,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]},"admin-a1-search":{"selector":".admin-main [data-material-list-workbench] input.admin-search[name=q]","file":"component","line":763,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · Gemini","file":"canvas-live/studio.js","line":2615,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · Gemini · 资料列表 · 窄版样式","sheetLine":2,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]},"admin-a1-sort":{"selector":"body.admin-body .admin-main [data-material-list-workbench] .toolbar-panel form.admin-tools select.material-list-sort","file":"component","line":766,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · Gemini","file":"canvas-live/studio.js","line":2616,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · Gemini · 资料列表 · 窄版样式","sheetLine":3,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]},"admin-a1-table":{"selector":".admin-main [data-material-list-workbench] .material-admin-table-wrap","file":"component","line":558,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · Gemini","file":"canvas-live/studio.js","line":2617,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · Gemini · 表格容器内的列标题 · 不含表体","sheetLine":4,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]}}:{"admin-a1-title":{"selector":".admin-main [data-material-list-workbench] .material-list-heading h2","file":"component","line":761,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · 6.3","file":"canvas-live/studio.js","line":2618,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · 6.3 · 资料列表 · 窄版样式","sheetLine":1,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]},"admin-a1-search":{"selector":".admin-main [data-material-list-workbench] input.admin-search[name=q]","file":"component","line":763,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · 6.3","file":"canvas-live/studio.js","line":2619,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · 6.3 · 资料列表 · 窄版样式","sheetLine":2,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]},"admin-a1-sort":{"selector":"body.admin-body .admin-main [data-material-list-workbench] .toolbar-panel form.admin-tools select.material-list-sort","file":"component","line":766,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · 6.3","file":"canvas-live/studio.js","line":2620,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · 6.3 · 资料列表 · 窄版样式","sheetLine":3,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"},{"kind":"css · 6.3","file":"canvas-live/studio.js","line":2621,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · 6.3 · 排序 · 非键盘焦点附加","sheetLine":4,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]},"admin-a1-table":{"selector":".admin-main [data-material-list-workbench] .material-admin-table-wrap","file":"component","line":558,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","styles":[{"kind":"css · 6.3","file":"canvas-live/studio.js","line":2622,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"选取时 · 6.3 · 表格容器内的列标题 · 不含表体","sheetLine":5,"sheetSHA256":"0000000000000000000000000000000000000000000000000000000000000000"}]}};
    if(!Object.prototype.hasOwnProperty.call(refs,binding.id))return null;
    const row=refs[binding.id];
    if(row.selector!==binding.selector||row.file!==binding.renderer.file||row.sha256!==binding.renderer.sha256||row.line!==binding.renderer.line)return null;
    const ruleApplies=(n,x)=>{
     const rule=s.sheet.cssRules[x.sheetLine-1], q=x.anchor.slice(0,-1).trim();
     return rule?.type===1&&typeof rule.selectorText==='string'&&n.matches(q)&&n.matches(rule.selectorText);
    };
    if(binding.id==='admin-a1-table'){
     const headers=target.querySelectorAll(':scope > table.material-admin-table > thead > tr');
     if(headers.length!==1||!target.contains(headers[0]))return null;
     const cells=Array.from(headers[0].children);
     if(cells.length!==10||!cells.every(c=>c.tagName==='TH'&&!c.children.length&&!c.matches('a,button,input,select,textarea,[role],[onclick],[tabindex],[contenteditable]')&&ruleApplies(c,row.styles[0])))return null;
     return cells.some(c=>!c.closest('[hidden],[inert],[aria-hidden="true"]')&&c.getClientRects().length)?row.styles:null;
    }
    if(!ruleApplies(target,row.styles[0]))return null;
    return row.styles.filter(x=>ruleApplies(target,x));
   }catch{return null}
  })();
  read.textContent=[binding.renderer,...(binding.assets||[]),...(a1Style01||[]),...(p16Native?[p16Native]:[]),...(p24Native?[p24Native]:[]),...(p16Style?[p16Style,...(function p16WidthSource(){ try{ if(!p16Visible||!p16Native||!p16Style||binding.id!=='product-directory-heading'||binding.selector!=='.product-portal-hero h2'|| state.binding!==binding||!state.node.bindings.includes(binding)||binding.renderer?.sha256!=='0000000000000000000000000000000000000000000000000000000000000000')return []; const f=state.frame,d=p24Doc,w=d.defaultView,r=d.documentElement,mode=p24Modes.v63; if(state.doc!==d||f.contentDocument!==d||f.contentWindow!==w||w.frameElement!==f||!f.isConnected|| f.ownerDocument!==document||f.getAttribute('src')!=='/products'||f.hasAttribute('srcdoc')||d.location.search!=='?lang=zh'|| f.closest('[inert],[hidden],[aria-hidden="true"]')||document.querySelectorAll('.frame iframe').length!==1|| state.href!==d.location.href||d.URL!==state.href||d.readyState!=='complete'||d.location.hash|| !r.hasAttribute('data-aoto-browse-mode')||r.hasAttribute('data-ui-dirty')|| f.clientWidth!==390||w.innerWidth!==390||!w.matchMedia('screen and (width:390px)').matches)return []; const spec={"gemini":{"baseLine":477,"mediaLine":533,"line":536,"media":"(max-width:900px)","font":"23px","base":"html[data-v63=\"gemini\"][data-v63-node=\"public-products\"]:is(:not([data-g5]),[data-g5=\"public-products\"]) .product-list-page .product-portal-hero h2 {font-size:26px;line-height:1.3;letter-spacing:0;color:#0f172a;font-weight:700;margin:0}","anchor":""},"apple":{"baseLine":571,"mediaLine":619,"line":622,"media":"(max-width:660px)","font":"25px","base":"html[data-v63=\"apple\"][data-v63-node=\"public-products\"]:is(:not([data-g5]),[data-g5=\"public-products\"]) .product-list-page .product-portal-hero h2 {color:var(--a63-ink,#1d1d1f);font-size:clamp(29px,2.7vw,49px);font-weight:650;line-height:1.25;letter-spacing:-.045em;margin:0;overflow-wrap:anywhere;}","anchor":""}}[mode]; if(!spec||p16Style.line!==spec.baseLine||!spec.base.startsWith(p16Style.anchor)||!w.matchMedia(spec.media).matches)return []; const heads=d.querySelectorAll(binding.selector),t=heads[0]; if(heads.length!==1||!t.isConnected||t.ownerDocument!==d||!t.getClientRects().length|| !t.matches('.public-product-shell.product-list-page > .product-portal-hero > div > h2')|| t.closest('[inert],[hidden],[aria-hidden="true"]')||w.getComputedStyle(t).visibility!=='visible'||w.getComputedStyle(t).fontSize!==spec.font)return []; const seen=[...d.head.querySelectorAll('style')].filter(s=>s.textContent.includes(spec.base)||s.textContent.includes(spec.anchor)); if(seen.length!==1)return []; const style=seen[0],sheet=style.sheet; if(style.parentNode!==d.head||!style.isConnected||style.media||!sheet||sheet.ownerNode!==style||sheet.disabled|| style.textContent.split(spec.base).length!==2||style.textContent.split(spec.anchor).length!==2|| style.textContent.indexOf(spec.base)>=style.textContent.indexOf(spec.anchor))return []; const rr=[...sheet.cssRules],mq=rr.filter(x=>x.type===4&&x.media.mediaText.replace(/\s+/g,'')===spec.media); if(!mq.length)return []; const selector=spec.anchor.split('{')[0].replace(/\s+/g,''),same=x=>x.type===1&&x.selectorText.replace(/\s+/g,'')===selector&&t.matches(x.selectorText); const base=rr.filter(same),matched=mq.flatMap(m=>[...m.cssRules].filter(same)); if(base.length!==1||matched.length!==1||matched[0].style.fontSize!==spec.font||(mode==='apple'&&matched[0].style.lineHeight!=='1.26')||rr.indexOf(base[0])>=rr.indexOf(matched[0].parentRule))return []; return [{kind:'style',file:p16Style.file,line:spec.line,sourceLayer:'R6c '+mode+' · 390px 匹配的窄屏规则来源 · '+spec.media+' · 计算字号 '+spec.font,anchor:spec.anchor}]; }catch{return []} })()]:p24Style?[p24Style]:liveStyle?[liveStyle]:[]),...ledgerCaptionOrigins(binding,liveStyle),...(route?[{...route,kind:'router'}]:[])].map(x=>[x.kind||'renderer',x.file+':'+x.line,x.sourceLayer||'f582',x.anchor].join('  ')).join('\n\n');
  const textMode=isText(binding);if(binding.edit?.kind!=='css-property'&&!textMode)return;
  change.type=textMode?'text':'number';if(textMode)change.maxLength=48;else change.removeAttribute('maxlength');fieldLabel.textContent=textMode?'组件文字':'字距（em）';change.setAttribute('aria-label',textMode?'组件文字':'字距 em');
  fetchData(textMode?'source-text-draft.json?key='+encodeURIComponent(keyFor()):'source-draft.json').then(data=>{if(state.binding!==binding)return;state.draft=data;change.value=data.value;numbers.hidden=false;undo.disabled=!data.changed;save.disabled=!!data.locked;
   if(textMode&&data.actualAnchor)read.textContent=read.textContent.replace(binding.renderer.anchor,data.actualAnchor);
   status.textContent=(data.changed?'已读回隔离改动':'源文件未改')+' · '+data.sha256.slice(-8);
  }).catch(e=>{status.textContent=e.message});
 }
 function activate(frame,explicit=null){
  const prev=state.binding, next=lookup(frame);
  const keep=frame&&frame===state.frame&&state.doc===frame.contentDocument&&next===state.node&&state.href===frame.contentWindow.location.href;
  if(!explicit&&keep&&prev)explicit=prev;
  state.frame=frame;state.doc=frame?.contentDocument;state.href=frame?.contentWindow?.location.href;
  state.node=next;menu.replaceChildren();
  const node=state.node;
  if(!onNative(frame,node)){
   show(null);
   if(frame&&frame.contentDocument?.readyState!=='complete'){
    frame.addEventListener('load',()=>{if(popup.open&&state.frame===frame)activate(frame)},{once:true});
   }
   return;
  }
  if(explicit===p12H1.binding&&!p12H1.current(frame,node)){p12H1.release();show(null);return}  const visible=node.bindings.filter(b=>{
   if(leafId(b.id)&&!leafCurrent(sourceLeaf,b))return false;
   try{return frame.contentDocument.querySelectorAll(b.selector).length===1&&frame.contentDocument.querySelector(b.selector).getClientRects().length>0}catch{return false}
  });
  if(p22Live(p22Proof,frame))visible.push(p22Binding);if(p12H1.current(frame,node))visible.push(p12H1.binding);
  menu.append(...visible.map(b=>new Option(b.label||b.id,b.id)));
  show(explicit&&visible.includes(explicit)?explicit:visible[0]||null);
 }
 async function modify(op){
  if(!state.draft)return;const textMode=isText(state.binding);
  save.disabled=undo.disabled=true;const current=state.frame;
  try{
   const body={op,value:change.value,nodeId:state.node.nodeId,bindingId:state.binding.id,key:keyFor(),expectedSHA256:state.draft.sha256};
   const data=await fetchData(textMode?'source-text-draft.json':'source-draft.json',{method:'POST',headers:{'content-type':'application/json','x-aoto-source-draft':textMode?'f456-text':'f456-css'},body:JSON.stringify(body)});
   if(current.isConnected&&state.frame===current)current.contentWindow.location.reload();
   if(textMode&&data.actualAnchor){const before=state.draft.actualAnchor||state.binding.renderer.anchor;read.textContent=read.textContent.replace(before,data.actualAnchor)}
   state.draft=data;change.value=data.value;
   status.textContent=(op==='undo'?'源码与原始哈希已恢复':'隔离源码已落盘')+' · '+data.sha256.slice(-8);
  }catch(e){status.textContent=e.message}
  finally{save.disabled=false;undo.disabled=!state.draft?.changed}
 }

/* #22 R6c original browser DOM only. No postMessage acceptance. Does not change default events or perform a request. */
const P22_TITLE='#resultList .resource-result-grid > a.search-result-card.resource-result-card[data-material-result-link] > .resource-result-main > .resource-result-title > h3';
function watchP22NativeTitle(frame, owner){
 const close=()=>{};
 try {
  const w=frame?.contentWindow,d=frame?.contentDocument, top=owner.window, host=top.location.origin;
  if(!w||!d||w===top||d.defaultView!==w||w.parent!==top||w.frameElement!==frame)return close;
  let alive=true,sequence=0;
  const uri=()=>w.location.href;
  function clean(){alive=false;sequence++;w.removeEventListener('click',capture,true);w.removeEventListener('pagehide',clean,true);}
  function live(href){
   try{
    const u=new URL(href);
    return alive&&owner.isDesign()===true&&owner.observedDocument(frame)===d&&owner.resolvePage(frame)==='public-search'&&
      frame.isConnected&&frame.closest('.frame')?.dataset.id==='public-search'&&frame.contentWindow===w&&frame.contentDocument===d&&
      d.defaultView===w&&w.frameElement===frame&&w.parent===top&&d.URL===href&&uri()===href&&
      u.origin===host&&u.pathname==='/search'&&!u.hash&&!u.username&&!u.password;
   }catch{return false}
  }
  const exactly=(root,sel)=>{const x=root.querySelectorAll(sel);return x.length===1?x[0]:null};
  function allowedTitle(t,d){
   const list=exactly(d,'#resultList');
   if(!list||!list.isConnected||t?.tagName!=='H3'||t.ownerDocument!==d||!t.isConnected||
      !t.getClientRects().length||t.closest('[hidden],[inert],[aria-hidden="true"]')||!list.contains(t)||!t.matches(P22_TITLE))return false;
   const linked=h=>{
    const a=h.closest('a.search-result-card[data-material-result-link]');
    if(!a||a.hasAttribute('download')||a.target)return false;
    const u=new URL(a.href);
    return u.origin===host&&!u.username&&!u.password&&u.pathname==='/materials/qa-figma-material-1';
   };
   const candidates=[...list.querySelectorAll('.resource-result-grid > a.search-result-card.resource-result-card[data-material-result-link] > .resource-result-main > .resource-result-title > h3')].filter(h=>linked(h));
   return candidates.length===1&&candidates[0]===t;
  }
  function capture(event){
   const dispatch=++sequence;
   try {
    if(!event.isTrusted||event.button!==0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||
       event.currentTarget!==w||event.view!==w)return;
    const t=event.target,href=uri();
    if(!live(href)||!allowedTitle(t,d))return;
    queueMicrotask(()=>{
     try{
      if(dispatch!==sequence||!live(href)||!allowedTitle(t,d)||exactly(d,'[data-aoto-selected="1"]')!==t)return;
      // Deliver an object reference from the browser's actual click, never a message or inferred ancestor.
      owner.onNativeTitle(Object.freeze({frame,document:d,originalHref:href,element:t,key:'search-qa-result-title'}));
     }catch{}
    });
   }catch{}
  }
  w.addEventListener('click',capture,true);w.addEventListener('pagehide',clean,true);
  return clean;
 }catch{return close}
}

 const p22Binding=Object.freeze({"id":"search-qa-result-title","label":"合成资料结果标题","selector":"#resultList .resource-result-grid > a.search-result-card.resource-result-card[data-material-result-link]:is([href=\"/materials/qa-figma-material-1\"],[href^=\"/materials/qa-figma-material-1?\"],[href^=\"/materials/qa-figma-material-1#\"]) > .resource-result-main > .resource-result-title > h3","renderer":{"kind":"renderer","file":"native-text-overlays/1d2ca560cee8261a.mjs","line":1223,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","anchor":"","sourceLayer":"R6c"}});

 const p22Ready=new WeakMap();
 function p22SingleFrame(frame){
  if(!frame?.isConnected||document.body.dataset.scope!=='single')return false;
  const frames=document.querySelectorAll('.frame iframe'), single=document.querySelectorAll('.frame.focused[data-id="public-search"] iframe');
  return frames.length===1&&frames[0]===frame&&single.length===1&&single[0]===frame;
 }
 function p22DropOwn(){
  p22Proof=null;p22Echo=null;
  if(state.binding!==p22Binding)return;
  menu.querySelector('option[value="search-qa-result-title"]')?.remove();
  show(null);
 }

 let p22Proof=null, p22Echo=null;
 function p22Live(proof,frame){
  try{
   const d=frame?.contentDocument, marks=d?.querySelectorAll('[data-aoto-selected="1"]'), lists=d?.querySelectorAll('#resultList'), place=d?.querySelectorAll(p22Binding.selector);
   return !!proof&&proof.frame===frame&&proof.document===d&&p22SingleFrame(frame)&&p22Ready.get(frame)?.d===d&&
    frame.contentWindow.location.href===proof.originalHref&&d.URL===proof.originalHref&&
    d.defaultView===frame.contentWindow&&new URL(d.URL).origin===location.origin&&lookup(frame)?.nodeId==='public-search'&&isDesign()&&
    marks?.length===1&&marks[0]===proof.element&&lists?.length===1&&lists[0].contains(proof.element)&&
    place?.length===1&&place[0]===proof.element&&proof.element.isConnected&&proof.element.getClientRects().length>0;
  }catch{return false}
 }
 function p22MatchingEcho(e,frame,d,target){
  const pending=p22Echo;
  if(!pending||pending.consumed||pending.proof!==p22Proof||performance.now()>=pending.until||!p22Live(pending.proof,frame))return false;
  const proof=pending.proof, message=e.data;
  if(e.origin!==location.origin||e.source!==frame.contentWindow||d!==proof.document||target!==proof.element||
     message?.tag!=='h3'||message.route!==new URL(proof.originalHref).pathname+new URL(proof.originalHref).search||
     typeof message.selector!=='string'||!message.selector)return false;
  try{
   const hits=d.querySelectorAll(message.selector);
   if(hits.length!==1||hits[0]!==proof.element)return false;
  }catch{return false}
  pending.consumed=true;
  return true; // Confirm an already delivered native click. Messages cannot create proof.
 }
 function p22Native(proof){
  p22Proof=proof;p22Echo=null;
  if(!p22Live(proof,proof.frame)){p22Proof=null;return}
  p22Echo={proof,until:performance.now()+500};
  setParent(null);
  activate(proof.frame,p22Binding);
 }
 function p22FrameLoaded(f,event){
  try{
   const d=f?.contentDocument;
   if(!event.isTrusted||event.target!==f||f.localName!=='iframe'||!p22SingleFrame(f))return;
   p22Ready.get(f)?.end();p22Ready.delete(f);
   if(p22Proof?.frame===f){p22Proof=null;p22Echo=null}
   if(!d||d.defaultView!==f.contentWindow||d.location.origin!==location.origin||d.location.pathname!=='/search')return;
   const pair={d,end:()=>{}};
   p22Ready.set(f,pair);
   pair.end=watchP22NativeTitle(f,{window,isDesign:()=>p22SingleFrame(f)&&isDesign(),observedDocument:frame=>p22Ready.get(frame)?.d,resolvePage:frame=>lookup(frame)?.nodeId,onNativeTitle:p22Native});
  }catch{}
 }
 const p22Watched=new Map();
 function p22RefreshFrames(){
  const queried=[...document.querySelectorAll('.frame.focused[data-id="public-search"] iframe')];
  const current=new Set(queried.filter(p22SingleFrame));
  if(p22Proof&&!p22SingleFrame(p22Proof.frame))p22DropOwn();
  for(const [frame,handler] of p22Watched){
   if(current.has(frame))continue;
   frame.removeEventListener('load',handler);p22Ready.get(frame)?.end();p22Ready.delete(frame);p22Watched.delete(frame);
   if(p22Proof?.frame===frame){p22Proof=null;p22Echo=null}
  }
  for(const f of current){
   if(p22Watched.has(f))continue;
   const h=event=>p22FrameLoaded(f,event);
   p22Watched.set(f,h);
   f.addEventListener('load',h);
  }
 }
 // Already loaded without an observed native iframe event stays closed. Never synthesize load.
 const p22FrameObserver=new MutationObserver(p22RefreshFrames);
 p22FrameObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-id','data-scope','class']});
 p22RefreshFrames();const p12H1=(()=>{ const binding=Object.freeze({"id":"case-directory-fixed-h1","label":"案例展示 · 原版标题（只读）","selector":"body.public-workbench-body.public-active-cases > main.public-workbench-shell > section.public-workbench-canvas > div.public-workbench-content > section.public-case-shell > div.public-product-shell-head > div > h1:only-of-type","renderer":{"kind":"renderer","file":"native-text-overlays/3fb600a4a4ee1b84.mjs","line":349,"anchor":"","sourceLayer":"原版正文","sha256":"0000000000000000000000000000000000000000000000000000000000000000"},"assets":[{"kind":"css","file":"component","line":871,"anchor":"","sourceLayer":"原版通用","sha256":"0000000000000000000000000000000000000000000000000000000000000000"},{"kind":"css","file":"component","line":45,"anchor":"","sourceLayer":"原版案例","sha256":"0000000000000000000000000000000000000000000000000000000000000000"},{"kind":"router","file":"component","line":4702,"anchor":"","sourceLayer":"原版路由","sha256":"0000000000000000000000000000000000000000000000000000000000000000"}]}); const id='public-cases',route='/cases',url=location.origin+route; let owner=null,pending=null,proof=null,watch=null; function only(d,s){const x=d.querySelectorAll(s);return x.length===1?x[0]:null} function original(x){ try{ const {f,w,d,t}=x; if(owner!==x||window!==window.top||location.origin!=='https://xiaoao-canvas.vercel.app'||location.pathname!=='/visual-editor/'|| !f.isConnected||f.closest('.frame')?.dataset.id!==id||f.getAttribute('src')!==route||f.contentDocument!==d|| f.contentWindow!==w||w.frameElement!==f||w.parent!==window||d.defaultView!==w||w.location.href!==url||d.URL!==url|| d.readyState!=='complete'||d.querySelector('base')||!t?.isConnected||t.ownerDocument!==d||only(d,binding.selector)!==t|| t.childNodes.length!==1||t.firstChild.nodeType!==3||t.firstChild.data!=='案例展示'|| t.closest('[hidden],[inert],[aria-hidden="true"],[contenteditable],[data-aoto-inline-editing]'))return false; if(t.hasAttribute('style')||t.closest('[data-admin-ui-id]'))return false; const nav=w.performance.getEntriesByType('navigation'); if(nav.length!==1||nav[0].name!==url||nav[0].type!=='navigate'||nav[0].responseStatus!==200|| nav[0].redirectCount!==0||nav[0].workerStart!==0)return false; const br=only(d,'script[src="/visual-editor/bridge.js"]'); return br?.src===location.origin+'/visual-editor/bridge.js'; }catch{return false} } function eligible(x,node){ try{ if(!original(x)||!isDesign()||document.body.dataset.scope!=='single'||!document.body.classList.contains('compare')|| node?.nodeId!==id||node.route!==route||lookup(x.f)!==node||node.bindings.map(b=>b.id).join('|')!=='case-directory-search-submit|case-directory-filter|case-directory-card-to-detail'|| only(document,'.frame iframe')!==x.f||only(document,'.frame.focused[data-id="public-cases"] iframe')!==x.f|| x.f.closest('[hidden],[inert],[aria-hidden="true"]'))return false; const {t,d}=x,r=d.documentElement; if(r.dataset.aotoVisualPolish!=='off'||r.matches('[data-g5],[data-v63],[data-v63-node],[data-aoto-browse-mode],[data-ui-dirty]')|| !t.getClientRects().length||only(d,'[data-aoto-selected="1"]')!==t)return false; for(const [key,file] of [['canvas-gemini','gemini.css'],['canvas-polish','portal.css']]){ const s=only(d,'[id="'+key+'"]'); if(s?.localName!=='link'||s.parentNode!==d.body||s.rel!=='stylesheet'||s.media!=='not all'|| s.href!==location.origin+'/visual-editor/'+file)return false; if(key==='canvas-gemini'&&s.nextElementSibling!==only(d,'link#canvas-polish'))return false; } return true; }catch{return false} } function current(frame,node){return !!proof&&proof.x===owner&&proof.x.f===frame&&proof.node===node&&eligible(proof.x,node)} function release(){ pending=null;proof=null;watch?.disconnect();watch=null; menu.querySelector('option[value="case-directory-fixed-h1"]')?.remove(); if(state.binding===binding)show(null); const hint=document.getElementById('sourceHint'); if(hint?.textContent===binding.renderer.file+':'+binding.renderer.line)hint.textContent='当前没有经核实的组件源码绑定。'; } function stop(x){ if(owner!==x)return; owner=null;x.stop.abort();if(pending||proof)release(); } function capture(x,e){ if(owner!==x||!e.isTrusted||e.currentTarget!==x.w)return; if(pending||proof)release(); if(!e.defaultPrevented||e.button!==0||e.altKey||e.shiftKey||e.ctrlKey||e.metaKey||e.target!==x.t||popup.open)return; try{ const node=lookup(x.f); if(!eligible(x,node))return; const mark={x,node,at:performance.now()};pending=mark; watch=new MutationObserver(records=>{ const z=pending||proof; if(!z||z.x!==x)return; for(const r of records){ if(r.type==='childList'&&(r.target===x.t||[...r.removedNodes].some(n=>n===x.f||n===x.t||n.contains?.(x.f)||n.contains?.(x.t))))return release(); if(r.target===document.body&&((r.attributeName==='data-mode'&&r.oldValue!=='design')||(r.attributeName==='data-scope'&&r.oldValue!=='single')))return release(); if((r.target===x.t&&r.attributeName==='data-aoto-selected'&&r.oldValue!=='1')||(r.target===x.f&&r.attributeName==='src'))return release(); } if(!eligible(x,z.node))release(); }); watch.observe(document.body,{childList:true,subtree:true,attributes:true,attributeOldValue:true,attributeFilter:['class','data-mode','data-scope','data-id','src','hidden','inert','aria-hidden']}); watch.observe(x.d,{childList:true,subtree:true,characterData:true,attributes:true,attributeOldValue:true,attributeFilter:['data-admin-ui-id','style','data-aoto-selected','class','contenteditable','data-aoto-inline-editing','hidden','inert','aria-hidden','href','id','src','media','rel','data-aoto-visual-polish','data-g5','data-v63','data-v63-node','data-ui-dirty','data-aoto-browse-mode']}); queueMicrotask(()=>{ if(pending!==mark)return; try{ const age=performance.now()-mark.at; if(owner!==x||!(age>=0&&age<1000)||popup.open||!eligible(x,node))return release(); pending=null;proof=mark; popup.showModal(); if(!current(x.f,node)){release();show(null);return} activate(x.f,binding); if(state.binding!==binding||!current(x.f,node))return release(); const hint=document.getElementById('sourceHint'); if(hint)hint.textContent=binding.renderer.file+':'+binding.renderer.line; }catch{release()} }); }catch{release()} } function ignore(e,frame,node){ const x=owner; if(!x||frame!==x.f||node?.nodeId!==id||node.route!==route||e.source!==x.w||e.origin!==location.origin)return false; return current(frame,node)||e.data?.type==='aoto-select'&&e.data.tag==='h1'&&e.data.route===route&&x.d===frame.contentDocument; } document.addEventListener('load',e=>{ const f=e.target; if(!e.isTrusted||f?.localName!=='iframe')return; if(owner?.f===f)stop(owner); try{ if(f.closest('.frame')?.dataset.id!==id||f.getAttribute('src')!==route)return; const d=f.contentDocument,w=f.contentWindow; if(d?.URL!==url||w?.location.href!==url)return; if(owner)stop(owner); const x={f,w,d,t:only(d,binding.selector),stop:new w.AbortController()}; owner=x;if(!original(x)){stop(x);return} const opts={capture:true,passive:true,signal:x.stop.signal}; for(const name of ['pagehide','hashchange','popstate'])w.addEventListener(name,()=>stop(x),opts); w.addEventListener('click',event=>capture(x,event),opts); }catch{if(owner?.f===f)stop(owner)} },true); popup.addEventListener('close',()=>{if(pending||proof)release()}); return Object.freeze({binding,current,ignore,release}); })();

 window.addEventListener('message',e=>{
  if(e.origin!==location.origin)return;
  if(e.data?.type==='aoto-selection-count'){
   if(sourceLeaf?.win===e.source&&(e.data.count!==1||!leafCurrent(sourceLeaf,sourceLeaf.binding)))releaseLeaf();
   return;
  }
  if(e.data?.type!=='aoto-select')return;
  const frame=selectedFrame(e), node=lookup(frame);
  if(!frame)return;
  const hint=document.getElementById('sourceHint'), precise=proveLeaf(e,frame,node);
  if(precise){
   acceptLeaf(precise);
   if(!leafCurrent(sourceLeaf,precise.binding))return;
   if(!popup.open)popup.showModal();
   activate(frame,precise.binding);
   if(hint&&state.binding===precise.binding)hint.textContent=(precise.binding.id==='record-tabs-all-owner'?'所属组件：个人资料记录筛选条 · ':'')+precise.binding.renderer.file+':'+precise.binding.renderer.line;
   return;
  }
  if(sourceLeaf)releaseLeaf();
  if(!onNative(frame,node)){if(hint&&(/^public-/.test(frame.closest('.frame')?.dataset.id)||sourcePath(frame.contentWindow.location.href)==='/preview'))hint.textContent='当前没有经核实的组件源码绑定。';return}
  if(p12H1.ignore(e,frame,node)){
   const ownerDoc=frame.contentDocument;
   const selected=ownerDoc?.querySelector('[data-aoto-selected="1"]');
   setTimeout(()=>{
    if(!hint||frame.contentDocument!==ownerDoc||!selected?.isConnected||
       ownerDoc.querySelectorAll('[data-aoto-selected="1"]').length!==1||
       ownerDoc.querySelector('[data-aoto-selected="1"]')!==selected)return;
    if(p12H1.current(frame,node))hint.textContent=p12H1.binding.renderer.file+':'+p12H1.binding.renderer.line;
    else if((hint.textContent||'').startsWith('shell · '))hint.textContent='该元素未绑定可核实源码。';
   },0);
   return;
  }
  const d=frame.contentDocument, mark=d.querySelector('[data-aoto-selected="1"]');
  let target=mark;try{if(!target&&e.data.selector)target=d.querySelector(e.data.selector)}catch{}
  const p22EchoConfirmed=p22MatchingEcho(e,frame,d,target);
  if(!p22EchoConfirmed&&p22Echo?.proof===p22Proof&&performance.now()<p22Echo.until&&
     p22Live(p22Proof,frame)&&d===p22Proof.document&&target===p22Proof.element)return;
  if(!p22EchoConfirmed&&p22Proof?.frame===frame){p22Proof=null;p22Echo=null}
  if(!target){setParent(null);return}
  const container=node.nodeId==='public-search'&&isDesign()?d.querySelector('#resultList'):null;
  const pick=container&&container!==target&&container.contains(target)&&d.querySelectorAll('#resultList').length===1
   ?node.bindings.find(x=>x.id==='search-results'&&x.selector==='#resultList'):null;
  const record=pick?{frame,node,child:target,binding:pick}:null;
  setParent(record);
  if(record)frame.addEventListener('load',()=>{if(parentPick===record)setParent(null)},{once:true});
  if(p22EchoConfirmed)return; // Old explicit parent affordance remains; do not replace proven H3.
  let binding=node.bindings.find(x=>{if(leafId(x.id))return false;try{return d.querySelectorAll(x.selector).length===1&&target.matches(x.selector)}catch{return false}});
  // Only known children of the new shortcuts/search forms can select their own published container.
  // A search result's ancestor is still an explicitly chosen parent, never inferred.
  if(!binding&&d.documentElement.dataset.g5===node.nodeId&&!container?.contains(target)){
   const allow=node.nodeId==='public-home'?['home-quick','home-search']:node.nodeId==='public-search'?['search-form']:[];
   binding=node.bindings.find(x=>{
    if(!allow.includes(x.id))return false;
    try{return d.querySelectorAll(x.selector).length===1&&target.closest(x.selector)?.getClientRects().length>0}catch{return false}
   });
  }
  if(!binding&&state.frame===frame){state.binding=null;state.draft=null;state.doc=null;}
  if(hint)hint.textContent=binding?binding.renderer.file+':'+binding.renderer.line:'该元素未绑定可核实源码。';
  // The generic shell hint may arrive later on the same selection event.
  // Never present it as the verified source of this native Case heading.
  if(!binding&&node.nodeId==='public-cases'&&target.tagName==='H1'&&hint)setTimeout(()=>{
   if(frame.contentDocument===d&&d.querySelectorAll('[data-aoto-selected="1"]').length===1&&
      d.querySelector('[data-aoto-selected="1"]')===target&&
      (hint.textContent||'').startsWith('shell · ')&&!p12H1.ignore(e,frame,node))hint.textContent='该元素未绑定可核实源码。';
  },0);
  if(binding){
   activate(frame,binding);
  }
 });
 fetchData('source-map.json').then(x=>{
  if(!Array.isArray(x))return;
  state.map=x;
  if(popup.open&&!state.node)activate(findFrame());
 }).catch(e=>{status.textContent=e.message});
 function ledgerCaptionOrigins(binding,liveStyle){
  // Read only the two old references already selected. This cannot grant or verify a session.
  try{
   const a4=binding?.id==='admin-a4-title';
   if((!a4&&binding?.id!=='admin-a5-return')||!liveStyle||binding.g5Style!==liveStyle||
      state.binding!==binding||!popup.open||menu.value!==binding.id||!state.node||binding.edit)return [];
   const spec=a4?{"node":{"nodeId":"documents-list","route":"/admin/documents","sourceRoute":"/admin/documents","templateRoute":"/admin/documents","sourceContract":"documents-list","geminiAnchor":"admin-a4-upload-ledger","routeRegistration":{"file":"component","line":5012,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"f582 原生路由"}},"binding":{"id":"admin-a4-title","label":"上传台账标题","selector":".admin-main .admin-panel:has(.document-manage-grid) .panel-head h2","renderer":{"file":"component","line":154,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"f582"},"assets":[{"file":"component","line":3367,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"f582","kind":"css · 原生"},{"kind":"js · 样式路由","file":"canvas-live/portal.js","line":107,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"本机画板"}],"g5Style":{"kind":"css · Gemini A4","sourceLayer":"本机优化样式","file":"source-files/gemini-admin-a/documents-list.css","line":53,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","bundle":"canvas-live/portal.css","bundleLine":1498}},"refs":[{"kind":"js · 标题来源","sourceLayer":"增强态条件改名，不表示当前生效","file":"canvas-live/portal.js","line":724,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","anchor":""}]}:{"node":{"nodeId":"documents-detail","route":"/admin/documents/qa-figma-document-1","sourceRoute":"/admin/documents/qa-figma-document-1","templateRoute":"/admin/documents/:id","sourceContract":"documents-detail","geminiAnchor":"admin-a5-upload-detail","routeRegistration":{"file":"component","line":5013,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"f582 原生路由"}},"binding":{"id":"admin-a5-return","label":"返回列表","selector":".admin-main .detail-main a.back-link","renderer":{"file":"component","line":284,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"f582"},"assets":[{"file":"component","line":3367,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"f582","kind":"css · 原生"},{"kind":"js · 样式路由","file":"canvas-live/portal.js","line":108,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"本机画板"}],"g5Style":{"kind":"css · Gemini A5","sourceLayer":"本机优化样式","file":"source-files/gemini-admin-a/documents-detail.css","line":41,"anchor":"","sha256":"0000000000000000000000000000000000000000000000000000000000000000","bundle":"canvas-live/portal.css","bundleLine":1619}},"refs":[{"kind":"js · 条件改名","file":"canvas-live/portal.js","line":729,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"增强态返回文字，非跳转逻辑","anchor":""},{"kind":"css · 后续字重","file":"source-files/gemini-admin-a/documents-detail.css","line":82,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"增强态条件规则","anchor":"","bundle":"canvas-live/portal.css","bundleLine":1660},{"kind":"css · 前置箭头","file":"source-files/gemini-admin-a/documents-detail.css","line":83,"sha256":"0000000000000000000000000000000000000000000000000000000000000000","sourceLayer":"增强态条件规则","anchor":"","bundle":"canvas-live/portal.css","bundleLine":1661}]};
   const n=state.node,f=state.frame,d=state.doc,w=f?.contentWindow,r=d?.documentElement;
   const one=(obj,q)=>{const hits=obj.querySelectorAll(q);return hits.length===1?hits[0]:null};
   const same=(u,v)=>u===v||!!(u&&v&&typeof u==='object'&&typeof v==='object'&&
    Array.isArray(u)===Array.isArray(v)&&Object.keys(u).length===Object.keys(v).length&&
    Object.keys(v).every(k=>Object.prototype.hasOwnProperty.call(u,k)&&same(u[k],v[k])));
   if(!same(binding,spec.binding)||!Object.keys(spec.node).every(k=>same(n[k],spec.node[k]))||
      !Array.isArray(n.bindings)||n.bindings.length!==5||n.bindings.filter(b=>b.id===binding.id).length!==1||
      !n.bindings.includes(binding)||!Array.isArray(state.map)||state.map.filter(x=>x.nodeId===n.nodeId||x.route===n.route).length!==1||
      !state.map.includes(n)||n.routeOwner||n.router||!onNative(f,n))return [];
   const url=location.origin+n.route,hidden='[hidden],[inert],[aria-hidden="true"]';
   if(window.top!==window||location.origin!=='https://xiaoao-canvas.vercel.app'||location.pathname!=='/visual-editor/'||
      !f?.isConnected||f.ownerDocument!==document||one(document,'.frame iframe')!==f||!f.getClientRects().length||
      !f.checkVisibility?.({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true})||
      f.closest('.frame')?.dataset.id!==n.nodeId||f.closest(hidden)||document.body?.dataset.mode==='design'||
      !d||d!==f.contentDocument||w!==d.defaultView||w.frameElement!==f||w.parent!==window||
      d.readyState!=='complete'||d.URL!==url||state.href!==url||w.location.href!==url||f.src!==url||
      !d.body?.matches('body.admin-body')||d.querySelector('base,.db-blocked-guide')||
      !r.hasAttribute('data-aoto-browse-mode')||r.hasAttribute('data-ui-dirty')||
      r.hasAttribute('data-v63')||r.hasAttribute('data-v63-node')||r.dataset.g5!==n.nodeId||
      r.dataset.aotoVisualPolish!=='on')return [];
   const scr=one(d,'script[src="/visual-editor/portal.js"]');
   if(!scr||scr.src!==location.origin+'/visual-editor/portal.js'||scr.hasAttribute('data-synth-member-run')||
      one(d,'[data-synth-ledger-run]')!==scr||!/^[a-f0-9]{32}$/.test(scr.dataset.synthLedgerRun))return [];
   for(const key of ['gemini','polish']){
    const tag=one(d,'#canvas-'+key),sheet=tag?.sheet;
    if(!tag||tag.tagName!=='LINK'||tag.rel!=='stylesheet'||tag.media!=='all'||tag.disabled||
       tag.href!==location.origin+'/visual-editor/'+(key==='gemini'?'gemini':'portal')+'.css'||
       !sheet||sheet.ownerNode!==tag||sheet.disabled||sheet.href!==tag.href)return [];
   }
   const main=one(d,'main.admin-main'),target=one(d,binding.selector);
   if(!main||!target||target!==one(main,a4?':scope>section.admin-panel:has(>.document-manage-grid)>.panel-head.compact>div>h2':
      ':scope>section.admin-panel.detail-main>a.back-link[href="/admin/documents"]')||
      !target.isConnected||target.ownerDocument!==d||target.isContentEditable||target.closest(hidden+', [aria-disabled="true"], [contenteditable]')||
      !target.getClientRects().length||!target.checkVisibility?.({opacityProperty:true,visibilityProperty:true,contentVisibilityAuto:true})||
      target.childNodes.length!==1||target.firstChild.nodeType!==3||
      target.firstChild.data!==(a4?'台账记录':'返回上传台账'))return [];
   if(a4?(!one(main,':scope>.toolbar-panel>details.ga-conditions>.filter-chips')||
      !one(main,':scope>details.ga-ledger-context>.document-manage-summary')||d.querySelector('.detail-main')):
      (!one(main,':scope>section.admin-panel.detail-main>.detail-title-row h2')||
       !one(main,':scope>section.admin-panel.detail-main>.admin-table-wrap>.admin-table')||
       !one(main,':scope>section.admin-panel.detail-main>[data-admin-document-controlled-files]')||
       target.hasAttribute('target')||target.hasAttribute('download')||
       target.href!==location.origin+'/admin/documents'))return [];
   return spec.refs.map(ref=>({...ref,sourceLayer:'选取时 · G5 条件出处，非生效证明'}));
  }catch{return []}
 }
})();

 ;(()=>{
 const $=s=>document.querySelector(s),box=document.createElement('section'),css=document.createElement('style');
 css.textContent=`
 .side.right .session-note{display:none}
 #layout-box{margin:10px;padding:12px;background:white;border:1px solid #d3ddeb;border-radius:10px;color:#263d60;font:13px/1.55 system-ui}
 #layout-box div{display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin:6px 0}
 #layout-state{font-size:12px;color:#157351;overflow-wrap:anywhere}
 #layout-state.bad{color:#ad340c}
 #layout-box button,#layout-open{cursor:pointer;padding:5px 7px;border-radius:6px;border:1px solid #d6dfed;color:#24466d;background:#f5f8fd;font-size:12px;min-height:32px}
 #layout-box button[aria-pressed=true]{background:#255dd8;color:white}
 #layout-box button:disabled{opacity:.5}
 #layout-box small{display:block;color:#526784;font-size:12px}
 #layout-box label{display:flex;align-items:center;gap:4px;width:48%}
 #layout-box input{width:56px;min-width:0;flex:1;border:1px solid #d7e0ef;background:#f6f9fd;font:13px system-ui;color:#14294b;border-radius:6px;padding:6px}
 #layout-box pre{white-space:pre-wrap;overflow-wrap:anywhere;max-height:210px;overflow:auto;font:11px/1.5 monospace}
 #layout-box summary{cursor:pointer;color:#215ac2}
 #layout-open{flex:none}
 [data-mode=design] .tools-strip{gap:5px}
 @media(max-width:760px){body[data-mobile-panel=inspector] .shell>#wrap.canvas-wrap{display:block!important;position:fixed;inset:calc(var(--head) + var(--strip)) 0 52px;visibility:hidden;pointer-events:none}#layout-box button{min-height:38px}#layout-box input{font-size:16px}}
 `;
 document.head.append(css);
 box.id='layout-box';
 const buttons=a=>'<div>'+Object.entries(a).map(([k,t])=>'<button type="button" data-op="'+k+'">'+t+'</button>').join('')+'</div>';
 box.innerHTML='<b>组件布局</b>　<span id="layout-state" role="status">读取中…</span><small id="layout-help">单击选择，按住拖动</small>'+buttons({parent:'选上层',multi:'多选',reset:'重置所选'})+'<div>'+Object.entries({x:'横移',y:'纵移',w:'宽度',h:'高度',gap:'间距',padding:'内距',radius:'圆角',angle:'旋转'}).map(([k,t])=>'<label>'+t+'<input type="number" step="any" data-val="'+k+'" aria-label="布局'+t+'"></label>').join('')+'</div>'+buttons({1:'横排',2:'竖排',3:'两列'})+buttons({'align-left':'左齐','align-top':'顶齐','distribute-horizontal':'横分布','distribute-vertical':'纵分布'})+'<small>按画板、宽度和版本自动保存布局。新增组件仅供预览。</small>'+buttons({undo:'撤销',redo:'重做',restore:'回退上一版','reload-layout':'重新读取'})+'<details><summary>查看布局 CSS</summary><pre></pre></details>';
 $('.side.right').prepend(box);
 const btn=document.createElement('button');btn.id='layout-open';btn.textContent='布局';btn.type='button';
 const strip=$('.tools-strip'),ref=$('#aoto-technical-toggle');strip.insertBefore(btn,ref?.parentElement===strip?ref:null);
 const scope=$('#changeScope');
 if(scope){scope.disabled=true;scope.value='instance';$('#changeScopeHint').textContent='仅当前路由、版本与宽度。颜色、文字等预览属性不会写入布局 CSS。'}
 const frame=()=>$('.frame.focused iframe')||$('.frame iframe');
 const send=(cmd,value)=>frame()?.contentWindow.postMessage({type:'layout-command',cmd,value},location.origin);
 let last;
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.isComposing)frame()?.contentWindow?.canvasLayout?.command('cancel')
 },true);
 function preview(){box.querySelector('pre').textContent=(last?.file||'')+'\n'+(frame()?.contentDocument?.getElementById('layout-source')?.textContent||'尚未保存布局')}
 box.querySelector('details').ontoggle=preview;
 btn.onclick=()=>{
  if(matchMedia('(max-width:760px)').matches)$('[data-mobile-panel=inspector]')?.click();
  box.scrollIntoView({block:'nearest'});send('info')
 };
 box.onclick=e=>{
  const op=e.target.closest('button')?.dataset.op;if(!op)return;
  if(op==='reload-layout'&&!confirm('放弃本窗口未保存的布局，重新读取云端版本？'))return;
  if(op==='restore'&&!confirm('回退当前画板、宽度和版本上一次保存的布局？'))return;
  if(['undo','redo'].includes(op))frame()?.contentWindow.postMessage({type:'aoto-command',command:op},location.origin);
  else if(+op)send('field',{flow:+op});else send(op)
 };
 const fields={width:'w',height:'h',padding:'padding',borderRadius:'radius',gap:'gap',fontSize:'font'};
 for(const input of document.querySelectorAll('#layout-box input,[data-style-field]')){
  const k=input.dataset.val||fields[input.dataset.styleField?.slice(6)];if(!k)continue;
  input.oninput=null;
  input.onchange=()=>{const v=input.value.trim().replace(/px$/,'');if(v&&Number.isFinite(+v))send('field',{[k]:+v});else send('info')};
  input.onkeydown=e=>{if(e.key==='Enter')input.blur()}
 }
 addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==frame()?.contentWindow||e.data?.type!=='layout-status')return;
  const a=last=e.data;
  $('#layout-state').textContent=a.alert||(a.pending?'正在保存…':!a.ready?'读取中…':a.rules?'已保存 · '+a.rules+' 项':'原始布局');
  $('#layout-state').classList.toggle('bad',!!a.alert);
  $('#layout-help').textContent=a.count?(a.count>1?'已选 '+a.count+' 个组件':a.tag+' · 拖动移动，拖右下角缩放'):'点选后拖动，按 Shift 或点多选加选';
  btn.textContent=a.alert?'查看提示':a.pending?'保存中':a.rules?'已存布局':'布局';
  for(const input of box.querySelectorAll('input')){
   input.disabled=!a.count||!a.ready;
   if(input!==document.activeElement)input.value=a.values[input.dataset.val]??''
  }
  box.querySelector('[data-op=multi]').setAttribute('aria-pressed',a.multi);
  box.querySelector('[data-op=restore]').disabled=!a.previous||!!a.pending;
  box.querySelector('[data-op=reload-layout]').hidden=!a.alert?.startsWith('未保存');
  if(box.querySelector('details').open)preview()
 });
 addEventListener('beforeunload',e=>{if(last?.pending||last?.alert?.startsWith('未保存')){e.preventDefault();e.returnValue=''}});
 $('[data-mobile-panel=inspector]')?.addEventListener('click',()=>setTimeout(()=>{$('.side.right').scrollTop=0},10));
 send('info')
})();

