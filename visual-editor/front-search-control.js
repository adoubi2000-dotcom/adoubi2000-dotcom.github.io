/* Canvas-only enhancement. The existing site owns search, result URLs, and details. */
(() => {
  'use strict';
  const iso = location.origin;
  let frame = 'top';
  try { frame = window.frameElement?.closest('.frame')?.dataset.id || (window.frameElement ? 'frame' : 'top'); }
  catch { return; }
  if (!/^[a-z0-9_-]{1,120}$/i.test(frame)) return;
  const key = 'aoto.canvas.front-result-focus.v1.' + frame;
  const mark = 'aotoCanvasResultFocus';
  const ttl = 3 * 60 * 1000;
  const path = /^\/materials\/qa-[a-z0-9-]+$/;
  // Search terms already belong to the native URL. Do not copy them into storage.
  function signature(url) {
    const p = url.searchParams;
    const input = JSON.stringify([p.get('q') || '',p.get('source') || 'all']);
    let a = 0x811c9dc5, b = 0x9747b28c;
    for (let i=0; i<input.length; i++) {
      a = Math.imul(a ^ input.charCodeAt(i),0x01000193);
      b = Math.imul(b ^ input.charCodeAt(i),0x5bd1e995);
    }
    return [a>>>0,b>>>0,input.length].join('.');
  }
  function targetOf(link) {
    try {
      const u = new URL(link.getAttribute('href'),iso);
      return u.origin===iso && path.test(u.pathname) ? u.pathname : null;
    } catch { return null; }
  }
  function clear() { try { sessionStorage.removeItem(key); } catch {} }
  function read() { try { return JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { return null; } }
  function verifiedSearchUrl(raw) {
    if (typeof raw!=='string' || !raw.startsWith('/search?') || raw.length>2048 ||
        /[\\\u0000-\u001f\u007f]/.test(raw)) return null;
    let u;
    try { u=new URL(raw,iso); } catch { return null; }
    if (u.origin!==iso || u.pathname!=='/search' || u.hash) return null;
    const p=u.searchParams, allowed=['q','source','scroll'];
    if (Array.from(p.keys()).some(k=>!allowed.includes(k) || p.getAll(k).length!==1)) return null;
    const q=p.get('q'), source=p.get('source'), scroll=p.get('scroll');
    if (!q || q.length>512 || /[\u0000-\u001f\u007f]/.test(q) ||
        (source!==null && !['all','products','cases','toolkit'].includes(source)) ||
        (scroll!==null && (!/^\d{1,7}$/.test(scroll) || Number(scroll)>1000000))) return null;
    const clean=new URLSearchParams({q});
    if (source!==null) clean.set('source',source);
    if (scroll!==null) clean.set('scroll',String(Number(scroll)));
    return new URL('/search?'+clean,iso);
  }
  function addDetailReturn() {
    const saved=read();
    const here=new URL(location.href);
    if (!saved || saved.target!==here.pathname || !path.test(here.pathname) ||
        typeof saved.token!=='string' || !/^[0-9a-f-]{36}$/i.test(saved.token) ||
        !Number.isFinite(saved.until) || Date.now()>saved.until ||
        here.searchParams.getAll('returnTo').length!==1) return;
    let from;
    try { from=new URL(document.referrer); } catch { return; }
    if (from.origin!==iso || from.pathname!=='/search') return;
    const ref=verifiedSearchUrl(from.pathname+from.search);
    const returnTo=verifiedSearchUrl(here.searchParams.get('returnTo'));
    if (!ref || !returnTo || signature(ref)!==saved.sig || signature(returnTo)!==saved.sig ||
        (returnTo.searchParams.get('scroll') || '0')!==(ref.searchParams.get('scroll') || '0')) return;
    const toolbar=document.querySelector('.public-material-detail .material-detail-actions');
    const catalog=toolbar?.querySelector('a[href="/toolkit?tab=catalog"]');
    if (!catalog || toolbar.querySelector('[data-canvas-search-return]')) return;
    const button=document.createElement('a');
    button.className='rm-outline-action';
    button.dataset.canvasSearchReturn='1';
    button.textContent='返回搜索结果';
    button.href=returnTo.pathname+returnTo.search;
    catalog.insertAdjacentElement('beforebegin',button);
    const expire=()=>{ if(Date.now()>=saved.until) button.remove(); };
    setTimeout(expire,Math.max(0,saved.until-Date.now()));
    addEventListener('pageshow',expire);
    button.addEventListener('focus',expire);
  }
  if (path.test(location.pathname)) { addDetailReturn(); return; }
  if (location.pathname !== '/search') return;
  const query = document.querySelector('#query[name=q]');
  const results = document.querySelector('#resultList');
  if (!query || !results) return;
  // Only the native More action, already completed by its original handler.
  let expanded=null, returnScan=0;
  const proof=async (u, g)=> {
    const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([
      u.searchParams.get('q'),u.searchParams.get('source')||'all',g.name,g.paths,g.reserveIndexes
    ])));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  };
  const groupModel=(group, name, visible)=>{
    if (!group||group.parentElement!==results||!group.matches('section.result-group')||
        !/^[a-z0-9_-]{1,32}$/.test(name)) return null;
    const grid=group.querySelector(':scope > .resource-result-grid');
    if (!grid||grid.closest('[hidden],[inert],[aria-hidden="true"]')) return null;
    const cards=[...grid.children];
    if (!cards.length||cards.length>60) return null;
    const paths=[], reserveIndexes=[];
    for (let i=0;i<cards.length;i++){
      const a=cards[i], pathname=targetOf(a);
      if(!a.matches('a[data-material-result-link][href]')||!pathname||paths.includes(pathname)||
        a.hasAttribute('download')||a.hasAttribute('target')||a.matches('[inert],[aria-hidden="true"]'))return null;
      paths.push(pathname);
      if(a.hasAttribute('data-group-extra')){
        if(a.getAttribute('data-group-extra')!==name||a.hidden===visible)return null;
        reserveIndexes.push(i);
      }
    }
    if(!reserveIndexes.length)return null;
    return {group,name,cards,paths,reserveIndexes};
  };
  const pendingMore=new WeakMap();
  results.addEventListener('click', event=>{
    if(!event.isTrusted||event.defaultPrevented||event.button!==0||
       event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const button=event.target.closest?.('button[data-more-group][type=button]');
    if(!button||!button.isConnected||button.disabled||!button.getClientRects().length)return;
    expanded=null;
    const u=new URL(location.href), before=groupModel(button.parentElement,button.dataset.moreGroup,false);
    if(before)pendingMore.set(event,{button,before,u});
  },true);
  results.addEventListener('click', event=>{
    const p=pendingMore.get(event);
    if(!p)return;
    pendingMore.delete(event);
    if(!event.isTrusted||event.defaultPrevented||p.button.isConnected||
       signature(new URL(location.href))!==signature(p.u))return;
    const after=groupModel(p.before.group,p.before.name,true);
    if(!after||after.cards.length!==p.before.cards.length||
        !after.cards.every((a,i)=>a===p.before.cards[i]&&after.paths[i]===p.before.paths[i])||
        after.reserveIndexes.join()!==p.before.reserveIndexes.join())return;
    const started={};
    expanded=started;
    void proof(p.u,after).then(stamp=>{
      if(expanded===started&&after.group.isConnected)
        Object.assign(started,{group:after,stamp,u:p.u});
    }).catch(()=>{});
  });
  function tailTicket(link,u) {
    const x=expanded;
    if(!x?.stamp||!x.group.group.isConnected||signature(x.u)!==signature(u))return null;
    const before=groupModel(x.group.group,x.group.name,true);
    if(!before||before.cards.length!==x.group.cards.length||
      !before.cards.every((a,i)=>a===x.group.cards[i]&&before.paths[i]===x.group.paths[i])||
      before.reserveIndexes.join()!==x.group.reserveIndexes.join()||
      !before.reserveIndexes.some(i=>before.cards[i]===link)||!link.getClientRects().length)return null;
    return {name:before.name,stamp:x.stamp};
  }
  async function maybeReveal(saved,link,attempt) {
    const extra=saved.extra;
    if(!extra||!/^[-a-z0-9_]{1,32}$/.test(extra.name)||
      !/^[a-f0-9]{64}$/.test(extra.stamp)||!link.hidden)return;
    const group=link.closest('section.result-group');
    const m=groupModel(group,extra.name,false);
    const control=group?.querySelector(':scope > button[data-more-group][type=button]');
    const liveControl=()=>control?.isConnected&&control.parentElement===group&&
      group.querySelector(':scope > button[data-more-group][type=button]')===control&&
      control.dataset.moreGroup===extra.name&&!control.disabled&&
      !control.closest('[hidden],[inert],[aria-hidden="true"]')&&control.getClientRects().length>0;
    if(!liveControl()||!m?.reserveIndexes.some(i=>m.cards[i]===link))return;
    let got;
    try{got=await proof(new URL(location.href),m)}catch{return}
    if(got!==extra.stamp||!attempt()||!liveControl()||!link.isConnected||
      read()?.token!==saved.token||Date.now()>=saved.until)return;
    const now=groupModel(group,extra.name,false);
    if(!now||now.cards.length!==m.cards.length||
      !now.cards.every((a,i)=>a===m.cards[i]&&now.paths[i]===m.paths[i])||
      now.reserveIndexes.join()!==m.reserveIndexes.join())return;
    if(got!==await proof(new URL(location.href),now)||!attempt()||!liveControl()||
       Date.now()>=saved.until||read()?.token!==saved.token)return;
    const final=groupModel(group,extra.name,false);
    if(!final||!final.cards.every((a,i)=>a===now.cards[i]&&final.paths[i]===now.paths[i])||
      final.cards.length!==now.cards.length||final.reserveIndexes.join()!==now.reserveIndexes.join())return;
    for(const i of final.reserveIndexes)final.cards[i].hidden=false;
    control.remove();
    return true;
  }
  async function verifyVisibleTail(saved,link,active) {
    const extra=saved.extra;
    if(!extra||!/^[-a-z0-9_]{1,32}$/.test(extra.name)||
      !/^[a-f0-9]{64}$/.test(extra.stamp)||link.hidden||!active())return false;
    const group=link.closest('section.result-group');
    const start=groupModel(group,extra.name,true), u=new URL(location.href);
    if(!start?.reserveIndexes.some(i=>start.cards[i]===link))return false;
    let stamp;
    try{stamp=await proof(u,start)}catch{return false}
    if(stamp!==extra.stamp||!active()||new URL(location.href).href!==u.href)return false;
    const now=groupModel(group,extra.name,true);
    return !!now&&now.cards.length===start.cards.length&&
      now.cards.every((a,i)=>a===start.cards[i]&&now.paths[i]===start.paths[i])&&
      now.reserveIndexes.join()===start.reserveIndexes.join();
  }
  function isBack() { return performance.getEntriesByType('navigation')[0]?.type==='back_forward'; }
  let armed = null;
  let observer = null, timeout = 0;
  function stop(consume=false) {
    observer?.disconnect(); observer=null;
    if (timeout) clearTimeout(timeout);
    timeout=0;
    if (consume && armed && read()?.token===armed.token) clear();
    armed=null;
  }
  const cancel = () => stop(true);
  function restore(persisted=false) {
    const saved=read();
    if (!saved || !path.test(saved.target) || !Number.isFinite(saved.until) ||
        Date.now()>saved.until || saved.sig!==signature(new URL(location.href))) return;
    let fromDetail=false;
    try {
      const ref=new URL(document.referrer);
      fromDetail=ref.origin===iso && ref.pathname===saved.target;
    } catch {}
    if (!fromDetail && !((persisted || isBack()) && history.state?.[mark]===saved.token)) return;
    if (saved.focus===false) { stop(); if(read()?.token===saved.token)clear(); return; }
    stop();
    armed=saved;
    let checkingExtra=false;
    const finish=() => {
      const material=()=>[...results.querySelectorAll('a[data-material-result-link][href]')].filter(a=>targetOf(a)===saved.target);
      const matches=material();
      if (matches.length>1) { stop(true); return; }
      const link=matches[0]?.getClientRects().length ? matches[0] : null;
      if(saved.extra){
        const card=matches[0];
        if(!card||checkingExtra||armed!==saved)return;
        checkingExtra=true;
        const serial=++returnScan, startUrl=location.href;
        const active=()=>{
          if(armed!==saved||returnScan!==serial||Date.now()>=saved.until||location.href!==startUrl||
            read()?.token!==saved.token||signature(new URL(location.href))!==saved.sig||
            !(document.activeElement===document.body||document.activeElement===query||document.activeElement===card))return false;
          const linked=material();
          return linked.length===1&&linked[0]===card&&card.isConnected;
        };
        void (async()=>{
          if(!active())return;
          if(card.hidden&&!await maybeReveal(saved,card,active))return;
          if(!await verifyVisibleTail(saved,card,active)||!active()||
            !card.getClientRects().length||card.closest('[hidden],[inert],[aria-hidden="true"]'))return;
          card.focus({preventScroll:true});
          if(!active()||document.activeElement!==card)return;
          const rect=card.getBoundingClientRect();
          if(rect.top<0||rect.bottom>innerHeight)card.scrollIntoView({block:'nearest',behavior:'instant'});
        })().catch(()=>{}).finally(()=>{if(armed===saved)stop(true)});
        return;
      }
      if (!link || !armed) return;
      if (document.activeElement===document.body || document.activeElement===query || document.activeElement===link) {
        link.focus({preventScroll:true});
        const rect=link.getBoundingClientRect();
        if (rect.top < 0 || rect.bottom > innerHeight) link.scrollIntoView({block:'nearest',behavior:'instant'});
      }
      stop(true);
    };
    observer=new MutationObserver(finish);
    observer.observe(results,{childList:true,subtree:true});
    timeout=setTimeout(()=>stop(true),5000);
    requestAnimationFrame(finish);
  }
  document.addEventListener('pointerdown',cancel,true);
  document.addEventListener('keydown',cancel,true);
  window.addEventListener('pagehide',()=>stop());
  window.addEventListener('pageshow',e=>restore(e.persisted));
  if (document.readyState === 'complete') restore();
  results.addEventListener('click',event=>{
    if (!event.isTrusted || event.defaultPrevented || event.button!==0 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const link=event.target.closest('a[data-material-result-link][href]');
    if (!link || link.hasAttribute('download') || !['','_self'].includes((link.target||'').toLowerCase())) return;
    const target=targetOf(link);
    if (!target) return;
    const matching=Array.from(results.querySelectorAll('a[data-material-result-link][href]')).filter(a=>targetOf(a)===target);
    const suppressFocus=matching.length!==1||matching[0]!==link;
    const current = new URL(location.href);
    if (!current.searchParams.get('q')) return;
    const extra=suppressFocus?null:tailTicket(link,current);
    try {
      const token=crypto.randomUUID();
      sessionStorage.setItem(key,JSON.stringify({target,token,sig:signature(current),until:Date.now()+ttl,...(suppressFocus?{focus:false}:{}),...(extra?{extra}:{})}));
      const state=history.state;
      history.replaceState({...((state&&typeof state==='object')?state:{}),[mark]:token},'',location.href);
    } catch { clear(); }
  });
})();