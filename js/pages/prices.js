/* VELORA — прайс: все услуги по направлениям, поиск, фильтр, печать */
(function () {
  'use strict';
  var C = VL.catalog, F = VL.fmt, esc = VL.esc, $ = VL.$, $$ = VL.$$;
  var IMG_ALT = {
    hair: 'Стрижка у зеркала', color: 'Окрашивание AirTouch', nails: 'Маникюр с бордовым покрытием', brows: 'Бровь и ресницы крупным планом',
    makeup: 'Вечерний макияж', face: 'Уход за лицом', spa: 'SPA-кабинет'
  };
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { q: '', cat: 'all' };

  function svcPlural(n) { return n + ' ' + F.plural(n, 'услуга', 'услуги', 'услуг'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  function hl(text, q) {
    if (!q) return esc(text);
    var i = norm(text).indexOf(q);
    if (i === -1) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function match(s, q) {
    return !q || norm(s.name + ' ' + s.description + ' ' + s.catName + ' ' + s.variants.map(function (v) { return v.label; }).join(' ')).indexOf(q) !== -1;
  }

  function rowHtml(s, q) {
    var hasVar = s.variants.length > 1;
    var href = VL.url.booking({ items: [C.bookId(s.cat, s.id)] });
    var vars = hasVar ? '<div class="p-vars" role="group" aria-label="Варианты: ' + esc(s.name) + '">' + s.variants.map(function (v) {
      return '<a class="vchip" href="' + VL.url.booking({ items: [C.bookId(s.cat, s.id, v.id)] }) + '" aria-label="Записаться: ' + esc(s.name + ', ' + v.label.toLowerCase() + ', ' + F.money(v.price)) + '">' + hl(v.label, q) + ' <b>' + F.money(v.price) + '</b></a>';
    }).join('') + '</div><p class="print-vars">' + s.variants.map(function (v) { return esc(v.label) + ' — ' + F.money(v.price); }).join(' · ') + '</p>' : '';
    return '<li class="prow" data-href="' + esc(href) + '">' +
      '<div class="p-main" style="min-width:0;display:flex;flex-direction:column;gap:4px">' +
      '<a class="p-name" href="' + VL.url.service(s.cat, s.id) + '">' + hl(s.name, q) + '</a>' +
      '<p class="p-desc">' + hl(s.description, q) + '</p>' + vars + '</div>' +
      '<span class="p-dur">' + esc(s.durationLabel) + '</span>' +
      '<span class="p-price">' + esc(s.priceLabel) + '</span>' +
      '<a href="' + esc(href) + '" class="btn btn-ghost p-btn" aria-label="Записаться: ' + esc(s.name + ', ' + s.priceLabel) + '">Записаться</a></li>';
  }

  function build(st) {
    var q = norm(st.q.trim()), total = 0;
    var groups = C.categories.filter(function (c) { return st.cat === 'all' || c.id === st.cat; }).map(function (c) {
      var items = c.services.filter(function (s) { return match(s, q); });
      total += items.length;
      if (!items.length) return '';
      return '<section class="pgroup" id="' + c.id + '" aria-labelledby="g-' + c.id + '">' +
        '<div class="pg-side"><img src="assets/images/' + esc(c.image) + '" alt="' + esc(IMG_ALT[c.id] || c.name) + '" loading="lazy">' +
        '<div style="display:flex;flex-direction:column;gap:10px"><h2 id="g-' + c.id + '" class="serif" style="margin:0;font-weight:500;font-size:40px;line-height:1.05">' + esc(c.name) + '</h2>' +
        '<p style="margin:0;font:500 15px/1.5 \'Manrope\',sans-serif;color:#6E6663">' + (items.length === c.services.length ? svcPlural(items.length) + ' · от ' + F.money(c.priceFrom) : svcPlural(items.length) + ' из ' + c.services.length) + '</p>' +
        '<a class="pg-link" href="' + VL.url.category(c.id) + '">О направлении</a></div></div>' +
        '<ul class="pg-list">' + items.map(function (s) { return rowHtml(s, q); }).join('') + '</ul></section>';
    }).join('');
    return { html: groups, total: total };
  }

  var out, tabs, inp, clr, count, first = true;
  function renderTabs() {
    tabs.innerHTML = [{ id: 'all', name: 'Все' }].concat(C.categories).map(function (c) {
      var on = c.id === state.cat;
      return '<button type="button" class="tab' + (on ? ' on' : '') + '" data-cat="' + c.id + '" aria-pressed="' + on + '">' + esc(c.name) + '</button>';
    }).join('');
  }
  function syncUrl() {
    var p = new URLSearchParams();
    if (state.cat !== 'all') p.set('c', state.cat);
    if (state.q.trim()) p.set('q', state.q.trim());
    var qs = p.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (state.cat === 'all' && !state.q.trim() ? location.hash : '')); } catch (e) { /* noop */ }
  }
  function render(st) {
    st = st || state;
    var r = build(st);
    var html = r.total ? r.html :
      '<div class="p-empty"><p class="serif" style="margin:0;font-size:clamp(28px,3vw,36px)">Ничего не нашлось</p>' +
      '<p style="margin:0;max-width:420px;font:400 15px/1.6 \'Manrope\',sans-serif;color:#4A4341">' + (st.q.trim() ? 'По запросу «' + esc(st.q.trim()) + '»' + (st.cat !== 'all' ? ' в направлении «' + esc(C.category(st.cat).name) + '»' : '') + ' услуг нет.' : 'Услуг нет.') + ' Попробуйте другое слово или посмотрите все направления.</p>' +
      '<button type="button" class="btn btn-ghost" data-reset>Сбросить поиск и фильтры</button></div>';
    var swap = function () {
      out.innerHTML = html;
      out.classList.remove('fading');
      if (!first && VL.animateIn) VL.animateIn(out, { stagger: 60 });
    };
    if (!first && !reduced && st === state) { out.classList.add('fading'); setTimeout(swap, 120); } else swap();
    count.textContent = 'Найдено: ' + svcPlural(r.total);
    clr.hidden = !st.q;
    if (st === state) syncUrl();
    first = false;
  }

  VL.ready(function () {
    out = $('#price-out'); tabs = $('#price-tabs'); inp = $('#price-q'); clr = $('#price-q-clear'); count = $('#price-count');
    if (!out) return;
    var intro = $('#price-intro');
    if (intro) intro.textContent = svcPlural(C.count()) + ' в ' + C.categories.length + ' направлениях. Цены в рублях и включают материалы. Если стоимость зависит от длины волос или длительности, вы выберете вариант при записи — итог не изменится по дороге.';
    var c0 = VL.qs('c'), q0 = VL.qs('q');
    if (c0 && C.category(c0)) state.cat = c0;
    if (q0) { state.q = q0; inp.value = q0; }
    renderTabs();
    render();
    // якорь #hair, #nails… — прокрутка к разделу после рендера
    var h = location.hash.slice(1);
    if (h && C.category(h)) setTimeout(function () { var t = document.getElementById(h); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 90, behavior: 'instant' }); }, 60);
    var on0 = tabs.querySelector('.on');
    if (on0 && state.cat !== 'all') tabs.scrollLeft = Math.max(0, on0.offsetLeft - tabs.offsetLeft - 24);

    var timer;
    inp.addEventListener('input', function () { state.q = inp.value; clearTimeout(timer); timer = setTimeout(function () { render(); }, 120); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Escape' && inp.value) { e.preventDefault(); inp.value = ''; state.q = ''; render(); } });
    clr.addEventListener('click', function () { inp.value = ''; state.q = ''; render(); inp.focus(); });
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.tab');
      if (!b) return;
      state.cat = b.dataset.cat;
      renderTabs();
      var nb = tabs.querySelector('[data-cat="' + state.cat + '"]');
      if (nb) { nb.focus(); if (nb.scrollIntoView) nb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduced ? 'auto' : 'smooth' }); }
      render();
    });
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var bs = $$('.tab', tabs), i = bs.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length].focus();
    });
    out.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset]')) { state.q = ''; state.cat = 'all'; inp.value = ''; renderTabs(); render(); inp.focus(); return; }
      if (e.target.closest('a,button')) return;
      // клик по строке — запись на эту услугу (не мешаем выделению текста)
      var li = e.target.closest('.prow');
      if (li && !(window.getSelection && String(window.getSelection()))) location.href = li.dataset.href;
    });

    // печать / «скачать» — всегда полный прайс
    $('#price-print').addEventListener('click', function () { window.print(); });
    window.addEventListener('beforeprint', function () { render({ q: '', cat: 'all' }); });
    window.addEventListener('afterprint', function () { render(); });
  });
})();
