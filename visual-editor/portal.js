(()=>{
 const tell=text=>parent.postMessage({type:'preview-note',text},location.origin);
 const list=document.querySelector('[data-material-list-workbench]'),editor=document.querySelector('#material-content-form');
 const root=document.documentElement;
 const visual=()=>root.getAttribute('data-aoto-visual-polish')==='on';
 let undoVisual=[];
 function changeAttr(node,name,value){
  const initial=node.getAttribute(name);
  node.setAttribute(name,value);
  undoVisual.push(()=>initial===null?node.removeAttribute(name):node.setAttribute(name,initial));
 }
 function applyVisual(){
  for(const undo of undoVisual.splice(0))undo();
  if(!visual())return;
 if(list){
   const toolbar=list.querySelector('form.admin-tools[method=get]'),filters=list.querySelector('.material-filter-strip');
   const stats=list.querySelector('.material-admin-governance');
   const input=toolbar?.querySelector('input[name=q]');
   if(input){
    changeAttr(input,'autocomplete','off');
    const clear=document.createElement('a');clear.className='ui-clear';clear.title='清除关键词，保留其他筛选';clear.textContent='清除关键词';
    const url=new URL(location.href);url.searchParams.delete('q');url.searchParams.delete('page');clear.href=url.pathname+url.search;
    clear.hidden=!url.searchParams||!new URL(location.href).searchParams.get('q')||!!toolbar.querySelector('a[href*="placement="]:not([href*="q="])');
    if(!clear.hidden){toolbar.append(clear);undoVisual.push(()=>clear.remove());}
   }
   if(filters){
    const summary=filters.closest('details')?.querySelector('summary');
    const count=filters.querySelector('a.active small')?.textContent;
    if(summary&&count)changeAttr(summary,'data-ui-count',count);
   }
   if(stats)changeAttr(stats,'data-ui-fold','true');
   const clearReturned=()=>list.querySelectorAll('tr.ui-returned').forEach(x=>x.classList.remove('ui-returned'));
   const markReturned=e=>{
     if(!e.target.matches('a.material-edit-action'))return;
     clearReturned();e.target.closest('tr')?.classList.add('ui-returned');
   };
   list.addEventListener('focusin',markReturned);
   undoVisual.push(()=>{list.removeEventListener('focusin',markReturned);clearReturned();});
   for(const t of list.querySelectorAll('.material-title-cell>strong'))changeAttr(t,'title',t.textContent);
 }
 if(editor){
  const note=document.createElement('span');note.className='ui-draft';
  note.textContent=root.hasAttribute('data-ui-dirty')?'本页有临时修改':'仅预览';
  const actions=document.querySelector('.material-editor-primary-action');
  actions?.prepend(note);undoVisual.push(()=>note.remove());
 }
 }
 document.addEventListener('aoto-visual-polish',applyVisual);applyVisual();
 let approveLeavingEditor=()=>true;
 if(editor){
  // Compare native editable controls, including hidden relation-picker fields.
  // Do not serialize away from this document or install an unload handler on clean pages.
  const state=()=>JSON.stringify(Array.from(editor.elements).filter(el=>
    el.name&&!/^(?:expected|listReturnTo$)/.test(el.name)&&!/^(?:submit|button|reset|image)$/.test(el.type)
  ).map(el=>[el.name,el.type==='file'?Array.from(el.files || [],f=>[f.name,f.size,f.lastModified]):el.type==='radio'||el.type==='checkbox'?[el.checked,el.value]:el.multiple?Array.from(el.selectedOptions,o=>o.value):el.value]));
  const initial=state();
  function syncDraft(){
   const dirty=state()!==initial;
   document.documentElement.toggleAttribute('data-ui-dirty',dirty);
   const label=dirty?'有未保存的修改（仅本机预览）':'仅预览';
   const note=document.querySelector('.ui-draft');if(note&&note.textContent!==label)note.textContent=label;
   return dirty;
  }
  editor.addEventListener('input',syncDraft);
  editor.addEventListener('change',syncDraft);
  // Some native relation pickers set hidden input values without emitting change.
  new MutationObserver(syncDraft).observe(editor,{subtree:true,childList:true,attributes:true,attributeFilter:['value','checked','selected']});
  addEventListener('pageshow',syncDraft);
  approveLeavingEditor=()=>!syncDraft()||window.confirm('本页有未保存的修改。离开后会丢失，确定离开吗？');
  document.addEventListener('aoto-native-before-discard',e=>{if(!approveLeavingEditor())e.preventDefault()});
 }
 const safe=p=>['/','/login','/admin/categories','/products/official-cn-product-m-series','/search','/toolkit','/requests/new','/visual-editor/front-home'].includes(p)||/^\/(?:admin(?:\/(?:materials(?:\/qa-[\w-]+\/edit)?|documents(?:\/(?:qa-[\w-]+|dashboard|categories|my-records|review(?:\/qa-[\w-]+)?))?|real-review(?:\/qa-[\w-]+)?|assets(?:\/new)?|upload|cases(?:\/qa-[\w-]+\/edit)?|products(?:\/(?:list|categories|versions|qa-[\w-]+(?:\/(?:edit|versions|relations|evidence))?))?|analytics|workflows(?:\/qa-[\w-]+)?))?|products(?:\/qa-[\w-]+)?|materials\/qa-[\w-]+|cases(?:\/qa-[\w-]+)?)$/.test(p);
 function canvas058NativeReturn(link,destination){
  const detail='/admin/real-review/qa-hifi-review-in-progress', queue='/gemini/route-058-admin-real-review.html';
  if(location.pathname!==detail||destination.origin!==location.origin||destination.pathname!==queue||destination.hash||
     destination.username||destination.password||!document.documentElement.hasAttribute('data-aoto-browse-mode')||
     link.hasAttribute('download')||(link.target&&link.target!=='_self'))return false;
  try{
   const frame=window.frameElement, host=new URL(window.parent.location.href);
   const exact=(key,value)=>host.searchParams.getAll(key).length===1&&host.searchParams.get(key)===value;
   if(window.parent===window||frame?.contentDocument!==document||!frame.isConnected||frame.closest('.frame[data-id]')?.dataset.id!=='route-058-admin-real-review'||
      host.origin!==location.origin||!['/visual-editor/','/visual-editor'].includes(host.pathname)||
      !exact('scope','single')||!exact('page','route-058-admin-real-review')||!exact('gemini','latest'))return false;
   const nativeAnchors=[...document.querySelectorAll('main .panel-head a.secondary-action.small-action[href]')].filter(a=>a.textContent.trim()==='返回队列');
   if(nativeAnchors.length!==1||nativeAnchors[0]!==link)return false;
   const input=new URLSearchParams(location.search);
   if(input.size!==1||!input.has('canvasPreviewReturn'))return false;
   const hint=input.get('canvasPreviewReturn');
   if(typeof hint!=='string'||hint.length>1500||!(hint===queue||hint.startsWith(queue+'?'))||
      /[#\\\u0000-\u001f\u007f]|%(?![\da-f]{2})/i.test(hint))return false;
   decodeURIComponent(hint.replaceAll('+',' '));
   const url=new URL(hint,location.origin);
   if(url.pathname!==queue||url.origin!==location.origin||url.hash)return false;
   const seen=new Set();
   for(const [key,value] of url.searchParams){
    if(!['status','q'].includes(key)||seen.has(key)||/[\u0000-\u001f\u007f]/.test(value))return false;
    seen.add(key);
   }
   const statuses=new Set(['','draft','submitted','in_review','returned','rejected','approved','published','withdrawn','archived']);
   const status=(url.searchParams.get('status')||'').trim(), q=(url.searchParams.get('q')||'').trim();
   if(!statuses.has(status)||q.length>120)return false;
   const canonical=new URLSearchParams();
   if(status)canonical.set('status',status);
   if(q)canonical.set('q',q);
   return destination.search===(canonical.size?'?'+canonical.toString():'');
  }catch{return false;}
 }

 function block(e,msg){e.preventDefault();e.stopImmediatePropagation();tell(msg)}
 document.addEventListener('submit',e=>{
   const f=e.target,u=new URL(f.action,location.href);
   if(f.method.toLowerCase()!=='get')return block(e,'本机预览不会保存、上传或提交审批。');
   if(u.origin!==location.origin||!safe(u.pathname))return block(e,'该入口暂未接入六区预览。');
 },true);
 document.addEventListener('click',e=>{
  if(!document.documentElement.hasAttribute('data-aoto-browse-mode'))return;
  const n=e.target.closest('a[href],button,input[type=file]');
  if(!n)return;
  if(n.matches('input[type=file],button[type=submit][form],button[type=submit]')&&n.form?.method?.toLowerCase()==='post')return block(e,'只读预览，不会保存、上传或提交。');
  if(n.matches('a[href]')){
   const u=new URL(n.href,location.href);
   if(n.getAttribute('href').startsWith('#'))return;
   if(u.origin!==location.origin||(!safe(u.pathname)&&!canvas058NativeReturn(n,u)))return block(e,n.hasAttribute('download')?'预览不下载原件。':'该入口暂未接入六区预览。');
   if(!approveLeavingEditor()){e.preventDefault();e.stopImmediatePropagation();return}
   if(n.target==='_blank')n.target='_self';
  }
 },true);
})();
/* In a native material detail only, the same-origin controller may add a verified canvas search return. */
(() => {
 const u=new URL(location.href);
 if(!/^\/materials\/qa-[a-z0-9-]+$/.test(u.pathname)||u.searchParams.has('pdfViewer')||!u.searchParams.has('returnTo'))return;
 const loader=document.createElement('script');loader.src='/visual-editor/front-search-control.js';
 (document.body||document.documentElement).append(loader);
})();
/* G5: opt in with the existing style switch; never based on a query parameter or user input. */
(()=>{
 'use strict';
 const doc=document,root=doc.documentElement,byPath=new Map(Object.entries({"/visual-editor/front-home":"public-home","/":"public-home","/requests/new":"public-request-new","/login":"public-login","/products/official-cn-product-m-series":"public-product-archive","/search":"public-search","/materials/qa-figma-material-1":"public-search-result","/products":"public-products","/cases":"public-cases","/products/qa-figma-product-1":"public-product-detail","/toolkit":"public-toolkit","/materials/qa-ui-toolkit-pdf-material":"public-toolkit-detail","/cases/qa-figma-case-1":"public-case-detail","/admin/documents/my-records":"public-profile"}));
 byPath.set('/admin/materials','materials-list');
 byPath.set('/admin/materials/qa-row-25/edit','materials-edit');
 byPath.set('/admin/documents/dashboard','route-049-admin-documents-dashboard');
 byPath.set('/admin/documents','documents-list');
 byPath.set('/admin/documents/qa-figma-document-1','documents-detail');
 byPath.set('/admin/real-review','route-058-admin-real-review');
 byPath.set('/admin/real-review/qa-hifi-review-in-progress','route-059-admin-real-review-id');
 byPath.set('/admin/assets','dam-library');
 byPath.set('/admin/upload','route-022-admin-upload');
 byPath.set('/admin/cases','cases-list');
 byPath.set('/admin/cases/qa-figma-case-1/edit','route-048-admin-cases-id-edit');
 byPath.set('/admin/products','products-list');
 byPath.set('/admin/products/qa-figma-product-1/relations','route-044-admin-products-id-relations');
 byPath.set('/admin/analytics','analytics-dashboard');
 const enabled=new Set(byPath.values());
 function pageId(){
  const path=location.pathname;
  if(byPath.has(path))return byPath.get(path);
  if(/^\/cases\/qa-figma-case-[123]$/.test(path)&&doc.querySelector('.public-case-detail-shell'))return 'public-case-detail';
  if(/^\/products\/qa-[a-z0-9-]+$/.test(path)&&doc.querySelector('.rm-detail-hero'))return 'public-product-detail';
  if(/^\/materials\/qa-[a-z0-9-]+$/.test(path)){
   if(doc.querySelector('.toolkit-material-info'))return 'public-toolkit-detail';
   if(doc.querySelector('.public-material-detail .material-detail-copy'))return 'public-search-result';
  }
  return null;
 }
 function sync(){
  const node=pageId();
  if(root.getAttribute('data-aoto-visual-polish')==='on'&&enabled.has(node))root.setAttribute('data-g5',node);
  else root.removeAttribute('data-g5');
 }
 doc.addEventListener('aoto-visual-polish',sync);
 window.addEventListener('pageshow',sync);
 sync();
})();

;
/* R5 portal.js appendix. A short-lived, single-use return token belongs only to this
 * actual same-origin studio iframe. No history, URL, session storage or data writes. */
;(() => {
  'use strict';
  let frame;
  try {
    frame = window.frameElement;
    if (!frame || parent.location.origin !== location.origin ||
        !/^\/visual-editor\/?$/.test(parent.location.pathname) ||
        !frame.closest('.frame[data-id]')) return;
  } catch { return; }
  const key = Symbol.for('aoto337.r5.nativeProductReturn.v1');
  const root = document.documentElement;
  const specs = [
    {page:'public-products',list:'/products',detail:'public-product-detail',path:/^\/products\/qa-[a-z0-9-]+$/,back:'button.product-detail-back-action[data-history-back]',entry:['.product-list-page a.product-aggregate-card[href]', '.product-list-page .product-featured-copy a[href]', '.product-list-page .product-results-main > .product-featured-panel > a.product-featured-visual[href]']},
    {page:'public-toolkit',list:'/toolkit',detail:'public-toolkit-detail',path:/^\/materials\/qa-[a-z0-9-]+$/,back:'button.toolkit-preview-close[data-history-back]',entry:['.toolkit-catalog-page a.toolkit-action-preview[href]']}
  ];
  const here = new URL(location.href);
  const spec = specs.find(x => x.list === here.pathname || x.path.test(here.pathname));
  const clear = () => { delete frame[key]; };
  if (!spec) { clear(); return; }
  const inList = spec.list === here.pathname;
  const enabled = page => root.hasAttribute('data-aoto-browse-mode') &&
    root.getAttribute('data-aoto-visual-polish') === 'on' && root.dataset.g5 === page;
  const alive = t => t && t.page === spec.page && t.expires >= Date.now();
  const sameList = u => {
    if (u.origin !== location.origin || u.pathname !== spec.list || u.username || u.password || u.hash) return null;
    const p = new URLSearchParams(u.search);
    for (const k of p.keys()) if (p.getAll(k).length !== 1) return null;
    if (spec.list === '/toolkit') {
      // The native GET form emits empty filters and layout=group. Its own
      // returnTo builder omits them. Never drop non-default filters or rewrite URLs.
      if (!p.has('lookup')) p.set('lookup','catalog');
      if (p.get('layout') === 'group') p.delete('layout');
      for (const k of ['q','business','category','industry','type']) if (p.get(k) === '') p.delete(k);
      // Native unfiltered /toolkit?tab=catalog is the directory view.
      if (!p.has('view') && p.get('tab') === 'catalog' && p.get('lookup') === 'catalog' &&
          [...p.keys()].every(k => ['tab','lookup'].includes(k))) p.set('view','directories');
    }
    p.sort(); return spec.list + '?' + p;
  };
  const visibleState = () => {
    const val = q => document.querySelector(q)?.value ?? null;
    if (spec.list === '/products') return JSON.stringify([
      val('.product-list-page [data-live-search]'), val('.product-list-page [data-product-sort]'),
      document.querySelector('.product-list-page [data-filter-chip][aria-pressed=true]')?.dataset.filterChip,
      document.querySelector('.product-list-page [data-product-view][aria-pressed=true]')?.dataset.productView
    ]);
    return JSON.stringify(Array.from(document.querySelectorAll('.toolkit-results-form :is(select,input[name=q])'),e=>[e.name,e.value]));
  };
  // Native detail returnTo omits the optional presentation. Match it independently
  // from business filters. Never issue the native layout click (it pushes history).
  let returnedLayout = null;
  function toolkitLayout() {
    const page = document.querySelector('.toolkit-catalog-page[data-catalog-layout]');
    const input = page?.querySelector('.toolkit-results-form input[type=hidden][name=layout]');
    const buttons = Array.from(page?.querySelectorAll('.toolkit-layout-switcher button[data-catalog-layout]') || []);
    if (!input || buttons.length !== 3 || !['group','grid','list'].every(v =>
        buttons.filter(b => b.dataset.catalogLayout === v).length === 1)) return null;
    const current = page.dataset.catalogLayout;
    if (input.value !== current || !buttons.every(b =>
      b.getAttribute('aria-pressed') === String(b.dataset.catalogLayout === current))) return null;
    return {current,apply(v){
      page.dataset.catalogLayout = v;
      input.value = v;
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.catalogLayout === v)));
    }};
  }
  function sameSite(raw) {
    try {
      const u = new URL(raw,location.origin);
      return u.origin === location.origin && !u.username && !u.password && !u.hash ? u : null;
    } catch { return null; }
  }
  function take(e) {
    if (!e.isTrusted || e.button !== 0 || e.ctrlKey || e.shiftKey || e.metaKey || e.altKey ||
        !e.target?.closest || !enabled(inList ? spec.page : spec.detail)) return;
    if (inList) {
      const i = spec.entry.findIndex(s => e.target.closest(s));
      if (i < 0 || e.defaultPrevented) return;
      clear();
      const a = e.target.closest(spec.entry[i]);
      if (a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      const from = new URL(location.href), originList = new URL(from.href), dest = sameSite(a.href);
      let layout = null;
      if (spec.list === '/toolkit') {
        const present = originList.searchParams.getAll('layout');
        const shown = toolkitLayout()?.current;
        layout = present.length ? present[0] : (returnedLayout && shown === returnedLayout ? returnedLayout : 'group');
        if (present.length > 1 || !['group','grid','list'].includes(layout) || shown !== layout) return;
        originList.searchParams.delete('layout');
      }
      const list = sameList(originList);
      if (!list || !dest || !spec.path.test(dest.pathname) || dest.searchParams.has('pdfViewer')) return;
      if (spec.list === '/toolkit') {
        const raw = dest.searchParams.getAll('returnTo'), back = raw.length === 1 && sameSite(raw[0]);
        if (!back || sameList(back) !== list) return;
      }
      frame[key] = {page:spec.page,phase:'out',source:from.href,list,layout,state:visibleState(),
                    dest:dest.href,entry:i,expires:Date.now()+180000};
    } else if (e.target.closest(spec.back)) {
      const t = frame[key]; clear();
      if (!alive(t) || t.phase !== 'out' || t.dest !== location.href || t.source !== document.referrer) return;
      if (spec.list === '/toolkit') {
        const back = sameSite(e.target.closest(spec.back).dataset.returnTo);
        if (!back || sameList(back) !== t.list) return;
      }
      t.phase = 'return'; frame[key] = t;
    }
  }
  document.addEventListener('click',take,true);
  if (!inList) {
    const t=frame[key];
    if (!alive(t) || t.phase !== 'out' || t.dest !== here.href || t.source !== document.referrer) clear();
    return;
  }
  function restore(event) {
    const t = frame[key]; clear();
    if (!alive(t) || t.phase !== 'return' || t.list !== sameList(new URL(location.href))) return;
    const historyBack = event.persisted || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    if (document.referrer !== t.dest && !(historyBack && t.source === location.href)) return;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!alive(t) || !enabled(spec.page) || !document.hasFocus() ||
          parent.document.activeElement !== frame || document.activeElement !== document.body ||
          t.list !== sameList(new URL(location.href)) || visibleState() !== t.state) return;
      const candidates = [...document.querySelectorAll(spec.entry[t.entry])].filter(a =>
        a.href === t.dest && !a.hasAttribute('download') && !a.closest('[hidden],[inert]') &&
        a.getClientRects().length && getComputedStyle(a).visibility === 'visible');
      if (candidates.length !== 1) return;
      if (spec.list === '/toolkit') {
        const presentation = toolkitLayout();
        if (!presentation || presentation.current !== 'group' || !['group','grid','list'].includes(t.layout)) return;
        if (t.layout !== 'group') { presentation.apply(t.layout); returnedLayout = t.layout; }
      }
      candidates[0].focus({preventScroll:true});
      if (document.activeElement === candidates[0]) candidates[0].scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }));
  }
  addEventListener('pageshow',restore);
})();


