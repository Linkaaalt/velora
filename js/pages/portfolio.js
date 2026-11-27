/* VELORA — портфолио: фильтры (направление + мастер, синхронизация с URL ?c=&m=), lightbox. */
(function () {
  'use strict';
  var VL = window.VL, esc = VL.esc, D = window.VELORA_DATA;

  var CATS = [['all', 'Все работы'], ['hair', 'Стрижки и укладки'], ['color', 'Окрашивание'], ['nails', 'Ногти'], ['brows', 'Брови и ресницы'], ['makeup', 'Макияж']];
  var DIMS = { 'pf-06': [1400, 601], 'pf-07': [1400, 700], 'pf-25': [1400, 933] };
  var SQUARE = ['pf-02', 'pf-05', 'pf-08', 'pf-09', 'pf-10', 'pf-14', 'pf-19', 'pf-21', 'pf-24', 'pf-26'];
  function dims(id) { return DIMS[id] || (SQUARE.indexOf(id) !== -1 ? [1254, 1254] : (/^pf-(03|04|12|17|20|22|27|30)$/.test(id) ? [1050, 1400] : [1120, 1400])); }

  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARROW_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>';
  var CROSS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';
  var ZOOM = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="6.5"></circle><path d="M16 16l4.5 4.5M11 8.5v5M8.5 11h5"></path></svg>';

  /* ------------------------------------------------------------ lightbox */
  function lightbox(items, start, opener) {
    var i = start, lastFocus = opener || document.activeElement, sx = 0, sy = 0;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ov = document.createElement('div');
    ov.className = 'lb';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="lb-in"><div class="lb-media"><img alt=""></div>' +
      '<div class="lb-panel"><span class="lb-pos" aria-live="polite" style="font:600 14px/1 \'Manrope\',sans-serif;color:#DCC6CB"></span>' +
      '<p class="disp lb-t"></p><dl class="lb-dl"></dl><a class="btn btn-white lb-book" style="margin-top:8px">Записаться на эту услугу</a>' +
      '<div class="lb-nav"><button type="button" class="lbb" data-d="-1" aria-label="Предыдущая работа">' + ARROW_L + '</button>' +
      '<button type="button" class="lbb" data-d="1" aria-label="Следующая работа">' + ARROW + '</button>' +
      '<button type="button" class="lbb" data-x aria-label="Закрыть" style="margin-left:auto">' + CROSS + '</button></div></div></div>';
    document.body.appendChild(ov);
    document.documentElement.classList.add('vl-lock');
    var img = ov.querySelector('.lb-media img');
    if (items.length < 2) VL.$$('[data-d]', ov).forEach(function (b) { b.hidden = true; });

    function fill() {
      var it = items[i];
      ov.setAttribute('aria-label', it.title);
      img.src = it.src; img.alt = it.title; img.width = it.w; img.height = it.h;
      ov.querySelector('.lb-pos').textContent = (i + 1) + ' из ' + items.length;
      ov.querySelector('.lb-t').textContent = it.title;
      ov.querySelector('.lb-dl').innerHTML =
        '<dt>Услуга</dt><dd>' + (it.svcHref ? '<a href="' + esc(it.svcHref) + '">' + esc(it.svc) + '</a>' : esc(it.svc)) + '</dd>' +
        (it.master ? '<dt>Мастер</dt><dd><a href="' + esc(it.master.href) + '">' + esc(it.master.name) + '</a></dd>' : '');
      ov.querySelector('.lb-book').href = it.book;
      [-1, 1].forEach(function (d) { var n = items[(i + d + items.length) % items.length]; new Image().src = n.src; });
    }
    function go(d) {
      if (items.length < 2) return;
      i = (i + d + items.length) % items.length;
      if (reduce) { fill(); return; }
      img.classList.add(d > 0 ? 'out-l' : 'out-r');
      setTimeout(function () {
        fill();
        img.style.transition = 'none';
        img.classList.remove('out-l', 'out-r');
        img.classList.add(d > 0 ? 'out-r' : 'out-l');
        void img.offsetWidth;
        img.style.transition = '';
        img.classList.remove('out-l', 'out-r');
      }, 180);
    }
    function close() {
      ov.classList.remove('show');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { ov.remove(); if (!document.querySelector('.vl-overlay,.lb')) document.documentElement.classList.remove('vl-lock'); }, reduce ? 0 : 250);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        var f = VL.$$('button:not([hidden]),a[href]', ov);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    ov.addEventListener('click', function (e) {
      var d = e.target.closest('[data-d]');
      if (d) return go(+d.dataset.d);
      if (e.target.closest('[data-x]') || e.target === ov || e.target.classList.contains('lb-in') || e.target.classList.contains('lb-media')) close();
    });
    var media = ov.querySelector('.lb-media');
    media.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    media.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('keydown', onKey);
    fill();
    requestAnimationFrame(function () { ov.classList.add('show'); ov.querySelector('[data-x]').focus(); });
  }


  function item(p) {
    var s = VL.catalog.serviceByName(p.service), m = VL.catalog.master(p.master), dm = dims(p.id);
    var bid = s ? VL.catalog.bookId(s.cat, s.id) : null;
    var masterOk = m && s && s.masters.indexOf(m.id) !== -1;
    return {
      p: p, cat: p.category, mid: m ? m.id : null,
      src: 'assets/images/' + p.image, w: dm[0], h: dm[1], title: p.title, svc: p.service,
      svcHref: s ? VL.url.service(s.cat, s.id) : null,
      master: m ? { name: m.name, href: VL.url.master(m.slug) } : null,
      book: VL.url.booking({ items: bid ? [bid] : [], master: masterOk ? m.id : null })
    };
  }

  VL.ready(function () {
    var grid = document.getElementById('pf-grid');
    if (!grid) return;
    var tabsEl = document.getElementById('pf-tabs'), sel = document.getElementById('pf-m'), countEl = document.getElementById('pf-count');
    var empty = document.getElementById('pf-empty'), emptyT = document.getElementById('pf-empty-t');
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var all = D.portfolio.map(item);

    // мастера, у которых есть работы
    var withWorks = VL.catalog.masters.filter(function (m) { return all.some(function (x) { return x.mid === m.id; }); });
    sel.innerHTML = '<option value="all">Все мастера</option>' + withWorks.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join('');

    tabsEl.innerHTML = CATS.map(function (t) {
      return '<button type="button" class="tab" data-c="' + t[0] + '" aria-pressed="false">' + esc(t[1]) + '</button>';
    }).join('');

    grid.innerHTML = all.map(function (x, i) {
      var who = x.master ? '<a href="' + esc(x.master.href) + '">' + esc(x.master.name) + '</a>' : '';
      return '<figure data-i="' + i + '"><button type="button" class="pfi" aria-label="Открыть: ' + esc(x.title) + (x.master ? ', мастер ' + esc(x.master.name) : '') + '">' +
        '<img src="' + esc(x.src) + '" alt="' + esc(x.title) + '" loading="lazy" width="' + x.w + '" height="' + x.h + '" style="display:block;width:100%;height:auto"><span class="zm" aria-hidden="true">' + ZOOM + '</span></button>' +
        '<figcaption style="display:flex;flex-direction:column;gap:2px"><span style="font:700 15px/1.35 \'Manrope\',sans-serif">' + esc(x.title) + '</span><span style="font:500 14px/1.35 \'Manrope\',sans-serif;color:#6E6663">' + who + '</span></figcaption></figure>';
    }).join('');
    var figs = VL.$$('figure', grid);

    // начальное состояние из URL
    var c = VL.qs('c'), mq = VL.qs('m');
    if (!CATS.some(function (t) { return t[0] === c; })) c = 'all';
    var mm = mq ? VL.catalog.master(mq) : null;
    var m = mm && withWorks.indexOf(mm) !== -1 ? mm.id : 'all';
    var vis = [];

    function syncUrl() {
      if (!history.replaceState) return;
      var u = new URL(location.href);
      if (c === 'all') u.searchParams.delete('c'); else u.searchParams.set('c', c);
      if (m === 'all') u.searchParams.delete('m'); else u.searchParams.set('m', VL.catalog.master(m).slug);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }

    function stagger() {
      if (reduce) return;
      if (typeof VL.animateIn === 'function') { VL.animateIn(grid, { stagger: 35, selector: 'figure:not([hidden])' }); return; }
      var shown = figs.filter(function (f) { return !f.hidden; });
      shown.forEach(function (f, k) {
        f.style.transition = 'none'; f.style.opacity = '0'; f.style.transform = 'translateY(14px)';
        void f.offsetWidth;
        f.style.transition = 'opacity .45s cubic-bezier(.2,.7,.2,1) ' + Math.min(k, 12) * 35 + 'ms, transform .45s cubic-bezier(.2,.7,.2,1) ' + Math.min(k, 12) * 35 + 'ms';
        f.style.opacity = ''; f.style.transform = '';
      });
    }

    function apply(animate, fromUser) {
      if (sel.value !== m) sel.value = m;
      VL.$$('.tab', tabsEl).forEach(function (b) {
        var on = b.dataset.c === c;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      function update() {
        vis = [];
        figs.forEach(function (f, i) {
          var x = all[i], on = (c === 'all' || x.cat === c) && (m === 'all' || x.mid === m);
          f.hidden = !on;
          if (on) vis.push(i);
        });
        countEl.textContent = 'Показано работ: ' + vis.length;
        empty.hidden = vis.length > 0;
        if (!vis.length) {
          var mn = m !== 'all' ? VL.catalog.master(m) : null;
          var cn = (CATS.find(function (t) { return t[0] === c; }) || [])[1];
          emptyT.textContent = mn ? mn.name + ' пока не добавила работы в направление «' + cn + '». Посмотрите все её работы или работы других мастеров.' : 'В этом направлении пока нет работ.';
        }
        grid.classList.remove('fading');
        if (animate) stagger();
      }
      if (animate && !reduce) { grid.classList.add('fading'); setTimeout(update, 180); } else update();
      if (fromUser) syncUrl();
    }

    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.tab');
      if (!b || b.dataset.c === c) return;
      c = b.dataset.c;
      apply(true, true);
      if (b.scrollIntoView && tabsEl.scrollWidth > tabsEl.clientWidth) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
    function onSel() { if (sel.value === m) return; m = sel.value || 'all'; apply(true, true); }
    sel.addEventListener('change', onSel);
    sel.addEventListener('input', onSel);
    document.getElementById('pf-reset').addEventListener('click', function () { c = 'all'; m = 'all'; apply(true, true); });

    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.pfi');
      if (!b) return;
      var i = +b.closest('figure').dataset.i;
      var list = vis.map(function (k) { return all[k]; });
      lightbox(list, vis.indexOf(i), b);
    });

    apply(false, false);
    var onTab = tabsEl.querySelector('.tab.on');
    if (onTab && tabsEl.scrollWidth > tabsEl.clientWidth) tabsEl.scrollLeft += onTab.getBoundingClientRect().left - tabsEl.getBoundingClientRect().left - 20;
  });
})();
