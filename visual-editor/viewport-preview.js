import {watchFrame} from './preview-check.mjs';
// Single-page browse viewport. Never rewrite frame.src or persist preview sizes to design drafts.
(() => {
  const dock = document.querySelector('#wrap .dock');
  if (!dock || new URLSearchParams(location.search).get('localPreview') === '1') return;
  const toggle = document.createElement('button');
  toggle.id = 'viewportPicker';
  toggle.type = 'button';
  toggle.title = '交互预览尺寸（仅浏览模式）';
  toggle.setAttribute('aria-label','交互预览尺寸');
  toggle.setAttribute('aria-expanded','false');
  const panel = document.createElement('section');
  panel.id = 'viewportOptions';
  panel.setAttribute('aria-label','预览窗口大小');
  panel.popover = 'auto';
  toggle.setAttribute('popovertarget',panel.id);
  panel.innerHTML = `<strong>预览尺寸</strong>
    <div class="vp-presets"><button data-w="1440" data-h="900">桌面</button><button data-w="768" data-h="1024">平板</button><button data-w="390" data-h="844">手机</button></div>
    <form><label>宽度<input aria-label="预览宽度" type="number" required min="320" max="3840"></label>
    <button type="button" title="横竖切换" aria-label="横竖切换">⇄</button>
    <label>高度<input aria-label="预览高度" type="number" required min="320" max="3840"></label>
    <button type="submit">应用</button></form>
    <small>320–3840 px · 仅调整当前浏览视口</small>`;
  const css = document.createElement('style');
  css.textContent = `
    body[data-scope="single"][data-mode="browse"] #wrap {overflow:clip;overflow-anchor:none}
    #viewportPicker {font:600 12px/1.3 system-ui;white-space:nowrap;color:#2155bd;background:#edf3ff;border-radius:7px;padding:7px 10px;cursor:pointer}
    #viewportPicker[hidden]{display:none!important}
    /* Keep this row below the existing fixed source action in the upper-right. */
    #aoto-compact-extra #viewportPicker{flex:1 0 100%;min-height:44px}
    #viewportOptions {position:fixed;margin:0;inset:auto;box-sizing:border-box;width:min(304px,96vw);padding:16px;border:1px solid #dbe3f0;border-radius:16px;background:#fff;color:#18263d;box-shadow:0 12px 44px #1125492b;font:13px system-ui}
    #viewportOptions :is(form,.vp-presets){display:flex;align-items:end;gap:6px;margin:12px 0}
    #viewportOptions button,#viewportOptions input{box-sizing:border-box;height:32px;border:1px solid #dae1ec;border-radius:7px;color:inherit;background:white;padding:0 7px;font:inherit}
    #viewportOptions button{cursor:pointer} #viewportOptions .vp-presets button{flex:1}
    #viewportOptions button:hover,#viewportOptions button[aria-pressed=true]{background:#edf3ff;color:#184ea9}
    #viewportOptions button[type=submit]{background:#2458cf;color:white;border:0;white-space:nowrap}
    #viewportOptions label{min-width:0;flex:1} #viewportOptions input{width:100%;margin-top:4px}
    #viewportOptions small{color:#566681} #viewportOptions button:focus-visible{outline:2px solid #2155bd}
    @media(max-width:540px){#viewportPicker{padding:6px 4px;font-size:11px}.dock:has(#viewportPicker:not([hidden])){gap:2px;max-width:calc(100% - 6px)}}
  `;
  document.head.append(css);
  document.body.append(panel);
  dock.append(toggle);
  const [w,h] = panel.querySelectorAll('input');
  const proof = document.createElement('small');
  proof.style.display='block';
  proof.setAttribute('role','status');
  panel.append(proof);
  let watch;
  function showResult() {
    const result=watch?.read();
    proof.textContent=!result ? '切换尺寸后检查页面状态' :
      result.sameNode && result.sameWindow && result.sameDocument && !result.loads ?
        '同一页面 · 重新加载 0 次' : '页面已变化 · 加载 '+result.loads+' 次';
  }
  const buttons = [document.getElementById('desktop'), document.getElementById('mobile')];
  let frame, original, size, variantCarry;
  function variantLocation() {
    const url = new URL(location.href);
    const values = url.searchParams.getAll('gemini');
    if (values.length > 1 || (values.length === 1 && values[0] !== 'latest')) return null;
    url.searchParams.delete('gemini');
    return { context: url.href, latest: values.length === 1 };
  }
  // Capture only a deliberate version toggle, not generic frame replacement.
  // The host still controls leaveOK and rebuilding the approved version.
  document.addEventListener('click', event => {
    variantCarry = null;
    if (!event.isTrusted || !event.target.closest?.('#latestCanvas') ||
        state.mode !== 'browse' || state.viewScope !== 'single' ||
        !frame?.isConnected || !size || state.activePageId !== frame.parentElement.dataset.id) return;
    const src = variantLocation();
    if (!src) return;
    const ticket = { src, page: state.activePageId, previous: frame, size: [...size] };
    variantCarry = ticket;
    setTimeout(() => { if (variantCarry === ticket) variantCarry = null; }, 0);
  }, true);
  // Carry the preview dimensions only for the exact page button chosen while browsing.
  // Existing nested navigation (e.g. uploader → My records) delegates to that same
  // button during the trusted activation. Do not follow arbitrary iframe mutations.
  let pageCarry = null;
  document.addEventListener('click', event => {
    const button = event.target.closest?.('#pages button.page[data-id]');
    if (!button) return;
    pageCarry = null;
    if ((!event.isTrusted && !navigator.userActivation?.isActive && !fromEscape()) ||
        button.disabled || !button.isConnected || state.mode !== 'browse' ||
        state.viewScope !== 'single' || !frame?.isConnected ||
        frame.parentElement?.dataset.id !== state.activePageId ||
        !size || !size.some((v,i)=>v!==original[i])) return;
    const id = button.dataset.id;
    const src = variantLocation();
    if (!src || !id || id === state.activePageId ||
        !state.manifest?.pages.some(row => row.id === id)) return;
    const ticket = {id, previous: frame, size: [...size], latest: src.latest};
    pageCarry = ticket;
    // A declined leave or a later independent action must not consume this selection.
    setTimeout(() => { if (pageCarry === ticket) pageCarry = null; }, 0);
  }, true);
  // The host recognizes only the design widths. A single explicit tablet link
  // may seed its first browse frame only. It is not a design width, a saved
  // preference, a reload count, or permission to apply a size to later frames.
  const initialTablet = (() => {
    const p = new URLSearchParams(location.search);
    const one = (key, value) => p.getAll(key).length === 1 && p.get(key) === value;
    if (location.pathname !== '/visual-editor/' || !one('scope','single') ||
        !one('width','768') || p.has('height') || p.getAll('page').length !== 1 ||
        !p.get('page') || p.getAll('family').length > 1 || !variantLocation()) return null;
    return { page: p.get('page'), family: p.get('family'), url: location.href };
  })();
  let initialPending = !!initialTablet;
  function consumeTablet() {
    if (!initialPending) return false;
    initialPending = false;
    if (location.href !== initialTablet.url || state.activePageId !== initialTablet.page ||
        frame.parentElement.dataset.id !== initialTablet.page) return false;
    const hits = state.manifest?.pages.filter(p => p.id === initialTablet.page);
    if (hits?.length !== 1 || (initialTablet.family !== null &&
        initialTablet.family !== hits[0].family)) return false;
    const preset = panel.querySelector('button[data-w="768"][data-h="1024"]');
    if (!preset) return false;
    resize(+preset.dataset.w,+preset.dataset.h,false);
    return true;
  }
  // Esc does not create transient user activation. Only a consumed trusted Esc
  // from the current same-origin frame can carry size in its synchronous go().
  // Merely loading a frame or synthesizing an event never enables propagation.
  let escapeOrigin, detachEscape;
  function bindEscape(target) {
    detachEscape?.(); detachEscape = null; escapeOrigin = null;
    if (!target) return;
    let win;
    const remember = event => {
      if (!event.isTrusted || event.key !== 'Escape' || event.repeat || event.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || !target.isConnected ||
          target !== frame || !target.contentDocument) return;
      const current = { event, doc: target.contentDocument };
      escapeOrigin = current;
      setTimeout(() => { if (escapeOrigin === current) escapeOrigin = null; }, 0);
    };
    const attach = () => {
      if (!target.contentDocument || target !== frame || !target.isConnected) return;
      win = target.contentWindow;
      win.addEventListener('keydown', remember, true);
    };
    target.addEventListener('load', attach);
    attach();
    detachEscape = () => {
      target.removeEventListener('load', attach);
      try { win?.removeEventListener('keydown', remember, true); } catch {}
    };
  }
  function fromEscape() {
    const origin = escapeOrigin;
    return origin && origin.event.eventPhase !== Event.NONE && origin.event.defaultPrevented &&
      origin.doc === frame?.contentDocument;
  }
  function paint() {
    const [x,y] = size;
    toggle.textContent = x+' × '+y;
    w.value = x; h.value = y;
    const label = frame.parentElement.querySelector('.frame-head > small');
    if (label) label.textContent = toggle.textContent;
    for (const b of panel.querySelectorAll('[data-w]')) b.setAttribute('aria-pressed', String(+b.dataset.w===x && +b.dataset.h===y));
    buttons.forEach((b,i) => {
      const active = x === [1440,390][i];
      b.classList.toggle('active',active);
      b.setAttribute('aria-pressed',String(active));
    });
  }
  function resize(x,y, monitor = true) {
    if (!frame?.isConnected || ![x,y].every(n=>Number.isInteger(n)&&n>=320&&n<=3840)) return;
    watch?.dispose();
    watch = monitor ? watchFrame(frame) : null;
    size = [x,y];
    frame.width = x; frame.height = y;
    frame.parentElement.style.width = (x+2)+'px';
    paint();
    document.getElementById('fitView').click();
  }
  function sync() {
    const next = state.mode==='browse' && state.viewScope==='single' && canvas.querySelectorAll('.frame').length===1
      ? canvas.querySelector('.frame > iframe') : null;
    if (frame === next && frame) {
      if (!panel.matches(':popover-open')) paint();
      return;
    }
    if (panel.matches(':popover-open')) panel.hidePopover();
    if (frame?.isConnected && original && size.some((v,i)=>v!==original[i])) resize(...original);
    watch?.dispose();
    watch=null;
    frame = next;
    bindEscape(frame);
    toggle.hidden = !frame;
    if (!frame) return;
    original = [+frame.width,+frame.height];
    size = original;
    if (consumeTablet()) return;
    const page = pageCarry;
    pageCarry = null;
    const ticket = variantCarry;
    variantCarry = null;
    const dst = ticket && variantLocation();
    if (dst && ticket.previous !== frame && !ticket.previous.isConnected &&
        ticket.page === state.activePageId && ticket.page === frame.parentElement.dataset.id &&
        dst.context === ticket.src.context && dst.latest !== ticket.src.latest) {
      // Version changes intentionally create another Document. Do not report
      // that replacement as a width-only, zero-load resize.
      resize(...ticket.size, false);
      return;
    }
    if (page && !page.previous.isConnected && page.previous !== frame &&
        state.activePageId === page.id && frame.parentElement?.dataset.id === page.id &&
        variantLocation()?.latest === page.latest) {
      // New page = new document. Do not reuse the previous frame's no-reload proof.
      resize(...page.size, false);
      return;
    }
    paint();
  }
  new MutationObserver(sync).observe(canvas,{childList:true});
  new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['data-mode','data-scope']});
  buttons.forEach((b,i)=>b.addEventListener('click',e=>{
    if (!frame?.isConnected || state.mode!=='browse' || state.viewScope!=='single') return;
    e.stopImmediatePropagation();
    resize(...(i ? [390,844] : [1440,900]));
  },true));
  // The 380–420 px toolbar removes the dock. Move the existing control and its
  // popover together so a click inside does not close the compact tool group.
  const compact = () => dock.hidden ? document.getElementById('aoto-compact-extra') : null;
  let ownedFocus = false;
  document.addEventListener('focusin', e => {
    ownedFocus = e.target === toggle || panel.contains(e.target);
  }, true);
  function placePicker() {
    const extra = compact();
    const target = extra || dock;
    if (toggle.parentElement === target) return;
    const restore = ownedFocus && !toggle.hidden;
    if (panel.matches(':popover-open')) panel.hidePopover();
    if (extra) extra.append(toggle,panel);
    else {dock.append(toggle);document.body.append(panel);}
    if (restore) {
      const next = extra?.hidden ? document.getElementById('aoto-compact-more') : toggle;
      if (next?.getClientRects().length) next.focus({preventScroll:true});
    }
  }
  new MutationObserver(placePicker).observe(dock,{attributes:true,attributeFilter:['hidden']});
  placePicker();
  function position(){
    const r=toggle.getBoundingClientRect();
    panel.style.left=Math.max(4,Math.min(innerWidth-panel.offsetWidth-4,r.right-panel.offsetWidth))+'px';
    panel.style.maxHeight=Math.max(80,innerHeight-8)+'px';
    panel.style.overflow='auto';
    const below = r.bottom + 8;
    const y = compact() && below+panel.offsetHeight <= innerHeight-4 ? below : r.top-panel.offsetHeight-12;
    panel.style.top=Math.max(4,Math.min(innerHeight-panel.offsetHeight-4,y))+'px';
  }
  panel.addEventListener('beforetoggle',event=>{
    if (event.newState==='open') {paint();showResult()}
  });
  panel.addEventListener('toggle',()=>{
    const open=panel.matches(':popover-open');
    toggle.setAttribute('aria-expanded', String(open));
    if(open)position()
  });
  addEventListener('resize',()=>{if(panel.matches(':popover-open'))position()});
  panel.addEventListener('keydown',e=>e.stopPropagation());
  // While its opener still owns focus, let the native size popover take the first Escape.
  toggle.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.isComposing&&compact()&&panel.matches(':popover-open'))e.stopPropagation();
  });
  // Explicit confirmation only: the expanded compact toolbar otherwise sits on the live frame.
  function applySize(x,y) {
    resize(x,y);
    panel.hidePopover();
    const extra=compact(),more=document.getElementById('aoto-compact-more');
    if (!extra || extra.hidden || extra!==toggle.parentElement || extra!==panel.parentElement ||
        !more || more.parentElement!==extra.parentElement || more.getAttribute('aria-controls')!==extra.id ||
        more.getAttribute('aria-expanded')!=='true' || !more.getClientRects().length ||
        !frame?.isConnected || size?.[0]!==x || size?.[1]!==y) return;
    extra.hidden=true;
    more.setAttribute('aria-expanded','false');
    more.focus({preventScroll:true});
  }
  panel.querySelector('form').onsubmit=e=>{e.preventDefault();applySize(w.valueAsNumber,h.valueAsNumber)};
  panel.querySelector('[aria-label="横竖切换"]').onclick=()=>{[w.value,h.value]=[h.value,w.value]};
  panel.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>applySize(+b.dataset.w,+b.dataset.h));
  sync();
})();
