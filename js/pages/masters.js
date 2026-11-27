/* VELORA — страница «Мастера»: фильтр по специализации, карточки, ближайшее окно. */
(function () {
  'use strict';
  var VL = window.VL, esc = VL.esc;

  var FILTERS = [['all', 'Все'], ['hair', 'Волосы и цвет'], ['nails', 'Ногти'], ['brows', 'Брови и ресницы'], ['makeup', 'Макияж'], ['care', 'Уход и SPA']];
  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';

  /* «Сегодня, 18:30» / «Завтра, 11:00» / «Пт, 4 декабря, 10:00» */
  function slotLabel(f) {
    var t = VL.date.today(), time = VL.fmt.hm(f.t);
    if (f.date === t) return 'Сегодня, ' + time;
    if (f.date === VL.date.add(t, 1)) return 'Завтра, ' + time;
    return VL.fmt.Day(f.date) + ', ' + time;
  }

  function years(n) { return n + '\u00a0' + VL.fmt.plural(n, 'год', 'года', 'лет'); }

  function card(m) {
    var prof = VL.url.master(m.slug);
    var f = VL.schedule.firstFree(m.id, null, 60);
    var free = f
      ? '<a class="mfree" href="' + esc(VL.url.booking({ master: m.id, date: f.date })) + '" title="Ближайшее свободное время — записаться на этот день">' + esc(slotLabel(f)) + '</a>'
      : '<span class="mfree none">Нет свободных окон</span>';
    return '<article data-spec="' + esc(m.specialization) + '">' +
      '<a href="' + esc(prof) + '" class="card mcard" aria-label="Профиль: ' + esc(m.name) + '"><div class="frame" style="aspect-ratio:3/4">' +
      '<img src="' + esc(m.image) + '" alt="Портрет: ' + esc(m.name) + '" loading="lazy" width="1050" height="1400" style="width:100%;height:100%;object-fit:cover">' +
      '<span class="reveal" aria-hidden="true">Профиль мастера' + ARROW + '</span></div></a>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><a href="' + esc(prof) + '" class="disp nmlink">' + esc(m.name) + '</a>' +
      '<span style="font:500 16px/1.45 \'Manrope\',sans-serif;color:#4A4341">' + esc(m.role) + ' · опыт ' + esc(years(m.experienceYears)) + '</span>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:4px">' +
      m.skills.map(function (s) { return '<span class="chip" style="min-height:30px;font-size:13px">' + esc(s) + '</span>'; }).join('') +
      '</div></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;border-top:1px solid #E5DFDB;padding-top:14px;margin-top:auto">' + free +
      '<a href="' + esc(VL.url.booking({ master: m.id })) + '" class="lnk" aria-label="Записаться к мастеру: ' + esc(m.name) + '">Записаться</a></div>' +
      '</article>';
  }

  VL.ready(function () {
    var tabsEl = document.getElementById('m-tabs'), grid = document.getElementById('m-grid'), countEl = document.getElementById('m-count');
    if (!tabsEl || !grid) return;
    var masters = VL.catalog.masters;
    var valid = FILTERS.map(function (x) { return x[0]; });
    var cur = VL.qs('spec');
    if (valid.indexOf(cur) === -1) cur = 'all';

    grid.innerHTML = masters.map(card).join('');
    var cards = VL.$$('article', grid);

    tabsEl.innerHTML = FILTERS.map(function (t) {
      var n = t[0] === 'all' ? masters.length : masters.filter(function (m) { return m.specialization === t[0]; }).length;
      return '<button type="button" class="tab" data-f="' + t[0] + '" aria-pressed="false" title="' + esc(t[1] + ': ' + n) + '">' + esc(t[1]) + '</button>';
    }).join('');

    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, fadeT;
    function show() {
      cards.forEach(function (c) { c.hidden = !(cur === 'all' || c.dataset.spec === cur); });
      grid.classList.remove('fading');
    }
    function apply(push) {
      var n = cards.filter(function (c) { return cur === 'all' || c.dataset.spec === cur; }).length;
      if (push && !reduce) {
        clearTimeout(fadeT);
        grid.classList.add('fading');
        fadeT = setTimeout(function () {
          show();
          if (typeof VL.animateIn === 'function') VL.animateIn(grid, { stagger: 60, selector: 'article:not([hidden])' });
        }, 180);
      } else show();
      VL.$$('.tab', tabsEl).forEach(function (b) {
        var on = b.dataset.f === cur;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      countEl.textContent = 'Показано мастеров: ' + n;
      if (push && history.replaceState) {
        var u = new URL(location.href);
        if (cur === 'all') u.searchParams.delete('spec'); else u.searchParams.set('spec', cur);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      }
    }

    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.tab');
      if (!b) return;
      cur = b.dataset.f;
      apply(true);
      if (b.scrollIntoView && tabsEl.scrollWidth > tabsEl.clientWidth) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
    apply(false);
    var onTab = tabsEl.querySelector('.tab.on');
    if (onTab && tabsEl.scrollWidth > tabsEl.clientWidth) tabsEl.scrollLeft += onTab.getBoundingClientRect().left - tabsEl.getBoundingClientRect().left - 20;
  });
})();
