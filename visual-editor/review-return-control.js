/* Only for the F94 isolated canvas. Restores existing read-only review filters. */
(() => {
  'use strict';
  const queue='/admin/real-review', ticket=/^\/admin\/real-review\/qa-hifi-review-[a-z-]+$/;
  if (location.pathname!==queue && !ticket.test(location.pathname)) return;
  let frame;
  try { frame=window.frameElement?.closest('.frame')?.dataset.id || (window.frameElement ? 'frame' : 'top'); }
  catch { return; }
  if (!/^[a-z0-9_-]{1,120}$/i.test(frame)) return;
  const key='aoto.canvas.review.return.v1.'+frame, stateKey='aotoCanvasReviewReturn';
  const ttl=3*60*1000;
  const statuses=new Set(['','draft','submitted','in_review','returned','rejected','approved','published','withdrawn','archived']);
  function valid(url) {
    if (url.origin!==location.origin || url.pathname!==queue || url.hash) return null;
    const p=url.searchParams, q=p.get('q')||'', status=p.get('status')||'';
    if ([...p.keys()].some(k=>!['status','q'].includes(k)||p.getAll(k).length!==1) ||
        q.length>120 || /[\u0000-\u001f\u007f]/.test(q) || !statuses.has(status) || (!q&&!status)) return null;
    const encoded=new URLSearchParams({status,q}).toString();
    // No raw keyword written to JS storage. Browser already owns the original GET URL.
    let a=0x811c9dc5,b=0x9747b28c;
    for(let i=0;i<encoded.length;i++){a=Math.imul(a^encoded.charCodeAt(i),0x01000193);b=Math.imul(b^encoded.charCodeAt(i),0x5bd1e995);}
    return {href:queue+'?'+encoded,sig:[a>>>0,b>>>0,encoded.length].join('.')};
  }
  function read() {
    try {
      const c=JSON.parse(sessionStorage.getItem(key)||'null');
      return c&&ticket.test(c.path)&&typeof c.token==='string'&&/^[0-9a-f-]{36}$/i.test(c.token)&&
        Number.isFinite(c.until)&&Date.now()<c.until ? c : null;
    } catch { return null; }
  }
  function consume(token) { try { if(read()?.token===token) sessionStorage.removeItem(key); } catch {} }
  function referrer() { try { const u=new URL(document.referrer);return u.origin===location.origin?u:null; } catch { return null; } }
  const action=document.querySelector('main a.secondary-action[href="/admin/real-review"]');
  if (ticket.test(location.pathname)) {
    const c=read(), ref=referrer(), filters=ref&&valid(ref);
    if (!c || c.path!==location.pathname || !filters || c.sig!==filters.sig ||
        action?.textContent.trim()!=='返回队列') return;
    action.href=filters.href;
    action.dataset.canvasReviewReturn='1';
    const expire=()=>{if(Date.now()>=c.until){action.href=queue;delete action.dataset.canvasReviewReturn;}};
    setTimeout(expire,Math.max(0,c.until-Date.now()));
    window.addEventListener('pageshow',expire);
    action.addEventListener('click',expire,true);
    return;
  }
  if (!document.querySelector('form.real-review-queue-filters')) return;
  function restore(persisted) {
    const c=read(), filters=valid(new URL(location.href)), from=referrer();
    if(!c||!filters||c.sig!==filters.sig)return;
    if(from?.pathname!==c.path && !((persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward') &&
        history.state?.[stateKey]===c.token)) return;
    const row=[...document.querySelectorAll('a.workflow-task-title[href]')].find(a=>a.getAttribute('href')===c.path&&a.getClientRects().length);
    if (row) {
      if (document.activeElement===document.body||document.activeElement===row) {
        row.focus({preventScroll:true});
        const r=row.getBoundingClientRect();
        if(r.top<0||r.bottom>innerHeight)row.scrollIntoView({block:'nearest',behavior:'instant'});
      }
      consume(c.token);
    }
  }
  window.addEventListener('pageshow',e=>restore(e.persisted));
  if(document.readyState==='complete')restore(false);
  document.addEventListener('click',e=>{
    if(!e.isTrusted||e.defaultPrevented||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const a=e.target.closest('a.workflow-task-title[href]');
    if(!a||a.hasAttribute('target')||a.hasAttribute('download'))return;
    const dest=a.getAttribute('href'), filters=valid(new URL(location.href));
    if(!ticket.test(dest)||!filters)return;
    try {
      const token=crypto.randomUUID();
      sessionStorage.setItem(key,JSON.stringify({path:dest,sig:filters.sig,token,until:Date.now()+ttl}));
      const st=history.state;
      history.replaceState({...((st&&typeof st==='object')?st:{}),[stateKey]:token},'',location.href);
    } catch {}
  });
})();