;
/* G5 only: return keyboard focus to the exact synthetic card the user followed.
   Per-frame in memory. Native links, form actions, history and permissions are untouched. */
;(() => {
  'use strict';
  const frame = window.frameElement;
  if (location.protocol !== 'https:' || location.hostname !== 'xiaoao-canvas.vercel.app' ||
      !frame || frame.tagName !== 'IFRAME' || parent.location.origin !== location.origin ||
      parent.location.pathname !== '/visual-editor/' || !frame.closest('.frame[data-id]')) return;
  const slot = Symbol.for('aoto337.g5.cases.return.v1');
  const clear = () => { delete frame[slot]; };
  const path = location.pathname;
  const directory = path === '/cases';
  const isCase = p => /^\/cases\/qa-[a-z0-9_-]+$/i.test(p);
  if (!directory && !isCase(path)) { clear(); return; }
  const root = document.documentElement;
  const enabled = () => frame.isConnected && frame.contentDocument === document &&
    parent.document.body?.dataset.mode === 'browse' &&
    root.getAttribute('data-aoto-visual-polish') === 'on' &&
    root.getAttribute('data-g5') === (directory ? 'public-cases' : 'public-case-detail');
  const card = '.case-portal-layout a.case-card-detail-link[href]';
  const back = '.public-case-detail-shell a.back-link[data-history-back][href]';
  const urlFor = a => {
    try {
      const u = new URL(a.getAttribute('href'), location.href);
      return u.origin === location.origin && !u.username && !u.password ? u : null;
    } catch { return null; }
  };
  // The native return URL adds the group's scroll checkpoint. Keep all actual filters.
  const query = (url, includeView = false) => {
    const pairs = new URLSearchParams(url.search);
    if (!includeView) pairs.delete('caseView');
    if (!pairs.has('lang')) pairs.set('lang', 'zh');
    pairs.sort();
    return pairs.toString();
  };
  // Tighten only the native public-cases frame following the existing A link.
  // Keep the original G5 slot, stages, deadlines, controls and navigation.
  const aPath = '/cases/qa-figma-case-1';
  const listFrame = () => frame.closest('.frame[data-id]')?.dataset.id === 'public-cases';
  const single = (node, selector) => {
    const found = node.querySelectorAll(selector);
    return found.length === 1 ? found[0] : null;
  };
  const listOwner = () => enabled() && location.origin === 'https://xiaoao-canvas.vercel.app' && parent === parent.top &&
    parent.location.pathname === '/visual-editor/' && single(parent.document, '.frame iframe') === frame &&
    listFrame() && frame.getAttribute('src') === '/cases' && !frame.hasAttribute('srcdoc') &&
    frame.contentWindow === window && document.URL === location.href && document.readyState === 'complete' &&
    document.body.matches('body.public-workbench-body.public-active-cases:not(.admin-body)') &&
    !document.querySelector('base,form[action="/login"],main.admin-main') &&
    !root.matches('[data-v63],[data-v63-node],[data-ui-dirty]');
  const shown = n => n?.isConnected && n.ownerDocument === document && n.getClientRects().length &&
    !n.closest('[hidden],[inert],[aria-hidden="true" i],[aria-disabled="true" i],[contenteditable]') &&
    (!n.checkVisibility || n.checkVisibility({opacityProperty:true,visibilityProperty:true})) &&
    getComputedStyle(n).visibility === 'visible';
  const key = u => query(u, true) + u.hash;
  const only = (u, names) => [...u.searchParams.keys()].every(k => names.includes(k));
  const snapshot = a => {
    if (!listOwner() || !root.hasAttribute('data-aoto-browse-mode') || !shown(a) || a.target || a.hasAttribute('download')) return '';
    const u = new URL(location.href), target = urlFor(a);
    const q = single(document, '.case-portal-layout input[data-live-search][name="q"][form="case-directory-filter-form"]');
    const layout = single(document, 'section.case-portal-layout[data-case-all-results][data-case-return-bound="1"]');
    const row = a.closest('article.case-portal-card[data-case-directory-id]');
    const group = row?.closest('section.case-category-group[data-case-group-key]');
    if (!layout || !group || !layout.contains(group) || group.dataset.caseGroupError !== '' || !q ||
        q.value !== (u.searchParams.get('q') || '') || !target || target.pathname !== aPath || target.hash ||
        !only(target,['lang','returnTo']) || target.searchParams.getAll('lang').join(',') !== 'zh' ||
        target.searchParams.getAll('returnTo').length > 1 || row.dataset.caseDirectoryId !== aPath.slice(7) ||
        single(row, 'a.case-card-detail-link[href]') !== a || document.getElementById(group.id) !== group ||
        group.id !== 'case-group-' + group.dataset.caseGroupKey || decodeURIComponent(u.hash.slice(1)) !== group.id ||
        !only(u,['lang','q','industry','category','country','region','place','city','year','product','facet','page','caseView','locationPath','typePath','yearFrom','yearTo','yearMissing']) ||
        ['lang','q','facet','page','caseView','yearFrom','yearTo','yearMissing'].some(k => u.searchParams.getAll(k).length > 1) ||
        (u.searchParams.has('lang') && u.searchParams.get('lang') !== 'zh') || u.hash.length > 400) return '';
    const via = target.searchParams.get('returnTo');
    if (via !== null) {
      if (!via.startsWith('/cases?') || /[\\\u0000-\u001f\u007f]/.test(via)) return '';
      const parentUrl = new URL(via, location.href);
      if ((parentUrl.searchParams.get('q') || '') !== q.value || parentUrl.hash && key(parentUrl) !== key(u)) return '';
    }
    const raw = u.searchParams.get('caseView');
    if (!raw || raw.length > 4096) return '';
    const rows = JSON.parse(raw), ids = JSON.parse(group.dataset.caseGroupIdentities);
    if (!Array.isArray(rows) || rows.length > 32 || !Array.isArray(ids) ||
        ids.filter(id=>id===row.dataset.caseDirectoryId).length !== 1 ||
        rows.some(r=>!Array.isArray(r) || r.length!==3 || !r[0] || typeof r[0]!=='string' || r[0].length>128 ||
          typeof r[1]!=='string' || r[1].length>80 || !Number.isInteger(r[2]) || r[2]<0 || r[2]>1000) ||
        new Set(rows.map(r=>r[0])).size !== rows.length || JSON.stringify(rows) !== raw) return '';
    const visible = rows.find(r=>r[0]===group.dataset.caseGroupKey);
    if (!visible || !visible[2] || visible[1] !== group.dataset.caseGroupSubtype ||
        visible[2] !== Math.min(1000,group.querySelectorAll('[data-case-directory-id]:not([hidden])').length)) return '';
    const same = Array.from(document.querySelectorAll(card)).filter(n=>shown(n) &&
      (urlFor(n)?.pathname===aPath || n.closest('article.case-portal-card[data-case-directory-id]')?.dataset.caseDirectoryId===row.dataset.caseDirectoryId));
    return same.length === 1 && same[0] === a ? key(u) : '';
  };
  let departure, movement = 0;
  if (directory && (listFrame() || frame.getAttribute('src') === '/cases')) {
    for(const type of ['pointerdown','keydown','wheel','input','touchstart']) document.addEventListener(type,()=>{movement++},{capture:true,passive:true});
    addEventListener('pagehide', e => {
      movement++;
      const hop = departure;
      departure = null;
      if (!hop || frame[slot] !== hop.record) return;
      try {
        const {event,anchor,record} = hop, target = urlFor(anchor);
        const state = snapshot(anchor);
        // Native root capture, not this listener, has already replaced the parent
        // checkpoint and written the final returnTo into the real card href.
        if (e.isTrusted && e.currentTarget === window && !event.defaultPrevented && record.until > Date.now() && state &&
            hop.row === anchor.closest('article.case-portal-card[data-case-directory-id]') && hop.group === hop.row.closest('section.case-category-group[data-case-group-key]') &&
            record.filters === query(location) && target.searchParams.get('returnTo') === location.pathname + location.search + location.hash) {
          record.via12 = {detail:target.href, state};
          return;
        }
      } catch {}
      if (frame[slot] === hop.record) clear();
    });
    document.addEventListener('aoto-visual-polish',()=>{if(!enabled()) movement++});
  }
  const sameDetail = (record, anchor) => {
    if (!Object.hasOwn(record,'via12')) return true;
    try {
      const t = record.via12, a = single(document,back), u = a && urlFor(a);
      return !!t && listOwner() && location.href===t.detail && !!u && u.pathname==='/cases' &&
        !document.querySelector('.case-relations-edit,.case-portal-layout,.public-case-detail-shell [role="alert"]') &&
        !!single(document,'.public-case-detail-shell .detail-title-row>div>h2') &&
        (!anchor || a===anchor && shown(a) && root.hasAttribute('data-aoto-browse-mode')) &&
        a.getAttribute('data-fallback')==='/cases?lang=zh' && a.dataset.returnTo===a.getAttribute('href') && key(u)===t.state;
    } catch {return false}
  };
  const sameReturn = (record, a, sequence) => {
    if (!Object.hasOwn(record,'via12')) return true;
    try {
      return !!record.via12 && !frame[slot] && sequence===movement && Date.now()<record.until &&
        snapshot(a)===record.via12.state;
    } catch {return false}
  };
  const pending = () => {
    const record = frame[slot];
    if (record && record.until > Date.now()) return record;
    clear();
    return null;
  };
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.button !== 0 || event.metaKey || event.altKey ||
        event.ctrlKey || event.shiftKey || event.defaultPrevented) return;
    let anchor = event.target.closest?.('a[href]'); if (!anchor && !directory) { const btn = event.target.closest?.('button[type="button"][data-return-to]'); const hold = frame[slot]; if (!btn || !enabled() || frame.contentDocument !== document || hold?.stage !== 'detail' || hold.path !== path || hold.until <= Date.now() || location.pathname !== path || !/^\/cases\/qa-figma-case-[123]$/.test(path) || !root.hasAttribute('data-aoto-browse-mode') || root.matches('[data-v63],[data-v63-node],[data-ui-dirty]') || !['public-cases','public-case-detail'].includes(frame.closest('.frame[data-id]')?.dataset.id)) return; const host = 'body.public-workbench-body.public-active-cases:not(.admin-body)>'; const actions = host + '.public-case-page-actions[aria-label="案例页面操作"]>'; const ai = '.portal-ai-floating[data-portal-action-bar][data-ai-floating]'; const companion = '>button.portal-back-action[type="button"][data-portal-back-action][data-return-to]'; const choices = [ actions + 'button.public-floating-back[type="button"][data-history-back][data-return-to][data-fallback="/cases?lang=zh"]', actions + ai + ':not(.is-mobile-flow)' + companion, host + 'main.public-workbench-shell>.public-workbench-canvas>' + ai + '.is-mobile-flow[data-mobile-flow-host="public-workbench-flow"]' + companion ].join(','); const controls = document.querySelectorAll(choices); const links = document.querySelectorAll(back); const ref = links[0]; const visible = n => n.isConnected && n.getClientRects().length && !n.closest('[inert],[hidden],[aria-hidden="true" i],[aria-disabled="true" i],[contenteditable]') && (!n.checkVisibility || n.checkVisibility({opacityProperty:true, visibilityProperty:true})) && getComputedStyle(n).visibility === 'visible'; if (controls.length !== 1 || controls[0] !== btn || btn.form || btn.matches(':disabled') || links.length !== 1 || !visible(btn) || !visible(ref) || !ref.matches('section.detail-main>a.back-link:first-child[data-return-to][data-fallback="/cases?lang=zh"]')) return; const href = ref.getAttribute('href'), incoming = new URL(location.href).searchParams.getAll('returnTo'); if (btn.dataset.returnTo !== href || ref.dataset.returnTo !== href || !href.startsWith('/cases?') || incoming.length !== 1 || !incoming[0].startsWith('/cases?')) return; if ([href, incoming[0]].some(v => /[\\\u0000-\u001f\u007f]/.test(v))) return; const parentURL = new URL(incoming[0], location.origin), target = urlFor(ref); if (!target || target.pathname !== '/cases' || parentURL.hash !== target.hash || !/^#case-group-.+/.test(target.hash) || parentURL.searchParams.getAll('caseView').length !== 1 || query(parentURL, true) !== query(target, true) || query(target) !== hold.filters) return; anchor = ref; }
    if (!anchor || anchor.hasAttribute('download') || (anchor.target && anchor.target !== '_self')) return;
    const previous = pending();
    clear();
    const next = urlFor(anchor);
    if (!enabled() || !next) return;
    if (directory && anchor.matches(card) && isCase(next.pathname)) {
      frame[slot] = { stage: 'opening', path: next.pathname, filters: query(location), until: Date.now() + 300000 };
      const row = anchor.closest('article.case-portal-card[data-case-directory-id]');
      if ((next.pathname === aPath || row?.dataset.caseDirectoryId === aPath.slice(7)) &&
          (listFrame() || frame.getAttribute('src') === '/cases')) {
        frame[slot].via12 = null;
        departure = next.pathname === aPath && row?.dataset.caseDirectoryId === aPath.slice(7) ?
          {event,anchor,record:frame[slot],row,group:row.closest('section.case-category-group[data-case-group-key]')} : null;
      }
    } else if (!directory && previous?.stage === 'detail' && previous.path === path && anchor.matches(back) &&
               next.pathname === '/cases' && query(next) === previous.filters && sameDetail(previous, anchor)) {
      frame[slot] = { ...previous, stage: 'return', destination: query(next, true), until: Date.now() + 30000 };
    }
  }, true);
  const activate = () => {
    const record = pending();
    if (!record) return;
    if (root.getAttribute('data-aoto-visual-polish') === 'off') { clear(); return; }
    if (!enabled()) return;
    if (!directory && record.path === path && (record.stage === 'opening' || record.stage === 'detail')) {
      if (!sameDetail(record)) { clear(); return; }
      record.stage = 'detail';
      return;
    }
    clear();
    if (!directory || record.stage !== 'return' || record.destination !== query(location, true) ||
        query(location) !== record.filters) return;
    const sequence = movement;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!enabled() || !document.hasFocus() || parent.document.activeElement !== frame ||
          (document.activeElement && document.activeElement !== document.body)) return;
      const selected = Array.from(document.querySelectorAll(card)).filter(a =>
        urlFor(a)?.pathname === record.path && a.getClientRects().length &&
        getComputedStyle(a).visibility === 'visible' && !a.closest('[hidden],[inert],[aria-hidden="true"]'));
      if (selected.length !== 1) return;
      const a = selected[0];
      if (!sameReturn(record, a, sequence)) return;
      a.focus({ preventScroll: true });
      if (!sameReturn(record, a, sequence)) return;
      const rect = a.getBoundingClientRect();
      if (document.activeElement === a && (rect.top < 10 || rect.bottom > innerHeight - 78))
        a.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    }));
  };
  document.addEventListener('aoto-visual-polish', activate);
  window.addEventListener('pageshow', activate);
  activate();
})();


