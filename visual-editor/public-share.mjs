// A share control for the visual board only. A board URL is not a public business URL.
// There is no authenticated share or canonical-URL provider on this build.
const pages = new Map([
  ['public-request-new', ['提交资料需求', 'view-form', '']],
  ['public-toolkit-detail', ['工具包资料详情', 'detailView', 'boardToolkit']],
  ['public-search-result', ['资料详情', 'detail-view', 'boardMaterial']],
  ['public-products', ['产品目录', 'view-catalog', 'q focus productPath sort view lang']],
  ['public-cases', ['项目案例', 'view-catalog', 'kw app sub country city product yearFrom yearTo onlyNoYear lang']],
]);
// The layout library stays installed in both modes. Require an active browsing host.
function boardBrowsing(doc, expected) {
  try {
    const frame = doc.defaultView?.frameElement;
    return !!frame?.isConnected && frame.contentDocument === doc &&
      !frame.hasAttribute('data-component-template') &&
      frame.closest('.frame')?.dataset.id === expected &&
      frame.ownerDocument?.body?.dataset.mode === 'browse';
  } catch { return false; }
}
// The request page is self-contained: its fixed CSP intentionally does not
// load bridge.js. Keep the native form identity and require the active host
// as well as the original immutable request UI for this one page only.
function requestShareContext(doc) {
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
function readyPage(doc, expected) {
  const page = pages.get(expected);
  const pdf=expected==='public-toolkit-detail';
  const live=pdf?doc.defaultView.allowPdfPageAction?.(doc.getElementById('pdf-share'),'share')===true:
    expected==='public-request-new'?requestShareContext(doc):doc.documentElement.hasAttribute('data-aoto-browse-mode');
  if (!page || !live ||
      !boardBrowsing(doc, expected) ||
      doc.documentElement.hasAttribute('data-ui-dirty')) return null;
  const view = doc.getElementById(page[1]);
  if (!view || view.closest('[hidden],[inert],[aria-hidden="true"],.hidden') ||
      !view.getClientRects().length) return null;
  const url = new URL(doc.URL);
  if (url.pathname !== '/gemini/' + expected + '.html' || url.hash) return null;
  const recognized = page[2].split(' ');
  for (const k of url.searchParams.keys()) {
    if (!recognized.includes(k) || url.searchParams.getAll(k).length !== 1) return null;
  }
  if (expected === 'public-request-new') {
    // No draft or account data is part of the share descriptor. Only the
    // static page title is available, not a URL, clipboard or share service.
    const form = view.querySelector('form#request-form');
    const trigger = view.querySelector('#request-page-controls > button#rq-share');
    if (url.search || doc.querySelectorAll('#request-form').length !== 1 ||
        !form || form.getAttribute('action') !== '/requests/new' || form.method !== 'post' ||
        !form.querySelector('button#btn-submit-request[type=submit]') ||
        !trigger || trigger.dataset.publicShareTrigger !== expected ||
        trigger !== doc.querySelector('.aoto-share-trigger[data-public-share-trigger]') ||
        !doc.querySelector('#view-nav-preview[hidden]')) return null;
  } else if (expected === 'public-search-result') {
    const key = view.dataset.materialId;
    if (!/^(qa-figma-material-1|mat-[1-6])$/.test(key || '') ||
        url.search !== '?boardMaterial=' + key || view.dataset.materialState) return null;
  } else if (!pdf && !doc.getElementById('view-detail')?.classList.contains('hidden')) {
    return null;
  }
  return page[0];
}
const style = `
.aoto-share-trigger[data-public-share-trigger][hidden] {display:none!important}
.aoto-share-trigger[data-public-share-trigger] {
  display:inline-flex;align-self:center;align-items:center;justify-content:center;gap:6px;
  padding:0 14px;min-height:44px;min-width:44px;flex:0 0 auto;white-space:nowrap;
  font:600 13px/1.25 "PingFang SC","Microsoft YaHei",sans-serif;
  color:#075dc7;background:rgba(255,255,255,.78);border:1px solid rgba(32,85,162,.13);
  border-radius:14px;box-shadow:0 2px 7px #23385a09,inset 0 1px #fff;cursor:pointer;
}
.aoto-share-trigger[data-public-share-trigger]:hover {background:#eaf3ff}
.aoto-share-trigger[data-public-share-trigger]:focus-visible,.aoto-share-box :focus-visible{outline:3px solid #0066ff;outline-offset:2px}
.aoto-share-box[open] {display:grid;gap:16px;box-sizing:border-box;max-width:calc(100vw - 24px);width:408px;max-height:calc(100% - 24px);max-height:calc(100dvh - 24px);
  position:fixed;inset:0;margin:auto;overflow:auto;overscroll-behavior:contain;padding:16px 20px 20px;
  font:400 14px/1.5 "PingFang SC","Microsoft YaHei",sans-serif;
  border:1px solid #fff;border-radius:22px;box-shadow:0 18px 70px #1b30542a;
  background:rgba(250,252,255,.96);color:#111827;backdrop-filter:blur(18px)}
.aoto-share-box::backdrop {background:rgba(20,36,61,.23);backdrop-filter:blur(3px)}
.aoto-share-box .row {display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0;flex-wrap:wrap}
.aoto-share-box h2 {font-size:18px;line-height:1.4;font-weight:650;margin:0}
.aoto-share-box p {color:#4b596f;font-size:13px;margin:4px 0 0}
.aoto-share-box [data-public-share-url] {display:block;font-size:16px;width:100%;min-width:0;margin:0;border:1px solid #cbd5e1;background:white;border-radius:12px;box-sizing:border-box;min-height:44px;padding:0 12px}
.aoto-share-box [data-public-share-url]::placeholder {color:#677385;opacity:1}
.aoto-share-box button {font:inherit;font-weight:600;display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;
  border:1px solid rgba(13,60,121,.1);border-radius:14px;color:#0060df;background:#fff;padding:0 14px;margin:0;cursor:pointer}
.aoto-share-box button[data-public-share-close] {padding:0;background:transparent;border-color:transparent;font-size:23px}
.aoto-share-box button:not(:disabled):hover {background:#eaf3ff}
.aoto-share-box button:disabled {color:#64748b;background:#edf1f6;opacity:1;cursor:not-allowed}
.aoto-share-box .row:last-child button {flex:1 0 auto}
@media (max-width:450px) {
 .aoto-share-trigger[data-public-share-trigger]{padding:0}
 .aoto-share-trigger[data-public-share-trigger] span{display:none}
 .aoto-share-box[open]{gap:12px;padding:12px 14px 16px}
 .aoto-share-box .row:last-child button{padding:0 10px}
}
`;
const template = `
<div class="row"><h2 id="board-share-title">分享当前网页</h2><button type="button" data-public-share-close aria-label="关闭分享面板">×</button></div>
<div><strong data-public-share-page-title></strong><p id="board-share-note" data-public-share-note>画板预览没有正式分享链接，暂不能复制或外发。</p></div>
<input type="text" aria-label="分享链接" aria-describedby="board-share-note" data-public-share-url readonly autocomplete="off" placeholder="暂无公开链接">
<div class="row"><button type="button" data-public-share-copy disabled>复制链接</button><button type="button" data-public-share-native disabled>打开系统分享</button><button type="button" data-public-share-cancel>取消</button></div>
`;
function bindPageShare(doc, w) {
  const matches = doc.querySelectorAll('.aoto-share-trigger[data-public-share-trigger]');
  if (matches.length !== 1 || w.parent === w || typeof w.HTMLDialogElement?.prototype?.showModal !== 'function') return;
  const button = matches[0], key = button.dataset.publicShareTrigger;
  const page = pages.get(key);
  if (!page || button.type !== 'button') return;
  const container = doc.getElementById(page[1]);
  if (!container) return;
  const css = doc.createElement('style');
  css.textContent = style;
  doc.head.append(css);
  let dialog = null;
  function hide(returnFocus) {
    if (!dialog) return;
    const old = dialog;
    dialog = null;
    if (old.open) old.close();
    old.remove();
    button.setAttribute('aria-expanded','false');
    if (returnFocus && button.isConnected && !button.hidden && readyPage(doc,key)) button.focus({preventScroll:true});
  }
  function refresh() {
    const ok = !!readyPage(doc,key);
    if (!ok) hide(false);
    button.hidden = !ok;
  }
  function open(event) {
    if (!event.isTrusted || event.defaultPrevented || dialog || !button.isConnected || button.hidden ||
        event.button !== 0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
        doc.querySelector('dialog[open], #filter-sheet-backdrop.open, #modal-backdrop.open')) return;
    const title = readyPage(doc,key);
    if (!title) { refresh(); return; }
    event.preventDefault();
    const panel = doc.createElement('dialog');
    panel.className = 'aoto-share-box';
    panel.setAttribute('data-public-share-dialog','');
    panel.setAttribute('aria-labelledby','board-share-title');
    panel.setAttribute('aria-describedby','board-share-note');
    panel.innerHTML = template;
    if(key==='public-request-new') panel.querySelector('[data-public-share-note]').textContent='不含填写内容或搜索词。画板未接通分享服务，暂不能复制或外发。';
    panel.querySelector('[data-public-share-page-title]').textContent = title;
    panel.querySelector('[data-public-share-url]').value = '';
    const close = panel.querySelector('[data-public-share-close]'), cancel = panel.querySelector('[data-public-share-cancel]');
    const dismiss = () => { if (dialog===panel) hide(true); };
    close.addEventListener('click', dismiss);
    cancel.addEventListener('click', dismiss);
    panel.addEventListener('cancel', e => { e.preventDefault(); dismiss(); });
    panel.addEventListener('close', dismiss);
    panel.addEventListener('click', e => {
      if (e.target!==panel) return;
      const r = panel.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dismiss();
    });
    dialog = panel;
    doc.body.append(panel);
    try { panel.showModal(); } catch { hide(true); return; }
    button.setAttribute('aria-expanded','true');
    close.focus({preventScroll:true});
  }
  w.addEventListener('keydown', e => {
    if (!dialog?.open) return;
    e.stopImmediatePropagation();
    if (e.key==='Escape') {
      if (!e.isComposing && !e.repeat) { e.preventDefault(); hide(true); }
      return;
    }
    if (e.key==='Tab') {
      const first = dialog.querySelector('[data-public-share-close]'), last = dialog.querySelector('[data-public-share-cancel]');
      if (!dialog.contains(doc.activeElement) || doc.activeElement===dialog || doc.activeElement===(e.shiftKey?first:last)) {
        e.preventDefault();
        (e.shiftKey?last:first).focus({preventScroll:true});
      }
    }
  },true);
  const watcher = new w.MutationObserver(refresh);
  watcher.observe(doc.documentElement,{attributes:true,attributeFilter:['data-aoto-browse-mode','data-layout-editor','data-ui-dirty']});
  const opts = {attributes:true,attributeFilter:['class','hidden','inert','aria-hidden','data-material-id','data-material-state']};
  watcher.observe(container,opts);
  if(key==='public-toolkit-detail'){
    watcher.observe(container,{attributes:true,attributeFilter:[...opts.attributeFilter,'data-toolkit-id','data-toolkit-route','data-file-asset-id','data-delivery-error']});
    const tools=doc.getElementById('board-pdf-tools');
    if(tools)watcher.observe(tools,{attributes:true,attributeFilter:['inert','hidden','class','aria-hidden']});
  }
  const secondary = doc.getElementById('view-detail');
  if (secondary) watcher.observe(secondary,opts);
  if (key === 'public-request-new') {
    const preview = doc.getElementById('view-nav-preview');
    if (preview) watcher.observe(preview,opts);
  }
  button.addEventListener('click',open);
  w.addEventListener('popstate',refresh);
  w.addEventListener('hashchange',refresh);
  const board = new w.MutationObserver(refresh);
  function followBoard() {
    const shell = w.frameElement?.ownerDocument?.body;
    if (shell) board.observe(shell,{attributes:true,attributeFilter:['data-mode']});
  }
  followBoard();
  w.addEventListener('pagehide',()=>{board.disconnect();hide(false);});
  w.addEventListener('pageshow',()=>{followBoard();refresh();});
  refresh();
}
bindPageShare(document,window);
