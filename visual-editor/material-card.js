/* AOTO Glass: one source for card, cover and actions. Input is the host page's
   current display projection only. No service access, URLs or entitlement lookup. */
(() => {
 'use strict';
 if(Object.hasOwn(window,'AotoMaterialCard'))return;
 const fields=Object.freeze(['center','kit','kit-pdf','search','home','product']);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const attr=(name,value)=>value!=null?' '+name+'="'+esc(value)+'"':'';
 const field=(text,css='')=>text?'<span'+(css?attr('class',css):'')+'>'+esc(text)+'</span>':'';
 const sep='<span class="mat-meta-sep">·</span>';
 const button=(attrs,caption)=>'<button type="button"'+attrs+'>'+caption+'</button>';
 const action=(label,tone,attrs)=>button(attr('class','btn btn-'+tone+' btn-sm')+attrs,esc(label));
 const on=fn=>attr('onclick',fn);
 function permission(m){
  if(m.unattached===true)return 'unattached';
  if(m.isSealed===true)return 'archived';
  if(m.canPreview!==true)return m.canRequestAccess===true?'request':'description';
  if(m.previewBroken===true)return 'retry';
  return m.canDownload===true?'preview':'view-only';
 }
 // Same UI projection reused by inline preview footer and material cards.
 function original(m,label,reason){
  if(!m||m.unattached===true||!presentable(m,'local'))return '';
  const name=m.canDownload===true&&!m.isSealed?label:'不可下载';
  return action(name,'disabled-warn',' aria-disabled="true"'+attr('data-material-file',m.id)+attr('title',reason)+attr('aria-label',name+'：'+reason)+on('handleDownloadMaterial(this.dataset.materialFile)'));
 }
 function favorite(m,selected){
  if(!m||m.unattached===true||!presentable(m,'local'))return '';
  return action(selected?'已收藏':'收藏',selected?'fav-active':'secondary',attr('data-favorite',m.id)+attr('aria-pressed',!!selected)+attr('aria-label','收藏：'+m.title)+' title="仅本页收藏"'+on('toggleFavMaterial(this)'));
 }
 function boundSource(m){
  return attr('data-toolkit-id',m.id)+attr('data-toolkit-route',m.route);
 }
 function cover(m,p){
  if(p.kind==='linked')return field(m.format,'series-badge');
  const art=typeof p.artwork==='function'?p.artwork():'';
  const badge=p.state==='retry'?field(p.kind==='center'?'预览异常':'预览异常样例','cover-corner-badge is-err'):
   p.state==='request'?field('受控资料','cover-corner-badge is-warn'):'';
  if(p.kind==='kit'||p.kind==='kit-pdf'){
   const pdf=p.kind==='kit-pdf';
   return button(attr('class','visual-box vis-cover '+(pdf?'tk-pdf-cover':'tk-material-cover'))+
    attr('id','cover-'+m.id)+attr('aria-label',(pdf?'预览':'查看资料详情：')+p.title)+
    (pdf?boundSource(m):on("openMaterialDetail('"+m.id+"', this.id)")),
    pdf?field('PDF','cover-corner-badge')+field('资料'):badge+art);
  }
  const product=p.kind==='product',compact=p.kind==='home';
  const css=compact?'home-cover':product?'paper-art t'+p.number:'visual-box vis-cover';
  const format=compact?field(m.format):product?field(m.format,'material-thumb'+(m.isSealed?' is-sealed':m.format==='PPTX'?' fmt-pptx':m.format==='ZIP'?' fmt-zip':'')):'';
  return '<div'+attr('class',css)+'>'+badge+(art||field(m.format,'format-pill'))+format+'</div>';
 }
 function header(m,p){
  if(p.kind==='linked')return '<h3 class="entry-title-btn">'+esc(p.title)+'</h3>';
  let attrs='';const id=m.id;
  if(p.kind==='center'||p.kind==='kit'||p.kind==='kit-pdf'){
   attrs=attr('id','entry-'+id)+attr('class','entry-title-btn')+attr('title',p.title);
   attrs+=p.kind==='kit-pdf'?boundSource(m):on(p.kind==='center'?"openPreviewModal('"+id+"')":"openMaterialDetail('"+id+"','entry-"+id+"')");
  }else{
   attrs=attr('class','item-title material-detail-title entry-title-btn')+attr('title',p.title)+attr('data-origin-action',p.kind==='home'?'material':'detail');
   if(p.state!=='unattached')attrs+=on("openMaterialPreviewModal('"+id+"','"+id+"',this)");
  }
  // Host highlighters already escape the entire original string before matching.
  return button(attrs,p.highlight?p.highlight(p.title):esc(p.title));
 }
 function information(m,p){
  if(p.kind==='linked')return field([m.category,m.language,m.size||'大小未知'].join(' · '));
  const tags=[],legacy=p.kind==='kit'||p.kind==='kit-pdf',resource=p.kind==='center';
  const status=p.state==='archived'?'已封存':p.state==='description'?'不可预览':p.state==='view-only'?'仅限预览':'';
  if(p.kind==='home'){
   return '<div class="info mat-meta-strip"'+attr('title',m.date)+'>'+esc([m.sub,m.version,m.size].filter(Boolean).join(' · '))+'</div>'+
    field(status,'restriction'+(p.state==='archived'?' archived':''));
  }
  if(resource||legacy){
   tags.push(field(m.fileType,'format-pill'),field(resource?'只读样例':p.language));
   if(resource)tags.push(sep,field(m.category));
   if(p.size)tags.push(sep,field(p.size,'tabular'));
   return '<div class="mat-meta-strip">'+tags.join('')+'</div>'+
    (p.editions?.length?'<div class="mat-lang-pills">'+p.editions.map(s=>field(s,'tag')).join('')+'</div>':'');
  }
  if(p.kind!=='product'&&p.state!=='unattached')tags.push(field(m.format,'format-pill'));
  tags.push(field(m.sub,'tag'),field(m.version||m.language,'tag tabular'));
  if(p.state==='unattached')tags.push(field('无附件','item-meta'));
  else tags.push(field([m.size,m.date].filter(Boolean).join(' · '),'item-meta tabular'));
  if(status)tags.push(field(status,p.state==='archived'?'tag tag-err':p.state==='view-only'?'tag tag-warn':'tag'));
  return '<div class="mat-meta-strip material-meta-line">'+tags.join('')+'</div>';
 }
 function actions(m,p){
  if(p.kind==='linked'){
   // This projection alone never enables a file. Its current host checks the
   // product, member, asset, version, role and scope again before binding one button.
   if(p.state==='unattached')return field('预览暂不可用','source-action');
   return '<span class="source-action">'+button(' disabled','预览')+'<small>未接入预览文件</small></span>';
  }
  const id=m.id,out=[];
  if(p.state==='unattached')return '';
  if(p.kind==='center'){
   if(m.canPreview===true)out.push(action('预览','primary',' data-open-preview'+on("openPreviewModal('"+id+"')")));
   if(p.showUnavailableActions===false)out.push(field('原件需下载权限','item-meta material-access-note'));
   else{
    out.push(action('下载','secondary',' disabled title="原件需下载权限，当前仅供预览"'));
    out.push(action(p.inBasket?'✓ 已收集':'+ 加入收集篮',p.inBasket?'basket-active':'subtle',' disabled'));
   }
  }else if(p.kind==='kit-pdf'){
   out.push(action('预览资料','primary',attr('id','preview-entry-'+id)+boundSource(m)));
  }else if(p.kind==='kit'){
   if(m.canPreview===true)out.push(action('预览','primary',attr('id','preview-entry-'+id)+on("openPreviewModal('"+id+"', false, this)")));
   out.push(action('详情',m.canPreview===true?'secondary':'primary',attr('id','detail-entry-'+id)+on("openMaterialDetail('"+id+"', this.id)")));
   if(m.canDownload===true&&p.selection?.lang&&m.version){
    out.push(action('下载','secondary',attr('data-original-doc',id)+' data-original-scope="card"'+attr('data-original-lang',p.selection.lang)+attr('data-original-version',m.version)+attr('id','tk-original-entry-'+id)+on("handleDownload('"+id+"',null,this)")));
    if(p.selection.selector)out.push(p.selection.selector());
   }
   if(m.canRequestAccess===true)out.push(action('申请访问','warn',on("openAccessRequestModal('"+id+"',this)")));
  }else{
   if(p.kind!=='home'){
    const label=p.state==='archived'?'封存说明':p.state==='description'?'查看原因':'预览';
    out.push(action(label,'secondary',' data-origin-action="material"'+on("openMaterialPreviewModal('"+id+"','"+id+"',this)")));
   }
   if(p.kind!=='home'||(m.canDownload===true&&!m.isSealed))out.push(original(m,'下载',p.originalReason));
   if(p.favorite!=null)out.push(favorite(m,p.favorite));
   if(p.kind==='home')out.reverse();
  }
  const actionClass='card-actions-bar'+(p.local?' material-actions':'');
  const bar='<div class="'+actionClass+'">'+out.join('')+'</div>';
  return p.grid?'<div class="mat-card-footer">'+bar+'</div>':bar;
 }
 const key=id=>typeof id==='string'&&/^[\w-]{1,96}$/.test(id);
 // Render only a consistent display projection. This is not a grant:
 // the owner still verifies its current selection at the point of use.
 function presentable(m,kind){
  if(!key(m.id))return false;
  for(const flag of ['isSealed','canDownload','canPreview','canRequestAccess']){
   if(Object.hasOwn(m,flag)&&typeof m[flag]!=='boolean')return false;
  }
  if(kind==='kit-pdf'||kind==='center'){
   if(m.isSealed||m.canPreview!==true)return false;
   if(kind==='kit-pdf')return key(m.file)&&m.route==='/materials/'+m.id;
   const matches=Array.isArray(m.languages)&&m.languages.filter(face=>face?.member===m.id);
   return matches&&matches.length===1&&key(matches[0].asset)&&
     Number.isSafeInteger(matches[0].pageCount)&&matches[0].pageCount>0;
  }
  if(kind==='kit'&&m.isSealed)return false;
  if(m.isSealed&&(m.canPreview||m.canDownload||m.canRequestAccess))return false;
  return true;
 }
 function render(m,props){
  if(!m||!fields.includes(props?.kind)||typeof props.title!=='string'||!props.title.trim())return '';
  if(!presentable(m,props.kind))return '<p role="status">暂时无法核对该资料。</p>';
  const kind=props.kind,grid=kind==='center'||kind==='search';
  const local=kind==='home'||kind==='search'||kind==='product';
  const p={...props,local,grid,state:permission(m)};
  const attrs=attr('class','card mat-card'+(local?' material-row':''))+attr('data-glass-material',kind)+
   attr('data-material-state-key',p.state)+(local?attr('data-card-id',m.id):kind==='kit'?'':attr('data-material-id',m.id));
  const top=header(m,p)+information(m,p);
  const column=grid?'<div class="mat-card-top">'+top+'</div>':local?'<div class="material-left">'+top+'</div>':top;
  const body=column+actions(m,p);
  return '<article'+attrs+'>'+cover(m,p)+
   (local&&!grid?body:'<div class="mat-card-body">'+body+'</div>')+'</article>';
 }
 // Product relations with no attachment preserve the original displayed text only.
 // Never synthesize an id or route from a matching title.
 function linkedDocuments(owner,rows){
  if(!key(owner?.id)||owner.sourceSnapshot!==true||owner.route!=='/products/'+owner.id+'?lang=zh'||
     !Array.isArray(rows)||!rows.length)return '';
  const seen=new Set(),result=[];
  for(const m of rows){
   if(!m||m.product!==owner.id||!['title','language','format','category'].every(k=>typeof m[k]==='string'&&m[k].trim())||
      m.isSealed||m.canPreview||m.canDownload||m.canRequestAccess)return '';
   const note=m.unattached===true;
   if(note?('id' in m||'file' in m):(!presentable(m,'linked')||!key(m.file)||m.format!=='PDF'||seen.has(m.id)))return '';
   const p={kind:'linked',title:m.title,state:note?'unattached':'host'};
   const binding=note?'':attr('data-material-id',m.id)+attr('data-file-id',m.file);
   if(!note)seen.add(m.id);
   result.push('<div class="source-row mat-card" data-glass-material="linked"'+binding+'>'+
    cover(m,p)+'<div>'+header(m,p)+information(m,p)+'</div>'+actions(m,p)+'</div>');
  }
  return result.join('');
 }
 Object.defineProperty(window,'AotoMaterialCard',{value:Object.freeze({render,permission,original,favorite,linkedDocuments})});
})();
