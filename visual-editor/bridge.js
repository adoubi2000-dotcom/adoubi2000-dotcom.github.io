(() => {
  let designMode = true;
  let selectedElement = null;
  let selectedElements = [];
  let moveable = null;
  let selecto = null;
  const undoStack = [];
  const redoStack = [];
  const componentSelectors = [
    ['AdminPage', '[data-material-list-workbench], .legacy-ui-admin-page'], ['PageHeader', '.material-list-heading, .legacy-ui-page-header'],
    ['SearchBar', 'form.admin-tools[method=get], .legacy-ui-search-bar'], ['FilterBar', '.legacy-ui-filter-bar'],
    ['DataTable', '.legacy-ui-data-table, .admin-table-wrap'], ['StatusTag', '.legacy-ui-status-tag'],
    ['Thumbnail', '.legacy-ui-thumbnail'], ['DetailDrawer', '.legacy-ui-detail-drawer'],
    ['FormSection', '#material-content-form, .legacy-ui-form-section'], ['FilePreview', '.legacy-ui-file-preview'],
    ['RelationSelector', '.legacy-ui-relation-selector'], ['Pagination', '.legacy-ui-pagination'],
    ['EmptyState', '.legacy-ui-empty-state'], ['StickyActionBar', '.material-editor-primary-action, .legacy-sticky-action-bar, .sticky-action-bar']
  ];
  const routeKey = location.pathname
    .replace(/\/admin\/materials\/[^/]+\/edit$/, '/admin/materials/:id/edit')
    .replace(/\/admin\/toolkit-materials\/[^/]+\/(edit|preview)$/, '/admin/toolkit-materials/:key/$1')
    .replace(/\/admin\/documents\/[^/]+$/, '/admin/documents/:id')
    .replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();

  for (const [component, query] of componentSelectors) {
    document.querySelectorAll(query).forEach((element, index) => {
      if (!element.dataset.adminUiId) element.dataset.adminUiId = `${routeKey}--${component.toLowerCase()}--${index + 1}`;
      element.dataset.adminUiComponent = component;
    });
  }

  const segment = element => {
    let value = element.tagName.toLowerCase();
    if (element.id) return `#${CSS.escape(element.id)}`;
    const meaningful = [...element.classList].filter(name => !/^(active|ready|warn|open|selected|disabled)$/.test(name)).slice(0, 2);
    if (meaningful.length) value += '.' + meaningful.map(CSS.escape).join('.');
    const siblings = element.parentElement ? [...element.parentElement.children].filter(node => node.tagName === element.tagName) : [];
    if (siblings.length > 1) value += `:nth-of-type(${siblings.indexOf(element) + 1})`;
    return value;
  };
  const relativeSelector = (element, root) => {
    if (element === root) return ':scope';
    const parts = [];
    while (element && element !== root && parts.length < 6) { parts.unshift(segment(element)); element = element.parentElement; }
    return parts.join(' > ');
  };
  const selection = element => {
    const actionContract = element.closest('[data-action-contract]')?.dataset.actionContract || '';
    const componentRoot = element.closest('[data-admin-ui-id]');
    if (componentRoot) {
      const rootSelector = `[data-admin-ui-id="${CSS.escape(componentRoot.dataset.adminUiId)}"]`;
      const relative = relativeSelector(element, componentRoot);
      const region = componentRoot.closest('.legacy-ui-detail-drawer') ? 'drawer' : componentRoot.closest('.legacy-ui-admin-page') ? 'page' : 'shell';
      return {selector: relative === ':scope' ? rootSelector : `${rootSelector} > ${relative}`, componentRootId: componentRoot.dataset.adminUiId, component: componentRoot.dataset.adminUiComponent || '', relativeSelector: relative, region, actionContract};
    }
    const parts=[]; let current=element;
    while(current && current !== document.body && parts.length < 6) { parts.unshift(segment(current)); current=current.parentElement; }
    return {selector:parts.join(' > '),componentRootId:'',component:'',relativeSelector:parts.join(' > '),region:element.closest('.legacy-ui-admin-page')?'page':'shell',actionContract};
  };
  const componentPropertyMap = {
    AdminPage: {
      mode: [root => root.dataset.adminPagePattern || 'default', (root, value) => { root.dataset.adminPagePattern=String(value||'default'); }]
    },
    PageHeader: {
      title: [root => root.querySelector('h1,h2,h3')?.textContent || '', (root, value) => { const node=root.querySelector('h1,h2,h3'); if(node)node.textContent=value; }],
      description: [root => root.querySelector('p')?.textContent || '', (root, value) => { const node=root.querySelector('p'); if(node)node.textContent=value; }]
    },
    SearchBar: {
      placeholder: [root => root.querySelector('input')?.placeholder || '', (root, value) => { const node=root.querySelector('input'); if(node)node.placeholder=value; }],
      buttonLabel: [root => root.querySelector('button')?.textContent || '', (root, value) => { const node=root.querySelector('button'); if(node)node.textContent=value; }],
      disabled: [root => root.getAttribute('aria-disabled') === 'true', (root, value) => { const disabled=value===true||value==='true';root.toggleAttribute('aria-disabled',disabled);if(disabled)root.setAttribute('aria-disabled','true');root.querySelectorAll('input,button').forEach(node=>node.disabled=disabled); }]
    },
    DataTable: {
      selectable: [root => root.dataset.selectable === 'true', (root, value) => {
        const enabled=value===true||value==='true';root.dataset.selectable=String(enabled);root.classList.toggle('is-selectable',enabled);
        const table=root.querySelector('table');if(!table)return;table.toggleAttribute('aria-multiselectable',enabled);
        if(enabled&&!table.querySelector('[data-select-row]')){const head=table.querySelector('thead tr');if(head)head.insertAdjacentHTML('afterbegin','<th class="legacy-ui-row-select"><input type="checkbox" data-select-all aria-label="全选当前页" onclick="this.closest(\'table\').querySelectorAll(\'[data-select-row]\').forEach(node=>{node.checked=this.checked})"></th>');table.querySelectorAll('tbody tr').forEach(row=>row.insertAdjacentHTML('afterbegin','<td class="legacy-ui-row-select"><input type="checkbox" data-select-row aria-label="选择此行"></td>'));}
        if(!enabled)table.querySelectorAll('.legacy-ui-row-select').forEach(node=>node.remove());
      }],
      density: [root => root.dataset.density || (root.classList.contains('is-dense')?'dense':'regular'), (root, value) => { const density=value==='dense'?'dense':'regular';root.dataset.density=density;root.classList.toggle('is-dense',density==='dense');root.classList.toggle('is-regular',density==='regular'); }]
    },
    FormSection: {
      title: [root => root.querySelector('h3,legend')?.textContent || '', (root, value) => { const node=root.querySelector('h3,legend');if(node)node.textContent=value; }],
      description: [root => root.querySelector('.legacy-form-section-head p')?.textContent || '', (root, value) => { const node=root.querySelector('.legacy-form-section-head p');if(node)node.textContent=value; }],
      collapsed: [root => root.classList.contains('is-collapsed'), (root, value) => { const collapsed=value===true||value==='true';root.classList.toggle('is-collapsed',collapsed);const body=root.querySelector('.legacy-ui-form-section-body');if(body)body.hidden=collapsed;const button=root.querySelector('.legacy-form-section-toggle');if(button){button.setAttribute('aria-expanded',String(!collapsed));button.textContent=collapsed?'展开':'折叠';} }]
    },
    StatusTag: {
      label: [root => root.textContent || '', (root, value) => { root.textContent=value; }],
      tone: [root => ['neutral','info','success','warning','danger','ready','warn'].find(tone=>root.classList.contains(tone)) || 'neutral', (root, value) => { root.classList.remove('neutral','info','success','warning','danger','ready','warn');root.classList.add(String(value||'neutral')); }]
    },
    Thumbnail: {
      src: [root => root.querySelector('img')?.getAttribute('src') || '', (root, value) => { let image=root.querySelector('img');if(value){if(!image){image=document.createElement('img');image.loading='lazy';image.alt=root.dataset.aotoThumbnailAlt||'';root.replaceChildren(image);}image.setAttribute('src',value);}else{root.replaceChildren(Object.assign(document.createElement('span'),{textContent:'暂无缩略图'}));} }],
      alt: [root => root.querySelector('img')?.getAttribute('alt') || root.dataset.aotoThumbnailAlt || '', (root, value) => { root.dataset.aotoThumbnailAlt=value;const image=root.querySelector('img');if(image)image.setAttribute('alt',value); }]
    },
    DetailDrawer: {
      title: [root => root.querySelector('.legacy-ui-detail-drawer-head h2,h2')?.textContent || '', (root, value) => { const node=root.querySelector('.legacy-ui-detail-drawer-head h2,h2');if(node)node.textContent=value; }]
    },
    RelationSelector: {
      label: [root => root.getAttribute('aria-label') || '', (root, value) => { if(value)root.setAttribute('aria-label',value);else root.removeAttribute('aria-label'); }]
    },
    EmptyState: {
      title: [root => root.querySelector('strong,h3,h2')?.textContent || '', (root, value) => { let node=root.querySelector('strong,h3,h2');if(!node){node=document.createElement('strong');const paragraph=root.querySelector('p');(paragraph?.parentElement||root).insertBefore(node,paragraph||root.firstChild);}node.textContent=value; }],
      description: [root => root.querySelector('p')?.textContent || '', (root, value) => { let node=root.querySelector('p');if(!node){node=document.createElement('p');root.append(node);}node.textContent=value; }]
    }
  };
  const componentRootFor = element => element?.closest?.('[data-admin-ui-id]') || null;
  const componentPropertiesFor = root => {
    const component=root?.dataset.adminUiComponent || '';
    return Object.fromEntries(Object.entries(componentPropertyMap[component] || {}).map(([property,[read]])=>[property,read(root)]));
  };
  const notifySelection = element => {
    if(!element)return;
    const style=getComputedStyle(element);const root=componentRootFor(element);const componentProperties=componentPropertiesFor(root);
    const flatComponentProperties=Object.fromEntries(Object.entries(componentProperties).map(([property,value])=>[`component.${property}`,value]));
    window.parent.postMessage({type:'aoto-select',...selection(element),...flatComponentProperties,tag:element.tagName.toLowerCase(),text:element.innerText || element.value || '',href:element.getAttribute('href') || '',className:element.className || '',componentProperties,styles:{width:style.width,height:style.height,padding:style.padding,gap:style.gap,borderRadius:style.borderRadius,fontSize:style.fontSize,color:style.color,backgroundColor:style.backgroundColor},route:location.pathname+location.search}, '*');
  };

  const overlay = document.createElement('div');
  overlay.id = 'aoto-direct-overlay';
  overlay.innerHTML = '<button type="button" data-direct-handle="move" aria-label="拖动元素">✥</button><i data-direct-handle="east"></i><i data-direct-handle="south"></i><i data-direct-handle="corner"></i><span data-direct-size></span>';
  document.body.append(overlay);
  const overlayStyle = document.createElement('style');
  overlayStyle.textContent = `
    #aoto-direct-overlay{display:none;position:fixed;z-index:2147483646;border:2px solid #6558ff;pointer-events:none;box-sizing:border-box}
    #aoto-direct-overlay [data-direct-handle]{position:absolute;pointer-events:auto;background:#6558ff;border:2px solid #fff;box-shadow:0 1px 5px #0004}
    #aoto-direct-overlay button[data-direct-handle=move]{left:-2px;top:-28px;width:28px;height:26px;padding:0;border-radius:6px;color:#fff;font:16px/1 sans-serif;cursor:move}
    #aoto-direct-overlay i[data-direct-handle=east]{right:-6px;top:50%;width:10px;height:22px;border-radius:5px;transform:translateY(-50%);cursor:ew-resize}
    #aoto-direct-overlay i[data-direct-handle=south]{left:50%;bottom:-6px;width:22px;height:10px;border-radius:5px;transform:translateX(-50%);cursor:ns-resize}
    #aoto-direct-overlay i[data-direct-handle=corner]{right:-7px;bottom:-7px;width:13px;height:13px;border-radius:50%;cursor:nwse-resize}
    #aoto-direct-overlay [data-direct-size]{position:absolute;right:0;top:-24px;padding:2px 5px;border-radius:4px;color:#fff;background:#6558ff;font:11px/1.4 monospace;white-space:nowrap}
    html[data-aoto-browse-mode] [data-aoto-selected]{outline:none!important}
  `;
  document.head.append(overlayStyle);
  const updateOverlay = () => {
    if (moveable) { overlay.style.display='none'; moveable.updateRect(); return; }
    if (!designMode || !selectedElement || !selectedElement.isConnected) { overlay.style.display='none'; return; }
    const rect=selectedElement.getBoundingClientRect();
    Object.assign(overlay.style,{display:'block',left:`${rect.left}px`,top:`${rect.top}px`,width:`${rect.width}px`,height:`${rect.height}px`});
    overlay.querySelector('[data-direct-size]').textContent=`${Math.round(rect.width)} × ${Math.round(rect.height)}`;
  };
  const emitStyleFor = (element, field, value) => window.parent.postMessage({type:'aoto-direct-change',...selection(element),field,value,route:location.pathname+location.search},'*');
  const emitStyle = (field, value) => selectedElement && emitStyleFor(selectedElement,field,value);
  const capture = elements => elements.map(element => ({element,style:element.getAttribute('style') || ''}));
  const pushHistory = (elements = selectedElements) => {
    const live = elements.filter(element => element?.isConnected);
    if (!live.length) return;
    undoStack.push(capture(live));
    if (undoStack.length > 100) undoStack.shift();
    redoStack.length = 0;
    window.parent.postMessage({type:'aoto-history-state',undo:undoStack.length,redo:redoStack.length},'*');
  };
  const pushStructuralHistory = entry => { undoStack.push({type:'structural',...entry});if(undoStack.length>100)undoStack.shift();redoStack.length=0;window.parent.postMessage({type:'aoto-history-state',undo:undoStack.length,redo:redoStack.length},'*'); };
  const runHistory = (source,destination) => {
    const entry=source.pop();if(!entry)return;
    if(entry.type==='structural'){entry.undo();destination.push({type:'structural',undo:entry.redo,redo:entry.undo});markSelected([]);if(moveable)moveable.target=null;window.parent.postMessage({type:'aoto-history-state',undo:undoStack.length,redo:redoStack.length},'*');return;}
    restoreSnapshot(entry,destination);
  };
  const restoreSnapshot = (snapshot, destination) => {
    if (!snapshot?.length) return;
    destination.push(capture(snapshot.map(item => item.element)));
    snapshot.forEach(item => { item.element.setAttribute('style',item.style); ['transform','width','height','left','top','borderRadius','zIndex'].forEach(name=>emitStyleFor(item.element,`style.${name}`,item.element.style[name]||'')); });
    markSelected(snapshot.map(item => item.element));
    window.parent.postMessage({type:'aoto-history-state',undo:undoStack.length,redo:redoStack.length},'*');
  };
  const markSelected = elements => {
    selectedElements = [...new Set(elements)].filter(Boolean);
    selectedElement = selectedElements[selectedElements.length - 1] || null;
    document.querySelectorAll('[data-aoto-selected]').forEach(node=>node.removeAttribute('data-aoto-selected'));
    selectedElements.forEach(node=>node.dataset.aotoSelected='1');
    if (moveable) { moveable.target = selectedElements.length > 1 ? selectedElements : selectedElement; moveable.updateRect(); }
    window.parent.postMessage({type:'aoto-selection-count',count:selectedElements.length},'*');
  };
  const attachMoveable = element => {if(window.canvasLayout){updateOverlay();return true}
    if (!window.Moveable) return false;
    if (!moveable) {
      moveable = new window.Moveable(document.body, {target:element,draggable:true,resizable:true,rotatable:true,roundable:true,snappable:true,snapCenter:true,snapElement:true,elementGuidelines:[...document.querySelectorAll('.legacy-ui-page-header,.admin-panel,.legacy-ui-form-section')].slice(0,80),verticalGuidelines:[0,document.documentElement.clientWidth/2,document.documentElement.clientWidth],horizontalGuidelines:[0,100,200,400,600],renderDirections:['n','nw','ne','s','se','sw','e','w'],origin:false,padding:{left:0,top:0,right:0,bottom:0}});
      moveable.on('drag',event=>{event.target.style.transform=event.transform;}).on('dragEnd',event=>emitStyle('style.transform',event.target.style.transform));
      moveable.on('resize',event=>{event.target.style.width=`${event.width}px`;event.target.style.height=`${event.height}px`;event.target.style.transform=event.drag.transform;}).on('resizeEnd',event=>{emitStyle('style.width',event.target.style.width);emitStyle('style.height',event.target.style.height);emitStyle('style.transform',event.target.style.transform);});
      moveable.on('rotate',event=>{event.target.style.transform=event.transform;}).on('rotateEnd',event=>emitStyle('style.transform',event.target.style.transform));
      moveable.on('round',event=>{if(event.borderRadius)event.target.style.borderRadius=event.borderRadius;}).on('roundEnd',event=>emitStyle('style.borderRadius',event.target.style.borderRadius));
      moveable.on('dragGroup',event=>event.events.forEach(item=>item.target.style.transform=item.transform));
      moveable.on('dragGroupEnd',event=>event.events.forEach(item=>emitStyleFor(item.target,'style.transform',item.target.style.transform)));
      moveable.on('resizeGroup',event=>event.events.forEach(item=>{item.target.style.width=`${item.width}px`;item.target.style.height=`${item.height}px`;item.target.style.transform=item.drag.transform;}));
      moveable.on('resizeGroupEnd',event=>event.events.forEach(item=>{emitStyleFor(item.target,'style.width',item.target.style.width);emitStyleFor(item.target,'style.height',item.target.style.height);emitStyleFor(item.target,'style.transform',item.target.style.transform);}));
      moveable.on('rotateGroup',event=>event.events.forEach(item=>item.target.style.transform=item.transform));
      moveable.on('rotateGroupEnd',event=>event.events.forEach(item=>emitStyleFor(item.target,'style.transform',item.target.style.transform)));
      moveable.on('dragStart',()=>pushHistory()).on('resizeStart',()=>pushHistory()).on('rotateStart',()=>pushHistory()).on('roundStart',()=>pushHistory());
      moveable.on('dragGroupStart',()=>pushHistory()).on('resizeGroupStart',()=>pushHistory()).on('rotateGroupStart',()=>pushHistory());
    } else moveable.target=element;
    moveable.updateRect();overlay.style.display='none';
    window.parent.postMessage({type:'aoto-editor-engine',engine:'Moveable + Selecto',features:['drag','resize','rotate','round','snap','marquee','multi-select']},'*');
    return true;
  };
  const directPayload = (field, value) => ({type:'aoto-direct-change',...selection(selectedElement),field,value,route:location.pathname+location.search});
  const startDirectManipulation = (event, handle) => {
    if (!selectedElement) return;
    event.preventDefault(); event.stopPropagation();
    const start=selectedElement.getBoundingClientRect();
    const computed=getComputedStyle(selectedElement);
    const origin={x:event.clientX,y:event.clientY,left:parseFloat(computed.left)||0,top:parseFloat(computed.top)||0};
    const move = pointer => {
      const dx=pointer.clientX-origin.x,dy=pointer.clientY-origin.y;
      if(handle==='move'){
        if(computed.position==='static')selectedElement.style.position='relative';
        selectedElement.style.left=`${Math.round(origin.left+dx)}px`;selectedElement.style.top=`${Math.round(origin.top+dy)}px`;
      } else {
        if(handle==='east'||handle==='corner')selectedElement.style.width=`${Math.max(20,Math.round(start.width+dx))}px`;
        if(handle==='south'||handle==='corner')selectedElement.style.height=`${Math.max(20,Math.round(start.height+dy))}px`;
        selectedElement.style.boxSizing='border-box';
      }
      updateOverlay();
    };
    const end = () => {
      removeEventListener('pointermove',move,true);removeEventListener('pointerup',end,true);
      if(handle==='move'){
        window.parent.postMessage(directPayload('style.left',selectedElement.style.left),'*');
        window.parent.postMessage(directPayload('style.top',selectedElement.style.top),'*');
      }else{
        if(handle==='east'||handle==='corner')window.parent.postMessage(directPayload('style.width',selectedElement.style.width),'*');
        if(handle==='south'||handle==='corner')window.parent.postMessage(directPayload('style.height',selectedElement.style.height),'*');
      }
    };
    addEventListener('pointermove',move,true);addEventListener('pointerup',end,true);
  };
  overlay.querySelectorAll('[data-direct-handle]').forEach(handle=>handle.addEventListener('pointerdown',event=>startDirectManipulation(event,handle.dataset.directHandle)));

  addEventListener('click', event => {
    if (window.parent === window || !designMode || event.target.closest('#aoto-direct-overlay')) return; if(window.canvasLayout){event.preventDefault();event.stopImmediatePropagation();return;}
    event.preventDefault(); event.stopPropagation();
    const element=event.target; const next=event.shiftKey||event.ctrlKey||event.metaKey?[...selectedElements,element]:[element];markSelected(next);attachMoveable(selectedElements.length>1?selectedElements:element)||updateOverlay();
    notifySelection(element);
  }, true);
  let inlineTextEditor=null,inlineTextBefore='',cancelInlineText=false;
  const finishInlineText = element => {
    if (!element || element!==inlineTextEditor) return;
    const before=inlineTextBefore,next=element.innerText;
    element.removeAttribute('contenteditable');element.removeAttribute('data-aoto-inline-editing');
    inlineTextEditor=null;inlineTextBefore='';
    if(cancelInlineText){element.innerText=before;cancelInlineText=false;return;}
    if(next===before)return;
    const applyInlineText=value=>{element.innerText=value;window.parent.postMessage({type:'aoto-direct-change',...selection(element),field:'text',value,route:location.pathname+location.search},'*');updateOverlay();};
    pushStructuralHistory({undo:()=>applyInlineText(before),redo:()=>applyInlineText(next)});
    window.parent.postMessage({type:'aoto-direct-change',...selection(element),field:'text',value:next,route:location.pathname+location.search},'*');
    updateOverlay();
  };
  const beginInlineText = element => {
    if(!element||element.children.length>0||!element.matches('h1,h2,h3,h4,h5,h6,p,span,strong,small,label,button,a,th,td,li,legend'))return false;
    if(inlineTextEditor&&inlineTextEditor!==element)inlineTextEditor.blur();
    inlineTextEditor=element;inlineTextBefore=element.innerText;cancelInlineText=false;
    element.setAttribute('contenteditable','plaintext-only');element.setAttribute('data-aoto-inline-editing','');element.focus();
    const range=document.createRange();range.selectNodeContents(element);const selectionRange=getSelection();selectionRange.removeAllRanges();selectionRange.addRange(range);
    return true;
  };
  addEventListener('dblclick',event=>{
    if(window.parent===window||!designMode||event.target.closest('input,textarea,select,#aoto-direct-overlay'))return;
    const element=event.target.closest('h1,h2,h3,h4,h5,h6,p,span,strong,small,label,button,a,th,td,li,legend');
    if(!beginInlineText(element))return;
    event.preventDefault();event.stopPropagation();
  },true);
  overlay.addEventListener('dblclick',event=>{if(!designMode||!beginInlineText(selectedElement))return;event.preventDefault();event.stopPropagation();});
  addEventListener('blur',event=>{if(event.target===inlineTextEditor)finishInlineText(event.target);},true);
  addEventListener('keydown',event=>{
    if(event.target!==inlineTextEditor)return;
    if(event.key==='Escape'){event.preventDefault();cancelInlineText=true;event.target.blur();}
    if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)){event.preventDefault();event.target.blur();}
  },true);
  const setupSelecto = () => {
    if (!window.Selecto || selecto) return;
    selecto = new window.Selecto({container:document.body,dragContainer:document.body,selectableTargets:['[data-admin-ui-id]','[data-admin-ui-id] *'],selectByClick:false,selectFromInside:false,continueSelect:false,hitRate:10,toggleContinueSelect:['shift']});
    selecto.on('dragStart',event=>{if(!designMode||event.inputEvent.target.closest('input,textarea,select,button,a'))event.stop();});
    selecto.on('selectEnd',event=>{if(!designMode||!event.selected.length)return;markSelected(event.selected);attachMoveable(event.selected.length>1?event.selected:event.selected[0]);});
  };
  if (window.Selecto && !window.canvasLayout) setTimeout(()=>{if(!window.canvasLayout)setupSelecto()},0); else { const script=document.createElement('script');script.src='/visual-editor/vendor/selecto.min.js';script.onload=setupSelecto;document.head.append(script); }
  const alignSelection = command => {
    if (selectedElements.length < 2) return;
    pushHistory();
    const items=selectedElements.map(element=>({element,rect:element.getBoundingClientRect(),style:getComputedStyle(element)}));
    const left=Math.min(...items.map(item=>item.rect.left)),right=Math.max(...items.map(item=>item.rect.right)),top=Math.min(...items.map(item=>item.rect.top)),bottom=Math.max(...items.map(item=>item.rect.bottom));
    const sorted=/horizontal/.test(command)?[...items].sort((a,b)=>a.rect.left-b.rect.left):[...items].sort((a,b)=>a.rect.top-b.rect.top);
    items.forEach((item,index)=>{
      let dx=0,dy=0;
      if(command==='align-left')dx=left-item.rect.left;
      if(command==='align-center')dx=(left+right-item.rect.width)/2-item.rect.left;
      if(command==='align-right')dx=right-item.rect.right;
      if(command==='align-top')dy=top-item.rect.top;
      if(command==='align-middle')dy=(top+bottom-item.rect.height)/2-item.rect.top;
      if(command==='align-bottom')dy=bottom-item.rect.bottom;
      if(command==='distribute-horizontal'&&sorted.length>2){const gap=(right-left-sorted.reduce((sum,x)=>sum+x.rect.width,0))/(sorted.length-1);const target=left+sorted.slice(0,sorted.indexOf(item)).reduce((sum,x)=>sum+x.rect.width+gap,0);dx=target-item.rect.left;}
      if(command==='distribute-vertical'&&sorted.length>2){const gap=(bottom-top-sorted.reduce((sum,x)=>sum+x.rect.height,0))/(sorted.length-1);const target=top+sorted.slice(0,sorted.indexOf(item)).reduce((sum,x)=>sum+x.rect.height+gap,0);dy=target-item.rect.top;}
      if(item.style.position==='static')item.element.style.position='relative';
      item.element.style.left=`${(parseFloat(item.style.left)||0)+dx}px`;item.element.style.top=`${(parseFloat(item.style.top)||0)+dy}px`;
      emitStyleFor(item.element,'style.left',item.element.style.left);emitStyleFor(item.element,'style.top',item.element.style.top);
    });
    moveable?.updateRect();
  };
  const structuralChange = (element, field, value) => window.parent.postMessage({type:'aoto-direct-change',...selection(element),field,value,route:location.pathname+location.search},'*');
  const addElement = kind => {
    if (!selectedElement) return;
    const containers=['DIV','SECTION','ARTICLE','MAIN','ASIDE','HEADER','FOOTER','FORM','FIELDSET','TD','LI'];
    const host=containers.includes(selectedElement.tagName)?selectedElement:selectedElement.parentElement;
    if (!host || host===document.documentElement) return;
    const element=document.createElement(kind==='button'?'button':kind==='image'?'div':kind==='container'?'section':'p');
    element.dataset.aotoCreatedId=`created-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
    if(kind==='text'){element.textContent='新文字';element.style.cssText='margin:8px 0;color:inherit';}
    if(kind==='button'){element.type='button';element.textContent='新按钮';element.style.cssText='min-height:44px;padding:10px 16px;border:0;border-radius:8px;background:#6558e8;color:white';}
    if(kind==='container'){element.innerHTML='<strong>新容器</strong><p>把其他元素拖到这里，或继续添加内容。</p>';element.style.cssText='min-height:120px;padding:16px;border:1px dashed #7a70ec;border-radius:12px';}
    if(kind==='image'){element.innerHTML='<img data-aoto-local-media src="/assets/official-solutions/digital-content/visual-content/cover.webp" alt="视觉内容产品封面" style="display:block;width:100%;height:100%;object-fit:cover" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="legacy-ui-empty-state" data-aoto-missing-media hidden><strong>缺少素材</strong><p>请从本地 DAM 选择图片，当前不使用远程占位图。</p></div>';element.style.cssText='min-height:160px;overflow:hidden;border-radius:12px;background:#f2f1ff';}
    host.append(element);
    pushStructuralHistory({undo:()=>element.remove(),redo:()=>host.append(element)});
    structuralChange(host,'structure.insert',JSON.stringify({kind,createdId:element.dataset.aotoCreatedId,html:element.outerHTML}));
    markSelected([element]);attachMoveable(element);element.scrollIntoView({block:'nearest'});
  };
  const componentBlueprints = {
    AdminPage:'<section class="legacy-ui-admin-page"><h2>新后台页面区域</h2><p>在组件库中继续添加页面内容。</p></section>',
    PageHeader:'<header class="legacy-ui-page-header"><div><h2>页面标题</h2><p>一句话说明页面目的。</p></div><button type="button">主要动作</button></header>',
    SearchBar:'<form class="legacy-ui-search-bar"><input type="search" placeholder="搜索关键词"><button type="button">搜索</button></form>',
    FilterBar:'<div class="legacy-ui-filter-bar"><label>状态<select><option>全部</option></select></label><button type="button">重置</button></div>',
    DataTable:'<div class="legacy-ui-data-table"><table><thead><tr><th>名称</th><th>状态</th><th>操作</th></tr></thead><tbody><tr><td>示例记录</td><td>草稿</td><td><button type="button">查看</button></td></tr></tbody></table></div>',
    StatusTag:'<span class="legacy-ui-status-tag">草稿</span>',
    Thumbnail:'<div class="legacy-ui-thumbnail"><img data-aoto-local-media src="/assets/official-cases-zh/%E7%88%B1%E7%8E%9B%E9%9B%B6%E9%99%85%E6%A0%B7%E6%9D%BF%E9%97%A8%E5%BA%97/00-2e8aa046276843cd88de6e6e8704e125-%E6%8B%B7%E8%B4%9D.webp" alt="爱玛零际样板门店案例封面" style="display:block;width:100%;height:100%;object-fit:cover" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="legacy-ui-empty-state" data-aoto-missing-media hidden><strong>缺少案例封面</strong><p>请从本地 DAM 选择图片。</p></div></div>',
    DetailDrawer:'<aside class="legacy-ui-detail-drawer"><h3>详情</h3><p>选择一条记录后显示详情。</p><button type="button">关闭</button></aside>',
    FormSection:'<fieldset class="legacy-ui-form-section"><legend>内容信息</legend><label>标题<input type="text"></label></fieldset>',
    FilePreview:'<div class="legacy-ui-file-preview"><img data-aoto-local-media src="/assets/toolkit-covers/led-2026-03-31-14cd1c9afc.png" alt="LED 资料封面预览" style="display:block;max-width:100%;max-height:320px;object-fit:contain" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><div class="legacy-ui-empty-state" data-aoto-missing-media hidden><strong>文件暂不可预览</strong><p>请检查本地素材，或保留下载原文件动作。</p></div><strong>LED 资料封面</strong></div>',
    RelationSelector:'<div class="legacy-ui-relation-selector"><strong>关联对象</strong><button type="button">选择关联</button></div>',
    Pagination:'<nav class="legacy-ui-pagination" aria-label="分页"><button type="button">上一页</button><span>1 / 1</span><button type="button">下一页</button></nav>',
    EmptyState:'<div class="legacy-ui-empty-state"><strong>暂无内容</strong><p>调整筛选条件或创建第一条记录。</p></div>',
    StickyActionBar:'<div class="legacy-sticky-action-bar"><button type="button">取消</button><button type="button">保存草稿</button></div>'
  };
  const addApprovedComponent = component => {
    if(!selectedElement||!componentBlueprints[component])return;
    const containers=['DIV','SECTION','ARTICLE','MAIN','ASIDE','HEADER','FOOTER','FORM','FIELDSET','TD','LI'];
    const host=containers.includes(selectedElement.tagName)?selectedElement:selectedElement.parentElement;if(!host)return;
    const template=document.createElement('template');template.innerHTML=componentBlueprints[component];const element=template.content.firstElementChild;
    element.dataset.aotoCreatedId=`component-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;element.dataset.aotoBlueprint=component;element.dataset.adminUiComponent=component;element.dataset.adminUiId=`draft-${element.dataset.aotoCreatedId}`;
    host.append(element);pushStructuralHistory({undo:()=>element.remove(),redo:()=>host.append(element)});
    structuralChange(host,'structure.insert-component',JSON.stringify({component,createdId:element.dataset.aotoCreatedId,html:element.outerHTML}));
    markSelected([element]);attachMoveable(element);element.scrollIntoView({block:'nearest'});
  };
  const duplicateSelection = () => {
    if(!selectedElements.length)return;
    const clones=[];
    const changeItems=[];selectedElements.forEach(element=>{if(/^(HTML|BODY)$/.test(element.tagName))return;const clone=element.cloneNode(true);clone.querySelectorAll?.('[data-admin-ui-id]').forEach(node=>node.removeAttribute('data-admin-ui-id'));clone.removeAttribute('data-admin-ui-id');clone.dataset.aotoCreatedId=`copy-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;element.after(clone);changeItems.push({source:selection(element),createdId:clone.dataset.aotoCreatedId,html:clone.outerHTML});clones.push(clone);});
    if(clones.length){const placements=clones.map(clone=>({clone,parent:clone.parentElement,next:clone.nextSibling}));pushStructuralHistory({undo:()=>placements.forEach(item=>item.clone.remove()),redo:()=>placements.forEach(item=>item.parent.insertBefore(item.clone,item.next))});structuralChange(selectedElement,'structure.duplicate',JSON.stringify({items:changeItems}));markSelected(clones);attachMoveable(clones.length>1?clones:clones[0]);}
  };
  const deleteSelection = () => {
    const targets=selectedElements.filter(element=>element?.isConnected&&!/^(HTML|BODY)$/.test(element.tagName));
    if(!targets.length)return;
    const placements=targets.map(element=>({element,parent:element.parentElement,next:element.nextSibling}));
    pushStructuralHistory({undo:()=>placements.forEach(item=>item.parent.insertBefore(item.element,item.next)),redo:()=>placements.forEach(item=>item.element.remove())});
    structuralChange(selectedElement||targets[0],'structure.delete',JSON.stringify({items:targets.map(element=>({target:selection(element),html:element.outerHTML}))}));targets.forEach(element=>element.remove());
    markSelected([]);if(moveable)moveable.target=null;
  };
  addEventListener('message', event => {
    
    if(event.source!==parent||event.origin!==location.origin)return;
    if(event.data?.type==='f456-select-search-result-list'){
      if(!designMode||location.pathname!=='/search')return;
      const rows=document.querySelectorAll('#resultList');
      if(rows.length===1&&rows[0].getClientRects().length){markSelected([rows[0]]);attachMoveable(rows[0]);}
      return;
    }
    if(event.data?.type==='studio-property'){
      const id=event.data.id;
      const apply=undo=>parent.postMessage({type:'studio-property-replay',id,undo},location.origin);
      pushStructuralHistory({undo:()=>apply(true),redo:()=>apply(false)});return;
    }
    if(event.data?.type==='aoto-mode'){
      designMode=event.data.mode==='design';document.documentElement.toggleAttribute('data-aoto-browse-mode',!designMode);if(moveable)moveable.target=designMode?(selectedElements.length>1?selectedElements:selectedElement):null;if(selecto)selecto.selectableTargets=designMode?['[data-admin-ui-id]','[data-admin-ui-id] *']:[];updateOverlay();return;
    }
    if(event.data?.type==='aoto-command'){
      const command=event.data.command;
      if(window.canvasLayout?.command(command))return; if(command==='undo')runHistory(undoStack,redoStack);
      else if(command==='redo')runHistory(redoStack,undoStack);
      else if(command==='add-component')addApprovedComponent(event.data.component);
      else if(command==='inspect-component') { const root=document.querySelector(`[data-admin-ui-component="${CSS.escape(event.data.component||'')}"]`);if(root){markSelected([root]);attachMoveable(root);notifySelection(root);} }
      else if(command.startsWith('add-'))addElement(command.slice(4));
      else if(command==='duplicate')duplicateSelection();
      else if(command==='delete')deleteSelection();
      else if(command==='edit-text')beginInlineText(selectedElement);
      else if(command==='drag-mode'){designMode=true;if(moveable){moveable.draggable=true;moveable.target=selectedElements.length>1?selectedElements:selectedElement;}window.parent.postMessage({type:'aoto-tool-state',tool:'drag'},'*');}
      else if(command==='bring-front'||command==='send-back') { pushHistory(); selectedElements.forEach((element,index)=>{element.style.zIndex=command==='bring-front'?String(1000+index):String(index);emitStyleFor(element,'style.zIndex',element.style.zIndex);}); }
      else alignSelection(command);
      return;
    }
    if(event.data?.type==='aoto-component-property'){
      const root=componentRootFor(selectedElement);const component=root?.dataset.adminUiComponent || '';
      const property=event.data.property;const handlers=componentPropertyMap[component]?.[property];if(!root||!handlers)return;
      const [read,write]=handlers;const before=read(root);const next=event.data.value;if(String(before)===String(next))return;
      const emit=value=>{write(root,value);window.parent.postMessage({type:'aoto-direct-change',...selection(root),field:`component.${property}`,value,originalValue:before,route:location.pathname+location.search},'*');updateOverlay();};
      emit(next);pushStructuralHistory({undo:()=>emit(before),redo:()=>emit(next)});return;
    }
    if (event.data?.type !== 'aoto-preview') return; const element=document.querySelector(event.data.selector); if(!element) return;
    const {field,value}=event.data; if(field==='text') element.textContent=value; else if(field==='href') element.setAttribute('href',value); else if(field==='className') element.className=value; else if(field.startsWith('style.')) element.style[field.slice(6)]=value;
    updateOverlay();
  });
  addEventListener('scroll',updateOverlay,true);addEventListener('resize',updateOverlay);
  addEventListener('keydown',event=>{if(!designMode||!['Delete','Backspace'].includes(event.key)||event.target.closest('input,textarea,select,[contenteditable="true"]'))return;event.preventDefault();deleteSelection();},true);
  const localPrototypeMedia = (() => {
    if (/^\/admin\/toolkit-materials\/cloudbase-toolkit-4\/preview$/.test(location.pathname)) return {src:'/assets/toolkit-covers/led-2026-03-31-14cd1c9afc.png',alt:'LED 资料封面预览',title:'资料中心实际记录预览',meta:'cloudbase-toolkit-4 · 本地脱敏原型素材'};
    if (/^\/admin\/products\/solution-product-visual-content(?:\/edit)?$/.test(location.pathname) || /^\/products\/solution-product-visual-content$/.test(location.pathname)) return {src:'/assets/official-solutions/digital-content/visual-content/cover.webp',alt:'视觉内容产品封面',title:'视觉内容产品',meta:'solution-product-visual-content · 本地脱敏原型素材'};
    if (/^\/admin\/cases\/official-case-zh-7023\/edit$/.test(location.pathname) || /^\/cases\/official-case-zh-7023$/.test(location.pathname)) return {src:'/assets/official-cases-zh/%E7%88%B1%E7%8E%9B%E9%9B%B6%E9%99%85%E6%A0%B7%E6%9D%BF%E9%97%A8%E5%BA%97/00-2e8aa046276843cd88de6e6e8704e125-%E6%8B%B7%E8%B4%9D.webp',alt:'爱玛零际样板门店案例封面',title:'爱玛零际样板门店',meta:'official-case-zh-7023 · 本地脱敏原型素材'};
    return null;
  })();
  if (localPrototypeMedia && !document.querySelector('[data-aoto-prototype-media]')) {
    const host=document.querySelector('main')||document.body;
    const panel=document.createElement('section');panel.dataset.aotoPrototypeMedia='local-reference';panel.dataset.adminUiComponent='FilePreview';panel.className='legacy-ui-file-preview aoto-local-prototype-media';
    panel.innerHTML=`<div><span>本地原型内容</span><h2>${localPrototypeMedia.title}</h2><p>${localPrototypeMedia.meta}</p></div><img data-aoto-local-media src="${localPrototypeMedia.src}" alt="${localPrototypeMedia.alt}"><div class="legacy-ui-empty-state" data-aoto-missing-media hidden><strong>缺少素材</strong><p>本地文件无法读取，请从 DAM 重新选择。</p></div>`;
    const image=panel.querySelector('img');image.addEventListener('error',()=>{image.hidden=true;panel.querySelector('[data-aoto-missing-media]').hidden=false;});
    host.prepend(panel);
  }
  const style=document.createElement('style'); style.textContent='[data-aoto-selected]{outline:3px solid #6558ff!important;outline-offset:2px!important;cursor:crosshair!important}[data-aoto-inline-editing]{outline:3px solid #1f75ff!important;outline-offset:3px!important;cursor:text!important;caret-color:#1f75ff!important}.aoto-local-prototype-media{display:grid;grid-template-columns:minmax(240px,1fr) minmax(260px,520px);gap:24px;align-items:center;margin:0 0 24px;padding:20px;border:1px solid #dce1ea;border-radius:16px;background:#fff}.aoto-local-prototype-media span{display:inline-flex;padding:4px 8px;border-radius:999px;background:#eeeafe;color:#5548c8;font-size:12px;font-weight:700}.aoto-local-prototype-media h2{margin:10px 0 4px}.aoto-local-prototype-media p{margin:0;color:#687083}.aoto-local-prototype-media img{display:block;width:100%;height:260px;object-fit:cover;border-radius:12px;background:#f3f4f7}@media(max-width:640px){.aoto-local-prototype-media{grid-template-columns:1fr;padding:14px;gap:14px}.aoto-local-prototype-media img{height:190px}}'; document.head.append(style);
  try {
    const parentSearch=new URLSearchParams(window.parent.location.search);
    const requestedComponent=parentSearch.get('inspect');
    if(requestedComponent&&(parentSearch.get('scope')||'single')==='single')setTimeout(()=>{const root=document.querySelector(`[data-admin-ui-component="${CSS.escape(requestedComponent)}"]`);if(root){markSelected([root]);attachMoveable(root);notifySelection(root);}},120);
  } catch {}
const ranges={x:[-8192,8192],y:[-8192,8192],w:[8,8192],h:[8,8192],gap:[0,512],padding:[0,512],radius:[0,1024],font:[6,300],z:[-100,9999],flow:[1,3],inline:[1,1],angle:[-360,360]};
function compile(data){
 if(!Array.isArray(data)||data.length>200)throw Error();
 const seen=new Set();
 return data.map(({s,v})=>{
  if(typeof s!=='string'||s.length>1300||seen.has(s)||!s.startsWith('body > ')||s.split(' > ').some(seg=>!/^([a-z][a-z0-9-]*)(?:[.#][a-zA-Z_][\w-]*)?(?::nth-of-type\([1-9]\d{0,4}\))?$/.test(seg)))throw Error();
  seen.add(s);
  const rules=[],add=(k,val)=>rules.push('  '+k+': '+val+' !important;');
  for(const [k,n] of Object.entries(v)){
   if(!Object.hasOwn(ranges,k)||!Number.isFinite(n)||n<ranges[k][0]||n>ranges[k][1]||(['flow','z','inline'].includes(k)&&!Number.isInteger(n)))throw Error();
  }
  if('x'in v||'y'in v)add('translate',(v.x||0)+'px '+(v.y||0)+'px');
  if(v.angle!=null)add('rotate',v.angle+'deg');
  if(v.inline&&!v.flow)add('display','inline-block');
  if(v.flow){add('display',v.flow===3?'grid':'flex');if(v.flow===3)add('grid-template-columns','repeat(2,minmax(0,1fr))');else add('flex-direction',v.flow===1?'row':'column')}
  if(v.w||v.h||'padding'in v)add('box-sizing','border-box');
  if(v.w){add('width',v.w+'px');add('min-width','0');add('max-width','none');add('flex','0 0 auto')}
  if(v.h){add('height',v.h+'px');add('min-height','0');add('max-height','none')}
  for(const [k,p] of Object.entries({gap:'gap',padding:'padding',radius:'border-radius',font:'font-size'}))if(k in v)add(p,v[k]+'px');
  if('z'in v){add('z-index',v.z);if(!('x'in v||'y'in v))add('translate','0px 0px')}
  return s+' {\n'+rules.join('\n')+'\n}';
 }).join('\n\n')
}
;(()=>{
 if(parent===window||!frameElement?.closest('.frame'))return;
 document.documentElement.setAttribute('data-layout-editor','');const board=frameElement.closest('.frame').dataset.id;
 const sheet=document.createElement('style'),ui=document.createElement('style');
 sheet.id='layout-source';document.head.append(sheet,ui);
 ui.textContent=`
 html:not([data-aoto-browse-mode]) body :not([contenteditable]){user-select:none}
 html:not([data-aoto-browse-mode]) [data-aoto-selected]{cursor:move!important;outline:2px solid #3765ef!important}
 html:not([data-aoto-browse-mode]) [data-aoto-selected],#aoto-direct-overlay *{touch-action:none}
 #aoto-direct-overlay{border:2px solid #3765ef!important}
 #aoto-direct-overlay [data-direct-handle]{background:#3765ef!important;cursor:move}
 #aoto-direct-overlay [data-direct-handle=corner]{width:18px!important;height:18px!important;bottom:-9px!important;right:-9px!important;cursor:nwse-resize}
 #aoto-direct-overlay [data-direct-handle=east]{cursor:ew-resize}
 #aoto-direct-overlay [data-direct-handle=south]{cursor:ns-resize}
 #aoto-direct-overlay [data-direct-size]{pointer-events:none}
 html.layout-drag *{transition:none!important;animation-play-state:paused!important}
 `;
 let current=null,ticket=0,gesture=null,pending=0,alert='',multi=false;
 const copy=a=>structuredClone(a);
 const encode=els=>els.filter(e=>e.isConnected).map(e=>({e,s:pathFor(e),r:e.getBoundingClientRect()}));
 function pathFor(e){
  const parts=[];
  for(let n=e;n&&n!==document.body;n=n.parentElement){
   let tag=n.localName;
   const valid=v=>/^[a-zA-Z_][\w-]*$/.test(v);
   const cls=[...n.classList].find(c=>valid(c)&&!/^(active|show|open|selected|is-|has-|focus|hover|ready|aoto-)/.test(c));
   tag+=n.id&&valid(n.id)?'#'+n.id:cls?'.'+cls:'';
   const sib=[...n.parentElement.children].filter(a=>a.localName===n.localName);
   if(sib.length>1)tag+=':nth-of-type('+(sib.indexOf(n)+1)+')';
   parts.unshift(tag)
  }
  return 'body > '+parts.join(' > ')
 }
 const rect=()=>selectedElement?.getBoundingClientRect();
 const round=n=>Math.round(n*100)/100;
 const api=k=>'/visual-editor/layout.json?key='+k;
 const context=()=>[board,parseFloat(frameElement.closest(".frame").style.width)<760?390:1440,document.documentElement.dataset.v63==='apple'?'apple':document.documentElement.dataset.g5||document.documentElement.dataset.v63==='gemini'?'gemini':'base',location.pathname+location.search];
 function report(){
  if(!frameElement?.isConnected)return;
  const r=rect(),s=selectedElement&&pathFor(selectedElement);
  const data=current?.data.find(a=>a.s===s)?.v||{};
  parent.postMessage({type:'layout-status',pending,alert,multi,ready:!!current,file:current?.file,previous:!!current?.previous,mode:context()[2],count:selectedElements.length,values:r?{x:0,y:0,...data,w:round(r.width),h:round(r.height)}:{},tag:selectedElement?.localName||'',rules:current?.data.length||0},location.origin)
 }
 function draw(data){
  const css=compile(data);
  sheet.textContent=css;
  updateOverlay()
 }
 async function load(){
  const seq=++ticket;
  if(current){select([]);undoStack.length=0;redoStack.length=0;parent.postMessage({type:'aoto-history-state',undo:0,redo:0},location.origin)}
  cancel();current=null;sheet.textContent='';alert='';
  const parts=context(),route=parts.pop();
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(route));
  const key=parts.join('_')+'_'+Array.from(new Uint8Array(bytes).slice(0,8),v=>v.toString(16).padStart(2,'0')).join('');
  if(seq!==ticket)return;
  try{
   const res=await fetch(api(key),{cache:'no-store'});
   if(!res.ok)throw Error('读取布局失败');
   const a=await res.json();if(seq!==ticket)return;
   current={...a,key,queue:Promise.resolve()};
   if(compile(a.data)!==a.css)throw Error('源码校验失败');
   sheet.textContent=a.css;
   if(a.data.some(row=>document.querySelectorAll(row.s).length!==1))alert='部分组件路径已改变，请核对布局 CSS';
   updateOverlay();
  }catch(e){if(seq===ticket){current=null;alert=e.message}}
  report()
 }
 let ctx='';
 function sync(){
  if(!frameElement?.isConnected||!frameElement.clientWidth)return;
  const n=context().join('|');
  if(n!==ctx){ctx=n;load()}
 }
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['data-v63','data-g5']});
 addEventListener('popstate',sync);addEventListener('resize',sync);addEventListener('load',sync);
 setInterval(sync,700);sync();
 function persist(c,restore=false){
  if(restore)c.restoring=true;const data=copy(c.data);
  pending++;report();
  c.queue=c.queue.then(async()=>{
   if(c.blocked)return;
   const res=await fetch(api(c.key),{method:'POST',headers:{'content-type':'application/json','x-layout':'canvas-v1'},body:JSON.stringify({tag:c.tag,data,restore}),keepalive:JSON.stringify(data).length<56000});
   if(!res.ok)throw Error(await res.text());
   const a=await res.json();
   if(!restore&&compile(data)!==a.css)throw Error('云端回读不一致');
   Object.assign(c,{tag:a.tag,previous:a.previous,css:a.css});
   if(restore){c.data=a.data;if(c===current){undoStack.length=0;redoStack.length=0;draw(c.data);refresh()}}
  }).catch(e=>{c.blocked=true;if(c===current)alert='未保存 · '+e.message}).finally(()=>{if(restore)c.restoring=false;pending--;report()})
 }
 function refresh(){
  updateOverlay();if(selectedElement)notifySelection(selectedElement);report()
 }
 function select(list){
  markSelected(list);refresh()
 }
 function edit(c,el,delta){
  const s=pathFor(el);
  if(el.closest('[data-aoto-created-id]')||s.length>1300||document.querySelector(s)!==el)throw Error('组件路径已改变');
  let a=c.data.find(a=>a.s===s);
  if(!a)c.data.push(a={s,v:{}});
  if(getComputedStyle(el).display==='inline')a.v.inline=1;
  Object.assign(a.v,delta)
 }
 function record(c,before){
  if(JSON.stringify(before)===JSON.stringify(c.data))return;
  const after=copy(c.data);
  const apply=d=>{if(c!==current||c.blocked)return;c.data=copy(d);draw(c.data);persist(c);refresh()};
  pushStructuralHistory({undo:()=>apply(before),redo:()=>apply(after)});
  persist(c);refresh()
 }
 function change(fn){
  if(!designMode||!current||current.blocked||current.restoring||gesture)return;
  if(!selectedElements.length){alert='请先点选组件';report();return}
  const c=current,before=copy(c.data);alert='';
  try{fn(c);draw(c.data);record(c,before)}
  catch(e){c.data=before;draw(before);alert='数值超出范围或组件路径已改变'}
  report()
 }
 function allowed(el){
  return el instanceof HTMLElement&&el!==document.body&&el!==document.documentElement&&!el.closest('script,style,link,meta,template,#aoto-direct-overlay,.moveable-control-box,[contenteditable=true],[contenteditable=plaintext-only]')
 }
 function down(e){
  if(!designMode||e.button!==0||!e.isPrimary||gesture||e.defaultPrevented||parent.document.body.classList.contains('panning'))return;
  const handle=e.target.closest('[data-direct-handle]')?.dataset.directHandle;
  let el=handle?selectedElement:e.target.closest('svg')?.parentElement||e.target;
  if(el?.closest?.('[data-aoto-created-id]')){alert='新增或复制的组件仅供预览，未写入布局';report();return}
  if(!allowed(el)){if(el===document.body)select([]);return}
  e.preventDefault();e.stopImmediatePropagation();
  if(!current||current.blocked||current.restoring){report();return}
  alert='';
  window.focus();
  if(!handle&&(multi||e.shiftKey||e.ctrlKey||e.metaKey)){
   const list=selectedElements.includes(el)?selectedElements.filter(n=>n!==el):[...selectedElements.filter(n=>!n.contains(el)&&!el.contains(n)),el];
   select(list);return
  }
  if(!handle&&!selectedElements.includes(el))select([el]);
  const items=encode(selectedElements);
  if(!items.length)return;
  const anchor=document.documentElement;
  anchor.setPointerCapture(e.pointerId);
  gesture={target:el,id:e.pointerId,c:current,before:copy(current.data),x:e.clientX,y:e.clientY,items,handle:handle||'move',moved:false};
 }
 function move(e){
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  e.preventDefault();e.stopImmediatePropagation();
  const dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.moved&&Math.hypot(dx,dy)<3)return;
  g.moved=true;document.documentElement.classList.add('layout-drag');
  try{
   g.c.data=copy(g.before);
   for(const {e:el,s,r} of g.items){
    const old=g.before.find(a=>a.s===s)?.v||{},v={};
    if(g.handle==='move'){
     v.x=round((old.x||0)+dx);v.y=round((old.y||0)+dy);
     if(e.shiftKey){if(Math.abs(dx)>Math.abs(dy))v.y=old.y||0;else v.x=old.x||0}
    }else{
     if(g.handle!=='south')v.w=Math.max(8,round(r.width+dx));
     if(g.handle!=='east')v.h=Math.max(8,round(r.height+dy));
     if(e.shiftKey&&v.w)v.h=Math.max(8,round(v.w*r.height/r.width))
    }
    edit(g.c,el,v)
   }
   draw(g.c.data);
   if(g.handle!=='move'){
    for(const {e:el,s,r} of g.items){
     const now=el.getBoundingClientRect(),v=g.c.data.find(a=>a.s===s).v;
     if(Math.abs(now.x-r.x)>.1)v.x=round((v.x||0)+r.x-now.x);
     if(Math.abs(now.y-r.y)>.1)v.y=round((v.y||0)+r.y-now.y)
    }
    draw(g.c.data)
   }
   report()
  }catch(err){alert='无法调整该组件';cancel()}
 }
 function end(commit){
  const g=gesture;if(!g)return;
  gesture=null;
  const root=document.documentElement;
  if(root.hasPointerCapture(g.id))root.releasePointerCapture(g.id);
  root.classList.remove('layout-drag');
  if(!commit){g.c.data=g.before;draw(g.before)}
  else if(!g.moved&&g.handle==='move'&&g.items.length>1)select([g.target])
  else if(g.moved)record(g.c,g.before);
  refresh()
 }
 function cancel(){end(false)}
 addEventListener('pointerdown',down,true);
 addEventListener('pointermove',move,true);
 addEventListener('pointerup',e=>{if(gesture?.id===e.pointerId)end(true)},true);
 for(const k of ['pointercancel','lostpointercapture','blur'])addEventListener(k,cancel);
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&gesture){cancel();return}
  if(!designMode||e.isComposing||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  if(e.key==='Escape'){if(gesture)cancel();else select([]);return}
  if(e.ctrlKey||e.metaKey){if(e.key.toLowerCase()==='z'){e.preventDefault();runHistory(...(e.shiftKey?[redoStack,undoStack]:[undoStack,redoStack]))}return}
  if(e.altKey&&e.key==='ArrowUp'){e.preventDefault();command('parent');return}
  if(!selectedElements.length||!/^Arrow/.test(e.key))return;
  e.preventDefault();const step=e.shiftKey?10:1;
  change(c=>selectedElements.forEach(el=>{const v=c.data.find(a=>a.s===pathFor(el))?.v||{},h=['ArrowLeft','ArrowRight'].includes(e.key),k=h?'x':'y';edit(c,el,{[k]:(v[k]||0)+step*(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)})}))
 },true);
 function command(cmd,value){
  if(cmd==='cancel'){cancel();return true}
  if(cmd==='info'){report();return true}
  if(cmd==='reload-layout'&&!pending){load();return true}
  if(current?.restoring||current?.blocked)return true;
  if(!designMode)return false;
  if(cmd==='multi'){multi=!multi;report();return true}
  if(cmd==='parent'){if(allowed(selectedElement?.parentElement))select([selectedElement.parentElement]);return true}
  if(cmd==='restore'){if(current?.previous&&!pending&&!current.blocked)persist(current,true);return true}
  if(cmd==='reset'){change(c=>{const keys=selectedElements.map(pathFor);c.data=c.data.filter(a=>!keys.includes(a.s))});return true}
  if(cmd==='field'){change(c=>selectedElements.forEach(el=>edit(c,el,value)));return true}
  if(!/^(align-|distribute-|bring-front|send-back)/.test(cmd))return false;
  const items=encode(selectedElements),dist=cmd.startsWith('distribute-');
  if(cmd==='bring-front'||cmd==='send-back'){change(c=>items.forEach(({e})=>edit(c,e,{z:cmd==='bring-front'?999:0})));return true}
  if(items.length<(dist?3:2)){alert=dist?'请先多选至少三个组件':'请先多选两个组件';report();return true}
  const vertical=/top|middle|bottom|vertical/.test(cmd),pos=vertical?'top':'left',size=vertical?'height':'width',k=vertical?'y':'x';
  items.sort((a,b)=>a.r[pos]-b.r[pos]);
  const min=items[0].r[pos],max=Math.max(...items.map(a=>a.r[pos]+a.r[size]));
  const gap=(max-min-items.reduce((sum,a)=>sum+a.r[size],0))/(items.length-1);
  let next=min;
  change(c=>items.forEach(({s,e,r})=>{
   const target=dist?next:/center|middle/.test(cmd)?(min+max-r[size])/2:/right|bottom/.test(cmd)?max-r[size]:min;
   next+=gap+r[size];
   const v=c.data.find(a=>a.s===s)?.v||{};
   edit(c,e,{[k]:round((v[k]||0)+target-r[pos])})
  }));return true
 }
 const observer=new MutationObserver(()=>{if(!gesture){updateOverlay();report()}});
 observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-aoto-selected']});
 window.canvasLayout={command};
 addEventListener('message',e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='layout-command')command(e.data.cmd,e.data.value)});
 addEventListener('beforeunload',e=>{if(pending||current?.blocked){e.preventDefault();e.returnValue=''}});
 document.addEventListener('aoto-native-before-discard',e=>{if(pending||current?.blocked){e.preventDefault();report()}});
})();


})();
