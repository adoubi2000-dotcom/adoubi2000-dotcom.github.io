export function watchFrame(frame) {
  if (!frame || frame.tagName !== "IFRAME") {
    throw new TypeError("Expected an iframe element");
  }

  const node = frame, parent = frame.parentElement;
  let win = null;
  let doc = null;
  let loads = 0;
  let disposed = false;

  try {
    if (!node.isConnected) throw new Error("Disconnected");
    win = node.contentWindow;
    doc = node.contentDocument;
    if (!win || !doc || doc.defaultView !== win) throw new Error("Inaccessible");
  } catch (_) {
    win = null;
    doc = null;
  }

  const onLoad = () => {
    if (!disposed) loads++;
  };

  node.addEventListener("load", onLoad);

  function read() {
    let currentWindow = null;
    let currentDocument = null;
    let width = 0;
    let height = 0;

    try {
      if (!node.isConnected || !win || !doc) throw new Error("Unavailable");
      currentWindow = node.contentWindow;
      currentDocument = node.contentDocument;
      if (!currentWindow || !currentDocument ||
          currentWindow !== win || currentDocument !== doc ||
          currentDocument.defaultView !== currentWindow) {
        throw new Error("Frame changed");
      }
      width = node.clientWidth;
      height = node.clientHeight;
    } catch (_) {
      currentWindow = null;
      currentDocument = null;
    }

    return {
      sameNode: node.isConnected && node.parentElement === parent,
      sameWindow: !!win && currentWindow === win,
      sameDocument: !!doc && currentDocument === doc,
      loads,
      width: currentWindow ? width : 0,
      height: currentWindow ? height : 0
    };
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    node.removeEventListener("load", onLoad);
  }

  return { read, dispose };
}
