'use strict';

function setupPackage(pack) {
  const toggle = pack.querySelector('.expand');
  const panel = pack.querySelector('.result-panel');
  const mobile = matchMedia('(max-width: 700px)');

  function setMode(mode) {
    pack.dataset.mode = mode;
    const expanded = mode !== 'closed';
    panel.inert = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Свернуть' : 'Показать полностью';
  }

  function sync() {
    toggle.hidden = mobile.matches;
    setMode(mobile.matches ? 'open' : 'closed');
  }

  pack.addEventListener('pointerenter', event => {
    if (!mobile.matches && event.pointerType === 'mouse' && pack.dataset.mode === 'closed') setMode('preview');
  });
  pack.addEventListener('pointerleave', () => {
    if (pack.dataset.mode === 'preview') setMode('closed');
  });
  toggle.addEventListener('click', () => {
    setMode(pack.dataset.mode === 'closed' ? 'open' : 'closed');
  });
  mobile.addEventListener('change', sync);
  sync();
}

document.querySelectorAll('.pack').forEach(setupPackage);

