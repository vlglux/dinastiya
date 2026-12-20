'use strict';

function useShortPageLinks() {
  // На этих хостах проверена выдача страниц без расширения.
  // При открытии файлов с диска и на простых локальных серверах оставляем HTML-ссылки.
  const hosts = ['dinastiya.layero.app', 'vlglux.github.io'];
  if (!hosts.includes(location.hostname)) return;

  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    const shortHref = href.replace(/^(index|services|projects|about|contacts)\.html(?=[?#]|$)/,
      (_, page) => page === 'index' ? './' : page);
    if (shortHref !== href) link.setAttribute('href', shortHref);
  }
}

function setupMenu(header) {
  const toggle = header.querySelector('.menu-toggle');
  const mobile = matchMedia('(max-width: 720px)');
  const open = () => toggle.getAttribute('aria-expanded') === 'true';

  function syncScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 0);
  }

  function syncHeaderHeight() {
    document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
  }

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
  syncScroll();
  syncHeaderHeight();
  window.addEventListener('scroll', syncScroll, { passive: true });
  // Резервируем высоту шапки без пересчёта смещения якорей на каждом кадре анимации.
  const observer = new ResizeObserver(syncHeaderHeight);
  observer.observe(header);
}

useShortPageLinks();
setupMenu(document.querySelector('header'));
