/* Политика: оглавление + удаление данных прямо из документа */
(function () {
  'use strict';
  VL.ready(function () {
    var links = VL.$$('.toc a'), heads = links.map(function (a) { return VL.$(a.getAttribute('href')); }).filter(Boolean);
    if (heads.length && 'IntersectionObserver' in window) {
      var vis = {};
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
        var cur = heads.find(function (h) { return vis[h.id]; });
        if (!cur) return;
        links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id); });
      }, { rootMargin: '-90px 0px -60% 0px' });
      heads.forEach(function (h) { io.observe(h); });
    }

    var s4 = VL.$('#s4');
    var list = s4 && s4.nextElementSibling;
    if (!list) return;
    var box = document.createElement('div');
    box.className = 'del-box';
    list.insertAdjacentElement('afterend', box);
    function render() {
      var n = VL.store.list().length, c = VL.store.contact(), g = VL.store.gifts().length;
      var parts = [];
      if (n) parts.push(n + ' ' + VL.fmt.plural(n, 'запись', 'записи', 'записей'));
      if (g) parts.push(g + ' ' + VL.fmt.plural(g, 'сертификат', 'сертификата', 'сертификатов'));
      if (c) parts.push('сохранённые контакты');
      box.innerHTML = '<p>' + (parts.length ? 'Сейчас в этом браузере: ' + VL.esc(parts.join(', ')) + '.' : 'В этом браузере сейчас нет данных VELORA.') + '</p>' +
        (parts.length ? '<button type="button" class="btn btn-outline" style="min-height:48px">Удалить мои данные</button>' : '');
      var b = box.querySelector('button');
      if (b) b.addEventListener('click', function () {
        VL.confirm({ title: 'Удалить данные?', text: 'Записи, сертификаты и сохранённые контакты будут удалены из этого браузера. Действие нельзя отменить.', ok: 'Удалить', cancel: 'Оставить' })
          .then(function (ok) {
            if (!ok) return;
            VL.store.clearAll();
            render();
            VL.toast('Данные удалены из браузера');
          });
      });
    }
    render();
    window.addEventListener('velora:store', render);
  });
})();
