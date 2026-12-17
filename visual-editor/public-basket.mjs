// This isolated selection list is not the business basket. No live session keys,
// files or download grants are read. Each entry is matched against the CURRENT
// allowed synthetic metadata and the exact value already written by the card.
const permitted = [
  ['DOC-001','v3.1','PDF',['中文','English','日本語']],
  ['DOC-002','v4.0','PDF',['中英双语','English']],
  ['DOC-004','v3.6','XLSX',['中文','English']],
  ['DOC-006','v1.8','XLSX',['中文','English']],
  ['DOC-007','v2.4','PPTX',['中文','English']],
  ['DOC-008','v1.5','ZIP',['English','中文']]
].flatMap(([id,version,format,langs])=>langs.map(lang=>({
  id,version,format,lang,key:'aoto:toolkit:basket:'+JSON.stringify([id,lang,version])
})));
const sampleKeys=new Set(permitted.map(row=>row.key));
function createLocalList(source, storage) {
  const blocked=()=>({rows:[],conflict:false,blocked:true,signature:''});
  function read() {
    try {
      const input=source();
      if(!Array.isArray(input)||input.length>50)return blocked();
      const rows=[];
      let conflict=false;
      for(const choice of permitted){
        const matches=input.filter(row=>row?.id===choice.id && row.lang===choice.lang && row.version===choice.version);
        if(matches.length!==1)continue;
        const {id,title,lang,version,format,allowed}=matches[0];
        if(allowed!==true || format!==choice.format || typeof title!=='string' || !title.trim() || title.length>180)continue;
        const expected=JSON.stringify({id,title,lang,version}), live=storage.getItem(choice.key);
        if(live===null)continue;
        if(live!==expected){conflict=true;continue}
        rows.push({...choice,title,expected});
      }
      return {rows,conflict,blocked:false,signature:JSON.stringify([conflict,rows.map(row=>row.expected)])};
    } catch {return blocked()}
  }
  function remove(snapshot,which) {
    let removed=0;
    const selected=which==='all'?snapshot.rows:snapshot.rows.filter(row=>row.key===which);
    if(!selected.length||snapshot.blocked)return {fail:'empty',removed};
    const pending=new Set();
    for(const candidate of selected){
      const now=read();
      if(now.blocked)return {fail:'blocked',removed};
      const matches=snapshot.rows.filter(row=>!pending.has(row.key));
      if(now.conflict!==snapshot.conflict || now.rows.length!==matches.length ||
         now.rows.some((row,i)=>row.expected!==matches[i].expected) ||
         !now.rows.some(row=>row.key===candidate.key&&row.expected===candidate.expected))return {fail:'changed',removed};
      try{
        if(storage.getItem(candidate.key)!==candidate.expected)return {fail:'changed',removed};
        storage.removeItem(candidate.key);
        if(storage.getItem(candidate.key)!==null)return {fail:'verify',removed};
        pending.add(candidate.key);
        removed++;
      } catch {return {fail:'blocked',removed}}
    }
    return {fail:null,removed};
  }
  return {read,remove};
}

