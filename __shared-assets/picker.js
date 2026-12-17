(() => {
  'use strict';
  if (window.__AOTO_SHARED_ASSET_PICKER_V1__) return;
  window.__AOTO_SHARED_ASSET_PICKER_V1__ = true;

  const route = location.pathname.match(/^\/admin\/(products|cases|materials)\/([^/?#]+)/);
  const reviewRoute = location.pathname.match(/^\/admin\/documents\/review\/([^/?#]+)\/?$/);
  if (!route && !reviewRoute) return;
  const contextType = reviewRoute ? 'review' : route[1] === 'products' ? 'product' : route[1] === 'cases' ? 'case' : 'material';
  const caseEditorRoute = contextType === 'case' && /^\/admin\/cases\/[^/?#]+\/edit\/?$/.test(location.pathname);
  let contextId;
  try { contextId = decodeURIComponent(reviewRoute ? reviewRoute[1] : route[2]); } catch { return; }
  function reviewScopeFor(field) {
    if (contextType !== 'review' || !field || field.name !== 'reviewCoverUrl'
      || field.dataset.sharedAssetSlot !== 'material-cover' || field.dataset.sharedReviewId !== contextId) return null;
    const form = field.form;
    const version = form?.elements?.namedItem('expectedUpdatedAt');
    if (!form || String(form.method).toLowerCase() !== 'post' || !(version instanceof HTMLInputElement)
      || !version.value || !Number.isFinite(new Date(version.value).getTime())) return null;
    try {
      const actionUrl = new URL(form.action, location.href);
      const action = actionUrl.searchParams.get('action');
      if (actionUrl.origin !== location.origin || actionUrl.pathname !== '/admin/documents/review/'+encodeURIComponent(contextId)+'/decision'
        || actionUrl.searchParams.getAll('action').length !== 1 || !['approve','direct_publish','return','offline'].includes(action)) return null;
      return { action, expectedUpdatedAt: version.value };
    } catch { return null; }
  }
  const materialCoverField = field => String(field?.dataset.sharedAssetSlot || '').trim().toLowerCase() === 'material-cover'
    && (contextType === 'material' || Boolean(reviewScopeFor(field)));
  const API = '/api/admin/shared-assets';
  const state = {
    field: null, imageOnly: false, page: 1, q: '', kind: 'all', category: '', linkedOnly: false, pages: 0,
    loadGeneration: 0, loadController: null, usageGeneration: 0, usageController: null,
    usageActiveItemId: '', usageEpoch: 0, usageControllers: new Map(), usageCache: new Map(), usageInflight: new Map()
  };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const style = document.createElement('style');
  style.textContent = `
  .aoto-sa-btn{display:inline-flex;align-items:center;margin:6px 0 6px 8px;padding:7px 11px;border:1px solid #1125aa;border-radius:8px;background:#1125aa;color:#fff;font-size:13px;cursor:pointer}.aoto-sa-btn:hover{background:#0d1d88;border-color:#0d1d88}.aoto-sa-float{position:fixed;right:24px;bottom:24px;z-index:2147482000;margin:0;padding:10px 14px;font-weight:600;box-shadow:0 10px 28px rgba(15,23,42,.18)}
  .aoto-sa-picked{margin-left:8px;color:#0f766e;font-size:12px}.aoto-sa-mask{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:24px;background:rgba(15,23,42,.5)}.aoto-sa-mask[data-open="1"]{display:flex}.aoto-sa-dialog{width:min(1180px,96vw);height:min(780px,92vh);display:flex;flex-direction:column;overflow:hidden;border-radius:14px;background:#fff;box-shadow:0 24px 80px rgba(15,23,42,.3)}
  .aoto-sa-head,.aoto-sa-foot{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #e5e7eb}.aoto-sa-head strong{font-size:16px}.aoto-sa-head .spacer,.aoto-sa-foot .spacer{flex:1}.aoto-sa-close{border:0;background:transparent;font-size:24px;cursor:pointer} .aoto-sa-tools{display:grid;grid-template-columns:minmax(220px,1fr) 150px 180px auto;padding:12px 16px;gap:10px;border-bottom:1px solid #e5e7eb;background:#fafbfc} .aoto-sa-tools input,.aoto-sa-tools select{height:38px;padding:0 10px;border:1px solid #d8dee8;border-radius:8px;background:#fff}.aoto-sa-tools label{display:flex;align-items:center;gap:6px;font-size:13px;color:#526174}
  .aoto-sa-main{min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 310px;flex:1}.aoto-sa-grid{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;align-content:start;padding:14px;background:#f8fafc}.aoto-sa-tile{display:flex;flex-direction:column;min-width:0;gap:6px}.aoto-sa-details{align-self:flex-start;padding:6px 10px;border:1px solid #d8dee8;border-radius:8px;background:#fff;color:#263244;font-size:12px;cursor:pointer}.aoto-sa-card{width:100%;overflow:hidden;padding:0;border:1px solid #e2e8f0;border-radius:10px;background:#fff;text-align:left;cursor:pointer}.aoto-sa-card:hover{border-color:#94a3b8}.aoto-sa-card[aria-pressed="true"]{border:2px solid #0f766e;background:#effcf8}.aoto-sa-card[disabled]{opacity:.42;cursor:not-allowed}.aoto-sa-thumb{height:108px;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#edf1f5;color:#64748b;font-weight:700}.aoto-sa-thumb img{width:100%;height:100%;object-fit:cover}.aoto-sa-meta{padding:9px}.aoto-sa-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:600}.aoto-sa-sub{display:flex;justify-content:space-between;gap:5px;margin-top:4px;color:#64748b;font-size:11px}.aoto-sa-ready{margin-top:5px;color:#0f766e;font-size:10px}.aoto-sa-bad{color:#b45309}
  /* The scrollable grid must not compress cards to the shared button minimum. */
  body.admin-body .aoto-sa-grid{grid-auto-rows:max-content}body.admin-body .aoto-sa-card{min-width:0;height:auto}
  .aoto-sa-side{overflow:auto;padding:14px;border-left:1px solid #e5e7eb}.aoto-sa-side h3{margin:0 0 10px;font-size:14px;overflow-wrap:anywhere}.aoto-sa-side p{font-size:12px;color:#64748b;line-height:1.5;word-break:break-all}.aoto-sa-usage{display:flex;flex-direction:column;gap:8px}.aoto-sa-usage a,.aoto-sa-usage span{padding:8px;border-radius:8px;background:#f8fafc;color:#334155;text-decoration:none;font-size:12px}.aoto-sa-foot{border-top:1px solid #e5e7eb;border-bottom:0}.aoto-sa-foot button{height:34px;padding:0 12px;border:1px solid #d8dee8;border-radius:8px;background:#fff;cursor:pointer}.aoto-sa-empty{grid-column:1/-1;padding:50px;text-align:center;color:#64748b}@media(max-width:800px){.aoto-sa-main{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,35%)}.aoto-sa-side{min-height:0;border-left:0;border-top:1px solid #e5e7eb}.aoto-sa-tools{grid-template-columns:minmax(0,1fr) minmax(120px,1fr)}.aoto-sa-tools input{grid-column:1/-1;min-width:0}.aoto-sa-tools select{min-width:0}.aoto-sa-tools label{display:none}}
  `;
  document.head.appendChild(style);

  const mask = document.createElement('div');
  mask.className = 'aoto-sa-mask';
  mask.innerHTML = `<section class="aoto-sa-dialog" role="dialog" aria-modal="true"><div class="aoto-sa-head"><strong>共享素材库</strong><span>${esc(contextType)} / ${esc(contextId)}</span><span class="spacer"></span><button type="button" class="aoto-sa-close">×</button></div><div class="aoto-sa-tools"><input data-q type="search" placeholder="搜索文件名、类型、checksum"><select data-kind><option value="all">全部文件</option><option value="image">图片</option><option value="video">视频</option><option value="pdf">PDF</option><option value="presentation">PPT</option><option value="spreadsheet">Excel</option><option value="document">文档</option><option value="archive">压缩包</option></select><select data-category><option value="">全部分类</option></select><label><input data-linked type="checkbox"> 只看当前内容已关联</label></div><div class="aoto-sa-main"><div class="aoto-sa-grid" data-grid></div><aside class="aoto-sa-side" data-side tabindex="-1" aria-label="素材详情与使用位置"><h3>素材详情</h3><p>这里显示 FileAsset 信息和正式 Relation 使用位置。</p></aside></div><div class="aoto-sa-foot"><span data-summary></span><span class="spacer"></span><button type="button" data-prev>上一页</button><button type="button" data-next>下一页</button></div></section>`;
  document.body.appendChild(mask);

  const grid = mask.querySelector('[data-grid]');
  const side = mask.querySelector('[data-side]');
  const summary = mask.querySelector('[data-summary]');
  const q = mask.querySelector('[data-q]');
  const kind = mask.querySelector('[data-kind]');
  const category = mask.querySelector('[data-category]');
  const linked = mask.querySelector('[data-linked]');
  if (contextType === 'review') kind.disabled = true;
  const previousPage = mask.querySelector('[data-prev]');
  const nextPage = mask.querySelector('[data-next]');
  const size = (bytes) => { const n = Number(bytes || 0); return !n ? '—' : n < 1048576 ? `${(n/1024).toFixed(1)} KB` : `${(n/1048576).toFixed(1)} MB`; };
  const icon = (type) => ({ image:'IMG',video:'VID',pdf:'PDF',presentation:'PPT',spreadsheet:'XLS',document:'DOC',archive:'ZIP' }[type] || 'FILE');

  let selectionSession = 0;
  let returnFocusTarget = null;
  const selectionConfirmation = document.createElement('div');
  mask.querySelector('.aoto-sa-foot').prepend(selectionConfirmation);
  function close() {
    const focusTarget = returnFocusTarget;
    returnFocusTarget = null;
    selectionSession++; selectionConfirmation.replaceChildren();
    mask.dataset.open = '0'; state.field = null;
    clearTimeout(timer); timer = undefined;
    state.usageEpoch += 1;
    state.loadGeneration += 1;
    state.loadController?.abort();
    state.usageGeneration += 1;
    state.usageController?.abort();
    state.usageControllers.forEach((controller) => controller.abort());
    state.usageActiveItemId = '';
    if (focusTarget?.isConnected && typeof focusTarget.focus === 'function') focusTarget.focus();
  }
  mask.querySelector('.aoto-sa-close').onclick = close;
  mask.onclick = (event) => { if (event.target === mask) close(); };
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !mask.matches('[data-open="1"]')) return;
    event.preventDefault();
    close();
  });

  async function fetchJson(url, options = {}) {
    let response;
    try {
      response = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' }, signal: options.signal });
    } catch (error) {
      if (error?.name === 'AbortError') throw error;
      throw new Error('网络请求失败，请重试');
    }
    let data;
    try { data = await response.json(); } catch (error) {
      // A successful status is not a successful read until its JSON body is
      // complete. Never turn a broken body into an empty library/usage cache.
      if (error?.name === 'AbortError') throw error;
      throw new Error(response.ok ? '响应读取失败，请重试' : `HTTP ${response.status}`);
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    if (!data || typeof data !== 'object' || Array.isArray(data) || data.ok !== true) throw new Error('响应格式无效，请重试');
    return data;
  }

  async function usage(item) {
    const itemId = String(item?.id || '').trim();
    if (!itemId) return;
    const generation = ++state.usageGeneration;
    const epoch = state.usageEpoch;
    // Hover/focus can fire twice for the same card.  Reusing the in-flight
    // request for that exact FileAsset avoids aborting the promise that the
    // second caller is about to await.  A different card still cancels the
    // previous request so stale usage cannot overwrite the side panel.
    if (state.usageActiveItemId && state.usageActiveItemId !== itemId) state.usageController?.abort();
    state.usageActiveItemId = itemId;
    side.innerHTML = `<h3>${esc(item.fileName)}</h3><p><b>FileAsset ID</b><br>${esc(item.id)}</p><p><b>类型</b> ${esc(item.mimeType || item.kind)}<br><b>大小</b> ${esc(size(item.fileSize))}<br><b>checksum</b><br>${esc(item.checksum || '—')}</p><h3>使用位置</h3><div class="aoto-sa-usage">读取中…</div>`;
    const render = (rows) => {
      if (generation !== state.usageGeneration || !mask.matches('[data-open="1"]')) return;
      const box = side.querySelector('.aoto-sa-usage');
      if (!box) return;
      box.innerHTML = rows?.length ? rows.map((x) => x.adminUrl ? `<a href="${esc(x.adminUrl)}" target="_blank"><b>${esc(x.title)}</b><br>${esc(x.entityType)} · ${esc(x.relationType)}</a>` : `<span><b>${esc(x.title)}</b><br>${esc(x.entityType)} · ${esc(x.relationType)}</span>`).join('') : '<span>当前没有正式 Relation 使用记录</span>';
    };
    if (state.usageCache.has(itemId)) return render(state.usageCache.get(itemId));
    let request = state.usageInflight.get(itemId);
    const existingController = state.usageControllers.get(itemId);
    if (!request || existingController?.signal?.aborted) {
      const controller = new AbortController();
      state.usageController = controller;
      state.usageControllers.set(itemId, controller);
      request = fetchJson(`${API}/${encodeURIComponent(itemId)}/usage`, { signal: controller.signal })
      .then((data) => {
        if (!Array.isArray(data.usage)) throw new Error('响应格式无效，请重试');
        const rows = data.usage;
        if (epoch === state.usageEpoch && !controller.signal.aborted) state.usageCache.set(itemId, rows);
        return rows;
      })
      .finally(() => {
        if (state.usageInflight.get(itemId) === request) state.usageInflight.delete(itemId);
        if (state.usageControllers.get(itemId) === controller) state.usageControllers.delete(itemId);
      });
      state.usageInflight.set(itemId, request);
    }
    try {
      render(await request);
    } catch (error) {
      if (error?.name === 'AbortError') return;
      if (generation === state.usageGeneration) { const box = side.querySelector('.aoto-sa-usage'); if (box) box.textContent = `读取失败：${error.message}`; }
    }
  }

  function caseSelectedIdentityField(field) {
    if (contextType !== 'case') return null;
    const slot = String(field.dataset.sharedAssetSlot || '').trim().toLowerCase();
    const name = String(field.name || '').toLowerCase();
    const gallery = slot === 'case-gallery' || name === 'casegalleryurl';
    if (!gallery && slot !== 'case-cover' && name !== 'coverurl') return null;
    const fieldName = gallery ? 'caseGalleryFileAssetId' : 'caseCoverFileAssetId';
    let hidden = gallery ? field.parentElement?.querySelector('input[name="caseGalleryFileAssetId"]')
      : field.form?.elements?.namedItem(fieldName);
    if (!(hidden instanceof HTMLInputElement)) {
      hidden = document.createElement('input'); hidden.type = 'hidden'; hidden.name = fieldName;
      field.insertAdjacentElement('afterend', hidden);
    }
    return hidden;
  }

  function selectionDisabledReason(item, field = state.field) {
    if (!field) return '';
    if (!item.productionReady) return '缺可用文件地址，正式槽位不可选';
    if (state.imageOnly && item.kind !== 'image') return '此位置只支持图片';
    if (contextType === 'case' && item.caseImageReady !== true) return '此图片尚无案例前台可用地址，请先完成正式素材登记';
    if (field.dataset.sharedAssetSlot === 'material-pdf-preview') {
      if (String(item.mimeType || '').split(';', 1)[0].trim().toLowerCase() !== 'application/pdf') return '此位置只支持已登记 MIME 为 application/pdf 的素材';
      if (!item.updatedAt || !(field.form?.elements?.namedItem('pdfPreviewFileAssetRevision') instanceof HTMLInputElement)) return '缺少 PDF 素材版本信息，请刷新后重试';
    }
    if (field.dataset.sharedAssetSlot === 'material-primary') {
      if (!item.updatedAt) return '缺少素材版本信息，请刷新后重试';
      if (item.kind === 'other') return '文件类型未确认，原件位置不可选';
      const expected = field.dataset.sharedAssetKind;
      if (expected === 'other') return '当前资料类型未确认，请先完善资料类型';
      if (expected && expected !== item.kind) return '与当前资料文件类型不一致';
      if (!(field.form?.elements?.namedItem('primaryFileAssetRevision') instanceof HTMLInputElement)) return '编辑表单已变化，请刷新后重试';
    }
    return '';
  }

  function choose(item, verified = false) {
    const field = state.field;
    if (!field) { usage(item); return false; }
    // The list is read-only, but never let a stale or synthetic card bypass
    // the slot's content-locator and image-type constraints.
    if (selectionDisabledReason(item, field)) return false;
    if (caseEditorRoute && !verified) {
      // A new choice supersedes any prior confirmation, even if its read fails.
      selectionSession++; selectionConfirmation.replaceChildren();
      const session = selectionSession;
      const isCurrent = () => session === selectionSession && state.field === field && field.isConnected && mask.dataset.open === '1';
      const detail = { item, field, isCurrent, confirmCategory(message, accept) {
        if (!isCurrent()) return;
        selectionConfirmation.replaceChildren();
        const label = document.createElement('span'); label.textContent = message;
        const keep = document.createElement('button'); keep.type = 'button'; keep.textContent = '保留现有分类并选用'; keep.dataset.pickerKeepCategory = '1';
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = '取消选用';
        keep.onclick = () => { if (!isCurrent()) return; accept(); };
        cancel.onclick = () => { if (!isCurrent()) return; selectionSession++; selectionConfirmation.replaceChildren(); };
        selectionConfirmation.append(label, keep, cancel); keep.focus();
      }, recover(message) {
        if (!isCurrent()) return;
        selectionConfirmation.replaceChildren();
        const notice = document.createElement('span'); notice.setAttribute('role', 'status'); notice.textContent = message;
        const cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = '取消选用';
        cancel.onclick = () => { if (!isCurrent()) return; selectionSession++; selectionConfirmation.replaceChildren(); };
        selectionConfirmation.append(notice, cancel);
      }, apply(fresh) {
        if (!isCurrent()) return false;
        return choose(fresh, true) === true;
      } };
      if (!field.form.dispatchEvent(new CustomEvent('editor-existing-asset-request', { detail, cancelable: true }))) return;
    }
    const valueMode = field.dataset.aotoSharedAssetValueMode || 'id';
    const selectedValue = valueMode === 'url' ? item.url : item.id;
    if (!selectedValue) return false;
    if (field.tagName === 'SELECT') {
      let option = [...field.options].find((x) => x.value === selectedValue);
      if (!option) { option = new Option(`[共享素材库] ${item.fileName}`, selectedValue); field.add(option); }
      field.value = selectedValue;
    } else field.value = selectedValue;
    const caseIdentity = caseSelectedIdentityField(field);
    if (caseIdentity) caseIdentity.value = item.id;
    if (materialCoverField(field)) {
      const urlFieldName = String(field.name || '').trim().toLowerCase();
      const idFieldName = urlFieldName === 'reviewcoverurl' ? 'reviewCoverFileAssetId' : 'coverFileAssetId';
      let idField = field.form?.elements?.namedItem(idFieldName);
      if (!(idField instanceof HTMLInputElement)) {
        idField = document.createElement('input');
        idField.type = 'hidden';
        idField.name = idFieldName;
        field.insertAdjacentElement('afterend', idField);
      }
      // Keep the exact FileAsset identity alongside its display URL.  Multiple
      // FileAsset rows may intentionally share a locator, so the URL alone is
      // not a safe key for the Material→FileAsset relation.
      idField.value = item.id;
    }
    if (contextType === 'material' && ['material-primary','material-pdf-preview'].includes(field.dataset.sharedAssetSlot)) {
      const revision = field.form?.elements?.namedItem(field.dataset.sharedAssetSlot === 'material-pdf-preview' ? 'pdfPreviewFileAssetRevision' : 'primaryFileAssetRevision');
      if (!(revision instanceof HTMLInputElement) || !item.updatedAt) return;
      revision.value = item.updatedAt;
    }
    if (valueMode === 'url') {
      field.dataset.aotoSharedAssetSelectedId = item.id;
      field.dataset.aotoSharedAssetSelectedUrl = selectedValue;
    }
    // Put the exact FileAsset identity in place before notifying the parent
    // editor. A synchronous input/change listener must never capture URL A
    // while its corresponding Material coverFileAssetId has been cleared.
    field.dataset.aotoSharedAssetApplying = '1';
    try {
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    } finally {
      delete field.dataset.aotoSharedAssetApplying;
    }
    const oldNote = field.parentElement?.querySelector('.aoto-sa-picked');
    if (oldNote) oldNote.remove();
    const note = document.createElement('span'); note.className = 'aoto-sa-picked'; note.textContent = `已选：${item.fileName}`; field.insertAdjacentElement('afterend', note);
    close();
    return true;
  }

  function selectedAssetId(field) {
    if (!field) return '';
    if (field.dataset.aotoSharedAssetValueMode !== 'url') return String(field.value || '');
    const caseIdentity = caseSelectedIdentityField(field);
    if (caseIdentity) return String(caseIdentity.value || '');
    if (materialCoverField(field)) {
      const name = String(field.name || '').toLowerCase() === 'reviewcoverurl' ? 'reviewCoverFileAssetId' : 'coverFileAssetId';
      const identity = field.form?.elements?.namedItem(name);
      if (identity instanceof HTMLInputElement) return String(identity.value || '');
    }
    return field.dataset.aotoSharedAssetSelectedUrl === field.value ? String(field.dataset.aotoSharedAssetSelectedId || '') : '';
  }

  async function load() {
    const generation = ++state.loadGeneration;
    state.loadController?.abort();
    const controller = new AbortController();
    state.loadController = controller;
    previousPage.disabled = true;
    nextPage.disabled = true;
    summary.textContent = '正在加载…';
    grid.innerHTML = '<div class="aoto-sa-empty">正在读取真实 FileAsset…</div>';
    const params = new URLSearchParams({ q: state.q, kind: state.kind, category: state.category, page: String(state.page), pageSize: '60', contextType, contextId });
    const reviewScope = contextType === 'review' ? reviewScopeFor(state.field) : null;
    if (contextType === 'review' && !reviewScope) { summary.textContent = '审核编辑范围无效，请刷新后重试'; grid.innerHTML = ''; return; }
    if (reviewScope) { params.set('reviewAction', reviewScope.action); params.set('reviewExpectedUpdatedAt', reviewScope.expectedUpdatedAt); }
    if (state.linkedOnly) params.set('linkedOnly', '1');
    try {
      const data = await fetchJson(`${API}?${params}`, { signal: controller.signal });
      if (generation !== state.loadGeneration || !mask.matches('[data-open="1"]')) return;
      if (!Array.isArray(data.items)) throw new Error('响应格式无效，请重试');
      if (reviewScope && (data.context?.entityType !== 'review' || data.context.canonicalId !== contextId
        || data.context.action !== reviewScope.action || data.context.expectedUpdatedAt !== reviewScope.expectedUpdatedAt)) throw new Error('审核对象范围已变化，请刷新');
      const totalPages = Math.max(0, Number(data.pagination?.totalPages || 0));
      if (state.page > Math.max(1, totalPages)) {
        // Concurrent upload/removal or a changed filter can invalidate a page.
        // Fetch the last valid page rather than claim "no materials" while
        // earlier pages still contain canonical FileAsset rows.
        state.page = Math.max(1, totalPages);
        return load();
      }
      state.pages = totalPages;
      const categories = Array.isArray(data.categories) ? data.categories : [];
      const previousCategory = state.category;
      category.innerHTML = '<option value="">全部分类</option>' + categories.map(value => '<option value="' + esc(value) + '">' + esc(value) + '</option>').join('');
      category.value = categories.includes(previousCategory) ? previousCategory : '';
      state.category = category.value;
      // Preserve the server's full page and pagination. A PDF-kind search can
      // include filename-based candidates without registered PDF MIME; show
      // them for inspection, but selectionDisabledReason still blocks them.
      const items = data.items;
      summary.textContent = Number(data.pagination?.total || 0) === 0
        ? '共 0 个 · 无结果'
        : `共 ${data.pagination?.total || 0} 个 · 第 ${state.page}/${state.pages || 0} 页`;
      previousPage.disabled = state.page <= 1;
      nextPage.disabled = state.pages === 0 || state.page >= state.pages;
      grid.innerHTML = '';
      if (!items.length) return void (grid.innerHTML = '<div class="aoto-sa-empty">没有符合条件的素材</div>');
      items.forEach((item) => {
        const card = document.createElement('button'); card.type = 'button'; card.className = 'aoto-sa-card';
        const disabledReason = selectionDisabledReason(item);
        card.disabled = Boolean(disabledReason);
        const selectedId = selectedAssetId(state.field);
        card.setAttribute('aria-pressed', String(Boolean(selectedId && selectedId === item.id)));
        const readinessText = disabledReason || (!state.field ? '查看素材' : item.metadataComplete ? '可选' : '可选 · 元数据待补全');
        const displayKind = item.kind;
        card.innerHTML = `<div class="aoto-sa-thumb">${item.previewUrl ? `<img src="${esc(item.previewUrl)}" alt="">` : esc(icon(displayKind))}</div><div class="aoto-sa-meta"><div class="aoto-sa-name" title="${esc(item.fileName)}">${esc(item.fileName)}</div><div class="aoto-sa-sub"><span>${esc(displayKind)}</span><span>${esc(size(item.fileSize))}</span></div><div class="aoto-sa-ready ${disabledReason ? 'aoto-sa-bad' : ''}">${readinessText}</div></div>`;
        const tile = document.createElement('div'); tile.className = 'aoto-sa-tile';
        const details = document.createElement('button'); details.type = 'button'; details.className = 'aoto-sa-details';
        details.textContent = '查看详情'; details.setAttribute('aria-label', `查看详情：${item.fileName || item.id}`);
        // Inspection is a read-only action even when this item cannot be selected.
        details.onclick = () => { usage(item); side.focus({ preventScroll: true }); };
        card.onmouseenter = () => usage(item); card.onfocus = () => usage(item); card.onclick = () => choose(item);
        tile.appendChild(card); tile.appendChild(details); grid.appendChild(tile);
      });
    } catch (error) {
      if (error?.name === 'AbortError' || generation !== state.loadGeneration || !mask.matches('[data-open="1"]')) return;
      state.pages = 0;
      summary.textContent = '素材库读取失败，请重试';
      previousPage.disabled = true;
      nextPage.disabled = true;
      grid.innerHTML = `<div class="aoto-sa-empty">素材库读取失败：${esc(error.message)}</div>`;
    }
  }

  function open(field = null, imageOnly = false, trigger = null) {
    returnFocusTarget = trigger || document.activeElement || null;
    selectionSession++; selectionConfirmation.replaceChildren();
    clearTimeout(timer); timer = undefined;
    state.usageEpoch += 1;
    const primaryKind = field?.dataset.sharedAssetSlot === 'material-primary'
      && ['image','video','pdf','presentation','spreadsheet','document','archive'].includes(field.dataset.sharedAssetKind)
      ? field.dataset.sharedAssetKind : 'all';
    state.field = field; state.imageOnly = imageOnly; state.page = 1; state.pages = 0; state.q = ''; state.kind = field?.dataset.sharedAssetSlot === 'material-pdf-preview' ? 'pdf' : imageOnly ? 'image' : primaryKind; state.category = ''; state.linkedOnly = false;
    // Usage may have changed after a save/upload in the same editor tab.
    // Keep form selections; invalidate only the derived where-used cache.
    state.usageCache.clear();
    state.usageGeneration += 1;
    state.usageControllers.forEach((controller) => controller.abort());
    state.usageControllers.clear();
    state.usageInflight.clear();
    state.usageActiveItemId = '';
    side.innerHTML = '<h3>素材详情</h3><p>这里显示 FileAsset 信息和正式 Relation 使用位置。</p>';
    q.value = ''; kind.value = state.kind; category.value = ''; kind.disabled = contextType === 'review' || field?.dataset.sharedAssetSlot === 'material-pdf-preview'; linked.checked = false; mask.dataset.open = '1'; load();
    const focusSession = selectionSession;
    setTimeout(() => { if (focusSession === selectionSession && mask.matches('[data-open="1"]')) q.focus(); }, 0);
  }

  let timer;
  q.oninput = () => {
    clearTimeout(timer); timer = undefined;
    // Escape can clear a search input after its keydown handler closed the UI.
    // A trailing input must not start another read for a closed picker.
    if (!mask.matches('[data-open="1"]')) return;
    timer = setTimeout(() => { state.q = q.value.trim(); state.page = 1; load(); }, 220);
  };
  kind.onchange = () => { state.kind = state.field?.dataset.sharedAssetSlot === 'material-pdf-preview' ? 'pdf' : kind.value; kind.value = state.kind; state.page = 1; load(); };
  category.onchange = () => { state.category = category.value; state.page = 1; load(); };
  linked.onchange = () => { state.linkedOnly = linked.checked; state.page = 1; load(); };
  previousPage.onclick = () => { if (!previousPage.disabled && state.page > 1) { state.page -= 1; load(); } };
  nextPage.onclick = () => { if (!nextPage.disabled && state.page < state.pages) { state.page += 1; load(); } };

  function bind(field) {
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement) || field.disabled || field.dataset.aotoSharedAssetBound) return;
    if (field instanceof HTMLInputElement && field.type === 'hidden') return;
    if (contextType === 'review' && !reviewScopeFor(field)) return;
    const name = String(field.name || field.id || '').toLowerCase();
    const explicitSlot = String(field.dataset.sharedAssetSlot || '').trim().toLowerCase();
    const blockedMaterialPrimary = explicitSlot !== 'material-primary' && contextType === 'material' && /primary.*(?:file|asset)|(?:file|asset).*primary/.test(name);
    if (blockedMaterialPrimary) return;
    const allowedSlots = new Set(['product-cover', 'product-structure', 'product-selling', 'case-cover', 'case-gallery', 'material-cover', 'material-primary', 'material-pdf-preview']);
    if (explicitSlot && (!allowedSlots.has(explicitSlot) || (contextType !== 'review' && !explicitSlot.startsWith(`${contextType}-`)))) return;
    const visualContainer = field.closest('[data-product-visual-slot]');
    const visualAssetField = Boolean(visualContainer && (field.tagName === 'SELECT' || /file|asset|image/.test(name)));
    const caseUrlField = contextType === 'case' && (name === 'coverurl' || name === 'casegalleryurl');
    const recognized = Boolean(explicitSlot) || name === 'coverfileid' || /fileasset.*id|asset.*file.*id|herofileid|structurefileid|sellingfileid/.test(name) || visualAssetField || caseUrlField;
    if (!recognized) return;
    field.dataset.aotoSharedAssetBound = '1';
    field.dataset.aotoSharedAssetValueMode = (caseUrlField || explicitSlot === 'material-cover') ? 'url' : 'id';
    // Keep repeated gallery ID controls aligned even for cached Case HTML
    // rendered before these controls existed. A read must not create one
    // isolated ID control only after a single row's picker is opened.
    if (caseUrlField) caseSelectedIdentityField(field);
    if (field.dataset.aotoSharedAssetValueMode === 'url') {
      const clearSelectedIdentity = () => {
        if (field.dataset.aotoSharedAssetApplying === '1') return;
        delete field.dataset.aotoSharedAssetSelectedId;
        delete field.dataset.aotoSharedAssetSelectedUrl;
        field.parentElement?.querySelector('.aoto-sa-picked')?.remove();
        const caseIdentity = caseSelectedIdentityField(field);
        if (caseIdentity) caseIdentity.value = '';
        if (!materialCoverField(field)) return;
        const urlFieldName = String(field.name || '').trim().toLowerCase();
        const idFieldName = urlFieldName === 'reviewcoverurl' ? 'reviewCoverFileAssetId' : 'coverFileAssetId';
        const idField = field.form?.elements?.namedItem(idFieldName);
        if (idField instanceof HTMLInputElement) idField.value = '';
      };
      field.addEventListener('input', clearSelectedIdentity, { capture: true });
      field.addEventListener('change', clearSelectedIdentity, { capture: true });
    }
    const imageOnly = !['material-primary','material-pdf-preview'].includes(explicitSlot) && (caseUrlField || visualAssetField || /cover|hero|structure|selling/.test(name) || Boolean(explicitSlot));
    const button = document.createElement('button'); button.type = 'button'; button.className = 'aoto-sa-btn'; button.textContent = '从共享素材库选择'; button.onclick = () => open(field, imageOnly, button); field.insertAdjacentElement('afterend', button);
  }

  const scan = (root = document) => root.querySelectorAll('input,select').forEach(bind);
  scan();
  new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach((node) => { if (node.nodeType === 1) { if (node.matches?.('input,select')) bind(node); scan(node); } }))).observe(document.documentElement, { childList: true, subtree: true });
  if (contextType === 'review' || caseEditorRoute) return;
  const floating = document.createElement('button'); floating.type = 'button'; floating.className = 'aoto-sa-btn aoto-sa-float'; floating.textContent = '共享素材库'; floating.onclick = () => open(null, false, floating); document.body.appendChild(floating);
})();
