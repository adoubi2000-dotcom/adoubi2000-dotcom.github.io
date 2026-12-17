// Shared by the case directory and the same-record local editor. No storage, requests or global listeners.
(()=>{
  'use strict';
  const version='case-field-input-v1';
  if(Object.hasOwn(window,'caseFieldInput'))return;
  const labels=Object.freeze({country:'国家',app:'行业',year:'年份',industry:'行业',region:'地区'});
  const keyboard='<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3" stroke-width="1.6"/><path stroke-width="2" d="M6.4 9h.1m3.6 0h.1m3.6 0h.1m3.6 0h.1M6.4 12h.1m3.6 0h.1m3.6 0h.1m3.6 0h.1M8.7 15.3h6.6"/></svg>';
  const list='<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8"><path d="M9 6h11M9 12h11M9 18h11M4 6h.5M4 12h.5M4 18h.5"/></svg>';
  const sheet=document.createElement('style');
  sheet.textContent=
   '.glass-select[data-local-choice]{display:grid;grid-template-columns:minmax(0,1fr) 38px;gap:5px;align-items:center;min-width:0}'+
   '.glass-select[data-local-choice]>:is(.glass-select-trigger,.case-word,.case-method){box-sizing:border-box;min-width:0;width:100%}'+
   '.glass-select[data-local-choice]>.glass-select-trigger{padding-inline:9px;gap:4px}'+
   '.glass-select[data-local-choice]>.glass-select-trigger[hidden],.glass-select[data-local-choice]>.case-word[hidden]{display:none!important}'+
   '.glass-select[data-local-choice]>.case-word{display:block;color:var(--text-main,#111827);font:inherit;font-size:14px;padding:0 10px}'+
   '.glass-select[data-local-choice]>.case-method,.glass-select[data-local-choice]>.case-word{border:1px solid var(--border-hairline,rgba(17,24,39,.13));border-radius:11px;background:rgba(255,255,255,.78);height:var(--case-field-height,40px)}'+
   '.glass-select[data-local-choice]>.case-method{display:grid;place-items:center;cursor:pointer;color:var(--text-secondary,#4b5563);padding:0}'+
   '.glass-select[data-local-choice]>.case-method:is(:hover,:focus-visible,[aria-pressed=true]){color:#0066ff;border-color:#0066ff4d;background:#edf5ff}'+
   '.glass-select[data-local-choice]>.case-method:disabled{color:#8792a2;opacity:.55;cursor:not-allowed}'+
   '.glass-select[data-local-choice]>:is(.case-method,.case-word):focus-visible{outline:3px solid #0066ff;outline-offset:2px}'+
   '.case-typing-issue{grid-column:1/-1;color:#925700;font-size:13px;line-height:1.5}'+
   '@media(max-width:680px){.glass-select[data-local-choice]{grid-template-columns:minmax(0,1fr) 42px}.glass-select[data-local-choice]>:is(.case-method,.case-word){height:42px;font-size:16px}}';
  document.head.append(sheet);
  function bind({group,field,read,write,current,prepare,finish,filter=false}){
    if(!group?.isConnected||!Object.hasOwn(labels,field)||group.id!=='gs-'+field||
       group.ownerDocument!==document||group.querySelector('.case-method'))return false;
    const trigger=group.querySelector(':scope > button.glass-select-trigger[aria-haspopup=listbox]');
    if(!trigger || typeof read!=='function'||typeof write!=='function'||typeof finish!=='function'||
       typeof current!=='function'||typeof prepare!=='function')return false;
    const input=document.createElement('input'),toggle=document.createElement('button');
    const label=labels[field];
    let start,enabled=false,composing=false;
    function live(){
      return group.isConnected && input.parentNode===group && toggle.parentNode===group &&
          trigger.parentNode===group && !trigger.disabled && !toggle.disabled && current();
    }
    function show(typing){
      enabled=typing;
      trigger.hidden=typing;trigger.inert=typing;
      input.hidden=!typing;input.disabled=!typing;
      toggle.title=typing?'切回'+label+'选项':'手动输入'+label;
      toggle.setAttribute('aria-label',toggle.title);toggle.setAttribute('aria-pressed',String(typing));
      toggle.innerHTML=typing?list:keyboard;
    }
    function begin(){
      if(!live())return;
      prepare();
      start=read();
      if(!live()||typeof start?.value!=='string')return;
      input.value=start.value;
      show(true);
      input.focus();input.select();
    }
    function end(mode){
      if(!enabled||!live()||composing)return;
      write(mode==='cancel'?start.value:input.value.trim(),start,mode==='cancel');
      show(false);finish(mode);
    }
    input.type='text';input.autocomplete='off';input.className='case-word';input.id='free-'+field;
    input.placeholder=(filter?'包含':'填写')+label;input.setAttribute('aria-label','手动输入'+label+(filter?'关键词':''));
    toggle.type='button';toggle.className='case-method';toggle.disabled=trigger.disabled;
    toggle.setAttribute('aria-controls',input.id);
    group.dataset.localChoice=field;
    group.append(input,toggle);show(false);
    input.addEventListener('compositionstart',()=>composing=true);
    input.addEventListener('compositionend',()=>{
      composing=false;if(live()&&enabled)write(input.value,start,false);
    });
    input.addEventListener('input',()=>{
      // Include drafts in the existing canLeave check immediately, without replacing the composing input.
      if(live()&&enabled)write(input.value,start,false);
    });
    input.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(composing||e.isComposing||e.keyCode===229||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==='Escape'||e.key==='Enter'){
        e.preventDefault();if(!e.repeat)end(e.key==='Escape'?'cancel':'enter');
      }
    });
    toggle.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&enabled&&!e.isComposing&&!e.repeat){e.preventDefault();end('cancel')}
      if(enabled||e.key==='Enter'||e.key===' ')e.stopPropagation();
      if(e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
    });
    toggle.addEventListener('click',e=>{
      e.stopPropagation();if(!live())return;
      if(enabled)end('select');else begin();
    });
    return true;
  }
  Object.defineProperty(window,'caseFieldInput',{value:Object.freeze({version,bind})});
})();
