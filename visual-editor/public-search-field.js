/* Shared local search controls. The controller never persists or transmits a term.
   Consumers own matching, display, routes, permissions and return snapshots. */
(() => {
  'use strict';
  if (Object.prototype.hasOwnProperty.call(window,'AotoSearchField')) return;
  const mounted=new WeakMap();
  const marker='aoto-query-message';
  function issue(value,limit=512){
    if(typeof value!=='string'||/[\u0000-\u001f\u007f]/.test(value))return '搜索词含控制字符，请修改后再搜索';
    if(value.trim().length>limit)return '搜索词最多 '+limit+' 个字符，请缩短后再搜索';
    if(value.length>limit)return '首尾空格过多，请按回车去掉空格后搜索';
    return '';
  }
  function mount({input,clear,go,notice,close,update,onPending,limit=512}){
    if(!(input instanceof HTMLInputElement)||!notice?.id||!input.isConnected||!notice.isConnected||
      notice.ownerDocument!==input.ownerDocument||!Number.isInteger(limit)||limit<1||limit>512||
      typeof close!=='function'||typeof update!=='function')return null;
    if(mounted.has(input))return mounted.get(input);
    const owner=input.ownerDocument;
    const hint=input.getAttribute('aria-describedby');
    const invalid=input.getAttribute('aria-invalid');
    let ticket=0,composing=false;
    function restore(key,value){
      if(value===null)input.removeAttribute(key);
      else input.setAttribute(key,value);
    }
    function ready(){return !composing&&!issue(input.value,limit)}
    function sync(){
      const msg=composing?'':issue(input.value,limit);
      const failed=!!msg||composing;
      if(msg){
        input.setAttribute('aria-invalid','true');
        input.setAttribute('aria-describedby',[hint,notice.id].filter(Boolean).join(' '));
      }else{
        restore('aria-invalid',invalid);restore('aria-describedby',hint);
      }
      if(notice.textContent!==msg)notice.textContent=msg;
      notice.hidden=!msg;
      if(failed){
        close();
        clear?.classList.toggle('hidden',!input.value);
      }
      onPending?.(failed);
      return !failed;
    }
    function begin(){
      composing=true;
      ++ticket;sync();
    }
    function end(){
      const mine=++ticket;
      composing=false;
      // Some engines deliver the committed input before compositionend, others after.
      queueMicrotask(()=>{
        if(mine===ticket&&input.isConnected&&input.ownerDocument===owner&&sync())update(input.value);
      });
    }
    function edit(e){
      ++ticket;
      if(e.isComposing||composing){
        close();e.stopImmediatePropagation();return;
      }
      if(!sync())e.stopImmediatePropagation();
    }
    function check(e){
      if(e.isComposing||e.keyCode===229||composing){
        // Do not cancel the browser's own IME behavior.
        if(e.type==='click')e.preventDefault();
        e.stopImmediatePropagation();return;
      }
      if(ready())return;
      if(e.type==='keydown'&&!['Enter','ArrowUp','ArrowDown'].includes(e.key))return;
      const confirming=e.type==='click'||(e.key==='Enter'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.shiftKey);
      if(confirming&&input.value.length>limit&&!issue(input.value.trim(),limit)&&!/[\u0000-\u001f\u007f]/.test(input.value)){
        input.value=input.value.trim();++ticket;sync();update(input.value);close();return;
      }
      if(confirming)e.preventDefault();
      e.stopImmediatePropagation();sync();
      if(confirming)input.focus({preventScroll:true});
    }
    function reset(){
      ++ticket;composing=false;return sync();
    }
    const api=Object.freeze({ready,reset});
    input.addEventListener('compositionstart',begin);
    input.addEventListener('compositionend',end);
    input.addEventListener('input',edit,true);
    input.addEventListener('focus',e=>{if(!ready())e.stopImmediatePropagation()},true);
    input.addEventListener('keydown',check,true);
    if(go)go.addEventListener('click',check,true);
    notice.classList.add(marker);
    if(!owner.querySelector('style[data-aoto-query-field]')){
      const style=owner.createElement('style');
      style.dataset.aotoQueryField='';
      style.textContent=".aoto-query-message{width:fit-content;max-width:100%;padding:9px 14px;margin:0 auto 8px;border:1px solid rgba(255,255,255,.87);border-radius:14px;color:#99280f;background:rgba(255,250,248,.97);font-size:13px;line-height:1.45;font-weight:550;box-shadow:0 5px 24px rgba(25,38,70,.12);text-align:center;overflow-wrap:anywhere}\n.aoto-query-message[hidden]{display:none!important}\n[data-aoto-query][aria-invalid=true]{text-decoration:underline wavy #b83925;text-underline-offset:3px}\n.sheet-footer{overflow-wrap:anywhere}\n.aoto-query-message.inline{color:#9f2d16;box-shadow:none;padding:5px 2px;margin:0;background:transparent;border:0;text-align:left;font-size:12px}";
      owner.head.append(style);
    }
    mounted.set(input,api);
    input.setAttribute('data-aoto-query','');
    reset();
    input.inert=false;
    if(go)go.inert=false;
    return api;
  }
  Object.defineProperty(window,'AotoSearchField',{value:Object.freeze({mount,issue})});
})();