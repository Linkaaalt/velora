/* VELORA — страница акции: offer.html?o=<slug> (по умолчанию beauty-day). */
(function () {
  'use strict';
  var VL = window.VL, esc = VL.esc;

  /* Тексты акций (в data.js — только цены, состав и сроки). {until} — дата окончания. */
  var TEXT = {
    'beauty-day': {
      alt: 'Шёлковый платок, масло для волос и деревянный гребень на травертине',
      lead: 'Три услуги за один визит: руки, волосы и лицо готовы к вечеру. Мастера работают последовательно — вы не ждёте между процедурами.',
      terms: ['Все три услуги — в один день, одной записью', 'Понедельник — четверг, начало визита с 10:00 до 16:30', 'Действует до {until} включительно', 'Не суммируется с другими акциями и скидкой на первый визит', 'Замена услуги внутри пакета — только на равную по цене, по согласованию']
    },
    'perfect-brows': {
      alt: 'Инструменты бровиста на светлом камне',
      lead: 'Две процедуры у одного мастера: точная форма по пропорциям лица и укладка, которая держит направление волосков до шести недель.',
      terms: ['Обе услуги — в один день, одной записью', 'Любой день недели в часы работы салона', 'Действует до {until} включительно', 'Не суммируется с другими акциями и скидкой на первый визит', 'Окрашивание бровей можно добавить по цене прайса']
    },
    'hair-care': {
      alt: 'Средства для ухода за волосами на столике мастера',
      lead: 'Стрижка на средние волосы и восстанавливающий уход за один визит: форма обновится, а волосы получат питание и блеск после холодов и отопления.',
      terms: ['Стрижка и уход — в один визит у одного мастера', 'Цена указана для волос средней длины; для длинных стоимость стрижки считается по прайсу', 'Действует до {until} включительно', 'Не суммируется с другими акциями и скидкой на первый визит', 'Укладку после ухода можно добавить по цене прайса']
    },
    'first-visit': {
      alt: 'Гостья улыбается отражению в зеркале салона',
      lead: 'Скидка 15% на первую запись в VELORA. Выберите услуги и время онлайн, а на шаге контактов отметьте «Первый визит» — итог пересчитается автоматически.',
      terms: ['Только для гостей, которые ещё не записывались в VELORA', 'Скидка 15% на волосы, окрашивание, ногтевой сервис, брови и ресницы', 'Не распространяется на макияж, уход за лицом и SPA', 'Действует до {until} включительно', 'Не суммируется с другими акциями и комплексами']
    }
  };
  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var INFO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true" style="flex:none;margin-top:2px"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8v.5"></path></svg>';

  function endOf(iso) { var d = VL.date.parse(iso); d.setHours(23, 59, 59, 999); return d; }
  function isEnded(o) { return VL.date.today() > o.validUntil; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function joinOr(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' или ' + a[a.length - 1]; }

  /* Строка состава «Маникюр с покрытием 3 300» -> позиция каталога */
  function lineInfo(line) {
    var name = line.replace(/\s[\d\s]+$/, '');
    var price = parseInt(line.slice(name.length).replace(/\D/g, ''), 10) || 0;
    var items = VL.catalog.bookItems();
    var base = name.split(',')[0];
    var it = items.find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); }) || items.find(function (x) { return x.baseName === base; });
    var svc = it ? VL.catalog.service(it.cat, it.svcId) : null;
    return {
      name: name, price: price || (it ? it.price : 0), dur: it ? it.dur : 0, svc: svc,
      masters: it ? it.masters.map(function (id) { var m = VL.catalog.master(id); return m ? m.name : ''; }).filter(Boolean) : []
    };
  }

  function render(o) {
    var T = TEXT[o.slug] || { lead: '', terms: ['Действует до {until} включительно', 'Не суммируется с другими акциями'] };
    var ended = isEnded(o);
    var untilTxt = VL.fmt.date(o.validUntil);
    var daysPart = o.days ? o.days.split(',')[0] + ', ' : '';
    var isPack = !!o.services;
    var bookUrl = isPack ? VL.url.booking({ offer: o.slug }) : VL.url.booking();
    var h = '';

    /* HERO */
    var priceBlock;
    if (isPack) {
      var save = o.priceOld - o.price;
      priceBlock = '<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:10px 16px"><span class="disp" style="font-size:clamp(44px,5vw,56px);font-weight:500;line-height:1">' + VL.fmt.money(o.price) + '</span><s style="font:500 20px/1 \'Manrope\',sans-serif;color:#6E6663">' + VL.fmt.money(o.priceOld) + '</s><span class="badge" style="background:#F3E6E9;color:#852D45">Экономия ' + VL.fmt.money(save) + '</span></div>';
    } else {
      priceBlock = '<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:10px 16px"><span class="disp" style="font-size:clamp(64px,7vw,96px);font-weight:500;line-height:.9;letter-spacing:-.03em;color:#852D45">−' + esc(o.discount) + '</span><span style="font:600 16px/1.4 \'Manrope\',sans-serif;color:#4A4341">на первую запись</span></div>';
    }
    var timer = ended
      ? '<p class="ended-note">' + INFO + '<span>Акция завершилась ' + esc(untilTxt) + '. Посмотрите действующие предложения — возможно, найдётся похожее.</span></p>'
      : '<div class="timer" role="timer" aria-label="До окончания акции"><span class="lbl">До конца акции</span>' +
        '<span class="u"><b data-u="d">0</b><small data-l="d">дней</small></span><span class="u"><b data-u="h">00</b><small>ч</small></span><span class="u"><b data-u="m">00</b><small>мин</small></span><span class="u"><b data-u="s">00</b><small>сек</small></span></div>';

    h += '<section class="wrap" style="padding-top:32px;padding-bottom:104px"><nav aria-label="Хлебные крошки" class="crumbs"><a href="index.html">Главная</a><span aria-hidden="true">/</span><a href="offers.html">Акции</a><span aria-hidden="true">/</span><span aria-current="page" style="color:#211D1C">' + esc(o.title) + '</span></nav>' +
      '<div style="display:flex;flex-wrap:wrap;gap:48px clamp(48px,6vw,96px);align-items:flex-start;padding-top:40px">' +
      '<img src="assets/images/' + esc(o.image) + '" alt="' + esc(T.alt || o.title) + '" fetchpriority="high" style="flex:1.1 1 500px;min-width:0;width:100%;aspect-ratio:3/2;object-fit:cover' + (ended ? ';filter:grayscale(1);opacity:.8' : '') + '">' +
      '<div style="flex:1 1 420px;min-width:0;display:flex;flex-direction:column;gap:22px">' +
      '<p class="kicker">' + (ended ? 'Акция завершена · ' + esc(untilTxt) : 'Акция · ' + esc(daysPart) + 'до ' + esc(untilTxt)) + '</p>' +
      '<h1 class="h1" style="font-size:clamp(42px,5.4vw,84px)">' + esc(o.title) + '</h1>' +
      '<p class="lead">' + esc(T.lead) + '</p>' + priceBlock + timer +
      (ended
        ? '<a href="offers.html" class="btn btn-wine obtn" style="align-self:flex-start">Смотреть действующие акции</a>'
        : '<a href="' + esc(bookUrl) + '" class="btn btn-wine obtn" style="align-self:flex-start">' + (isPack ? 'Записаться на ' + esc(o.title) : 'Записаться со скидкой') + '</a>' +
          '<p style="margin:0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">' + (isPack ? 'При переходе в запись акция и услуги будут выбраны автоматически.' : 'Скидка включается отметкой «Первый визит» на шаге контактов.') + '</p>') +
      '</div></div></section>';

    /* СОСТАВ */
    var td = 'padding:18px 0', tdc = 'padding:18px 12px;font:500 15px/1.4 \'Manrope\',sans-serif;color:#6E6663;white-space:nowrap', tdr = 'padding:18px 0;text-align:right;font:600 17px/1.4 \'Manrope\',sans-serif;white-space:nowrap';
    var table;
    if (isPack) {
      var lines = o.services.map(lineInfo);
      var sum = lines.reduce(function (a, l) { return a + l.price; }, 0) || o.priceOld;
      var dur = lines.reduce(function (a, l) { return a + l.dur; }, 0);
      var saveA = o.priceOld - o.price, pct = Math.round(saveA / o.priceOld * 100);
      table = '<h2 class="h2" style="margin-bottom:28px">Что входит</h2><table class="otbl"><caption style="position:absolute;width:1px;height:1px;overflow:hidden">Состав и стоимость: ' + esc(o.title) + '</caption><tbody>' +
        lines.map(function (l) {
          var nm = l.svc ? '<a href="' + esc(VL.url.service(l.svc.cat, l.svc.id)) + '">' + esc(l.name) + '</a>' : esc(l.name);
          return '<tr style="border-bottom:1px solid #E5DFDB"><td style="' + td + '"><span style="display:block;font:700 17px/1.4 \'Manrope\',sans-serif">' + nm + '</span><span class="meta">' + esc(joinOr(l.masters)) + '<span class="mdur">' + (l.dur ? ' · ' + esc(VL.fmt.dur(l.dur)) : '') + '</span></span></td>' +
            '<td class="cdur" style="' + tdc + '">' + (l.dur ? esc(VL.fmt.dur(l.dur)) : '') + '</td><td style="' + tdr + '">' + VL.fmt.money(l.price) + '</td></tr>';
        }).join('') +
        '<tr><td style="padding:18px 0;font:600 16px/1.4 \'Manrope\',sans-serif">Стоимость по прайсу<span class="mdur meta"> · ' + esc(VL.fmt.dur(dur)) + '</span></td><td class="cdur" style="' + tdc + '">' + esc(VL.fmt.dur(dur)) + '</td><td style="padding:18px 0;text-align:right;font:600 16px/1.4 \'Manrope\',sans-serif;white-space:nowrap">' + VL.fmt.money(sum) + '</td></tr>' +
        '<tr><td style="padding:6px 0;font:600 16px/1.4 \'Manrope\',sans-serif;color:#852D45">Скидка по акции, ' + pct + '%</td><td class="cdur"></td><td style="padding:6px 0;text-align:right;font:600 16px/1.4 \'Manrope\',sans-serif;color:#852D45;white-space:nowrap">−' + VL.fmt.money(saveA) + '</td></tr>' +
        '<tr><td style="padding:18px 0;font:700 18px/1.4 \'Manrope\',sans-serif">Итого</td><td class="cdur"></td><td style="padding:18px 0;text-align:right;white-space:nowrap" class="disp"><span class="big" style="font-size:34px;font-weight:500">' + VL.fmt.money(o.price) + '</span></td></tr>' +
        '</tbody></table><p style="margin:12px 0 0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">Экономия ' + VL.fmt.money(saveA) + ' — ' + pct + '% от цены по прайсу. Общая длительность визита — около ' + esc(VL.fmt.dur(dur)) + '.</p>';
    } else {
      var k = 1 - parseInt(o.discount, 10) / 100;
      var cats = (o.appliesTo || []).map(VL.catalog.category).filter(Boolean);
      table = '<h2 class="h2" style="margin-bottom:28px">На что действует</h2><table class="otbl"><caption style="position:absolute;width:1px;height:1px;overflow:hidden">Цены со скидкой первого визита</caption><tbody>' +
        cats.map(function (c) {
          return '<tr style="border-bottom:1px solid #E5DFDB"><td style="' + td + '"><span style="display:block;font:700 17px/1.4 \'Manrope\',sans-serif"><a href="' + esc(VL.url.category(c.id)) + '">' + esc(c.name) + '</a></span><span class="meta">' + c.services.length + ' ' + VL.fmt.plural(c.services.length, 'услуга', 'услуги', 'услуг') + '</span></td>' +
            '<td class="cdur" style="' + tdc + '"><s>от ' + VL.fmt.money(c.priceFrom) + '</s></td><td style="' + tdr + '">от ' + VL.fmt.money(Math.round(c.priceFrom * k)) + '</td></tr>';
        }).join('') +
        '</tbody></table><p style="margin:12px 0 0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">Цены — минимальные по направлению с учётом скидки ' + esc(o.discount) + '. Точный итог вы увидите в записи до подтверждения.</p>';
    }
    h += '<section style="background:#FFFFFF"><div class="wrap" style="padding-top:96px;padding-bottom:96px;display:flex;flex-wrap:wrap;gap:48px clamp(48px,7vw,120px)">' +
      '<div style="flex:1.3 1 560px;min-width:0">' + table + '</div>' +
      '<div style="flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:20px"><h2 class="h2">Условия</h2><ul class="body" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:10px">' +
      T.terms.map(function (t) { return '<li>' + esc(t.replace('{until}', untilTxt)) + '</li>'; }).join('') + '</ul>' +
      '<p style="margin:0;font:500 15px/1.6 \'Manrope\',sans-serif;color:#4A4341">Перенос и отмена — по общим <a href="booking-policy.html">условиям записи</a>.</p></div></div></section>';

    /* ДРУГИЕ АКЦИИ */
    var others = VL.catalog.offers.filter(function (x) { return x.slug !== o.slug && !isEnded(x); });
    if (others.length) {
      h += '<section class="wrap" style="padding-top:96px;padding-bottom:112px;display:flex;flex-wrap:wrap;gap:40px clamp(48px,7vw,120px)"><div style="flex:0 1 340px;display:flex;flex-direction:column;gap:18px"><h2 class="h2">Другие акции</h2><a href="offers.html" class="alink" style="font-size:15px">Все акции →</a></div>' +
        '<div style="flex:1 1 560px;min-width:0;border-bottom:1px solid #E5DFDB" data-stagger>' +
        others.map(function (x) {
          var meta = (x.price ? VL.fmt.money(x.price) : '−' + x.discount) + ' · До ' + VL.fmt.date(x.validUntil);
          return '<a href="' + esc(VL.url.offer(x.slug)) + '" class="card orow"><span class="im"><img src="assets/images/' + esc(x.image) + '" alt="" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></span>' +
            '<span style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:0"><span class="disp nm" style="font-size:24px;font-weight:500;line-height:1.15;transition:color .2s">' + esc(x.title) + '</span><span style="font:500 14px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(meta) + '</span></span>' + ARROW + '</a>';
        }).join('') + '</div></section>';
    }

    document.getElementById('op').innerHTML = h;

    /* таймер */
    if (!ended) {
      var els = {}; ['d', 'h', 'm', 's'].forEach(function (u) { els[u] = document.querySelector('[data-u="' + u + '"]'); });
      var lblD = document.querySelector('[data-l="d"]');
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      var set = function (el, v) {
        if (el.textContent === v) return;
        el.textContent = v;
        if (!reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
      };
      var tick = function () {
        var ms = Math.max(0, endOf(o.validUntil) - new Date());
        var d = Math.floor(ms / 864e5);
        set(els.d, String(d));
        lblD.textContent = VL.fmt.plural(d, 'день', 'дня', 'дней');
        set(els.h, pad(Math.floor(ms / 36e5) % 24));
        set(els.m, pad(Math.floor(ms / 6e4) % 60));
        set(els.s, pad(Math.floor(ms / 1e3) % 60));
        if (ms <= 0) location.reload();
      };
      // дни «набегают» от нуля при открытии
      var total = Math.floor(Math.max(0, endOf(o.validUntil) - new Date()) / 864e5);
      if (!reduce && total > 0) {
        var t0 = performance.now();
        var run = function (now) {
          var p = Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - p, 3);
          els.d.textContent = String(Math.round(total * e));
          lblD.textContent = VL.fmt.plural(Math.round(total * e), 'день', 'дня', 'дней');
          if (p < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
        setTimeout(function () { tick(); setInterval(tick, 1000); }, 950);
        ['h', 'm', 's'].forEach(function (u) { els[u].textContent = '00'; });
        var ms0 = Math.max(0, endOf(o.validUntil) - new Date());
        els.h.textContent = pad(Math.floor(ms0 / 36e5) % 24); els.m.textContent = pad(Math.floor(ms0 / 6e4) % 60); els.s.textContent = pad(Math.floor(ms0 / 1e3) % 60);
      } else { tick(); setInterval(tick, 1000); }
    }
  }

  VL.ready(function () {
    var q = VL.qs('o');
    var o = VL.catalog.offer(q || 'beauty-day');
    if (!o) { location.replace(VL.url.notFound()); return; }
    document.title = 'VELORA — ' + o.title;
    render(o);
  });
})();