/* Gemini A4 <-> A5. Only a user's navigation between the two original synthetic pages. */
;(() => {
 'use strict';
 let frame;
 try {
   frame=window.frameElement;
   if(!frame||frame.tagName!=='IFRAME'||location.hostname!=='xiaoao-canvas.vercel.app'||
      parent.location.origin!==location.origin||parent.location.pathname!=='/visual-editor/'||
      !frame.closest('.frame[data-id]')) return;
 }catch{return}
 const key=Symbol.for('aoto337.geminiA.ledger.return.1'),clear=()=>{delete frame[key]};
 const run=document.currentScript?.dataset.synthLedgerRun||'';
 const list='/admin/documents', detail='/admin/documents/qa-figma-document-1';
 const ledger=location.pathname===list;
 if(!/^[a-f0-9]{32}$/.test(run)||location.search||location.hash||(!ledger&&location.pathname!==detail)){
  clear();return;
 }
 const root=document.documentElement, byFrame=frame.closest('.frame[data-id]').dataset.id;
 const appearance=()=>{
   if(root.dataset.aotoVisualPolish==='on'&&root.dataset.g5===(ledger?'documents-list':'documents-detail'))return 'optimized';
   if(root.dataset.aotoVisualPolish!=='off'||root.hasAttribute('data-g5')||byFrame!=='documents-list'||
      parent.document.body?.dataset.scope!=='single')return '';
   // Only the existing original ledger slot, not the separate Gemini prototype or a different entry point.
   const parentQuery=new URLSearchParams(parent.location.search);
   const exact=(key,value)=>parentQuery.getAll(key).length===1&&parentQuery.get(key)===value;
   return exact('page','documents-list')&&exact('scope','single')&&!parentQuery.has('gemini')?'native':'';
 };
 const enabled=()=>frame.isConnected&&frame.contentDocument===document&&
   frame.closest('.frame[data-id]')?.dataset.id===byFrame&&parent.document.body?.dataset.mode==='browse'&&!!appearance();
 const peek=()=>{const t=frame[key];if(!t||t.run!==run||t.byFrame!==byFrame||Date.now()>=t.expires){clear();return null}return t};
 const anchorSelector=kind=>'.document-manage-grid .document-manage-card a.'+kind+'[href="'+detail+'"]';
 const shortSel='.toolbar-panel input.admin-search[data-live-search]';
 const chips='.admin-main :is(.filter-chips,.document-manage-summary) button[type=button][data-filter-chip]';
 const one=s=>{const all=document.querySelectorAll(s);return all.length===1?all[0]:null};
 const filter=()=>{
  const active=Array.from(document.querySelectorAll(chips)).filter(n=>n.classList.contains('active'));
  if(!active.length)return null;
  const values=new Set(active.map(n=>n.dataset.filterChip));
  return values.size===1?active[0].dataset.filterChip:null;
 };
 const shown=n=>n&&n.getClientRects().length&&getComputedStyle(n).visibility==='visible'&&!n.closest('[hidden],[inert],[aria-hidden="true"]');
 // The native 390 ledger is document-scrolled. Never apply its position to another scroll container or viewport.
 const nativeMobileRoot=n=>{
   if(appearance()!=='native'||innerWidth!==390||document.scrollingElement!==root)return null;
   for(let p=n.parentElement;p&&p!==root;p=p.parentElement){
     if(p!==document.body&&p.scrollHeight>p.clientHeight&&/^(auto|scroll|overlay|hidden)$/.test(getComputedStyle(p).overflowY))return null;
   }
   return root;
 };
 const markNativePosition=n=>{
   if(!nativeMobileRoot(n))return null;
   const {top,bottom}=n.getBoundingClientRect();
   return Number.isFinite(top)&&top>=0&&bottom>top&&bottom<=innerHeight?{top,height:innerHeight}:null;
 };
 const restoreNativePosition=(n,p)=>{
   const scroller=p&&p.height===innerHeight&&nativeMobileRoot(n);
   if(!scroller)return false;
   const desired=scroller.scrollTop+n.getBoundingClientRect().top-p.top;
   if(!Number.isFinite(desired))return false;
   scrollTo({top:Math.min(Math.max(0,scroller.scrollHeight-scroller.clientHeight),Math.max(0,desired)),
     left:scrollX,behavior:'instant'});
   return true;
 };
 let userMoved=false,restoring=false;
 for(const event of ['pointerdown','keydown','input','wheel','touchstart'])document.addEventListener(event,e=>{
   if(e.isTrusted&&!restoring&&(!['wheel','touchstart'].includes(event)||
      (innerWidth===390&&appearance()==='native')))userMoved=true;
 },{capture:true,passive:true});
 document.addEventListener('click',e=>{
  if(!e.isTrusted||e.button!==0||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.defaultPrevented)return;
  const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download')||(a.target&&a.target!=='_self'))return;
  const prev=peek();clear();
  if(!enabled()||!shown(a)||a.origin!==location.origin||a.search||a.hash||a.username||a.password)return;
  if(ledger&&a.pathname===detail){
    const kind=a.classList.contains('document-manage-cover')?'document-manage-cover':'text-link';
    if(one(anchorSelector(kind))!==a)return;
    const q=one(shortSel),chip=filter();
    if(!q||q.disabled||q.value.length>256||!chip||chip.length>64)return;
    frame[key]={kind,run,byFrame,chip,q:q.value,appearance:appearance(),position:markNativePosition(a),stage:'opening',expires:Date.now()+90000};
  }else if(!ledger&&prev?.stage==='detail'&&prev.appearance===appearance()&&a.pathname===list&&a===one('.detail-main a.back-link[href="/admin/documents"]')){
    frame[key]={...prev,stage:'return'};
  }
 },true);
 function ready(){
  const t=peek();if(!t)return;
   const mode=appearance();
   if((mode&&mode!==t.appearance)||(!mode&&root.dataset.aotoVisualPolish==='off'&&t.appearance==='optimized')){
     clear();return;
   }
   if(!enabled())return;
  if(!ledger&&t.stage==='opening'){t.stage='detail';return}
  if(!ledger&&t.stage==='detail')return;
  clear();
  if(!ledger||t.stage!=='return'||!['document-manage-cover','text-link'].includes(t.kind))return;
  const safe=()=>!userMoved&&enabled()&&appearance()===t.appearance&&Date.now()<t.expires&&document.hasFocus()&&parent.document.activeElement===frame&&
    (!document.activeElement||document.activeElement===document.body);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(!safe()||!root.hasAttribute('data-aoto-browse-mode'))return;
   const target=one(anchorSelector(t.kind)),input=one(shortSel),before=filter();
   if(!target||!input||input.disabled||input.readOnly||!before||!shown(input)||(input.value&&input.value!==t.q)||(before!=='all'&&before!==t.chip))return;
   const match=Array.from(document.querySelectorAll(chips)).filter(e=>e.dataset.filterChip===t.chip);
   if(before!==t.chip){
     if(match.length!==1||match[0].disabled||match[0].form)return;
     const originalGroup=match[0].closest('details.ga-conditions,details.ga-ledger-context');
     if(originalGroup&&!originalGroup.open)originalGroup.open=true;
     if(!shown(match[0]))return;
   }
   restoring=true;
   try{
     // Native, local, type=button filters and the in-memory search field. No URL or API mutation.
     if(before!==t.chip)match[0].click();
     if(filter()!==t.chip)return;
     if(!input.value&&t.q){input.value=t.q;input.dispatchEvent(new Event('input',{bubbles:true}))}
   } finally {restoring=false}
   requestAnimationFrame(()=>{
    if(!safe()||input.value!==t.q||filter()!==t.chip||!shown(target)||target!==one(anchorSelector(t.kind)))return;
    const reveal=()=>{
      if(!safe()||input.value!==t.q||filter()!==t.chip||!shown(target)||target!==one(anchorSelector(t.kind)))return;
      target.focus({preventScroll:true});
      if(document.activeElement===target&&!restoreNativePosition(target,t.position))
        target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    };
    if(!t.position||t.position.height!==innerHeight||!nativeMobileRoot(target)){reveal();return}
    // Native cards can still be moving after local filters have settled. Restore once after stable geometry.
    let prevY=NaN,steady=0;
    const deadline=performance.now()+500;
    const settle=()=>{
      if(!safe()||!shown(target))return;
      const scroller=t.position.height===innerHeight&&nativeMobileRoot(target);
      if(!scroller){reveal();return}
      const y=scroller.scrollTop+target.getBoundingClientRect().top;
      steady=Math.abs(y-prevY)<.04?steady+1:0;
      prevY=y;
      if(steady>=2||performance.now()>=deadline){reveal();return}
      requestAnimationFrame(settle);
    };
    settle();
   });
  }));
 }
 // An explicit browse exit invalidates this existing frame-scoped return only; no storage is added.
 const observeBrowse=new MutationObserver(records=>{
   if(parent.document.body?.dataset.mode!=='browse'||records.some(r=>r.oldValue==='design'))clear();
 });
 const subscribe=()=>{
   if(frame.isConnected&&frame.contentDocument===document&&parent.document.body)
     observeBrowse.observe(parent.document.body,{attributes:true,attributeFilter:['data-mode'],attributeOldValue:true});
 };
 subscribe();
 addEventListener('pagehide',()=>observeBrowse.disconnect());
 document.addEventListener('aoto-visual-polish',ready);
 addEventListener('pageshow',()=>{subscribe();ready();});
 if(document.readyState==='complete')ready();
})();


