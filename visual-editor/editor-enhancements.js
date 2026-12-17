(()=>{
 const u=new URL(location.href),p=u.searchParams;
 if(p.has('localPreview')||p.has('gemini'))return;
 if(p.get('page')==='public-search-result'&&p.get('scope')==='single'&&
    [...p.keys()].every(k=>['page','family','scope','q','source','width','searchFormat','searchSub','searchSort'].includes(k))){
    p.set('page','public-search');p.set('family','public');
    if(!p.has('source'))p.set('source','all');
 }
 p.set('gemini','latest');history.replaceState(history.state,'',u);
})();
(() => {
  const header = document.querySelector('.top');
  const left = document.querySelector('.side');
  if (!header || !left || document.getElementById('aoto-figma-tools')) return;
  const specsLink=document.createElement('a');specsLink.href='/visual-editor/specs.html';specsLink.target='_blank';specsLink.textContent='执行规范';specsLink.className='aoto-technical-only aoto-manager-link';specsLink.style.cssText='border:1px solid #464a59;border-radius:8px;background:#282b36;color:#f2f3f8;padding:8px 11px;text-decoration:none;white-space:nowrap';header.append(specsLink);
  const handoffLink=specsLink.cloneNode();handoffLink.href='/visual-editor/ui-manager-handoff.html';handoffLink.textContent='交接入口';handoffLink.classList.remove('aoto-technical-only');header.append(handoffLink);
  const cleanLedgerLink=specsLink.cloneNode();cleanLedgerLink.href='/visual-editor/ui-manager-ledger-clean.html';cleanLedgerLink.textContent='持续台账';cleanLedgerLink.classList.remove('aoto-technical-only');header.append(cleanLedgerLink);
  const materialsWorkbenchLink=specsLink.cloneNode();materialsWorkbenchLink.href='/visual-editor/materials-workbench.html';materialsWorkbenchLink.textContent='资料主链';materialsWorkbenchLink.classList.remove('aoto-technical-only');header.append(materialsWorkbenchLink);
  const materialsSpecCleanLink=specsLink.cloneNode();materialsSpecCleanLink.href='/visual-editor/materials-phase1-executable-spec-clean.html';materialsSpecCleanLink.textContent='P1规范';materialsSpecCleanLink.classList.remove('aoto-technical-only');header.append(materialsSpecCleanLink);
  const ledgerLink=specsLink.cloneNode();ledgerLink.href='/visual-editor/ledger.html';ledgerLink.textContent='持续台账';header.append(ledgerLink);
  const designSystemLink=specsLink.cloneNode();designSystemLink.href='/visual-editor/design-system.html';designSystemLink.textContent='设计系统';header.append(designSystemLink);
  const coverageLink=specsLink.cloneNode();coverageLink.href='/visual-editor/editability.html';coverageLink.textContent='可编辑覆盖';header.append(coverageLink);
  const componentCoverageLink=specsLink.cloneNode();componentCoverageLink.href='/visual-editor/component-coverage.html';componentCoverageLink.textContent='组件字段';header.append(componentCoverageLink);
  const technicalToggle=document.createElement('button');technicalToggle.type='button';technicalToggle.id='aoto-technical-toggle';technicalToggle.textContent='技术信息';technicalToggle.setAttribute('aria-pressed','false');technicalToggle.title='显示路由、Selector、Renderer 和审计标注';header.append(technicalToggle);
  technicalToggle.addEventListener('click',()=>{const active=document.body.toggleAttribute('data-aoto-technical');technicalToggle.setAttribute('aria-pressed',String(active));technicalToggle.classList.toggle('active',active);technicalToggle.textContent=active?'隐藏技术信息':'技术信息';});
  ['pageContract','sourceHint','componentRootId','relativeSelector','selector','className'].forEach(id=>document.getElementById(id)?.closest('.field')?.classList.add('aoto-technical-only'));
  document.getElementById('engine')?.classList.add('aoto-technical-only');
  const usageHeading=[...document.querySelectorAll('.side h3')].find(node=>node.textContent.trim()==='使用');
  usageHeading?.classList.add('aoto-technical-only');usageHeading?.nextElementSibling?.classList.add('aoto-technical-only');
  const cleanBusinessLabels=()=>{document.querySelectorAll('.page').forEach(button=>{const textNode=[...button.childNodes].find(node=>node.nodeType===Node.TEXT_NODE);if(textNode){const clean=textNode.nodeValue.replace(/\s*·\s*\/admin(?:\/.*)?$/,'').trim();if(clean!==textNode.nodeValue)textNode.nodeValue=clean}});document.querySelectorAll('.frame-head b').forEach(label=>{const clean=label.textContent.replace(/\s*·\s*\/admin(?:\/.*)?$/,'').trim();if(clean!==label.textContent)label.textContent=clean})};
  new MutationObserver(cleanBusinessLabels).observe(document.getElementById('pages'),{childList:true,subtree:true});new MutationObserver(cleanBusinessLabels).observe(document.getElementById('canvas'),{childList:true,subtree:true});cleanBusinessLabels();
  const conciseStyle=document.createElement('style');conciseStyle.textContent=`body:not([data-aoto-technical]) .aoto-technical-only,body:not([data-aoto-technical]) .aoto-technical-inline,body:not([data-aoto-technical]) .frame-logic,body:not([data-aoto-technical]) .page small,body:not([data-aoto-technical]) .frame-head>span,body:not([data-aoto-technical]) .frame-head>.pill{display:none!important}body:not([data-aoto-technical]) .frame-head{height:42px;padding:0 14px}body:not([data-aoto-technical]) .frame-head b{font-size:14px}body:not([data-aoto-technical]) .page{padding:10px!important}#aoto-technical-toggle{margin-left:auto;white-space:nowrap}body[data-aoto-technical] #aoto-technical-toggle{margin-left:0}`;document.head.append(conciseStyle);
  const mobilePanelSwitch=document.createElement('nav');mobilePanelSwitch.className='mobile-panel-switch';mobilePanelSwitch.setAttribute('aria-label','移动编辑器面板');mobilePanelSwitch.innerHTML='<button type="button" data-mobile-panel="map">页面</button><button type="button" data-mobile-panel="canvas" class="active">画布</button><button type="button" data-mobile-panel="inspector">属性</button>';document.body.append(mobilePanelSwitch);document.body.dataset.mobilePanel='canvas';mobilePanelSwitch.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{document.body.dataset.mobilePanel=button.dataset.mobilePanel;mobilePanelSwitch.querySelectorAll('button').forEach(item=>item.classList.toggle('active',item===button));if(button.dataset.mobilePanel==='inspector')setTimeout(()=>{const right=document.querySelector('.right');if(right&&componentContractPanel)right.scrollTop=Math.max(0,componentContractPanel.offsetTop-10);},0);}));
  const inspector=document.getElementById('inspector');
  const changeScopeField=document.createElement('div');changeScopeField.className='field';changeScopeField.innerHTML='<label for="changeScope">修改范围</label><select id="changeScope"><option value="instance">仅当前页面</option><option value="component">统一组件 · 所有引用页面</option><option value="master">后台母版 · 所有继承页面</option></select><small id="changeScopeHint">默认只修改当前路由实例；扩大范围的变更必须人工复核。</small>';
  inspector?.prepend(changeScopeField);
  const scopeStyle=document.createElement('style');scopeStyle.textContent='#changeScope{width:100%;padding:8px;border:1px solid #4a4e5d;border-radius:7px;background:#101116;color:#eee}#changeScopeHint{display:block;margin-top:5px;color:#ffbf73;line-height:1.35}';document.head.append(scopeStyle);
  let targetWindow = null;
  const toolset = document.createElement('div');
  toolset.id = 'aoto-figma-tools';
  toolset.style.cssText = 'display:flex;gap:4px;align-items:center;padding-left:8px;border-left:1px solid #3b3e4a;max-width:calc(100vw - 620px);overflow-x:auto;scrollbar-width:thin';
  const actions = [
    ['drag-mode','拖拽'],['edit-text','改文字'],['add-text','加文字'],['add-button','加按钮'],['add-container','加容器'],['add-image','加图片'],['duplicate','复制'],['delete','删除'],
    ['align-left','左齐'],['align-center','中齐'],['align-right','右齐'],
    ['align-top','顶齐'],['align-middle','垂中'],['align-bottom','底齐'],
    ['distribute-horizontal','横分布'],['distribute-vertical','纵分布'],['bring-front','置顶'],['send-back','置底']
  ];
  toolset.innerHTML = actions.map(([id,label]) => `<button type="button" data-canvas-command="${id}" title="${label}">${label}</button>`).join('') + '<span id="aoto-selection-count" style="min-width:48px;color:#a89fff;font-size:12px">0 个</span>';
  const componentNames=['AdminPage','PageHeader','SearchBar','FilterBar','DataTable','StatusTag','Thumbnail','DetailDrawer','FormSection','FilePreview','RelationSelector','Pagination','EmptyState','StickyActionBar'];
  const componentPicker=document.createElement('select');componentPicker.id='aoto-component-picker';componentPicker.title='统一后台组件';componentPicker.style.cssText='flex:0 0 auto;min-width:132px;background:#242630;color:#f2f3f8;border:1px solid #464a59;border-radius:8px;padding:7px';componentPicker.innerHTML=componentNames.map(name=>`<option value="${name}">${name}</option>`).join('');
  componentPicker.hidden=true;
  const addComponentButton=document.createElement('button');addComponentButton.type='button';addComponentButton.id='aoto-add-component';addComponentButton.textContent='添加组件';addComponentButton.style.flex='0 0 auto';
  toolset.prepend(addComponentButton);toolset.prepend(componentPicker);
  toolset.querySelectorAll('button').forEach(button=>button.style.flex='0 0 auto');
  header.insertBefore(toolset, header.querySelector('.zoom'));
  const historyTools=document.createElement('div');historyTools.id='aoto-history-tools';historyTools.style.cssText='display:flex;gap:4px;flex:0 0 auto';historyTools.innerHTML='<button type="button" data-canvas-command="undo" title="撤销 Ctrl/Cmd+Z" disabled>↶ 撤销</button><button type="button" data-canvas-command="redo" title="重做 Ctrl/Cmd+Shift+Z" disabled>↷ 重做</button>';header.insertBefore(historyTools,toolset);
  const sendCommand=command=>{if(targetWindow)targetWindow.postMessage({type:'aoto-command',command},'*');};
  toolset.addEventListener('click', event => {
    const command = event.target.closest('[data-canvas-command]')?.dataset.canvasCommand;
    if (!command) return;sendCommand(command);
  });
  historyTools.addEventListener('click',event=>{const command=event.target.closest('[data-canvas-command]')?.dataset.canvasCommand;if(command)sendCommand(command);});
  addEventListener('keydown',event=>{if(!(event.ctrlKey||event.metaKey)||event.key.toLowerCase()!=='z'||event.target.closest('input,textarea,select,[contenteditable="true"]'))return;event.preventDefault();sendCommand(event.shiftKey?'redo':'undo');});
  const componentPreview = {
    AdminPage:'<div class="pv-page"><i></i><main><b></b><span></span><span></span></main></div>',
    PageHeader:'<div class="pv-header"><div><b></b><span></span></div><i class="pv-btn">新增</i></div>',
    SearchBar:'<div class="pv-search">⌕　搜索名称、编号或关键词</div>',
    FilterBar:'<div class="pv-filter"><span>全部状态⌄</span><span>业务归属⌄</span><i class="pv-btn">筛选</i></div>',
    DataTable:'<div class="pv-table"><b></b><b></b><b></b><i></i><i></i><i></i><i></i><i></i><i></i></div>',
    StatusTag:'<div class="pv-tags"><span>已发布</span><span>审核中</span><span>已驳回</span></div>',
    Thumbnail:'<div class="pv-thumb"><i>▧</i><span><b></b><small></small></span></div>',
    DetailDrawer:'<div class="pv-drawer"><i></i><section><b></b><span></span><span></span><i class="pv-btn">关闭</i></section></div>',
    FormSection:'<div class="pv-form"><b></b><label></label><i class="pv-input"></i><label></label><i class="pv-input"></i></div>',
    FilePreview:'<div class="pv-file"><i>PDF</i><span><b></b><small></small></span><i class="pv-btn">预览</i></div>',
    RelationSelector:'<div class="pv-relation"><span>已选 2 项</span><i class="pv-btn">选择关联</i></div>',
    Pagination:'<div class="pv-pages"><i>‹</i><b>1</b><i>2</i><i>3</i><i>›</i></div>',
    EmptyState:'<div class="pv-empty"><i>◇</i><b>暂无数据</b><small>调整筛选条件后重试</small></div>',
    StickyActionBar:'<div class="pv-actions"><span>尚有未保存修改</span><i class="pv-btn pv-btn-muted">取消</i><i class="pv-btn">保存</i></div>'
  };
  const componentPalette=document.createElement('section');
  componentPalette.id='aoto-component-palette';componentPalette.hidden=true;componentPalette.setAttribute('aria-label','AOTO337 组件库');
  componentPalette.innerHTML=`<header><div><b>AOTO337 组件库</b><small>点击实际外观添加批准组件</small></div><button type="button" data-close-palette aria-label="关闭组件库">×</button></header><div class="component-preview-grid">${componentNames.map(name=>`<button type="button" class="component-preview-card" data-component="${name}" draggable="true"><span class="component-preview-stage">${componentPreview[name]}</span><strong>${name}</strong><small>点击添加</small></button>`).join('')}</div>`;
  document.body.append(componentPalette);
  const paletteStyle=document.createElement('style');paletteStyle.textContent=`#aoto-component-palette{position:fixed;z-index:80;top:64px;left:270px;width:min(760px,calc(100vw - 290px));max-height:calc(100vh - 78px);padding:12px;border:1px solid #484c5a;border-radius:12px;background:#181a21;box-shadow:0 20px 70px #000b;overflow:auto}#aoto-component-palette>header{position:sticky;z-index:2;top:-12px;display:flex;align-items:center;justify-content:space-between;margin:-12px -12px 10px;padding:12px;background:#181a21;border-bottom:1px solid #30333e}#aoto-component-palette header div{display:grid;gap:2px}#aoto-component-palette header small{color:#989dad}.component-preview-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.component-preview-card{display:block;width:100%;min-width:0;padding:8px!important;border:1px solid #353946!important;background:#22252d!important;text-align:left!important}.component-preview-card:hover{border-color:#7c70f0!important;background:#292c36!important}.component-preview-card strong,.component-preview-card>small{display:block;margin-top:6px}.component-preview-card>small{color:#8e93a4}.component-preview-stage{height:92px;display:grid;place-items:center;padding:9px;border-radius:7px;background:#f5f7fa;color:#243041;overflow:hidden}.pv-btn{display:inline-grid;place-items:center;padding:4px 7px;border-radius:4px;background:#3157d5;color:white;font-size:9px;font-style:normal;white-space:nowrap}.pv-btn-muted{background:#e2e6ed;color:#3c4655}.pv-page{width:100%;height:100%;display:grid;grid-template-columns:25% 1fr;gap:6px}.pv-page>i{background:#18253b}.pv-page main{display:grid;gap:5px}.pv-page b,.pv-page span,.pv-header b,.pv-header span{display:block;background:#d9dee8}.pv-page b{height:15px}.pv-header{width:100%;display:flex;align-items:center;justify-content:space-between}.pv-header div{display:grid;gap:5px;width:58%}.pv-header b{height:14px}.pv-header span{height:7px}.pv-search{width:100%;padding:9px;border:1px solid #cbd2de;border-radius:5px;color:#778195;font-size:10px}.pv-filter{display:flex;align-items:center;gap:4px;width:100%}.pv-filter span{flex:1;padding:6px;border:1px solid #ccd3df;border-radius:4px;font-size:8px}.pv-table{width:100%;display:grid;grid-template-columns:1.6fr 1fr 1fr;gap:2px}.pv-table>*{height:9px;background:#dbe0e8}.pv-table b{background:#26354c}.pv-tags{display:flex;gap:4px}.pv-tags span{padding:4px 6px;border-radius:99px;background:#d8f5e5;color:#157347;font-size:8px}.pv-tags span:nth-child(2){background:#fff0c9;color:#8c5d00}.pv-tags span:nth-child(3){background:#ffe0dd;color:#a3322b}.pv-thumb,.pv-file{display:flex;align-items:center;gap:7px;width:100%}.pv-thumb>i,.pv-file>i{display:grid;place-items:center;width:42px;height:42px;border-radius:5px;background:#dde5f2;color:#3157d5;font-size:9px}.pv-thumb span,.pv-file span{flex:1;display:grid;gap:5px}.pv-thumb b,.pv-thumb small,.pv-file b,.pv-file small{height:7px;background:#cdd4df}.pv-thumb small,.pv-file small{width:65%}.pv-drawer{width:100%;height:100%;display:grid;grid-template-columns:1fr 58%;background:#d9dee7}.pv-drawer section{display:grid;gap:5px;padding:7px;background:#fff;box-shadow:-3px 0 9px #0002}.pv-drawer b,.pv-drawer span{background:#dce1e9}.pv-form{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:3px}.pv-form b{grid-column:1/-1;height:8px;background:#27364e}.pv-form label{height:5px;background:#c7cfda}.pv-input{display:block;height:17px;border:1px solid #c9d0da;background:#fff}.pv-relation,.pv-actions{width:100%;display:flex;align-items:center;justify-content:space-between;gap:4px}.pv-relation span,.pv-actions span{font-size:8px}.pv-pages{display:flex;gap:4px}.pv-pages>*{padding:3px 6px;border:1px solid #cbd2dc;border-radius:3px;font-size:8px;font-style:normal}.pv-pages b{background:#3157d5;color:white}.pv-empty{display:grid;place-items:center;gap:3px}.pv-empty i{font-size:22px;color:#8a94a5}.pv-empty small{font-size:8px;color:#7d8798}@media(max-width:700px){#aoto-component-palette{left:8px;right:8px;top:62px;width:auto}.component-preview-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}`;document.head.append(paletteStyle);
  const addApprovedComponent=name=>{componentPicker.value=name;if(targetWindow)targetWindow.postMessage({type:'aoto-command',command:'add-component',component:name},'*');componentPalette.hidden=true;};
  addComponentButton.addEventListener('click',()=>{componentPalette.hidden=!componentPalette.hidden;});
  componentPalette.addEventListener('click',event=>{if(event.target.closest('[data-close-palette]')){componentPalette.hidden=true;return;}const card=event.target.closest('[data-component]');if(card)addApprovedComponent(card.dataset.component);});
  componentPalette.addEventListener('dragstart',event=>{const card=event.target.closest('[data-component]');if(card)event.dataTransfer?.setData('text/aoto-component',card.dataset.component);});

  const layerPanel = document.createElement('section');
  layerPanel.id = 'aoto-layer-panel';
  layerPanel.innerHTML = '<h3>图层</h3><div id="aoto-layer-empty" class="empty">框选或 Shift 点击多个元素</div><div id="aoto-layer-current"></div><p class="hint">Shift/框选多选；工具栏可对齐、分布、调整层级和撤销。</p>';
  left.append(layerPanel);
  const codeMapPanel=document.createElement('section');codeMapPanel.id='aoto-code-map';codeMapPanel.innerHTML='<h3>代码映射</h3><div class="empty">保存本地变更单后显示目标 renderer、组件调用和复核原因。</div>';
  codeMapPanel.classList.add('aoto-technical-only');
  const saveButton=document.getElementById('save');saveButton?.before(codeMapPanel);
  const refreshCodeMap=async()=>{
    const plan=await fetch('/visual-editor/api/plan',{cache:'no-store'}).then(response=>response.json());
    const blueprintItems=(plan.items||[]).filter(item=>item.resolution?.insertedComponent||String(item.operation||'').includes('structure.insert-component'));
    codeMapPanel.innerHTML='<h3>代码映射</h3>'+(blueprintItems.length?blueprintItems.map(item=>`<div style="padding:9px;margin:6px 0;border:1px solid #3b3e4a;border-radius:8px;background:#22242c;font-size:12px"><b>${escape(item.resolution.insertedComponent||'组件')}</b><br><span>${escape(item.resolution.insertedInvocation||'待登记调用')}</span><br><span>${escape(item.target||item.resolution.renderer||'')}</span><br><small style="color:#ffbf73">${escape(item.resolution.state)} · 必须人工复核数据、权限和响应式 props</small></div>`).join(''):'<div class="empty">当前没有组件蓝图代码映射。</div>');
  };
  saveButton?.addEventListener('click',()=>setTimeout(()=>refreshCodeMap().catch(()=>{}),500));
  const escape = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const componentContractPanel=document.createElement('section');componentContractPanel.id='aoto-component-contract';componentContractPanel.innerHTML='<h3>组件属性</h3><div class="empty">选择批准组件后显示可编辑属性、Variants 与 Slots。</div>';codeMapPanel.before(componentContractPanel);
  let designSystemComponents={},propertyControls={},selectedComponent='',selectedComponentData={};
  const controlLabels={direct:'直接可改',slot:'插槽替换',logic:'逻辑控制',missing:'尚未实现'};
  const controlColors={direct:'#8fddb0',slot:'#c8c3ff',logic:'#a9d2ff',missing:'#ffc9a0'};
  const renderComponentContract=(name,data=selectedComponentData)=>{
    selectedComponent=name||'';selectedComponentData=data||{};
    const item=designSystemComponents[selectedComponent];const controls=propertyControls[selectedComponent]||{};const current=selectedComponentData.componentProperties||{};
    const propertyRows=item?Object.entries(item.properties||{}).map(([property,type])=>{const control=controls[property]||'missing';return `<span style="display:inline-flex;margin:2px;padding:3px 6px;border-radius:999px;background:#303447;color:${controlColors[control]}">${escape(property)} · ${escape(type)} · ${controlLabels[control]}</span>`}).join(''):'';
    const directEditors=item?Object.entries(item.properties||{}).filter(([property])=>controls[property]==='direct'&&Object.prototype.hasOwnProperty.call(current,property)).map(([property,type])=>{
      const value=current[property];const variants=item.variants?.[property];
      if(type==='boolean')return `<label class="aoto-component-field is-boolean"><span>${escape(property)}</span><input type="checkbox" data-component-property="${escape(property)}" data-property-type="boolean"${value?' checked':''}></label>`;
      if(type==='variant'&&variants)return `<label class="aoto-component-field"><span>${escape(property)}</span><select data-component-property="${escape(property)}" data-property-type="variant">${variants.map(option=>`<option value="${escape(option)}"${option===value?' selected':''}>${escape(option)}</option>`).join('')}</select></label>`;
      return `<label class="aoto-component-field"><span>${escape(property)}</span><input value="${escape(value)}" data-component-property="${escape(property)}" data-property-type="text"></label>`;
    }).join(''):'';
    const variantRows=item?Object.entries(item.variants||{}).map(([property,values])=>`<div><b>${escape(property)}</b><br><small>${escape(values.join(' / '))}</small></div>`).join(''):'';
    componentContractPanel.innerHTML='<h3>组件属性</h3>'+(item?`<div style="padding:9px;border:1px solid #3b3e4a;border-radius:8px;background:#22242c;font-size:12px"><b style="font-size:14px">${escape(selectedComponent)}</b> · ${escape(item.templateRole)}<div style="margin:7px 0">${propertyRows}</div>${directEditors?`<div class="aoto-component-editor"><b>直接调整</b>${directEditors}</div>`:'<div class="empty" style="margin-top:8px">当前实例没有可直接调整的属性。</div>'}${variantRows}<div style="margin-top:7px;color:#8fddb0"><b>Slots</b> ${escape(item.slots?.join(' / ')||'无')}</div><div style="margin-top:7px;color:#ffbf73">属性修改即时预览，并进入同一撤销和代码变更队列。</div></div>`:selectedComponent?`<div style="padding:9px;border:1px solid #f97066;border-radius:8px;color:#ffb4ab">${escape(selectedComponent)} 未登记为批准组件，不能生成自动代码修改。</div>`:'<div class="empty">请选择最近的稳定组件根节点。</div>');
    componentContractPanel.querySelectorAll('[data-component-property]').forEach(control=>{const send=()=>{const value=control.dataset.propertyType==='boolean'?control.checked:control.value;const destination=state.selected?.frameWindow||targetWindow;destination?.postMessage({type:'aoto-component-property',property:control.dataset.componentProperty,value},'*');};control.addEventListener(control.dataset.propertyType==='text'?'input':'change',send);});
  };
  const componentEditorStyle=document.createElement('style');componentEditorStyle.textContent='.aoto-component-editor{display:grid;gap:7px;margin:10px 0;padding:9px;border:1px solid #3f4352;border-radius:8px;background:#191b22}.aoto-component-field{display:grid;gap:4px}.aoto-component-field>span{color:#aeb3c3}.aoto-component-field input,.aoto-component-field select{width:100%;min-height:36px;padding:7px 8px;border:1px solid #4a4e5d;border-radius:7px;background:#101116;color:#f2f3f8}.aoto-component-field.is-boolean{grid-template-columns:1fr auto;align-items:center}.aoto-component-field.is-boolean input{width:18px;min-height:18px}';document.head.append(componentEditorStyle);
  fetch('/visual-editor/legacy-admin-design-system.v1.json',{cache:'no-store'}).then(response=>response.json()).then(data=>{designSystemComponents=data.components||{};renderComponentContract(selectedComponent)}).catch(()=>{componentContractPanel.innerHTML='<h3>组件属性</h3><div class="empty">设计系统清单读取失败。</div>'});
  const actionContractPanel=document.createElement('section');actionContractPanel.id='aoto-action-contract';actionContractPanel.innerHTML='<h3>动作契约</h3><div class="empty">选择保存、审核、发布等动作查看代码与权限映射。</div>';codeMapPanel.before(actionContractPanel);
  actionContractPanel.classList.add('aoto-technical-only');
  let actionContracts={},selectedActionContract='';
  const renderActionContract=id=>{selectedActionContract=id;const item=actionContracts[id];actionContractPanel.innerHTML='<h3>动作契约</h3>'+(item?`<div style="padding:9px;border:1px solid #3b3e4a;border-radius:8px;background:#22242c;font-size:12px"><b>${escape(item.label)}</b><br><span>${escape(item.method)} ${escape(item.route)}</span><br><span>${escape(item.handler)} · ${escape(item.component)}</span><br><span>${escape(item.capability)} · ${escape(item.roleGate)}</span><br><small style="color:#8fddb0">${escape(item.authority)}</small></div>`:id?'<div class="empty">动作契约正在加载…</div>':'<div class="empty">该元素未绑定业务动作。</div>');};
  fetch('/visual-editor/source-contracts.json',{cache:'no-store'}).then(response=>response.json()).then(data=>{actionContracts=data.actionContracts||{};propertyControls=data.propertyControls||{};renderActionContract(selectedActionContract);renderComponentContract(selectedComponent)}).catch(()=>{});
  const logicStyle = document.createElement('style');
  logicStyle.textContent = '.frame-logic{display:grid;grid-template-columns:1.2fr 1fr 2fr 1.4fr;gap:8px;padding:9px 12px;background:#1d1f27;border-top:1px solid #343744;border-bottom:1px solid #343744;color:#b8bccb;font-size:11px}.frame-logic b{display:block;color:#858a9d;font-size:10px;text-transform:uppercase;margin-bottom:2px}.frame-logic span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.frame-logic .danger{color:#ffb3a9}.frame-logic .good{color:#8fddb0}';
  document.head.append(logicStyle);
  const actionsFor = page => {
    const route=page.templateRoute, pattern=page.sourceContract;
    if(page.id==='public-product-archive')return 'M 系列历史说明 → 返回产品库或案例库';
    if(page.loadPolicy==='metadata-only')return '查看契约，不加载敏感数据';
    if(/review|workflow/.test(route))return '查看 → 审核/退回 → 状态回写';
    if(/\/new$|edit|form/.test(route+' '+pattern))return '填写 → 保存草稿 → 提交/发布';
    if(/assets|upload/.test(route))return '上传/筛选 → 预览 → 选择/归档';
    if(/analytics|audit|governance/.test(route))return '筛选 → 查看指标/问题 → 导出或治理';
    if(/login/.test(route))return '登录 → 权限校验 → 返回原入口';
    if(/:id|detail|preview|evidence|versions|relations/.test(route+' '+pattern))return '查看详情 → 返回列表/进入编辑';
    return '搜索/筛选 → 查看 → 新增或进入详情';
  };
  const decorateFrames = async () => {
    const manifest=await fetch('/visual-editor/page-manifest.json',{cache:'no-store'}).then(response=>response.json());
    const byId=new Map(manifest.pages.map(page=>[page.id,page]));
    const decorate=()=>document.querySelectorAll('.frame').forEach(frame=>{
      if(frame.querySelector('.frame-logic'))return;
      const page=byId.get(frame.dataset.id);if(!page)return;
      const logic=document.createElement('div');logic.className='frame-logic';
      logic.innerHTML=`<div><b>入口 / 角色</b><span title="${escape(page.templateRoute)}">${escape(page.templateRoute)}</span><span>${escape(page.capability||manifest.families.find(f=>f.id===page.family)?.role||'')}</span></div><div><b>页面状态</b><span class="${page.state==='active'?'good':'danger'}">${escape(page.priority||'')} · ${escape(page.state||'')}</span><span>${escape(page.sourceContract||'')}</span></div><div><b>数据权威源</b><span title="${escape(page.authority||'')}">${escape(page.authority||manifest.families.find(f=>f.id===page.family)?.authority||'')}</span><span>本地独立预览 · 不写生产</span></div><div><b>主要动作 / 问题</b><span title="${escape(actionsFor(page))}">${escape(actionsFor(page))}</span><span class="${page.issues?.length?'danger':''}">${escape(page.issues?.join(' / ')||'无登记问题')}</span></div>`;
      frame.querySelector('.frame-head')?.after(logic);
      const pageButton=document.querySelector(`.page[data-id="${CSS.escape(page.id)}"]`);if(pageButton)pageButton.title=page.id==='public-product-archive'?actionsFor(page):`${page.templateRoute}\n${actionsFor(page)}\n${page.authority||''}`;
    });
    decorate();
    new MutationObserver(decorate).observe(document.getElementById('canvas'),{childList:true});
  };
  decorateFrames().catch(()=>{});
  addEventListener('message', event => {
    if (event.data?.type === 'aoto-select') {
      targetWindow = event.source;
      renderComponentContract(event.data.component || '',event.data);
      renderActionContract(event.data.actionContract || '');
      document.getElementById('aoto-layer-empty').hidden = true;
      document.getElementById('aoto-layer-current').innerHTML = `<div style="padding:8px;border:1px solid #383b48;border-radius:7px;background:#22242c;font-size:12px"><b>${escape(event.data.component || event.data.tag)}</b><span class="aoto-technical-inline"><br>${escape(event.data.componentRootId || '局部元素')}<br><small>${escape(event.data.relativeSelector || event.data.selector)}</small></span></div>`;
    }
    if (event.data?.type === 'aoto-selection-count') {
      targetWindow = event.source;
      document.getElementById('aoto-selection-count').textContent = `${event.data.count} 个`;
    }
    if (event.data?.type === 'aoto-history-state') {
      document.querySelector('[data-canvas-command="undo"]').disabled = !event.data.undo;
      document.querySelector('[data-canvas-command="redo"]').disabled = !event.data.redo;
    }
    if (event.data?.type === 'aoto-tool-state') {
      document.querySelectorAll('[data-canvas-command]').forEach(button=>button.classList.toggle('active',button.dataset.canvasCommand===`${event.data.tool}-mode`));
    }
  });
})();

