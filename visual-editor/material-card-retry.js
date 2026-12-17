// Failure-only helper. No data service: load exactly the same renderer again.
const path = '/visual-editor/material-card.js';
const entries = new WeakMap();
let pending = null;
const ready = () => ['render','permission','original','favorite'].every(
  name => typeof window.AotoMaterialCard?.[name] === 'function'
);

function paint({note, action}, busy) {
  note.textContent = busy ? '正在载入资料卡…' : '资料卡暂未载入。';
  action.setAttribute('aria-disabled', String(busy));
  action.setAttribute('aria-busy', String(busy));
}

function apply(slot, entry) {
  if (!slot.isConnected || !slot.contains(entry.action)) return;
  if (!ready()) { paint(entry, false); return; }
  const root = slot.parentElement;
  const focus = document.hasFocus() && document.activeElement === entry.action;
  try { entry.redraw(slot); } catch {}
  if (slot.isConnected) {
    paint(entry, false);
    return;
  }
  // The current query, open layer or document can change while the asset loads.
  // Move only the removed retry key, never an active field or adjacent view.
  if (!focus || !root?.isConnected || document.activeElement !== document.body) return;
  const target = root.querySelector('[data-glass-material] .entry-title-btn, [role="status"], .state-title');
  if (!target?.getClientRects().length || target.closest('[hidden], [inert], [aria-hidden=true]')) return;
  if (target.tabIndex < 0) target.tabIndex = -1;
  target.focus({preventScroll:true});
  const {top,bottom} = target.getBoundingClientRect();
  if (top < 76 || bottom > innerHeight - 88) {
    window.scrollBy({top:(top+bottom-innerHeight)/2,behavior:'instant'});
  }
}

function eachLive(visit) {
  for (const slot of document.querySelectorAll('[data-material-recovery]')) {
    const entry = entries.get(slot);
    if (entry && slot.contains(entry.action)) visit(slot,entry);
  }
}

function retry(event) {
  if (!event.isTrusted || pending || !event.currentTarget.isConnected) return;
  if (ready()) { eachLive(apply); return; }
  const src = new URL(path,location.origin).href;
  if (!Array.from(document.scripts).some(s => s.src === src)) return;
  const script = pending = document.createElement('script');
  function done() {
    if (pending !== script) return;
    script.remove();
    pending = null;
    eachLive(apply);
  }
  script.onload = script.onerror = done;
  script.src = src;
  eachLive((_,entry) => paint(entry,true));
  try { document.head.append(script); } catch { done(); }
}

export function offer(slot, redraw) {
  if (!slot?.isConnected || !slot.matches('[data-material-recovery]') || entries.has(slot)) return;
  const note = document.createElement('span'), action = document.createElement('button');
  note.setAttribute('role','status');
  action.type = 'button';
  action.className = 'btn btn-secondary btn-sm';
  action.setAttribute('aria-label','重新载入资料卡');
  action.textContent = '重试';
  action.addEventListener('click',retry);
  const entry = {note,action,redraw};
  entries.set(slot,entry);
  slot.removeAttribute('role');
  slot.replaceChildren(note,' ',action);
  if (ready()) apply(slot,entry); else paint(entry,!!pending);
}