/* Gemini A: separate search from global tools and use the original form-associated button exactly once.
   This presentation layer only relocates the live nodes. No form submission, URL edits, or copied business actions. */
;(() => {
 'use strict';
 const root=document.documentElement;
 if(location.hostname!=='xiaoao-canvas.vercel.app'||!['/admin/materials','/admin/materials/qa-row-25/edit'].includes(location.pathname))return;
 let erase=[],generation=0;
 const reset=()=>{while(erase.length)erase.pop()()};
 const enabled=()=>root.dataset.aotoVisualPolish==='on'&&['materials-list','materials-edit'].includes(root.dataset.g5);
 function move(node,target,before=null){
  if(!node||!target||node.parentNode===target)return;
  const marker=document.createComment('Gemini A · original position');
  node.before(marker);
  target.insertBefore(node,before);
  erase.push(()=>{if(marker.parentNode)marker.replaceWith(node)});
 }
 function more(parent,anchor,key,text){
  const el=document.createElement('details'),heading=document.createElement('summary');
  el.className=key;heading.textContent=text;el.append(heading);parent.insertBefore(el,anchor);
  erase.push(()=>el.remove());return el;
 }
 function build(){
  if(!enabled()||erase.length)return;
  const main=document.querySelector('main.admin-main'),top=main?.querySelector(':scope > .admin-top');
  if(!main||!top)return;
  if(top){
   const global=top.querySelector(':scope > form.admin-global-search');
   if(global){const group=more(top,global,'ga-global','全站搜索');move(global,group)}
  }
  if(root.dataset.g5==='materials-list'){
   const list=main.querySelector('[data-material-list-workbench]');
   const note=main.querySelector(':scope > .admin-hero'),stats=list?.querySelector(':scope > .material-admin-governance');
   if(!list||!stats||stats.tagName!=='DETAILS'||!note||note.querySelector('a,button,form'))return;
   const h=stats.querySelector(':scope > summary');
   if(!h)return;
   // Keep the real summary and its original aria-expanded semantics; attach its supporting copy to that disclosure.
   move(note,stats,h.nextSibling);
   const hint=document.createElement('span');hint.className='ga-a1-notice';hint.textContent=' · 管理说明';
   h.append(hint);erase.push(()=>hint.remove());
   return;
  }
  const shell=main.querySelector('.material-master-edit-form-shell'),bar=shell?.querySelector('.material-editor-toolbar');
  const actions=bar?.querySelector('.material-editor-primary-action'),back=actions?.querySelector('a[data-material-list-return]');
  const save=actions?.querySelector('button.primary-action[form="material-content-form"]');
  if(!shell||!bar||!actions||!back||!save||save.form!==document.getElementById('material-content-form'))return;
  move(back,bar,actions);
  move(actions,shell);
  const tools=shell.querySelector('.material-mobile-tools');
  if(tools&&tools.childElementCount){
   const group=more(bar,null,'ga-a2-tools','编辑工具');
   move(tools,group);
  }
 }
 function apply(){
  const token=++generation;reset();
  if(!enabled())return;
  const next=()=>{if(token===generation&&enabled())build()};
  if(document.readyState==='complete')next();else window.addEventListener('load',next,{once:true});
 }
 document.addEventListener('aoto-visual-polish',apply);
 window.addEventListener('pageshow',()=>{if(enabled()&&!erase.length)build()});
 window.matchMedia('(max-width:640px)').addEventListener('change',apply);
 if(enabled())apply();
})();


