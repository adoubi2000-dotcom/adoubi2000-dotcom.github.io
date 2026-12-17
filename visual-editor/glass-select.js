// Let Escape dismiss the picker before the surrounding dialog handles it.
if (CSS.supports('selector(select:open)')) {
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.querySelector('select:open')) {
      event.stopPropagation();
    }
  }, true);
}
