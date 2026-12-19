'use strict';

// Без JS доступны обе таблицы и их заголовки.
function selectPeriod(group, tableId) {
  for (const input of group.querySelectorAll('[data-service-mode]')) {
    const id = input.getAttribute('aria-controls');
    input.checked = id === tableId;
    document.getElementById(id).hidden = !input.checked;
  }
}

for (const group of document.querySelectorAll('[data-service-period]')) {
  const controls = group.querySelector('fieldset');
  controls.hidden = false;
  selectPeriod(group, controls.querySelector(':checked').getAttribute('aria-controls'));
  controls.addEventListener('change', event => {
    selectPeriod(group, event.target.getAttribute('aria-controls'));
  });
}

// При повторном переходе на тот же якорь браузер не вызывает hashchange.
function revealRow() {
  const target = document.getElementById(location.hash.slice(1));
  const table = target?.closest('[data-service-table]');
  if (!table) return;
  selectPeriod(table.closest('[data-service-period]'), table.id);
  target.scrollIntoView({ block: 'start' });
  target.focus({ preventScroll: true });
}

window.addEventListener('hashchange', revealRow);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link?.href === location.href && location.hash) revealRow();
});
revealRow();