/* Gemini A3-A5: show real work before account tools; all controls keep identity and original permissions. */
;(() => {
 'use strict';
 const root=document.documentElement,mobile=matchMedia('(max-width:640px)');
 const pages=new Map([['/admin/documents/dashboard','route-049-admin-documents-dashboard'],['/admin/documents','documents-list'],['/admin/documents/qa-figma-document-1','documents-detail']]);
 if(location.hostname!=='xiaoao-canvas.vercel.app'||!pages.has(location.pathname))return;
 const on=()=>root.dataset.aotoVisualPolish==='on'&&root.dataset.g5===pages.get(location.pathname);
 let erase=[],generation=0;
 const reset=()=>{while(erase.length)erase.pop()()};
 function move(node,target,before=null){
   if(!node||!target||node===before)return;
   const marker=document.createComment('Gemini A · original position');
   node.before(marker);target.insertBefore(node,before);
   erase.push(()=>{if(marker.parentNode)marker.replaceWith(node)});
 }
 function group(parent,anchor,key,text){
  const el=document.createElement('details'),heading=document.createElement('summary');
  el.className=key;heading.textContent=text;el.append(heading);parent.insertBefore(el,anchor);
  erase.push(()=>el.remove());return el;
 }
 function caption(el,old,next){
  if(!el)return;
  const t=Array.from(el.childNodes).find(n=>n.nodeType===3&&n.data.trim()===old);
  if(!t)return;
  const prev=t.data;t.data=next;
  erase.push(()=>{if(t.data===next)t.data=prev});
 }
 function build(){
  if(!on()||erase.length)return;
  const main=document.querySelector('main.admin-main'),top=main?.querySelector(':scope>.admin-top'),hero=main?.querySelector(':scope>.admin-hero');
  if(!main||!top||!hero)return;
  const side=document.querySelector('aside.admin-sidebar'),nav=side?.querySelector(':scope>.admin-module-nav');
  if(mobile.matches){
   if(nav){const box=group(side,nav,'ga-tasks-nav','后台导航');move(nav,box)}
  }
  if(mobile.matches||root.dataset.g5==='documents-list'){
   const global=top.querySelector(':scope>form.admin-global-search');
   if(global){const box=group(top,global,'ga-global','全站搜索');move(global,box)}
  }
  if(root.dataset.g5==='route-049-admin-documents-dashboard'){
   const workspace=main.querySelector(':scope>.admin-workbench'),metrics=main.querySelector(':scope>.metrics-grid');
   if(!workspace||!metrics)return;
   caption(hero.querySelector('h1'),'资料检索','资料工作台');
   move(workspace,main,metrics);
   const grid=workspace.querySelector('.compact-workspace-grid');
   const category=grid?.querySelector('a.workspace-card[href="/admin/categories"]');
   if(grid&&category&&grid.children.length>=3&&category!==grid.children[2])move(category,grid,grid.children[2]);
   if(category){
    caption(category.querySelector('strong'),'分类管理','查看分类（只读）');
    caption(category.querySelector('p'),'维护真实分类表，直接影响上传分类和前台资料筛选。','仅查看分类与上传、检索的对应关系。');
   }
   return;
  }
  if(root.dataset.g5==='documents-list'){
   const toolbar=main.querySelector(':scope>.toolbar-panel'),grid=main.querySelector('.document-manage-grid'),panel=grid?.closest('.admin-panel');
   const summary=main.querySelector(':scope>.document-manage-summary'),chips=toolbar?.querySelector('.filter-chips');
   if(!toolbar||!panel||!chips||!summary)return;
   const home=document.querySelector('.floating-page-tools a[href="/admin/documents/dashboard"]');
   if(home&&home.origin===location.origin&&home.textContent.trim()==='⌂'){
    move(home,hero);
    caption(home,'⌂','返回资料工作台');
   }
   const filter=group(toolbar,null,'ga-conditions','筛选 · 全部');
   move(chips,filter);
   const refresh=()=>{
     const selected=Array.from(main.querySelectorAll('button[data-filter-chip].active')).find(t=>t.dataset.filterChip!=='all');
     filter.firstElementChild.textContent='筛选 · '+(selected?.dataset.filterChip||'全部');
   };
   const clicked=e=>{
    const chip=e.target.closest?.('button[data-filter-chip]');if(!chip)return;
    refresh();
    if(filter.contains(chip)&&filter.open){
     filter.open=false;
     if(e.isTrusted)filter.firstElementChild.focus({preventScroll:true});
    }
   };
   main.addEventListener('click',clicked);erase.push(()=>main.removeEventListener('click',clicked));refresh();
   const support=group(main,panel.nextSibling,'ga-ledger-context','分类统计与台账说明');
   const diagnostic=Array.from(main.children).find(e=>e.matches('p')&&e.querySelector('a[href^="/admin/documents/link-diagn"]'));
   const desc=hero.querySelector('p');
   move(summary,support);if(desc)move(desc,support);if(diagnostic)move(diagnostic,support);
   caption(panel.querySelector('.panel-head h2'),'上传发布台账','台账记录');
   return;
  }
  const detail=main.querySelector(':scope>.detail-main');
  if(detail){
   caption(detail.querySelector('a.back-link[href="/admin/documents"]'),'返回资料列表','返回上传台账');
   const help=group(main,detail.nextSibling,'ga-ledger-context','资料详情说明');
   move(hero,help);
  }
 }
 function apply(){
   const token=++generation;reset();
   if(!on())return;
   if(document.readyState==='complete')build();
   else addEventListener('load',()=>{if(token===generation&&on())build()},{once:true});
 }
 document.addEventListener('aoto-visual-polish',apply);
 window.addEventListener('pageshow',()=>{if(on()&&!erase.length)build()});
 mobile.addEventListener('change',apply);if(on())apply();
})();