const css=`
button.preview-tray[hidden],dialog.preview-picks [hidden]{display:none!important}
button.preview-tray{display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:0 0 auto;
  min-width:44px;min-height:44px;box-sizing:border-box;padding:0 13px;color:#0562d8;background:rgba(255,255,255,.78);
  border:1px solid rgba(30,60,120,.14);border-radius:14px;font:600 13px/1.3 "PingFang SC","Microsoft YaHei",sans-serif;cursor:pointer}
button.preview-tray b{font-variant-numeric:tabular-nums}
button.preview-tray:focus-visible,dialog.preview-picks button:focus-visible{outline:3px solid #0066ff;outline-offset:2px}
dialog.preview-picks[open]{display:flex;flex-direction:column;gap:15px;position:fixed;inset:0;margin:auto;box-sizing:border-box;
  padding:20px;width:min(540px,calc(100vw - 28px));max-width:calc(100% - 28px);max-height:min(730px,90dvh);
  background:rgba(251,253,255,.98);backdrop-filter:blur(24px);color:#111827;border:1px solid rgba(255,255,255,.85);
  box-shadow:0 28px 90px #132a5440;border-radius:22px;overscroll-behavior:contain;overflow-y:auto;
  font:500 14px/1.4 "PingFang SC","Microsoft YaHei",sans-serif}
dialog.preview-picks::backdrop{background:rgba(21,34,58,.31);backdrop-filter:blur(4px)}
.preview-picks :is(h2,p,ul){padding:0;margin:0;color:inherit}
.preview-picks h2{font-size:19px;letter-spacing:-.025em}
.preview-picks .pk-row,.preview-picks li{display:flex;align-items:center;justify-content:space-between;gap:12px;min-width:0}
.preview-picks .pk-row,.preview-picks .pk-notes,.preview-picks [data-basket-confirm-box]{flex-shrink:0}
.preview-picks ul{min-height:62px;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable;list-style:none;padding-inline:6px}
.preview-picks li{padding:12px 0;border-top:1px solid rgba(107,132,168,.18)}
.preview-picks li div{min-width:0;overflow-wrap:anywhere}
.preview-picks li strong{font-size:14px;line-height:1.5}
.preview-picks li small,.preview-picks .pk-notes p,.preview-picks header p{display:block;color:#556177;font-size:12.5px;line-height:1.5}
.preview-picks li small{margin-top:5px}
.preview-picks .pk-notes p[role=status]:not(:empty){margin-top:6px;color:#145294}
.preview-picks button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;
  padding:0 12px;flex-shrink:0;border:1px solid rgba(30,60,120,.14);border-radius:14px;font-size:13px;font-weight:600;
  background:#fff;color:#0765d8;cursor:pointer}
.preview-picks button:disabled{background:#edf1f7;color:#667386;cursor:not-allowed}
.preview-picks button[data-basket-close]{font-size:24px;line-height:1}
.preview-picks button[data-basket-confirm]{color:white;background:#c52632}
.preview-picks [data-basket-confirm-box] p{margin-bottom:8px}
.preview-picks :is([data-basket-remove],[data-basket-clear]):not(:disabled){color:#b2232f}
@media(hover:hover){.preview-picks button:not(:disabled):not([data-basket-confirm]):hover,button.preview-tray:hover{background:#eef5ff}}
#view-catalog #catalog-picks {align-self:center}
@media(max-width:560px){
  #view-catalog :is(.catalog-title-wrap,.page-title-cluster):has(> #catalog-picks:not([hidden])){column-gap:6px;row-gap:6px}
  #view-catalog #catalog-picks{padding-inline:7px;gap:3px}
  #view-catalog #catalog-picks span{display:none}
}
@media(max-width:560px){
  .top-nav .brand-group:has(+ .nav-actions .preview-tray:not([hidden])) :is(.brand-divider,.brand-sub){display:none}
  .top-nav .nav-actions:has(.preview-tray:not([hidden])){gap:4px}
  button.preview-tray{padding:0 7px;gap:4px}
  button.preview-tray span{display:none}
  dialog.preview-picks[open]{padding:14px;gap:10px;border-radius:18px}
  .preview-picks .pk-row,.preview-picks li{gap:8px}
}
@media(max-height:400px){.preview-picks ul{min-height:105px}}
`;
const markup=`
<header class="pk-row"><div><h2 id="preview-picks-title">资料收集篮</h2>
  <p>已选 <b data-basket-total></b> 份 · <span data-basket-source></span></p></div>
  <button type="button" aria-label="关闭收集篮" data-basket-close>×</button></header>
<ul aria-label="本机已选资料" data-basket-list></ul>
<div class="pk-notes"><p id="preview-picks-reason">仅保存在本机。画板未接原件服务，不能打包下载。</p>
 <p role="status" aria-live="polite" data-basket-status></p></div>
<footer class="pk-row" data-basket-actions>
 <button type="button" data-basket-clear>清空清单</button>
 <button type="button" data-basket-submit aria-describedby="preview-picks-reason" disabled>打包下载</button>
</footer>
<div data-basket-confirm-box hidden><p id="preview-picks-ask"></p>
 <div class="pk-row"><button type="button" data-basket-cancel>取消</button>
 <button type="button" data-basket-confirm aria-describedby="preview-picks-ask">确认清空</button></div></div>
`;

