'use strict';

function setupMenu(header) {
  const toggle = header.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 680px)');
  const open = () => toggle.getAttribute('aria-expanded') === 'true';

  function setMenu(value) {
    toggle.setAttribute('aria-expanded', String(value));
    toggle.setAttribute('aria-label', value ? 'Закрыть меню' : 'Открыть меню');
  }

  toggle.addEventListener('click', () => setMenu(!open()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && open()) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  header.addEventListener('focusout', event => {
    if (!header.contains(event.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));
  header.classList.add('ready');
}

setupMenu(document.querySelector('header'));
