/* f94 local canvas DAM: enhance actual native list/detail only; original mode is unchanged. */
(() => {
 if(location.pathname!=='/admin/assets')return;
 const host=document.querySelector('[data-admin-operations="assets"]');
 if(!host)return;
 const root=document.documentElement;
 const marker='aotoDamOpt';
 const initial=new URL(location.href);
 const selected=initial.searchParams.get('asset')||initial.searchParams.get('selectedasset');
 const returnHash=initial.hash.match(/^#dam-row-([^#]+)$/);
 let returnId='';
 try {returnId=returnHash?decodeURIComponent(returnHash[1]):''} catch {}
 const cards=()=>Array.from(host.querySelectorAll('[data-asset-card][data-file-asset-id][data-asset-detail-href]'));
 const enabled=()=>root.getAttribute('data-aoto-visual-polish')==='on';
 const makeLink=(label,href,which)=>{
  const a=document.createElement('a');a.href=href;a.textContent=label;
  a.className='secondary-action small-action';a.dataset[marker]=which;return a;
 };
 function restore(){
  if(!returnId||selected)return;
  const row=cards().find(c=>c.dataset.fileAssetId===returnId);
  if(!row)return;
  const trigger=row.querySelector('[data-aoto-dam-opt="open"]')||row;
  trigger.focus({preventScroll:true});
  row.scrollIntoView({block:'nearest'});
  history.replaceState(history.state,'',location.pathname+location.search);
  returnId='';
 }
 function apply(){
  if(!enabled()){
   host.querySelectorAll('[data-aoto-dam-opt]').forEach(n=>n.remove());
   return;
  }
  for(const card of cards()){
   if(card.querySelector('[data-aoto-dam-opt]'))continue;
   const id=card.dataset.fileAssetId;
   const body=card.querySelector('.asset-library-card-body');
   const footer=card.querySelector('footer');
   if(!body||!footer)continue;
   const tag=document.createElement('small');
   tag.dataset[marker]='id';tag.textContent='FileAsset ID：'+id;
   tag.style.overflowWrap='anywhere';body.append(tag);
   const detail=new URL(card.dataset.assetDetailHref,location.origin);
   if(detail.origin!==location.origin||detail.pathname!=='/admin/assets'||detail.searchParams.get('asset')!==id)continue;
   const a=makeLink('预览与使用位置',detail.pathname+detail.search,'open');
   a.setAttribute('aria-label','预览与使用位置：'+id);footer.prepend(a);
  }
  const panel=host.querySelector('[data-fileasset-management-detail]');
  if(panel&&selected&&panel.dataset.fileassetManagementDetail===selected&&!panel.querySelector('[data-aoto-dam-opt]')){
   const back=new URL(location.href);back.searchParams.delete('asset');back.searchParams.delete('selectedasset');
   back.hash='dam-row-'+encodeURIComponent(selected);
   const close=makeLink('关闭预览，返回同一素材',back.pathname+back.search+back.hash,'close');
   panel.querySelector('h3')?.after(close);
  }
  restore();
 }
 document.addEventListener('aoto-visual-polish',apply);
 apply();
})();



/* AOTO synthetic board only. The authorized, ordinary DAM link still performs
   its native navigation. Reveal ONLY the matched panel reached from this frame. */
;(() => {
  'use strict';
  const frame = window.frameElement;
  if (location.protocol !== 'https:' || location.hostname !== 'xiaoao-canvas.vercel.app' ||
      location.pathname !== '/admin/assets' || !frame || frame.tagName !== 'IFRAME' ||
      parent.location.origin !== location.origin || parent.location.pathname !== '/visual-editor/' ||
      !frame.closest('.frame[data-id]')) return;
  const slot = Symbol.for('aoto337.g5.dam.preview.open.v1');
  const root = document.documentElement;
  const current = () => frame.isConnected && frame.contentDocument === document &&
    parent.document.body?.dataset.mode === 'browse' && root.hasAttribute('data-aoto-browse-mode');
  const enabled = () => current() && root.dataset.g5 === 'dam-library' &&
    root.getAttribute('data-aoto-visual-polish') === 'on';
  const local = u => u.origin === location.origin && u.pathname === '/admin/assets' &&
    !u.username && !u.password && !u.hash && !u.searchParams.has('selectedasset') &&
    u.searchParams.getAll('asset').length === 1 && /^qa-[a-z0-9_-]+$/i.test(u.searchParams.get('asset'));
  const take = frame[slot];
  delete frame[slot];
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
    delete frame[slot];
    const a = event.target.closest?.('a[data-aoto-dam-opt="open"][href]');
    if (!a || !enabled() || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    const card = a.closest('[data-asset-card][data-file-asset-id][data-asset-detail-href]');
    if (!card) return;
    const u = new URL(a.href);
    if (!local(u) || card.dataset.fileAssetId !== u.searchParams.get('asset') ||
        new URL(card.dataset.assetDetailHref, location.origin).href !== u.href) return;
    frame[slot] = { href: u.href, id: card.dataset.fileAssetId, until: Date.now() + 30000 };
  }, true);
  if (!take || take.href !== location.href || take.until < Date.now() || !local(new URL(location.href))) return;
  const panels = document.querySelectorAll('[data-admin-operations="assets"] [data-fileasset-management-detail]');
  if (panels.length !== 1 || panels[0].dataset.fileassetManagementDetail !== take.id) return;
  const panel = panels[0], preview = panel.querySelector('.asset-detail-preview');
  if (!preview) return;
  const visible = e => !!e?.getClientRects().length && getComputedStyle(e).visibility === 'visible' &&
    !e.closest('[hidden],[inert],[aria-hidden="true"]');
  let activated = false, pending = true, anchor = null, revision = 0;
  const activePanel = () => current() && panel.isConnected && panel.dataset.fileassetManagementDetail === take.id &&
    location.href === take.href && visible(preview);
  const stop = () => { revision++; pending = false; anchor = null; };
  for (const event of ['wheel','pointerdown','touchstart','keydown'])
    document.addEventListener(event, e => { if (e.isTrusted) stop(); }, { capture:true, passive:true });
  function show() {
    if (!pending || root.getAttribute('data-aoto-visual-polish') == null) return;
    if (root.getAttribute('data-aoto-visual-polish') !== 'on' || parent.document.body?.dataset.mode !== 'browse') {
      stop();
      return;
    }
    // The existing studio sends its browse-mode message asynchronously, after
    // the synchronous style event. Do not consume the one-shot request early.
    if (!root.hasAttribute('data-aoto-browse-mode')) return;
    if (!enabled()) { stop(); return; }
    pending = false;
    const expected = revision;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (expected !== revision || !activePanel() || !enabled() || Date.now() > take.until ||
          !document.hasFocus() || parent.document.activeElement !== frame ||
          (document.activeElement && document.activeElement !== document.body)) return;
      const close = panel.querySelector('a[data-aoto-dam-opt="close"]');
      if (!visible(close)) return;
      close.focus({ preventScroll:true });
      if (document.activeElement !== close) return;
      const place = () => {
        if (expected !== revision || !activePanel() || !enabled() || document.activeElement !== close) return;
        const start = panel.getBoundingClientRect().top;
        const end = preview.getBoundingClientRect().bottom;
        if (start < 8 || end > innerHeight - 30)
          window.scrollBy({ top: start - Math.max(18, Math.min(82, (innerHeight - (end - start)) / 2)), behavior:'instant' });
      };
      activated = true;
      place();
      // Some native lazy media above this panel may finish for the first time.
      document.fonts?.ready.then(() => requestAnimationFrame(place));
      const img = preview.querySelector('img');
      if (img && !img.complete) img.addEventListener('load', place, { once:true });
    }));
  }
  // Remember only a currently visible preview. Changing style above the fold
  // removes per-card IDs, which otherwise shifts a mobile panel by ~1000px.
  const toggle = parent.document.getElementById('themeToggle');
  function mark(e) {
    anchor = null;
    if (!activated || !e.isTrusted || !activePanel()) return;
    const rect = preview.getBoundingClientRect();
    if (rect.top < innerHeight && rect.bottom > 0)
      anchor = { top: rect.top, revision: ++revision };
  }
  function afterTheme() {
    const ref = anchor;
    anchor = null;
    if (ref) {
      const restore = () => {
        if (ref.revision !== revision || !activePanel()) return;
        const dy = preview.getBoundingClientRect().top - ref.top;
        if (Math.abs(dy) > 1) window.scrollBy({ top:dy, behavior:'instant' });
      };
      restore();
      requestAnimationFrame(restore);
    }
    show();
  }
  const browseReady = new MutationObserver(() => {
    if (root.hasAttribute('data-aoto-browse-mode')) show();
    if (!pending) browseReady.disconnect();
  });
  browseReady.observe(root, {attributes:true,attributeFilter:['data-aoto-browse-mode']});
  const listen = () => toggle?.addEventListener('click', mark, true);
  listen();
  window.addEventListener('pagehide', () => { stop(); browseReady.disconnect(); toggle?.removeEventListener('click', mark, true); });
  window.addEventListener('pageshow', () => { listen(); show(); });
  document.addEventListener('aoto-visual-polish', afterTheme);
  show();
})();

