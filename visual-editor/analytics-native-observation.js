/* Exact f94 local canvas analytics; native filtering and permissions remain in charge. */
(() => {
 if(location.pathname!=='/admin/analytics')return;
 const template=document.getElementById('f94-analytics-observation');
 const form=document.querySelector('form.analytics-filter');
 if(!template||!form)return;
 let payload;
 try{payload=JSON.parse(template.content.firstElementChild.dataset.f94Trend)}catch{return}
 if(payload.reportId!=='f582-analytics-native'||payload.timeZone!=='Asia/Shanghai'||!Array.isArray(payload.rows))return;
 const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'});
 const dayKey=date=>{const f=Object.fromEntries(dayFormat.formatToParts(date).map(p=>[p.type,p.value]));return f.year+'-'+f.month+'-'+f.day};
 if(![payload.from,payload.to].every(d=>typeof d==='string'&&Number.isFinite(Date.parse(d))))return;
 const start=new Date(dayKey(new Date(payload.from))+'T00:00:00Z'),stop=dayKey(new Date(payload.to));
 const days=[];
 for(let i=0;i<=90;i++){
  const d=start.toISOString().slice(0,10);if(d>stop)break;days.push(d);start.setUTCDate(start.getUTCDate()+1);
 }
 const result=new Map();
 for(const r of payload.rows){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(r?.date)||result.has(r.date)||!['views','downloads'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0))return;
  result.set(r.date,r);
 }
 let proof;
 try{proof=JSON.parse(document.getElementById('f94-analytics-coverage-stamp')?.content.textContent||'null')}catch{proof=null}
 // Chrome can restore the controls as edited just before leaving an entry even
 // though the native report corresponds to the previous entry URL.
 const controlScope=new Map(['days','type','q'].map(name=>{
  const field=form.elements.namedItem(name);if(!field)return [name,null];
  const rendered=field instanceof HTMLSelectElement?Array.from(field.options).find(option=>option.defaultSelected)?.value:field.defaultValue;
  return [name,{field,rendered}];
 }));
 function restoreReportScope(event){
  const historyNavigation=event.persisted||performance.getEntriesByType('navigation')[0]?.type==='back_forward';
  if(!historyNavigation)return;
  for(const item of controlScope.values())if(item&&typeof item.rendered==='string')item.field.value=item.rendered;
 }
 window.addEventListener('pageshow',restoreReportScope);
 const actualType=controlScope.get('type')?.rendered;
 const actualQuery=controlScope.get('q')?.rendered?.trim()?.toLowerCase();
 const safeProof=payload.sourceOk===true&&payload.source==='json'&&proof?.source==='json'
  &&proof?.kind==='f94-complete-synthetic-observation'&&proof.timeZone==='Asia/Shanghai'
  &&proof.targetType==='material'&&proof.query==='f94analyticscheckpoint'
  &&actualType===proof.targetType&&actualQuery===proof.query
  &&proof.positive?.date==='2026-12-09'&&proof.positive?.metric==='downloads'&&proof.positive?.count===1
  &&result.get(proof.positive.date)?.downloads===1&&Array.isArray(proof.stamps);
 function status(date,key){
  if(payload.sourceOk!==true)return ['unavailable','来源暂不可用'];
  const observed=result.get(date)?.[key];
  if(observed>0)return ['observed','已记录 '+observed];
  const covered=safeProof&&proof.stamps.find(s=>s.date===date&&s.metric===key);
  if(covered?.state==='complete'&&covered.value===0&&observed===0)return ['verified-zero','0（合成覆盖已核）'];
  if(covered?.state==='not-updated')return ['not-updated','未更新（合成来源）'];
  return ['unknown','无记录／未确认'];
 }
 const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text||'';return node};
 const panel=el('div');panel.dataset.aotoF94Analytics='';
 const guide=el('p','上海日期。只显示已记录的次数；没有独立覆盖证据时，即使当前事件表计出 0，也标无记录／未确认。下载数是请求，不是成功。');
 guide.className='analytics-note';panel.append(guide);
 if(safeProof){const marker=el('p','本机合成证据：覆盖声明仅适用于当前资料关键词与当前日期/指标。本声明不代表正式站或其他筛选。');marker.className='analytics-note';panel.append(marker)}
 const scroll=el('div');scroll.style.cssText='max-height:25rem;overflow:auto';scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','逐日统计状态');
 const table=el('table');table.className='analytics-table';table.style.cssText='display:table;table-layout:auto';
 table.append(el('caption','每日浏览与下载请求状态'));
 const head=el('thead'),hr=el('tr');['上海日期','浏览','下载请求'].forEach(x=>{const th=el('th',x);th.scope='col';hr.append(th)});head.append(hr);table.append(head);
 const body=el('tbody');
 for(const date of [...days].reverse()){
  const row=el('tr');row.dataset.shanghaiDate=date;
  const th=el('th',date);th.scope='row';row.append(th);
  for(const key of ['views','downloads']){
   const [state,label]=status(date,key),td=el('td',label);
   td.dataset.metric=key;td.dataset.observationState=state;row.append(td);
  }
  body.append(row);
 }
 table.append(body);scroll.append(table);panel.append(scroll);panel.hidden=true;template.after(panel);
 const source=template.previousElementSibling;
 const legend=template.parentElement.querySelector('.panel-head>.analytics-note');
 const native=source&&source.matches('.analytics-trend-wrap,.analytics-empty')?source:null;
 const enable=()=>{
  const on=document.documentElement.getAttribute('data-aoto-visual-polish')==='on';
  panel.hidden=!on;if(native)native.hidden=on;if(legend)legend.hidden=on;
  // Native .analytics-empty uses display:grid; a hidden element must be removed from layout when opting in.
  if(native)native.style.display=on?'none':'';
 };
 document.addEventListener('aoto-visual-polish',enable);
 enable();
})();


