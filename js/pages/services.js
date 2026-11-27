/* VELORA — каталог услуг: редакционный вид, поиск и фильтр по направлениям */
(function () {
  'use strict';
  var C = VL.catalog, F = VL.fmt, esc = VL.esc, $ = VL.$, $$ = VL.$$;
  var ARR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var IMG_ALT = {
    hair: 'Стилист завершает стрижку-каре', color: 'Длинные волосы с медово-карамельным AirTouch', nails: 'Руки с бордовым гель-лаком на травертине',
    brows: 'Ухоженная бровь и ламинированные ресницы', makeup: 'Вечерний макияж с винными губами', face: 'Уход за лицом: руки косметолога у скул гостьи', spa: 'SPA-кабинет: лён, тёплые камни, свеча'
  };
  var PREVIEW = 4; // сколько услуг показывать в редакционном виде
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = { q: '', cat: 'all' };

  function svcPlural(n) { return n + ' ' + F.plural(n, 'услуга', 'услуги', 'услуг'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е'); }
  /* подсветка совпадения: работает по исходной строке, сравнение без учёта регистра и ё */
  function hl(text, q) {
    if (!q) return esc(text);
    var i = norm(text).indexOf(q);
    if (i === -1) return esc(text);
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }
  function row(s, q, withCat) {
    var meta = (withCat ? hl(s.catName, q) + ' · ' : '') + hl(s.description, q);
    return '<a href="' + VL.url.service(s.cat, s.id) + '" class="row" aria-label="' + esc(s.name + ', ' + s.priceLabel + ', ' + s.durationLabel) + '">' +
      '<span style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="disp nm" style="font-size:22px;font-weight:500;line-height:1.25;transition:color .2s">' + hl(s.name, q) + '</span>' +
      '<span class="meta2">' + meta + '</span><span class="dur-m">' + esc(s.durationLabel) + '</span></span>' +
      '<span class="dur" style="font:500 15px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.durationLabel) + '</span>' +
      '<span style="font:700 17px/1.3 \'Manrope\',sans-serif;text-align:right;white-space:nowrap">' + esc(s.priceLabel) + '</span>' +
      '<span class="go" aria-hidden="true">' + ARR + '</span></a>';
  }

  function editorial() {
    return C.categories.map(function (c, k) {
      var more = c.services.length - PREVIEW;
      return '<section aria-labelledby="c-' + c.id + '" id="' + c.id + '" style="background:' + (k % 2 ? '#FAF9F6' : '#FFFFFF') + '">' +
        '<div class="wrap cat-sec" style="padding-top:96px;padding-bottom:96px;display:flex;flex-wrap:wrap;flex-direction:' + (k % 2 ? 'row-reverse' : 'row') + ';gap:48px clamp(48px,6vw,96px);align-items:center">' +
        '<a href="' + VL.url.category(c.id) + '" class="cat-img" aria-label="Направление: ' + esc(c.name) + '"><img src="assets/images/' + esc(c.image) + '" alt="' + esc(IMG_ALT[c.id] || c.name) + '" loading="lazy" style="display:block;width:100%;aspect-ratio:4/5;object-fit:cover"></a>' +
        '<div style="flex:1.3 1 520px;min-width:0;display:flex;flex-direction:column;gap:24px">' +
        '<p class="kicker">' + svcPlural(c.services.length) + ' · от ' + F.money(c.priceFrom) + '</p>' +
        '<h2 id="c-' + c.id + '" class="h2"><a href="' + VL.url.category(c.id) + '" style="color:inherit;text-decoration:none">' + esc(c.name) + '</a></h2>' +
        '<p class="lead" style="max-width:560px">' + esc(c.description) + '</p>' +
        '<div style="border-top:1.5px solid #211D1C">' + c.services.slice(0, PREVIEW).map(function (s) { return row(s, ''); }).join('') + '</div>' +
        '<a href="' + VL.url.category(c.id) + '" class="alink">' + (more > 0 ? 'Все ' + svcPlural(c.services.length) + ' направления «' + esc(c.name) + '»' : 'Подробнее о направлении «' + esc(c.name) + '»') + ' ' + ARR + '</a>' +
        '</div></div></section>';
    }).join('');
  }

  function results() {
    var q = norm(state.q.trim());
    var list = C.allServices().filter(function (s) {
      if (state.cat !== 'all' && s.cat !== state.cat) return false;
      return !q || norm(s.name + ' ' + s.description + ' ' + s.catName).indexOf(q) !== -1;
    });
    var cat = C.category(state.cat);
    var html = '<section class="wrap" style="padding-top:16px;padding-bottom:112px">' +
      '<div class="res-head"><p id="svc-count" aria-live="polite" style="margin:0;font:500 15px/1.4 \'Manrope\',sans-serif;color:#6E6663">Найдено: ' + svcPlural(list.length) + '</p>' +
      (cat && !q ? '<a href="' + VL.url.category(cat.id) + '" class="alink" style="font-size:15px">Страница направления «' + esc(cat.name) + '» ' + ARR + '</a>' : '') + '</div>';
    if (!list.length) {
      html += '<div style="border:1px solid #E5DFDB;background:#FFFFFF;padding:clamp(40px,6vw,72px) clamp(20px,4vw,32px);display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center">' +
        '<p class="disp" style="margin:0;font-size:clamp(28px,3vw,36px)">Ничего не нашлось</p>' +
        '<p class="lead" style="max-width:440px">' + (state.q.trim() ? 'По запросу «' + esc(state.q.trim()) + '»' + (cat ? ' в направлении «' + esc(cat.name) + '»' : '') + ' услуг нет.' : 'В этом направлении нет услуг.') + ' Проверьте написание или посмотрите все направления.</p>' +
        '<button type="button" class="btn btn-outline" data-reset>Показать все услуги</button></div>';
    } else {
      html += '<div id="svc-list" style="border-top:1.5px solid #211D1C">' + list.map(function (s) { return row(s, q, state.cat === 'all'); }).join('') + '</div>';
    }
    return html + '</section>';
  }

  var out, tabs, inp, clr, firstRender = true;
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
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) { /* file:// */ }
  }
  function render() {
    var filtered = !!state.q.trim() || state.cat !== 'all';
    var html = filtered ? results() : editorial();
    var mode = filtered ? 'list' : 'editorial';
    var swap = function () {
      out.innerHTML = html;
      out.dataset.mode = mode;
      out.classList.remove('fading');
      if (VL.animateIn) VL.animateIn(filtered ? ($('#svc-list') || out.firstChild) : out, { stagger: filtered ? 30 : 80 });
    };
    // при смене режима — короткое затухание, внутри режима — мгновенно
    if (!firstRender && !reduced && out.dataset.mode !== mode) { out.classList.add('fading'); setTimeout(swap, 180); }
    else swap();
    firstRender = false;
    clr.hidden = !state.q;
    syncUrl();
  }

  VL.ready(function () {
    out = $('#svc-out'); tabs = $('#svc-tabs'); inp = $('#svc-q'); clr = $('#svc-q-clear');
    if (!out) return;
    var kicker = $('#svc-kicker');
    if (kicker) kicker.textContent = svcPlural(C.count()) + ' · ' + C.categories.length + ' ' + F.plural(C.categories.length, 'направление', 'направления', 'направлений');
    var c0 = VL.qs('c'), q0 = VL.qs('q');
    if (c0 && C.category(c0)) state.cat = c0;
    if (q0) { state.q = q0; inp.value = q0; }
    renderTabs();
    render();
    var on0 = tabs.querySelector('.on');
    if (on0 && state.cat !== 'all') tabs.scrollLeft = Math.max(0, on0.offsetLeft - tabs.offsetLeft - 24);
    if (location.hash && !state.q && state.cat === 'all') {
      var t = document.getElementById(location.hash.slice(1));
      if (t) setTimeout(function () { window.scrollTo({ top: t.getBoundingClientRect().top + window.pageYOffset - 84, behavior: 'instant' }); }, 60);
    }

    var timer;
    inp.addEventListener('input', function () {
      state.q = inp.value;
      clearTimeout(timer);
      timer = setTimeout(render, 120);
    });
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
    // стрелки влево/вправо по табам
    tabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var bs = $$('.tab', tabs), i = bs.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length].focus();
    });
    out.addEventListener('click', function (e) {
      if (e.target.closest('[data-reset]')) {
        state.q = ''; state.cat = 'all'; inp.value = '';
        renderTabs(); render(); inp.focus();
      }
    });
  });
})();
