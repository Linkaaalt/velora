/* О салоне: карточки команды ведут на страницы мастеров, интерьер открывается в лайтбоксе */
(function () {
  'use strict';
  VL.ready(function () {
    // Команда -> страница мастера
    VL.$$('a.card').forEach(function (a) {
      var nm = a.querySelector('.nm');
      var m = nm && VL.catalog.masters.find(function (x) { return x.name === nm.textContent.trim(); });
      if (m) { a.href = VL.url.master(m.slug); a.setAttribute('aria-label', m.name + ' — ' + m.role); }
    });

    // Интерьер -> лайтбокс
    var imgs = VL.$$('.int-grid img');
    imgs.forEach(function (img, i) {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Открыть фото: ' + img.alt);
      img.addEventListener('click', function () { open(i); });
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    window.VL_gallery = open;

    function open(i) {
      var cur = i;
      var m = VL.modal({
        wide: true, label: 'Интерьер VELORA',
        html: '<img class="lb-img" alt=""><div class="lb-bar"><span class="lb-cap" aria-live="polite"></span><span class="lb-nav"><button type="button" aria-label="Предыдущее фото" data-p>‹</button><button type="button" aria-label="Следующее фото" data-n>›</button></span></div>'
      });
      var el = m.el, im = el.querySelector('.lb-img'), cap = el.querySelector('.lb-cap');
      function show() {
        var src = imgs[cur];
        im.src = src.src; im.alt = src.alt;
        cap.textContent = src.alt + ' · ' + (cur + 1) + ' из ' + imgs.length;
      }
      function go(d) { cur = (cur + d + imgs.length) % imgs.length; show(); }
      el.querySelector('[data-p]').addEventListener('click', function () { go(-1); });
      el.querySelector('[data-n]').addEventListener('click', function () { go(1); });
      el.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') go(-1); if (e.key === 'ArrowRight') go(1); });
      var x0 = null;
      im.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      im.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); x0 = null; });
      show();
    }
  });
})();