// Only synthetic, pre-approved preview choices from the same board build.
// The payload of a storage entry is never the source of a display label.
// The live toolkit remains responsible for its own runtime eligibility.
const requestExamples=[["DOC-001","中文","v3.1","PDF","云屿控制台上手指南"],["DOC-001","English","v3.1","PDF","CloudIsle Console Quickstart Guide"],["DOC-001","日本語","v3.1","PDF","CloudIsle コンソール導入ガイド"],["DOC-002","中英双语","v4.0","PDF","星澜广电演播室超宽幅低亮高灰阶校准曲线与多机位色彩一致性排查手册（预览失败样例）"],["DOC-002","English","v4.0","PDF","StarWave Broadcast Low-Brightness Grayscale Calibration Manual (Preview Error Sample)"],["DOC-004","中文","v3.6","XLSX","星澜弧形主屏点间距、视距摩尔纹安全阈值与整屏配电负载综合选型核算表（支持多机位焦段联算 v3.6）"],["DOC-004","English","v3.6","XLSX","StarWave Curved LED Pitch, Moiré Threshold & Power Load Calculator (Imperial)"],["DOC-006","中文","v1.8","XLSX","擎光租赁快速搭建通电前绝缘检测、地砖屏防滑压条紧固度与热备电源切换现场交付核对单"],["DOC-006","English","v1.8","XLSX","ApexLight Rental Pre-Power Insulation & Redundant Power Field Checklist"],["DOC-007","中文","v2.4","PPTX","智行航站楼值机大厅与候机廊桥全天候高亮信息屏防眩光选型及双链路冗余方案手册（2026 修订版）"],["DOC-007","English","v2.4","PPTX","SmartTransit Airport Terminal Anti-Glare High-Bright LED Solution Deck (2026)"],["DOC-008","English","v1.5","ZIP","智行商业中庭异形转角裸眼视效排布参数、前维护钢架公差与环境光自适应节能方案资源包"],["DOC-008","中文","v1.5","ZIP","智行商业中庭异形转角裸眼视效与节能方案资源包（中文说明版）"]].map(([id,lang,version,format,title])=>
  Object.freeze({id,lang,version,format,title,allowed:true}));
function requestSelectionContext(doc) {
  try {
    const win=doc.defaultView,frame=win.frameElement,parent=frame.ownerDocument;
    const url=new URL(parent.URL), params=url.searchParams, root=doc.documentElement;
    const scope=key=>params.getAll(key).length===1 ? params.get(key) : null;
    const targets=parent.querySelectorAll('.frame[data-id="public-request-new"] iframe');
    const ui=win.requestVisitUI;
    return doc===win.document && url.origin===win.location.origin && url.pathname==='/visual-editor/' &&
      scope('scope')==='single' && scope('page')==='public-request-new' && scope('gemini')==='latest' &&
      targets.length===1 && targets[0]===frame && !root.hasAttribute('data-layout-editor') &&
      !root.hasAttribute('data-ui-dirty') && ui && Object.isFrozen(ui) &&
      ['dirty','remember','restore'].every(k=>typeof ui[k]==='function');
  } catch { return false; }
}

