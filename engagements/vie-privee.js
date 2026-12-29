/* Local privacy panel. No analytics, cookies, storage or third-party resources. */
(() => {
  'use strict';
  const badge = document.querySelector('.ov-pledge');
  const sheet = document.getElementById('vie-privee');
  if (!sheet || !badge || typeof sheet.showModal !== 'function') return;
  const close = sheet.querySelector('.ov-dismiss');
  const anchor = '#vie-privee';
  const open = () => {
    if (sheet.open) return;
    sheet.showModal();
    sheet.scrollTop = 0;
  };
  const deepLink = () => {
    if (location.hash === anchor) open();
    else if (sheet.open) sheet.close();
  };
  badge.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.metaKey || e.shiftKey || e.ctrlKey) return;
    e.preventDefault();
    open();
  });
  close.addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', e => {
    if (e.target === sheet && sheet.open) {
      const b = sheet.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) sheet.close();
    }
  });
  sheet.addEventListener('close', () => {
    if (location.hash === anchor) {
      history.replaceState(history.state,'',location.pathname + location.search);
      if (document.activeElement === document.body) badge.focus({preventScroll:true});
    }
  });
  addEventListener('hashchange',deepLink);
  deepLink();
})();
