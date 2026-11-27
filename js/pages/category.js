/* VELORA — страница направления: category.html?c=<id> */
(function () {
  'use strict';
  var C = VL.catalog, F = VL.fmt, esc = VL.esc, $ = VL.$;
  var ARR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARR22 = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARR_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>';

  var IMG_ALT = {
    hair: 'Стилист завершает стрижку-каре', color: 'Длинные волосы с медово-карамельным AirTouch', nails: 'Руки с бордовым гель-лаком на травертине',
    brows: 'Ухоженная бровь и ламинированные ресницы', makeup: 'Вечерний макияж с винными губами', face: 'Уход за лицом: руки косметолога у скул гостьи', spa: 'SPA-кабинет: лён, тёплые камни, свеча'
  };
  var EXTRA = {
    hair: 'Каждая стрижка начинается с разговора о том, сколько времени вы готовы уделять укладке.',
    color: 'Оттенок подбираем при дневном свете и заранее говорим, сколько визитов понадобится до результата.',
    nails: 'Инструменты проходят полный цикл стерилизации, крафт-пакет вскрываем при вас.',
    brows: 'Мастер подбирает форму по пропорциям лица и согласует её с вами до окрашивания.',
    makeup: 'Перед важным событием можно прийти на пробный образ — и спокойно всё обсудить.',
    face: 'Средства подбираем по типу кожи и сезону. Только косметический уход, без аппаратных и инъекционных процедур.',
    spa: 'Тёплый кабинет, мягкий свет и чай после процедуры — часть визита, а не дополнительная опция.'
  };
  var RELATED = { hair: ['color', 'brows'], color: ['hair', 'face'], nails: ['spa', 'brows'], brows: ['makeup', 'face'], makeup: ['brows', 'hair'], face: ['spa', 'makeup'], spa: ['face', 'nails'] };
  var SPACE = [
    { img: 'int-05-treatment-room.webp', title: 'Кабинет ухода', alt: 'Кабинет ухода: кушетка, льняной текстиль и тёплый свет' },
    { img: 'int-06-waiting-lounge.webp', title: 'Зона отдыха', alt: 'Зона отдыха VELORA с креслами и чаем' },
    { img: 'int-02-reception.webp', title: 'Ресепшен', alt: 'Ресепшен VELORA из светлого дуба' },
    { img: 'int-07-entrance.webp', title: 'Вход со двора', alt: 'Вход в VELORA: дубовая дверь и олива в кадке' }
  ];

  function plural(n, a, b, c) { return n + ' ' + F.plural(n, a, b, c); }
  function freeLabel(slot) {
    if (!slot) return null;
    var t = VL.date.today();
    var d = slot.date === t ? 'Сегодня' : slot.date === VL.date.add(t, 1) ? 'Завтра' : F.Day(slot.date);
    return d + ', ' + F.hm(slot.t);
  }
  function row(s) {
    var vars = s.variants.length > 1 ? '<span class="vars-line">' + s.variants.map(function (v) { return esc(v.label) + ' ' + F.num(v.price); }).join(' · ') + '</span>' : '';
    return '<a href="' + VL.url.service(s.cat, s.id) + '" class="row" aria-label="' + esc(s.name + ', ' + s.priceLabel + ', ' + s.durationLabel) + '">' +
      '<span style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="disp nm" style="font-size:23px;font-weight:500;line-height:1.25;transition:color .2s">' + esc(s.name) + '</span>' +
      '<span style="font:400 15px/1.45 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.description) + '</span>' + vars + '<span class="dur-m">' + esc(s.durationLabel) + '</span></span>' +
      '<span class="dur" style="font:500 15px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.durationLabel) + '</span>' +
      '<span style="font:700 18px/1.3 \'Manrope\',sans-serif;text-align:right;white-space:nowrap">' + esc(s.priceLabel) + '</span>' +
      '<span class="go" aria-hidden="true">' + ARR + '</span></a>';
  }

  /* ---------- выбор услуги для записи (модалка) ---------- */
  function pickService(c) {
    VL.modal({
      label: 'Запись: ' + c.name,
      html: '<p class="kicker" style="margin:0">Онлайн-запись</p><h2 class="vl-h3">Какая услуга нужна?</h2>' +
        '<p class="vl-body" style="margin-top:-6px">Направление «' + esc(c.name) + '». Мастера и время выберете на следующем шаге.</p>' +
        '<div class="pick-list">' + c.services.map(function (s) {
          return '<a href="' + VL.url.booking({ items: [C.bookId(c.id, s.id)] }) + '"><span>' + esc(s.name) + '<small>' + esc(s.durationLabel) + (s.variants.length > 1 ? ' · вариант уточните при записи' : '') + '</small></span><b>' + esc(s.priceLabel) + '</b></a>';
        }).join('') + '</div>' +
        '<div class="vl-actions"><a class="btn btn-outline" href="booking.html">Выбрать несколько услуг</a></div>'
    });
  }

  /* ---------- lightbox ---------- */
  function swipe(target, cb) {
    var x0 = null, y0 = null;
    target.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    target.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) cb(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function lightbox(list, start) {
    var i = start || 0;
    var m = VL.modal({
      label: 'Просмотр работы', wide: true,
      html: '<div class="lb-stage"><img alt=""></div><div class="lb-bar"><div class="lb-cap"><b></b><span></span></div>' +
        '<div class="lb-nav"><button type="button" data-p aria-label="Предыдущая работа">' + ARR_L + '</button><span class="lb-pos" aria-live="polite"></span><button type="button" data-n aria-label="Следующая работа">' + ARR + '</button></div></div><div class="lb-acts"></div>',
      onClose: function () { document.removeEventListener('keydown', onKey); }
    });
    var el = m.el, img = el.querySelector('.lb-stage img');
    el.classList.add('lb');
    function show(k) {
      i = (k + list.length) % list.length;
      var p = list[i], cat = C.category(p.category), master = C.master(p.master);
      var svc = cat && cat.services.find(function (x) { return x.name === p.service; });
      img.classList.add('ld');
      img.onload = function () { img.classList.remove('ld'); };
      img.src = 'assets/images/' + p.image;
      img.alt = p.title + (p.masterName ? ', мастер ' + p.masterName : '');
      el.querySelector('.lb-cap b').textContent = p.title;
      el.querySelector('.lb-cap span').textContent = [p.masterName, p.service].filter(Boolean).join(' · ');
      el.querySelector('.lb-pos').textContent = (i + 1) + ' / ' + list.length;
      el.querySelector('.lb-acts').innerHTML =
        (svc ? '<a href="' + VL.url.booking({ items: [C.bookId(svc.cat, svc.id)], master: master ? master.id : null }) + '">Записаться на «' + esc(svc.name) + '»</a><a href="' + VL.url.service(svc.cat, svc.id) + '">Об услуге</a>' : '') +
        (master ? '<a href="' + VL.url.master(master.slug) + '">Мастер: ' + esc(master.name) + '</a>' : '');
    }
    function onKey(e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    }
    document.addEventListener('keydown', onKey);
    el.querySelector('[data-p]').addEventListener('click', function () { show(i - 1); });
    el.querySelector('[data-n]').addEventListener('click', function () { show(i + 1); });
    swipe(el.querySelector('.lb-stage'), function (d) { show(i + d); });
    show(i);
  }

  /* ---------- рендер ---------- */
  function render(c) {
    var masters = C.mastersForCat(c.id).filter(Boolean);
    var works = (VL.data.portfolio || []).filter(function (p) { return p.category === c.id; });
    var dur = 60;

    var switcher = '<nav class="switch" aria-label="Другие направления">' + C.categories.map(function (x) {
      return '<a href="' + VL.url.category(x.id) + '"' + (x.id === c.id ? ' aria-current="page"' : '') + '>' + esc(x.name) + '</a>';
    }).join('') + '</nav>';

    var hero = '<section class="wrap" style="padding-top:32px;padding-bottom:96px">' +
      '<nav aria-label="Хлебные крошки" class="crumbs"><a href="index.html">Главная</a><span aria-hidden="true">/</span><a href="services.html">Услуги</a><span aria-hidden="true">/</span><span aria-current="page" style="color:#211D1C">' + esc(c.name) + '</span></nav>' +
      '<div style="padding-top:24px">' + switcher + '</div>' +
      '<div class="cat-hero" style="display:flex;flex-wrap:wrap;gap:48px clamp(48px,6vw,96px);align-items:stretch;padding-top:40px">' +
      '<div style="flex:1 1 440px;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:28px"><p class="kicker">Направление</p><h1 class="h1 cat-h1">' + esc(c.name) + '</h1>' +
      '<p class="lead" style="max-width:520px">' + esc(c.description) + (EXTRA[c.id] ? ' ' + esc(EXTRA[c.id]) : '') + '</p>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px"><span class="chip">' + plural(c.services.length, 'услуга', 'услуги', 'услуг') + '</span><span class="chip">от ' + F.money(c.priceFrom) + '</span><span class="chip">' + plural(masters.length, 'мастер', 'мастера', 'мастеров') + '</span></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center"><button type="button" class="btn btn-wine" data-pick>Записаться на услугу</button><a href="#svc-t" class="alink">Цены ' + ARR + '</a></div></div>' +
      '<img class="cat-img" src="assets/images/' + esc(c.image) + '" alt="' + esc(IMG_ALT[c.id] || c.name) + '" fetchpriority="high" style="flex:1.2 1 520px;min-width:0;width:100%;aspect-ratio:4/3;object-fit:cover"></div></section>';

    var list = '<section aria-labelledby="svc-t" style="background:#FFFFFF"><div class="wrap sec" style="padding-top:104px;padding-bottom:104px;display:flex;flex-wrap:wrap;gap:40px clamp(48px,7vw,120px)">' +
      '<div style="flex:0 1 320px;display:flex;flex-direction:column;gap:16px"><h2 id="svc-t" class="h2">Услуги и цены</h2>' +
      '<p class="body">' + (c.services.some(function (s) { return s.variants.length > 1; }) ? 'Если цена зависит от длины или длительности, вариант выбирается при записи — итог виден до подтверждения.' : 'Цена фиксируется при записи и не меняется на месте. Без предоплаты — оплата после визита.') + '</p>' +
      '<a href="prices.html#' + c.id + '" class="alink">Весь прайс ' + ARR + '</a></div>' +
      '<div data-stagger style="flex:1 1 600px;min-width:0;border-top:1.5px solid #211D1C">' + c.services.map(row).join('') + '</div></div></section>';

    var team = '<section aria-labelledby="m-t" class="wrap sec" style="padding-top:104px;padding-bottom:104px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:48px"><h2 id="m-t" class="h2">Мастера направления</h2><a href="masters.html" class="alink">Все мастера ' + ARR + '</a></div>' +
      '<div data-stagger style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),' + (masters.length < 3 ? '360px' : '1fr') + '));gap:40px 24px">' + masters.map(function (m) {
        var f = freeLabel(VL.schedule.firstFree(m.id, null, dur));
        return '<a href="' + VL.url.master(m.slug) + '" class="card mcard"><div class="frame" style="aspect-ratio:3/4"><img src="' + esc(m.image) + '" alt="Портрет: ' + esc(m.name) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover"><span class="reveal" aria-hidden="true">Познакомиться' + ARR + '</span></div>' +
          '<div style="display:flex;flex-direction:column;gap:6px"><span class="disp nm" style="font-size:28px;font-weight:500;line-height:1.1;transition:color .2s">' + esc(m.name) + '</span>' +
          '<span style="font:500 16px/1.45 \'Manrope\',sans-serif;color:#4A4341">' + esc(m.role) + ' · ' + plural(m.experienceYears, 'год', 'года', 'лет') + '</span>' +
          '<span class="free' + (f ? '' : ' none') + '">' + (f ? 'Ближайшее: ' + esc(f) : 'Свободных окон пока нет') + '</span></div></a>';
      }).join('') + '</div></section>';

    var gallery;
    if (works.length) {
      gallery = '<section aria-labelledby="w-t" style="background:#F0ECE7"><div class="wrap sec" style="padding-top:104px;padding-bottom:104px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:48px"><h2 id="w-t" class="h2">Работы</h2><a href="portfolio.html?c=' + c.id + '" class="alink">Всё портфолио ' + ARR + '</a></div>' +
        '<div class="wgrid" data-stagger style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:32px 20px">' + works.slice(0, 8).map(function (p, k) {
          return '<button type="button" class="wk" data-w="' + k + '" aria-label="Открыть работу: ' + esc(p.title) + ', мастер ' + esc(p.masterName) + '"><span class="frame" style="aspect-ratio:3/4;display:block"><img src="assets/images/' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></span>' +
            '<span class="wt" style="font:600 15px/1.4 \'Manrope\',sans-serif;transition:color .2s">' + esc(p.title) + ' · <span class="muted">' + esc(p.masterName) + '</span></span></button>';
        }).join('') + '</div>' +
        (VL.data.demo && VL.data.demo.demoMode ? '<p data-demo style="margin:24px 0 0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">Иллюстративная фотосессия демонстрационного проекта.</p>' : '') + '</div></section>';
    } else {
      gallery = '<section aria-labelledby="w-t" style="background:#F0ECE7"><div class="wrap sec" style="padding-top:104px;padding-bottom:104px"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:48px"><div style="display:flex;flex-direction:column;gap:14px"><h2 id="w-t" class="h2">Где проходит визит</h2><p class="body" style="max-width:560px">Результат ухода сложно показать на фото, поэтому покажем пространство: тишина, тёплый свет и никакой спешки.</p></div><a href="about.html" class="alink">О салоне ' + ARR + '</a></div>' +
        '<div data-stagger style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:32px 20px">' + SPACE.map(function (p) {
          return '<figure style="margin:0;display:flex;flex-direction:column;gap:14px"><span class="frame" style="aspect-ratio:3/4;display:block;overflow:hidden"><img src="assets/images/' + p.img + '" alt="' + esc(p.alt) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></span><figcaption style="font:600 15px/1.4 \'Manrope\',sans-serif">' + esc(p.title) + '</figcaption></figure>';
        }).join('') + '</div></div></section>';
    }

    var rel = (RELATED[c.id] || []).map(C.category).filter(Boolean);
    var related = '<section aria-labelledby="r-t" class="wrap sec" style="padding-top:104px;padding-bottom:120px"><h2 id="r-t" class="h2" style="margin-bottom:48px">Часто выбирают вместе</h2>' +
      '<div data-stagger style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:40px 32px">' + rel.map(function (x) {
        return '<a href="' + VL.url.category(x.id) + '" class="card"><div class="frame" style="aspect-ratio:16/10"><img src="assets/images/' + esc(x.image) + '" alt="' + esc(IMG_ALT[x.id] || x.name) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover"></div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:16px"><span class="disp nm" style="font-size:30px;font-weight:500;transition:color .2s">' + esc(x.name) + '</span>' + ARR22 + '</div>' +
          '<p class="body" style="margin:0">' + esc(x.description) + '</p><span style="font:600 14px/1.4 \'Manrope\',sans-serif;color:#6E6663">' + plural(x.services.length, 'услуга', 'услуги', 'услуг') + ' · от ' + F.money(x.priceFrom) + '</span></a>';
      }).join('') + '</div></section>';

    var cta = '<section style="background:#451D2A;color:#FFFFFF"><div class="wrap sec" style="padding-top:88px;padding-bottom:88px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:32px">' +
      '<div style="display:flex;flex-direction:column;gap:12px;max-width:640px"><h2 class="disp" style="margin:0;font-weight:500;font-size:clamp(34px,3.6vw,52px);line-height:1.05">Запишитесь онлайн</h2>' +
      '<p style="margin:0;font:400 18px/1.6 \'Manrope\',sans-serif;color:#EADDE0">Выберите услугу направления «' + esc(c.name) + '», мастера и удобное время. Без предоплаты — оплата после визита.</p></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:12px"><button type="button" class="btn btn-white" data-pick>Выбрать услугу</button><a href="' + VL.data.salon.phoneHref + '" class="btn btn-outline-l">Позвонить</a></div></div></section>';

    var root = $('#page-root');
    root.innerHTML = hero + list + team + gallery + related + cta;
    root.addEventListener('click', function (e) {
      if (e.target.closest('[data-pick]')) { pickService(c); return; }
      var w = e.target.closest('[data-w]');
      if (w) lightbox(works.slice(0, 8), +w.dataset.w);
    });
    var on = root.querySelector('.switch [aria-current]');
    if (on) { var sw = on.parentNode; sw.scrollLeft = Math.max(0, on.offsetLeft - sw.offsetLeft - 24); }
  }

  VL.ready(function () {
    var id = VL.qs('c') || 'hair';
    var c = C.category(id);
    if (!c) { location.replace(VL.url.notFound()); return; }
    document.title = c.name + ' — услуги и цены | VELORA';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', c.description);
    render(c);
  });
})();