function bindPreviewTray(doc,w){
  const starts=doc.querySelectorAll('button.preview-tray[data-basket-open]');
  if(starts.length!==1 || w.parent===w || typeof w.HTMLDialogElement?.prototype?.showModal!=='function')return;
  const start=starts[0],key=start.dataset.basketOpen;
  const theme=doc.createElement('style');theme.textContent=css;doc.head.append(theme);
  const originalFrame=w.frameElement;
  if(!originalFrame)return;
  const request=key==='public-request-new';
  const material=key==='public-search-result';
  const pdf=key==='public-toolkit-detail';
  const directory=key==='public-products'||key==='public-cases';
  const supportsDirectory=()=>{
    const product=key==='public-products';
    const parent=originalFrame.ownerDocument,url=new URL(parent.URL),params=url.searchParams,inner=new URL(doc.URL);
    const one=k=>params.getAll(k).length===1?params.get(k):null;
    const root=doc.documentElement,view=doc.getElementById('view-catalog'),detail=doc.getElementById('view-detail');
    const frames=parent.querySelectorAll('.frame[data-id="'+key+'"] iframe');
    // Embedded catalogue inspectors (#9), snapshots, detail variants and personal
    // workspaces are not the active standalone catalogue, even on the same origin.
    if(url.origin!==inner.origin||url.pathname!=='/visual-editor/'||one('scope')!=='single'||
       one('page')!==key||one('gemini')!=='latest'||inner.pathname!=='/gemini/'+key+'.html'||inner.hash||
       ['id','materialId','recordId','returnTo','ownerPreview','boardCase','boardProduct','caseCard','productCard'].some(k=>params.has(k)))return false;
    const allow=product?'q focus productPath sort view lang':'kw app sub country city product yearFrom yearTo onlyNoYear lang';
    for(const k of inner.searchParams.keys())if(!allow.split(' ').includes(k)||inner.searchParams.getAll(k).length!==1)return false;
    if(doc!==w.document||originalFrame!==w.frameElement||originalFrame.contentDocument!==doc||
       !originalFrame.isConnected||frames.length!==1||frames[0]!==originalFrame||
       originalFrame.hasAttribute('data-component-template')||parent.body.dataset.mode!=='browse'||
       !root.hasAttribute('data-aoto-browse-mode')||root.hasAttribute('data-ui-dirty')||
       !view||view.closest('[inert],[hidden],[aria-hidden="true"],.hidden')||!view.getClientRects().length||
       !detail?.classList.contains('hidden')||doc.querySelectorAll('#view-catalog').length!==1||
       doc.querySelectorAll('#view-detail').length!==1||doc.querySelectorAll('button.preview-tray[data-basket-open]').length!==1)return false;
    const group=view.querySelector(product?'.catalog-title-wrap':'.page-title-cluster');
    return start.isConnected&&start.type==='button'&&start.dataset.basketOpen===key&&
      group?.querySelector('button#catalog-picks')===start&&start.parentNode===group&&
      group.querySelector('button.aoto-share-trigger')?.dataset.publicShareTrigger===key&&
      typeof w.directoryPicksAllowed==='function'&&w.directoryPicksAllowed()===true;
  };
  const supportsMaterial=()=>{
    const parent=originalFrame.ownerDocument,url=new URL(parent.URL),outer=url.searchParams,inner=new URL(doc.URL);
    const route=k=>outer.getAll(k).length===1?outer.get(k):null;
    const frames=parent.querySelectorAll('.frame[data-id="public-search-result"] iframe');
    const root=doc.documentElement,view=doc.getElementById('detail-view'),id=view?.dataset.materialId;
    if(!/^(?:qa-figma-material-1|mat-[1-6])$/.test(id||'') ||
      (id==='qa-figma-material-1'?outer.has('resultCard'):route('resultCard')!==id) ||
      ['id','materialId','recordId','returnTo','ownerPreview','boardMaterial'].some(k=>outer.has(k)))return false;
    const nav=view.querySelector('.detail-nav-bar'),title=view.querySelector('.detail-title');
    return doc===w.document&&w.frameElement===originalFrame&&originalFrame.contentDocument===doc&&
      originalFrame.isConnected&&!originalFrame.hasAttribute('data-component-template')&&
      frames.length===1&&frames[0]===originalFrame&&url.origin===inner.origin&&url.pathname==='/visual-editor/'&&
      route('scope')==='single'&&route('page')===key&&route('gemini')==='latest'&&
      inner.pathname==='/gemini/public-search-result.html'&&inner.search==='?boardMaterial='+id&&!inner.hash&&
      parent.body.dataset.mode==='browse'&&root.hasAttribute('data-aoto-browse-mode')&&!root.hasAttribute('data-ui-dirty')&&
      start.type==='button'&&start.isConnected&&start.dataset.basketOpen===key&&
      start===doc.querySelector('.app-shell > header.topbar > button#detail-picks')&&
      doc.querySelectorAll('button.preview-tray[data-basket-open]').length===1&&
      doc.querySelectorAll('#detail-view').length===1&&!view.hasAttribute('data-material-state')&&
      !view.closest('[inert],[hidden],[aria-hidden="true"],.hidden')&&view.getClientRects().length>0&&
      !!title?.textContent.trim()&&view.querySelectorAll('.detail-title').length===1&&
      !!nav?.querySelector('button#backToSearchBtn:enabled')&&!!nav.querySelector('button#backToCenterBtn:enabled');
  };
  const form=request?doc.getElementById('request-form'):null;
  const supportsRequest=()=>{
    const url=new URL(doc.URL);
    return requestSelectionContext(doc)&&!url.hash&&!url.search&&
      originalFrame===w.frameElement&&originalFrame.isConnected&&originalFrame.contentDocument===doc&&
      !originalFrame.hasAttribute('data-component-template')&&
      originalFrame.closest('.frame')?.dataset.id===key&&originalFrame.ownerDocument.body.dataset.mode==='browse'&&
      url.pathname==='/gemini/public-request-new.html'&&start.type==='button'&&start.isConnected&&
      start.dataset.basketOpen===key&&start===doc.querySelector('#view-form #request-page-controls > #rq-picks')&&
      doc.querySelectorAll('button.preview-tray[data-basket-open]').length===1&&
      form&&doc.getElementById('request-form')===form&&doc.querySelectorAll('#request-form').length===1&&
      form.method==='post'&&form.getAttribute('action')==='/requests/new'&&
      !form.closest('[hidden],[inert],[aria-hidden="true"]')&&!!form.getClientRects().length&&
      !!doc.querySelector('#view-nav-preview[hidden]')&&!!form.querySelector('button#btn-submit-request[type=submit]');
  };
  function active(){
    try{
      const root=doc.documentElement;
      if(request)return supportsRequest();
      if(directory)return supportsDirectory();
      if(material)return supportsMaterial();
      if(pdf)return w.allowPdfPageAction?.(start,'basket')===true;
      return key==='public-toolkit' && w.frameElement===originalFrame && start.isConnected &&
        originalFrame.isConnected && originalFrame.contentDocument===doc &&
        !originalFrame.hasAttribute('data-component-template') && originalFrame.closest('.frame')?.dataset.id===key &&
        originalFrame.ownerDocument.body.dataset.mode==='browse' && root.hasAttribute('data-aoto-browse-mode') &&
        !root.hasAttribute('data-ui-dirty') && new URL(doc.URL).pathname==='/gemini/'+key+'.html' &&
        typeof w.boardPreviewSelections==='function';
    }catch{return false}
  }
  const store=createLocalList(()=>active()?((request||material||directory||pdf)?requestExamples:w.boardPreviewSelections()):null,{
    getItem:key=>w.localStorage.getItem(key),
    removeItem:key=>w.localStorage.removeItem(key)
  });
  let dialog=null,shown=null,confirming=false;
  function close(restore) {
    if(!dialog)return;
    const panel=dialog;dialog=shown=null;confirming=false;
    if(panel.open)panel.close();
    panel.remove();
    start.setAttribute('aria-expanded','false');
    if(restore&&active()&&start.isConnected)start.focus({preventScroll:true});
    sync();
  }
  function sync(){
    if(!active()){start.hidden=true;start.querySelector('[data-basket-count]').textContent='';
      start.setAttribute('aria-label','资料收集篮');if(dialog)close(false);return}
    const snap=store.read();
    const total=snap.rows.length;
    start.hidden=!dialog&&doc.activeElement!==start&&!total&&!snap.conflict&&!snap.blocked;
    start.querySelector('[data-basket-count]').textContent=snap.blocked?'–':String(total);
    start.setAttribute('aria-label',snap.blocked?'无法读取本机收集篮':('打开资料收集篮，已选 '+total+' 份'));
    if(dialog&&shown&&(shown.signature!==snap.signature||shown.blocked!==snap.blocked))
      render('清单已有变化，请重新核对。','current');
  }
  const find=sel=>dialog?.querySelector(sel);
  function paintStatus(snap,note){
    const msg=snap.blocked?'本机存储不可用，未能读取清单。':
      snap.conflict?'本机另有版本不一致的记录，未展示或改动。':'';
    find('[data-basket-status]').textContent=[note,msg].filter(Boolean).join(' ');
  }
  function remove(which){
    if(!dialog||!shown||!active()){close(false);return}
    const before=shown,target=which==='all'?-1:before.rows.findIndex(item=>item.key===which);
    const result=store.remove(before,which);
    const note=result.fail?(result.removed?'仅移除 '+result.removed+' 份，请重新核对。':
      result.fail==='changed'?'清单有变化，未继续移除。':'未能核实移除结果，请检查本机存储后重试。'):
      which==='all'?'已清空本机清单中的可见项目。':'已移除所选资料。';
    render(note,result.fail?-1:target);
    if(typeof w.syncBasketButtons==='function')w.syncBasketButtons();
    sync();
  }
  function confirm(next){
    confirming=next;
    find('[data-basket-actions]').hidden=next;
    find('[data-basket-confirm-box]').hidden=!next;
    find('[data-basket-list]').inert=next;
    if(next)find('#preview-picks-ask').textContent='从本机清单移除这 '+shown.rows.length+' 份资料？';
    find(next?'[data-basket-cancel]':'[data-basket-clear]').focus();
  }
  function render(note='',focus=-1){
    if(!active()){close(false);return}
    const list=find('[data-basket-list]');
    if(focus==='current')focus=[...list.querySelectorAll('[data-basket-remove]')].indexOf(doc.activeElement);
    shown=store.read();confirming=false;
    const {rows,blocked}=shown;
    find('[data-basket-actions]').hidden=false;
    find('[data-basket-confirm-box]').hidden=true;
    list.inert=false;
    list.replaceChildren();
    find('[data-basket-total]').textContent=blocked?'–':String(rows.length);
    find('[data-basket-source]').textContent=rows.length?'资料中心':'本机';
    const links=[];
    for(const row of rows){
      const li=doc.createElement('li'),content=doc.createElement('div'),title=doc.createElement('strong'),
        line=doc.createElement('small'),button=doc.createElement('button');
      title.textContent=row.title;
      line.textContent=[row.format,row.lang,row.version].join(' · ');
      button.dataset.basketRemove=row.id;button.type='button';button.textContent='移除';
      button.setAttribute('aria-label','移除 '+row.title+' · '+row.lang+' · '+row.version);
      const snapshot=shown;
      button.addEventListener('click',e=>{
        if(e.isTrusted&&shown===snapshot&&!confirming&&button.isConnected)remove(row.key);
      });
      content.append(title,line);li.append(content,button);list.append(li);links.push(button);
    }
    if(!rows.length){
      const empty=doc.createElement('li');empty.textContent=blocked?'暂时无法读取':shown.conflict?'暂无可显示的资料':'还没有收集资料';
      list.append(empty);
    }
    find('[data-basket-clear]').disabled=!rows.length;
    paintStatus(shown,note);
    if(dialog.open)(links[Math.min(focus,links.length-1)]||find('[data-basket-close]')).focus();
  }
  function open(event){
    if(!event.isTrusted||event.defaultPrevented||event.button!==0||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey||
      dialog||start.hidden||!active()||!start.getClientRects().length||start.closest('[inert],[aria-hidden="true"]')||
      doc.querySelector('dialog[open],#modal-backdrop.open,#dir-drawer-backdrop.open'))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(typeof w.closeSpotlightSheet==='function')w.closeSpotlightSheet();
    if(typeof w.closeFilterDropdown==='function')w.closeFilterDropdown();
    if(directory){const menu=doc.getElementById('directory-actions');if(menu?.open)menu.open=false}
    const panel=doc.createElement('dialog');
    panel.className='preview-picks';panel.setAttribute('aria-labelledby','preview-picks-title');
    panel.setAttribute('aria-describedby','preview-picks-reason');panel.setAttribute('aria-modal','true');panel.innerHTML=markup;
    if(material)panel.querySelector('#preview-picks-reason').textContent='仅显示本机资料中心已选的示例版本，不包含当前资料。暂不支持打包下载。';
    if(directory)panel.querySelector('#preview-picks-reason').textContent='仅显示本机资料中心已选的示例版本，不包含目录附件。暂不支持打包下载。';
    if(request)panel.querySelector('#preview-picks-reason').textContent='仅显示本机工具包中已核对的示例版本，与需求表单分开。暂不支持打包下载。';
    dialog=panel;doc.body.append(panel);
    render();if(dialog!==panel)return;
    find('[data-basket-close]').addEventListener('click',()=>{if(dialog===panel)close(true)});
    find('[data-basket-clear]').addEventListener('click',e=>{
      if(dialog===panel&&e.isTrusted&&active()&&shown.rows.length&&!confirming)confirm(true);
    });
    find('[data-basket-cancel]').addEventListener('click',()=>{if(dialog===panel&&confirming)confirm(false)});
    find('[data-basket-confirm]').addEventListener('click',e=>{
      if(dialog===panel&&e.isTrusted&&confirming)remove('all');
    });
    panel.addEventListener('close',()=>{if(dialog===panel)close(true)});
    panel.addEventListener('cancel',e=>{
      if(dialog!==panel)return;
      e.preventDefault();if(confirming)confirm(false);else close(true);
    });
    panel.addEventListener('click',e=>{
      if(e.target!==panel||dialog!==panel)return;
      const r=panel.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close(true);
    });
    try{panel.showModal()}catch{close(true);return}
    start.setAttribute('aria-expanded','true');
    find('[data-basket-close]').focus({preventScroll:true});
  }
  w.addEventListener('keydown',e=>{
    if(!dialog?.open)return;
    e.stopImmediatePropagation();
    if(!active()){close(false);return}
    if(e.key==='Escape'){
      e.preventDefault();if(!e.isComposing&&!e.repeat){if(confirming)confirm(false);else close(true)}
    }else if(e.key==='Tab'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
      const controls=[...dialog.querySelectorAll('button:not(:disabled)')].filter(node=>!node.closest('[inert],[hidden]')&&node.getClientRects().length);
      const i=controls.indexOf(doc.activeElement);
      if(controls.length&&(i===-1||i===(e.shiftKey?0:controls.length-1))){
        e.preventDefault();controls[e.shiftKey?controls.length-1:0].focus();
      }
    }
  },true);
  start.addEventListener('click',open);
  start.addEventListener('blur',()=>w.queueMicrotask(sync));
  w.addEventListener('storage',e=>{if(e.key===null||sampleKeys.has(e.key))sync()});
  w.addEventListener('aoto-preview-selection',sync);
  w.addEventListener('focus',sync);
  doc.addEventListener('visibilitychange',sync);
  const observer=new w.MutationObserver(sync);
  function watch(){
    observer.observe(originalFrame.ownerDocument.body,{attributes:true,attributeFilter:['data-mode']});
    observer.observe(originalFrame,{attributes:true,attributeFilter:['data-component-template']});
    observer.observe(doc.documentElement,{attributes:true,attributeFilter:['data-aoto-browse-mode','data-ui-dirty','data-layout-editor']});
    if(pdf){
      const view=doc.getElementById('detailView'),tools=doc.getElementById('board-pdf-tools');
      if(view)observer.observe(view,{attributes:true,attributeFilter:['hidden','inert','class','aria-hidden','data-toolkit-id','data-toolkit-route','data-file-asset-id','data-delivery-error']});
      if(tools)observer.observe(tools,{attributes:true,attributeFilter:['hidden','inert','class','aria-hidden']});
    }
    if(material){
      const view=doc.getElementById('detail-view');
      if(view)observer.observe(view,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','data-material-id','data-material-state','disabled','hidden','inert','aria-hidden']});
    }
    if(directory){
      for(const id of ['view-catalog','view-detail','user-avatar-badge']){
        const node=doc.getElementById(id);
        if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','inert','aria-hidden','class','style']});
      }
      const stage=doc.getElementById('catalog-stage');
      if(stage)observer.observe(stage,{childList:true});
    }
    if(request)for(const node of [doc.getElementById('view-form'),doc.getElementById('view-nav-preview'),form]){
      if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','inert','aria-hidden','action','method']});
    }
    const holder=originalFrame.closest('.frame');if(holder)observer.observe(holder,{attributes:true,attributeFilter:['data-id']});
  }
  w.addEventListener('pageshow',()=>{watch();sync()});
  w.addEventListener('pagehide',()=>{observer.disconnect();close(false)});
  if(request||material||directory||pdf){
    w.addEventListener('hashchange',sync);
    w.addEventListener('popstate',sync);
  }
  if(originalFrame.closest('.frame')){watch();sync()}
}
bindPreviewTray(document,window);