/* AOTO337 · A only: scroll to already visible native files. No URL/history step. */
;(() => {
  'use strict';
  const route = '/products/qa-figma-product-1?lang=zh';
  if (location.pathname !== route.split('?')[0]) return;
  const d = document, html = d.documentElement;
  let f, host;
  try {
    f = window.frameElement;
    if (!f || parent.location.origin !== location.origin || !/^\/visual-editor\/?$/.test(parent.location.pathname)) return;
    host = parent.document;
  } catch { return; }
  const shell = f.closest('.frame[data-id]'), node = shell?.dataset.id;
  if (!['public-products','public-product-detail'].includes(node)) return;
  const one = (p, q) => { const x = p?.querySelectorAll(q); return x?.length === 1 ? x[0] : null; };
  const shown = n => !!(n?.isConnected && n.ownerDocument === d &&
    !n.closest('[hidden],[inert],[aria-hidden="true"]') && n.getClientRects().length &&
    getComputedStyle(n).visibility === 'visible' &&
    (!n.checkVisibility || n.checkVisibility({opacityProperty:true, visibilityProperty:true})));
  function read() {
    if (f.contentDocument !== d || f !== one(host,'.frame iframe') ||
        f.closest('.frame[data-id]') !== shell || shell.dataset.id !== node ||
        host.body.dataset.mode !== 'browse' || location.href !== location.origin + route ||
        !html.matches('[data-aoto-browse-mode][data-aoto-visual-polish="on"][data-g5="public-product-detail"]:not([data-ui-dirty],[data-v63],[data-v63-node])')) return;
    const page = one(d,'.public-product-shell .rm-detail-page');
    const row = one(page,':scope > .rm-detail-hero > .rm-detail-intro > .rm-detail-actions');
    const back = one(row,':scope > button.product-detail-back-action[type="button"][data-history-back][data-fallback="/products?lang=zh"]:enabled');
    const panel = one(d,'[id="documents"]');
    if (!page || !row || !back || back.form || row.closest('form') || !shown(back) ||
        [...page.querySelectorAll('[aria-controls="documents"]')].some(n => n !== jump) ||
        [...row.children].some(n => n !== back && n !== jump) ||
        page.querySelector('a[href="#documents"]') || panel?.parentElement !== page ||
        !panel.matches('section.rm-detail-card.rm-document-panel[data-product-material-language-panel]')) return;
    const title = one(panel,':scope > .rm-card-head > div > h2');
    const grid = one(panel,':scope > .rm-document-card-grid');
    if (title?.textContent.trim() !== '产品彩页与资料下载' || !shown(title) || !grid ||
        ![...grid.querySelectorAll(':scope > article.rm-document-card[data-product-material-language]')].some(shown)) return;
    return {row, back, title};
  }
  let jump, anchor, rules, watching = false;
  function restore() {
    if (!anchor) return;
    anchor.removeEventListener('blur',restore);
    if (anchor.getAttribute('tabindex') === '-1') anchor.removeAttribute('tabindex');
    anchor = null;
  }
  function remove() {
    restore();
    jump?.remove(); rules?.remove();
    jump = rules = null;
  }
  function update() {
    if (!watching) return;
    const s = read();
    if (!s) return remove();
    if (jump?.parentElement === s.row && rules?.parentElement === d.head &&
        jump.type === 'button' && !jump.form && !jump.disabled &&
        jump.getAttribute('aria-controls') === 'documents' && jump.textContent === '查看资料') return;
    remove();
    const btn = jump = d.createElement('button');
    btn.type = 'button';
    btn.className = 'rm-outline-action aoto-p17-files';
    btn.setAttribute('aria-controls','documents');
    btn.textContent = '查看资料';
    btn.addEventListener('click', e => {
      if (!e.isTrusted || e.defaultPrevented || btn !== jump || !watching) return;
      const now = read();
      if (!now || now.row !== btn.parentElement || !shown(btn)) return;
      const h = now.title;
      restore();
      if (!h.hasAttribute('tabindex')) {
        anchor = h;
        h.setAttribute('tabindex','-1');
        h.addEventListener('blur',restore,{once:true});
      }
      h.focus({preventScroll:true});
      if (btn !== jump || d.activeElement !== h || read()?.title !== h) return restore();
      window.scrollBy({top:h.getBoundingClientRect().top - Math.min(80,innerHeight * .14),behavior:'instant'});
    });
    rules = d.createElement('style');
    rules.textContent = `
      html[data-g5="public-product-detail"] .rm-detail-page .rm-detail-actions button.rm-outline-action.aoto-p17-files {color:#fff;background:#1554ba;border-color:#1554ba;min-height:44px;cursor:pointer}
      html[data-g5="public-product-detail"] .rm-detail-page .rm-detail-actions button.rm-outline-action.aoto-p17-files:hover {background:#103e91;border-color:#103e91}
      .rm-detail-page .rm-detail-actions .aoto-p17-files:focus-visible,
      .rm-detail-page #documents > .rm-card-head > div > h2:focus {outline:3px solid #1554ba;outline-offset:3px}
      @media (forced-colors:active){.rm-detail-page .rm-detail-actions .aoto-p17-files:focus-visible,.rm-detail-page #documents > .rm-card-head > div > h2:focus{outline-color:Highlight}}
    `;
    d.head.append(rules);
    s.row.insertBefore(btn,s.back);
  }
  // Local changes still refresh as before. Ignore unrelated host labels, panels and selection classes.
  function affectsOwner(r) {
    const n = r.target;
    if (n.ownerDocument !== host) return true;
    if (r.type === 'childList') return [...r.addedNodes, ...r.removedNodes].some(t =>
      t === f || (t.nodeType === 1 && (t.matches('iframe') || t.querySelector('iframe'))));
    if (r.attributeName === 'data-mode') return n === host.body;
    if (r.attributeName === 'data-id') return n === shell || n === f.closest('.frame[data-id]');
    return n.classList.contains('frame') !== (r.oldValue || '').split(/\s+/).includes('frame');
  }
  const monitor = new MutationObserver(records => {
    if (records.some(affectsOwner)) update();
  });
  function start() {
    if (watching) return;
    watching = true;
    monitor.observe(html,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:[
      'data-g5','data-aoto-browse-mode','data-aoto-visual-polish','data-v63','data-v63-node','data-ui-dirty',
      'class','style','id','hidden','aria-hidden','inert','disabled','data-history-back','data-fallback',
      'type','href','form','aria-controls','data-product-material-language','data-product-material-language-panel']});
    monitor.observe(host.body,{subtree:true,childList:true,attributes:true,attributeOldValue:true,
      attributeFilter:['data-mode','data-id','class']});
    window.addEventListener('hashchange',update);
    window.addEventListener('popstate',update);
    update();
  }
  window.addEventListener('pagehide',() => {
    watching = false; monitor.disconnect();
    window.removeEventListener('hashchange',update);
    window.removeEventListener('popstate',update);
    remove();
  });
  window.addEventListener('pageshow',start);
  if (d.readyState === 'complete') start();
})();