let aoto18BeforeFrameAppend = null;
const aoto18RegisterBeforeFrameAppend = callback => {
  if (aoto18BeforeFrameAppend === null && typeof callback === 'function') aoto18BeforeFrameAppend = callback;
};
// Business-facing canvas scopes. Prototype states belong to their real module;
// they are not exposed as a standalone information-architecture section.
(() => {
  const requestedParams = new URLSearchParams(location.search);
  const requestedScope = requestedParams.get('scope');
  const requestedStates = requestedParams.get('states');
  const requestedPage = requestedParams.get('page');
  const requestedFamily = requestedParams.get('family');
  state.viewScope = ['single','group','all'].includes(requestedScope) ? requestedScope : (state.viewScope || 'single');
  state.showAcceptanceStates = requestedStates === '1';
  const effectiveFamily = page => page.family === 'prototype'
    ? page.id.startsWith('materials-prototype-') ? 'materials'
      : page.id.startsWith('review-prototype-') ? 'review'
        : page.id.startsWith('dam-prototype-') ? 'dam'
          : page.id.startsWith('case-prototype-') ? 'cases'
            : page.id.startsWith('product-prototype-') ? 'products'
              : page.id.startsWith('analytics-prototype-') ? 'analytics'
                : null
    : page.family;
  const activePage = () => {
    const pages=state.manifest?.pages||[];
    const explicit=pages.find(page=>page.id===(state.activePageId||requestedPage));
    if(explicit)return explicit;
    if(requestedFamily)return pages.find(page=>page.family!=='prototype'&&effectiveFamily(page)===requestedFamily);
    return pages.find(page=>page.id==='materials-list')||pages[0];
  };
  const syncCanvasUrl = page => {
    const url=new URL(location.href);const selected=page||activePage();
    if(selected){url.searchParams.set('page',selected.id);url.searchParams.set('family',effectiveFamily(selected));}
    url.searchParams.set('scope',state.viewScope);history.replaceState(null,'',url);
  };
  const visiblePages = () => {
    const pages = state.manifest?.pages || [];
    const active = activePage() || pages[0];
    if (state.viewScope === 'single') return active ? [active] : [];
    const connectedPages = pages.filter(page => page.family !== 'prototype');
    if (state.viewScope === 'all') return connectedPages;
    const family = effectiveFamily(active);
    const groupOf=p=>p.id.startsWith('public-')?'public':effectiveFamily(p);
    return connectedPages.filter(page=>groupOf(page)===groupOf(active));
  };
  const gridPosition = index => ({ x:(index % 3) * (state.width+100), y:Math.floor(index / 3) * 930 });
  const labels = {
    entry:'工作台与系统', materials:'内容管理 · 资料', review:'内容管理 · 审核', dam:'内容管理 · DAM',
    cases:'内容管理 · 案例', products:'内容管理 · 产品', analytics:'数据分析', pages:'页面与展会',
    requests:'业务申请', people:'人员与权限', public:'前台入口'
  };
  const routeBusinessLabels = {
    '/admin/workflows':'工作流程',
    '/admin/workflows/:id':'流程详情',
    '/admin/documents/review':'资料审核队列',
    '/admin/documents/review/:id':'资料审核详情',
    '/admin/documents/review/:id/decision':'审核决定',
    '/admin/real-review':'实际审核队列',
    '/admin/real-review/:id':'实际审核详情',
    '/admin/review':'审核工作台',
    '/admin/assets':'素材库',
    '/admin/assets/new':'新增素材',
    '/admin/upload':'上传资料',
    '/admin/documents/dashboard':'资料统计',
    '/admin/documents':'兼容资料列表',
    '/admin/documents/:id':'兼容资料详情',
    '/admin/documents/my-records':'我的资料',
    '/admin/documents/my/:id':'我的资料编辑',
    '/admin/profile':'我的资料（兼容入口）',
    '/admin/documents/upload':'上传资料（兼容入口）'
  };
  const businessName = page => page.id.startsWith('materials-prototype-')
    ? `资料总表 · ${page.name.split('·').pop().trim()}`
    : page.id.startsWith('review-prototype-')
      ? `协作审核 · ${page.name.split('·').pop().trim()}`
      : page.id.startsWith('dam-prototype-')
        ? `DAM 资产库 · ${page.name.split('·').pop().trim()}`
        : page.id.startsWith('case-prototype-')
          ? `案例管理 · ${page.name.split('·').pop().trim()}`
          : page.id.startsWith('product-prototype-')
            ? `产品管理 · ${page.name.split('·').pop().trim()}`
            : page.id.startsWith('analytics-prototype-')
              ? `数据分析 · ${page.name.split('·').pop().trim()}`
              : page.name.replace(/\s*·\s*\/admin(?:\/.*)?$/,'').trim();
  const pageBadge = page => page.family === 'prototype' ? '验收态' : (page.priority || page.state || '页面');
  const technicalRoute = page => page.templateRoute || page.route || '';
  const damSection = page => page.id.startsWith('dam-prototype-') || page.templateRoute === '/admin/assets' || page.templateRoute === '/admin/assets/new'
    ? '资产库'
    : page.templateRoute === '/admin/upload'
      ? '资料提交'
      : page.templateRoute === '/admin/documents/my-records' || page.templateRoute === '/admin/documents/my/:id'
        ? '我的上传'
        : page.templateRoute === '/admin/documents/upload' || page.templateRoute === '/admin/profile'
          ? '兼容入口'
          : '兼容记录';
  const productSection = page => page.id.startsWith('product-prototype-')
    ? /-(edit|relations)$/.test(page.id) ? '编辑与关系' : /-versions$/.test(page.id) ? '分类与版本' : /-evidence$/.test(page.id) ? '产品证据' : '产品主数据'
    : page.templateRoute === '/admin/products' || page.templateRoute === '/admin/products/:id'
    ? '产品主数据'
    : page.templateRoute === '/admin/products/:id/edit' || page.templateRoute === '/admin/products/:id/relations'
      ? '编辑与关系'
      : page.templateRoute === '/admin/products/categories' || page.templateRoute === '/admin/products/versions' || page.templateRoute === '/admin/products/:id/versions'
        ? '分类与版本'
        : page.templateRoute === '/admin/products/:id/evidence'
          ? '产品证据'
          : '兼容入口';

  const style = document.createElement('style');
  style.textContent = `.view-switch{display:grid;grid-template-columns:repeat(3,1fr);width:100%;margin:0 0 6px;padding:3px;border:1px solid #363945;border-radius:9px;background:#111218}.view-switch button{min-width:0;padding:6px 4px;border:0;background:transparent;white-space:nowrap}.view-switch button.active{background:#6558e8}.prototype-page small{color:#8d82ff}.page-subgroup-title{display:flex;align-items:center;gap:7px;margin:9px 3px 3px;color:#9fa5b8;font-size:11px;font-weight:800;letter-spacing:.06em}.page-subgroup-title:after{content:'';height:1px;flex:1;background:#343744}.frame-preview-placeholder{height:820px;display:grid;place-content:center;gap:8px;padding:24px;background:linear-gradient(135deg,#f7f8fb,#edf1f7);color:#475467;text-align:center}.frame-preview-placeholder b{font-size:18px;color:#182132}.frame-preview-placeholder small{word-break:break-all}.frame-preview-placeholder.loaded{display:none}.mobile-panel-switch{display:none}@media(max-width:900px){.top .hint{display:none}}@media(max-width:700px){html,body{width:100%;max-width:100%;overflow:hidden}.top{width:100vw;max-width:100%;padding:0 10px;overflow-x:auto;overflow-y:hidden}.top>*{flex:0 0 auto}.shell{width:100vw;max-width:100%;grid-template-columns:1fr;padding-bottom:52px}.side{padding:10px}.canvas-wrap{min-width:0}.view-switch{grid-template-columns:1fr}.view-switch button{min-height:34px}.family-group summary{padding-left:7px;padding-right:7px}.mobile-panel-switch{position:fixed;z-index:50;left:0;right:0;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:6px;background:#181920;border-top:1px solid #30323d}.mobile-panel-switch button{min-height:40px;border:0;border-radius:8px;background:#292b35;color:#eee}.mobile-panel-switch button.active{background:#6558e8}body[data-mobile-panel="map"] .canvas-wrap,body[data-mobile-panel="map"] .right{display:none}body[data-mobile-panel="canvas"] .shell>.side{display:none}body[data-mobile-panel="canvas"] .canvas-wrap{display:block}body[data-mobile-panel="inspector"] .shell>.side:first-child,body[data-mobile-panel="inspector"] .canvas-wrap{display:none}body[data-mobile-panel="inspector"] .right{display:block;border-left:0;overflow:auto}}`;
  document.head.append(style);
  const navigationStyle = document.createElement('style');
  navigationStyle.textContent = `.acceptance-toggle{width:100%;min-height:36px;margin:0 0 8px;border:1px solid #3b3e4b;border-radius:9px;background:#22242c;color:#c9cbd5;text-align:left;padding:7px 10px;cursor:pointer}.acceptance-toggle span{float:right;color:#8d82ff}.acceptance-toggle.active{border-color:#776af0;background:#2b2850;color:#fff}.acceptance-group{margin:8px 0 2px;padding-top:5px;border-top:1px dashed #3a3d49}`;
  document.head.append(navigationStyle);
  const switcher = document.createElement('div');
  switcher.className = 'view-switch';
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label','画布显示范围');
  switcher.innerHTML = '<button type="button" data-view-scope="single">编辑当前页</button><button type="button" data-view-scope="group">模块总览</button><button type="button" data-view-scope="all">全站总览</button>';
  document.getElementById('pages')?.before(switcher);

  const updateScopeButtons = () => switcher.querySelectorAll('button').forEach(button => button.classList.toggle('active', button.dataset.viewScope === state.viewScope));
  const focusVisiblePage = () => {
    const pages = visiblePages();
    const index = Math.max(0, pages.findIndex(page => page.id === activePage()?.id));
    const at = gridPosition(index);
    $('wrap').scrollLeft = 0;
    $('wrap').scrollTop = 0;
    state.x = 40 - at.x * state.scale;
    state.y = 35 - at.y * state.scale;
    transform();
  };

  renderFrames = function renderScopedFrames() {
    const pages = visiblePages();
    const boundsHeight = Math.max(1200, Math.ceil(pages.length / 3) * 930 + 900);
    canvas.style.height = `${boundsHeight}px`;
    canvas.innerHTML = '<svg class="wires" aria-label="页面跳转连线"></svg>';
    const svg = canvas.querySelector('svg');
    svg.setAttribute('height', boundsHeight);
    const visibleIds = new Set(pages.map(page => page.id));
    pages.forEach((page,index) => page.jumps.filter(id => visibleIds.has(id)).forEach(id => {
      const targetIndex = pages.findIndex(candidate => candidate.id === id);
      if (targetIndex < 0) return;
      const from = gridPosition(index), to = gridPosition(targetIndex);
      svg.insertAdjacentHTML('beforeend', `<path d="M ${from.x+state.width/2} ${from.y+450} C ${from.x+state.width/2} ${to.y+450}, ${to.x+state.width/2} ${from.y+450}, ${to.x+state.width/2} ${to.y+450}"/>`);
    }));
    pages.forEach((page,index) => {
      const at = gridPosition(index);
      const familyId = effectiveFamily(page);
      const family = state.manifest.families.find(item => item.id === familyId);
      const frame = document.createElement('article');
      frame.className = 'frame';
      frame.dataset.id = page.id;
      frame.dataset.contract = page.sourceContract;
      frame.style.left = `${at.x}px`;
      frame.style.top = `${at.y}px`;
      frame.style.width = `${state.width+2}px`;
      const overviewRoutes={'public-product-detail':'public-products.html?boardProduct=qa-figma-product-1','public-search':'public-home.html?view=search&source=all','public-search-result':'public-search-result.html?boardMaterial=qa-figma-material-1'};
      const initialRoute = new URLSearchParams(location.search).get('gemini')==='latest' && page.loadPolicy!=='static-preview' && page.loadPolicy!=='metadata-only'
        ? '/gemini/'+(overviewRoutes[page.id]||page.id+'.html') : page.route;
      const lazyOverview = state.viewScope !== 'single' && page.loadPolicy !== 'metadata-only';
      const body = page.loadPolicy === 'metadata-only'
        ? `<div class="metadata-only"><h2>${businessName(page)}</h2><p>受权限边界保护</p><dl class="aoto-technical-only"><dt>角色</dt><dd>${page.capability||family?.role||''}</dd><dt>权威源</dt><dd>${page.authority||family?.authority||''}</dd><dt>状态</dt><dd>${page.state} · ${page.priority||''}</dd><dt>路由</dt><dd>${technicalRoute(page)}</dd></dl></div>`
        : `${lazyOverview?`<div class="frame-preview-placeholder"><b>${businessName(page)}</b><small class="aoto-technical-inline">${technicalRoute(page)}</small><span class="aoto-technical-inline">本地页面按需加载</span></div>`:''}<iframe loading="lazy" title="${page.name}" ${lazyOverview?`data-src="${initialRoute}"`:`src="${initialRoute}"`} width="${state.width}" height="820"></iframe>`;
      frame.innerHTML = `<div class="frame-head"><b>${businessName(page)}</b><span>${technicalRoute(page)}</span><i class="pill state-${page.state}">${pageBadge(page)}</i><i class="pill">${state.width}</i><span>${family?.role||''}</span></div>${body}`;
      frame.querySelector('iframe')?.addEventListener('load', event => {
        if (!event.currentTarget.hasAttribute('src')) return;
        frame.querySelector('.frame-preview-placeholder')?.classList.add('loaded');
        event.currentTarget.contentWindow?.postMessage({type:'aoto-mode',mode:state.mode},'*');
      });
      if (page.id === 'public-product-archive') {
        try { aoto18BeforeFrameAppend?.(frame.querySelector('iframe'),page); } catch {}
      }
      canvas.append(frame);
    });
    if (state.viewScope !== 'single') {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const iframe = entry.target;
        if (iframe.dataset.src && !iframe.hasAttribute('src')) iframe.src = iframe.dataset.src;
        observer.unobserve(iframe);
      }), {root:$('wrap'),rootMargin:'120px'});
      canvas.querySelectorAll('iframe[data-src]').forEach(iframe => observer.observe(iframe));
    }
    updateScopeButtons();
  };

  renderPages = function renderBusinessNavigation() {
    const selected = activePage() || state.manifest.pages[0];
    const selectedFamily = effectiveFamily(selected);
    const acceptanceCount = state.manifest.pages.filter(page => page.family === 'prototype').length;
    let html = `<div class="page-map-tools"><input id="pageSearch" type="search" placeholder="搜索页面" aria-label="搜索页面"><button id="collapseFamilies" type="button" title="全部折叠">收起</button></div><button id="acceptanceToggle" class="acceptance-toggle aoto-technical-only${state.showAcceptanceStates?' active':''}" type="button" aria-pressed="${state.showAcceptanceStates}">显示验收状态 <span>${acceptanceCount}</span></button>`;
    state.manifest.families.filter(family => family.id !== 'prototype').forEach(family => {
      const allFamilyPages = state.manifest.pages.filter(page => effectiveFamily(page) === family.id);
      const pages = allFamilyPages.filter(page => page.family !== 'prototype');
      const acceptancePages = allFamilyPages.filter(page => page.family === 'prototype');
      if (!pages.length && !acceptancePages.length) return;
      const buttonHtml = page => `<button class="page${page.id===selected.id?' active':''}${page.family==='prototype'?' prototype-page':''}" data-id="${page.id}" data-search="${businessName(page)} ${technicalRoute(page)}"><span class="page-title">${businessName(page)}</span><small class="aoto-technical-inline">${technicalRoute(page)}</small></button>`;
      let familyPages = false && family.id === 'dam'
        ? ['资产库','资料提交','我的上传','兼容记录','兼容入口'].map(section => `<div class="page-subgroup-title">${section}</div>${pages.filter(page => damSection(page)===section).map(buttonHtml).join('')}`).join('')
        : false && family.id === 'products'
          ? ['产品主数据','编辑与关系','分类与版本','产品证据','兼容入口'].map(section => `<div class="page-subgroup-title">${section}</div>${pages.filter(page => productSection(page)===section).map(buttonHtml).join('')}`).join('')
        : pages.map(buttonHtml).join('');
      if (state.showAcceptanceStates && acceptancePages.length) familyPages += `<div class="acceptance-group aoto-technical-only"><div class="page-subgroup-title">验收状态 · 点开单页查看</div>${acceptancePages.map(buttonHtml).join('')}</div>`;
      const visibleCount = pages.length + (state.showAcceptanceStates ? acceptancePages.length : 0);
      html += `<details class="family-group" data-family="${family.id}"${family.id===selectedFamily?' open':''}><summary title="${family.authority}"><span>${labels[family.id]||family.name}</span><em>${visibleCount}</em></summary><div class="family-pages">${familyPages}</div></details>`;
    });
    $('pages').innerHTML = html;
    document.querySelectorAll('.family-group summary').forEach(summary => summary.onclick = () => document.querySelectorAll('.family-group[open]').forEach(group => { if (group !== summary.parentElement) group.open = false; }));
    document.querySelectorAll('.page').forEach(button => button.onclick = () => {
      state.activePageId = button.dataset.id;
      syncCanvasUrl(activePage());
      document.querySelectorAll('.page.active').forEach(node => node.classList.remove('active'));
      button.classList.add('active');
      if (state.viewScope !== 'all') renderFrames();
      focusVisiblePage();
    });
    $('collapseFamilies').onclick = () => document.querySelectorAll('.family-group').forEach(group => group.open=false);
    $('acceptanceToggle').onclick = () => {
      state.showAcceptanceStates = !state.showAcceptanceStates;
      if (!state.showAcceptanceStates && activePage()?.family === 'prototype') {
        const family = effectiveFamily(activePage());
        state.activePageId = state.manifest.pages.find(page => page.family !== 'prototype' && effectiveFamily(page) === family)?.id || state.activePageId;
      }
      const url = new URL(location.href);
      if (state.showAcceptanceStates) url.searchParams.set('states','1'); else url.searchParams.delete('states');
      history.replaceState(null,'',url);
      renderPages();
      renderFrames();
      focusVisiblePage();
    };
    $('pageSearch').oninput = event => {
      const query = event.target.value.trim().toLowerCase();
      document.querySelectorAll('.family-group').forEach(group => {
        let visible = 0;
        group.querySelectorAll('.page').forEach(button => { const match = !query || button.dataset.search.toLowerCase().includes(query); button.hidden=!match; if(match) visible++; });
        group.hidden = visible === 0;
        if(query && visible) group.open = true;
      });
    };
  };

  switcher.querySelectorAll('button').forEach(button => button.onclick = () => {
    state.viewScope = button.dataset.viewScope;
    syncCanvasUrl();
    renderFrames();
    focusVisiblePage();
  });
  updateScopeButtons();
  if (state.manifest) {
    renderPages();
    renderFrames();
    focusVisiblePage();
  }
})();
