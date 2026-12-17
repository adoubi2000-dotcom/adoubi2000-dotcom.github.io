// Portal integration for the unmodified Mozilla PDF.js generic viewer.
const config = document.getElementById('aotoPdfConfig').dataset;
const status = document.getElementById('aotoPdfStatus');
const title = config.title + ' · PDF 预览';
const source = config.source;
let closed = false;
let application;
let hasRenderError = false;
const notifyDownload = async () => { status.textContent = '下载原文件请返回资料详情，按当前权限下载。'; };
const fail = () => {
  if (!closed) status.textContent = 'PDF 暂时无法显示，请使用兼容预览或返回资料详情。';
  try {
    window.parent?.postMessage({
      type: 'aoto-pdf-first-page',
      materialId: String(config.materialId || ''),
      fileAssetId: String(config.fileAssetId || ''),
      storedFileId: String(config.storedFileId || ''),
      error: true
    }, location.origin);
  } catch { /* The normal top-level viewer does not need a parent handshake. */ }
};

// The generic viewer accepts ?file=. It is not a portal source authority.
const address = new URL(location.href);
let changed = false;
for (const key of [...address.searchParams.keys()]) {
  if (key.toLowerCase() === 'file') { address.searchParams.delete(key); changed = true; }
}
if (changed) history.replaceState(history.state, '', address);

const eventDocuments = [document];
try { if (parent.document !== document) eventDocuments.push(parent.document); } catch { /* Cross-origin embed. */ }
function removeStartupListeners() {
  for (const target of eventDocuments) target.removeEventListener('webviewerloaded', configure);
}
function configure(event) {
  if (event.detail?.source !== window) return;
  removeStartupListeners();
  const app = application = window.PDFViewerApplication;
  const options = window.PDFViewerApplicationOptions;
  options.setAll({
    defaultUrl: source, disablePreferences: true, viewerCssTheme: 2,
    localeProperties: { lang: 'zh-CN' },
    defaultZoomValue: 'page-width', forcePageColors: false,
    enableScripting: false, enableXfa: false, annotationEditorMode: -1, annotationMode: 1,
    enableAltText: false, enableAltTextModelDownload: false, enableGuessAltText: false,
    enablePermissions: true, externalLinkTarget: 2,
    disableAutoFetch: true, disableStream: true, disableRange: false,
    workerSrc: config.assets + 'build/pdf.worker.mjs',
    cMapUrl: config.assets + 'cmaps/', cMapPacked: true,
    standardFontDataUrl: config.assets + 'standard_fonts/',
    wasmUrl: config.assets + 'wasm/', iccUrl: config.assets + 'iccs/',
    imageResourcesPath: config.assets + 'web/images/'
  });
  // Embedded metadata is descriptive data, never the portal title authority.
  app.setTitle = () => { app._title = title; document.title = title; };
  app.download = app.save = app.downloadOrSave = notifyDownload;
  const open = app.open.bind(app);
  app.open = async args => {
    if (closed) return;
    if (args?.url !== source || args?.data) {
      status.textContent = '请从资料详情打开已授权的 PDF。';
      return;
    }
    try {
      await open({ url: source, withCredentials: true, rangeChunkSize: 4194304,
        disableAutoFetch: true, disableStream: true, disableRange: false, enableXfa: false });
    } catch { fail(); }
  };
  const run = app.run.bind(app);
  app.run = async settings => {
    if (closed) return;
    try {
      await run(settings);
      if (app._openFileInput) app._openFileInput.disabled = true;
    } catch { fail(); }
  };
  // Official initialize resolves before run starts its PDF request.
  void app.initializedPromise.then(() => {
    if (closed) { void app.close().catch(() => {}); return; }
    app.eventBus.on('pagerendered', ({ error, pageNumber } = {}) => {
      if (error) {
        hasRenderError = true;
        status.textContent = '部分页面暂时无法显示，可使用兼容预览或返回资料详情。';
      } else if (!hasRenderError) {
        status.textContent = '';
      }
      if (pageNumber === 1) {
        try {
          window.parent?.postMessage({
            type: 'aoto-pdf-first-page',
            materialId: String(config.materialId || ''),
            fileAssetId: String(config.fileAssetId || ''),
            storedFileId: String(config.storedFileId || ''),
            error: Boolean(error)
          }, location.origin);
        } catch { /* The normal top-level viewer does not need a parent handshake. */ }
      }
    });
    // Original-file downloads stay at the existing permission-checked entry.
    app.downloadManager.download = app.downloadManager.downloadData = notifyDownload;
    app.downloadManager.openOrDownloadData = notifyDownload;
  }).catch(fail);
}
for (const target of eventDocuments) target.addEventListener('webviewerloaded', configure);
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && ['o', 's'].includes(event.key.toLowerCase())) {
    event.preventDefault(); event.stopImmediatePropagation();
    if (event.key.toLowerCase() === 's') void notifyDownload();
  }
}, true);
document.addEventListener('drop', event => { event.preventDefault(); event.stopImmediatePropagation(); }, true);
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  closed = true;
  // An in-flight module import can still dispatch startup. Its listener must
  // install the closed guard before cleanup, so no late PDF request can start.
  if (application) removeStartupListeners();
  void application?.close().catch(() => {});
});
try {
  await import(config.assets + 'build/pdf.mjs');
  if (!closed) await import(config.assets + 'web/viewer.mjs');
} catch { fail(); } finally { removeStartupListeners(); }
