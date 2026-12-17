document.addEventListener('click',e=>{
 if(!e.isTrusted||e.button||e.ctrlKey||e.metaKey||e.shiftKey||!document.documentElement.hasAttribute('data-aoto-browse-mode'))return
 const link=e.target.closest('a[href]');if(!link)return
 const u=new URL(link.href);if(u.origin!==location.origin)return
 if(u.pathname==='/'||u.pathname==='/search'){
 e.preventDefault();e.stopImmediatePropagation();location.assign((u.pathname==='/'?'/visual-editor/front-home':'/search')+u.search)}
},true)
// A filter named q is NOT a site search. Leave local handlers and read-only guards in control.
document.addEventListener('submit',e=>{
 const f=e.target;
 if(e.defaultPrevented||f.method!=='get'||f.getAttribute('action')!=='/search'||
    f.action!==location.origin+'/search'||!f.querySelector('[name=q]')||
    e.submitter?.hasAttribute('formaction')||e.submitter?.hasAttribute('formmethod'))return;
 e.preventDefault();location.assign('/search?'+new URLSearchParams(new FormData(f)));
},true)
// The read-only canvas disallows real form submissions. If a page has no local
// implementation, retain the user's inputs and avoid a false successful search.
// Bubble after form-local handlers but before the admin document's 3s navigation lock.
document.addEventListener('submit',e=>{
 const f=e.target;
 if(e.defaultPrevented||!e.isTrusted||f.method!=='get'||!f.querySelector('[name=q]')||
    window.parent===window||!document.documentElement.hasAttribute('data-aoto-browse-mode')||
    e.submitter?.hasAttribute('formaction')||e.submitter?.hasAttribute('formmethod'))return;
 const path=f.getAttribute('action');
 if(!['/admin/analytics','/admin/assets','/admin/cases','/admin/materials','/admin/products',
     '/admin/products/qa-figma-product-1/relations','/admin/real-review','/toolkit'].includes(path)||
    f.action!==location.origin+path)return;
 e.preventDefault();
 window.parent.postMessage({type:'preview-note',text:'此页为只读快照，尚未应用筛选。输入已保留。'},location.origin);
})
document.addEventListener('DOMContentLoaded',()=>{
 if(location.pathname==='/search'){const q=new URLSearchParams(location.search).get('q');const input=document.querySelector('input[name=q]');if(q&&input)input.value=q}
});window.addEventListener('click',e=>{
 if(!e.isTrusted||!document.documentElement.hasAttribute('data-aoto-browse-mode'))return
 const p=location.pathname,link=e.target.closest('a[href]')
 if(p==='/visual-editor/front-home'&&link&&['/products','/cases','/toolkit'].includes(link.pathname))sessionStorage.setItem('canvasHomeFrom',link.pathname+link.search)
 if(e.target.closest('[data-history-back]')&&['/products','/cases','/toolkit'].includes(p)&&sessionStorage.getItem('canvasHomeFrom')===p+location.search){
  e.preventDefault();e.stopImmediatePropagation();sessionStorage.removeItem('canvasHomeFrom');location.assign('/visual-editor/front-home')
 }
},true)
