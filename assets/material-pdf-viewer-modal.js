// Compact only the PDF.js shell embedded inside the Toolkit version dialog.
// A standalone PDF reader keeps its title, return and browser-compatibility links.
(() => {
  try {
    const frame = window.frameElement;
    const parentDocument = window.parent && window.parent.document;
    const dialog = parentDocument && parentDocument.querySelector('[data-toolkit-version-preview]');
    if (!frame || !dialog || !dialog.contains(frame)) return;

    document.documentElement.classList.add('aoto-pdf-modal-embedded');
    const header = document.getElementById('aotoPdfHeader');
    const status = document.getElementById('aotoPdfStatus');
    if (!header || !status) return;

    const statusBar = document.createElement('div');
    statusBar.id = 'aotoPdfModalStatus';
    statusBar.append(status);
    header.replaceWith(statusBar);
  } catch {
    // Cross-origin or top-level readers retain the standalone reader shell.
  }
})();
