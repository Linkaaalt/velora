/* Бренд-лист: ссылка на сайт, копирование HEX по клику */
(function () {
  'use strict';
  VL.ready(function () {
    var root = VL.$('.brand-root');
    if (!root) return;
    var back = document.createElement('a');
    back.href = 'index.html';
    back.className = 'brand-back';
    back.innerHTML = '← На сайт VELORA';
    root.insertBefore(back, root.firstChild);

    VL.$$('code', root).forEach(function (c) {
      var v = c.textContent.trim();
      if (!/^#[0-9A-F]{6}$/i.test(v) && !/^--/.test(v)) return;
      c.classList.add('sw-copy');
      c.setAttribute('tabindex', '0');
      c.setAttribute('role', 'button');
      c.title = 'Скопировать';
      var copy = function () {
        (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { VL.toast('Скопировано: ' + v); }, function () { VL.toast(v, { icon: 'info' }); });
      };
      c.addEventListener('click', copy);
      c.addEventListener('keydown', function (e) { if (e.key === 'Enter') copy(); });
    });
  });
})();
