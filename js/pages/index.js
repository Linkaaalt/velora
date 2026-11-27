/* VELORA — главная страница */
(function () {
  'use strict';
  var C = VL.catalog, F = VL.fmt, esc = VL.esc, $ = VL.$, $$ = VL.$$;
  var ARR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARR20 = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARR_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function animateIn(el, o) { if (VL.animateIn && el) VL.animateIn(el, o || { stagger: 50 }); }
  function svcPlural(n) { return n + ' ' + F.plural(n, 'услуга', 'услуги', 'услуг'); }

  /* ------------------------------------------------------------ быстрая запись */
  function quickBooking() {
    var form = $('#qb-form'), svcSel = $('#qb-svc'), mSel = $('#qb-master'), dSel = $('#qb-date'), go = $('#qb-go'), meta = $('#qb-meta');
    if (!form) return;
    svcSel.innerHTML = C.categories.map(function (c) {
      return '<optgroup label="' + esc(c.name) + '">' + c.services.map(function (s) {
        return '<option value="' + esc(c.id + '/' + s.id) + '">' + esc(s.name) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    svcSel.value = 'hair/zhenskaya-strizhka';

    var href = 'booking.html';
    function cur() { var p = svcSel.value.split('/'); return C.service(p[0], p[1]) || C.categories[0].services[0]; }
    function item(s) { return C.bookItem(C.bookId(s.cat, s.id)); }
    function priceText(s) {
      if (s.variants.length > 1) {
        var ps = s.variants.map(function (v) { return v.price; });
        return F.num(Math.min.apply(null, ps)) + '–' + F.money(Math.max.apply(null, ps));
      }
      return s.priceLabel;
    }
    function dayLabel(iso, withDate) {
      var t = VL.date.today();
      if (iso === t) return withDate ? F.relDay(iso) : 'сегодня';
      if (iso === VL.date.add(t, 1)) return withDate ? F.relDay(iso) : 'завтра';
      return F.day(iso);
    }
    function renderMasters(s) {
      var keep = mSel.value;
      mSel.innerHTML = '<option value="any">Любой свободный</option>' + s.masters.map(function (id) {
        var m = C.master(id);
        return m ? '<option value="' + esc(id) + '">' + esc(m.name) + '</option>' : '';
      }).join('');
      mSel.value = s.masters.indexOf(keep) !== -1 ? keep : 'any';
    }
    function renderDates(s) {
      var it = item(s), keep = dSel.value, today = VL.date.today(), html = ['<option value="near">Ближайшая свободная</option>'], ok = { near: 1 };
      for (var k = 0; k < 14; k++) {
        var iso = VL.date.add(today, k);
        var r = VL.schedule.day(iso, mSel.value, s.masters, it.dur);
        if (r.status === 'past') continue;
        var free = r.status === 'free';
        if (k === 0 && !free) continue; // сегодня уже без окон — не показываем
        var note = free ? '' : r.status === 'off' ? ' — выходной' : ' — всё занято';
        if (free) ok[iso] = 1;
        html.push('<option value="' + iso + '"' + (free ? '' : ' disabled') + '>' + esc(F.relDay(iso) + note) + '</option>');
      }
      dSel.innerHTML = html.join('');
      dSel.value = ok[keep] ? keep : 'near';
    }
    function update() {
      var s = cur(), it = item(s), m = mSel.value, d = dSel.value, slot = null;
      if (d === 'near') {
        slot = VL.schedule.firstFree(m, s.masters, it.dur);
      } else {
        var r = VL.schedule.day(d, m, s.masters, it.dur);
        var f = r.slots.find(function (x) { return x.ok; });
        if (f) slot = { date: d, t: f.t, mid: f.mid };
      }
      var parts = esc(s.name) + ': ' + esc(priceText(s)) + ' · ' + esc(s.durationLabel) + ' · без предоплаты';
      if (slot) parts += d === 'near'
        ? ' · <b>ближайшее окно: ' + esc(dayLabel(slot.date, true)) + ', ' + F.hm(slot.t) + '</b>'
        : ' · <b>свободно с ' + F.hm(slot.t) + '</b>';
      else parts += d === 'near' ? ' · свободных окон в ближайшие недели нет — позвоните нам' : ' · в этот день окон нет, выберите другую дату';
      meta.innerHTML = parts;
      href = VL.url.booking({ items: [C.bookId(s.cat, s.id)], master: m !== 'any' ? m : null, date: slot ? slot.date : null });
      go.href = href;
      go.setAttribute('aria-label', 'Выбрать время: ' + s.name + (m !== 'any' && C.master(m) ? ', ' + C.master(m).name : ''));
    }
    svcSel.addEventListener('change', function () { var s = cur(); renderMasters(s); renderDates(s); update(); });
    mSel.addEventListener('change', function () { renderDates(cur()); update(); });
    dSel.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); location.href = href; });
    var s0 = cur(); renderMasters(s0); renderDates(s0); update();
  }

  /* ------------------------------------------------------------ направления */
  function directions() {
    var all = $('#dir-all');
    if (all) all.innerHTML = 'Все ' + svcPlural(C.count()) + ' ' + ARR;
    $$('.mosaic .dir[data-cat]').forEach(function (a) {
      var c = C.category(a.dataset.cat);
      if (!c) return;
      a.href = VL.url.category(c.id);
      a.setAttribute('aria-label', c.name + ': ' + svcPlural(c.services.length) + ', от ' + F.money(c.priceFrom));
      var plate = a.querySelector('.plate');
      if (plate) plate.innerHTML = esc(c.name) + ' <small>от ' + F.money(c.priceFrom) + '</small>' + ARR20;
    });
  }

  /* ------------------------------------------------------------ популярное */
  var POPULAR = [['hair', 'zhenskaya-strizhka'], ['color', 'airtouch'], ['nails', 'manikyur-s-pokrytiem'], ['brows', 'arhitektura-brovey'], ['face', 'uvlazhnyayuschiy-uhod', 'Увлажняющий уход для лица'], ['makeup', 'vecherniy-makiyazh']];
  function popular() {
    var box = $('#pop-list');
    if (!box) return;
    box.innerHTML = POPULAR.map(function (p) {
      var s = C.service(p[0], p[1]);
      if (!s) return '';
      var name = p[2] || s.name;
      return '<a href="' + VL.url.service(s.cat, s.id) + '" class="svc-row" aria-label="' + esc(name + ', ' + s.priceLabel + ' — подробнее об услуге') + '">' +
        '<span class="disp nm" style="font-size:clamp(22px,2vw,28px);font-weight:500;line-height:1.2;transition:color .2s">' + esc(name) + '</span>' +
        '<span class="dur" style="font:500 15px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.durationLabel) + '</span>' +
        '<span style="font:700 18px/1.3 \'Manrope\',sans-serif;text-align:right">' + esc(s.priceLabel) + '</span>' +
        '<span class="go" aria-hidden="true">' + ARR + '</span></a>';
    }).join('');
  }

  /* ------------------------------------------------------------ команда */
  var TEAM = ['am', 'vo', 'sv', 'dr'];
  function team() {
    var all = $('#team-all'), n = C.masters.length;
    if (all) all.innerHTML = 'Все ' + n + ' ' + F.plural(n, 'мастер', 'мастера', 'мастеров') + ' ' + ARR;
    var box = $('#team-grid');
    if (!box) return;
    box.innerHTML = TEAM.map(C.master).filter(Boolean).map(function (m) {
      return '<a href="' + VL.url.master(m.slug) + '" class="mcard">' +
        '<div class="frame"><img class="ph" src="' + esc(m.image) + '" alt="Портрет: ' + esc(m.name) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover">' +
        '<span class="reveal" aria-hidden="true">Познакомиться' + ARR + '</span></div>' +
        '<div style="display:flex;flex-direction:column;gap:6px"><span class="disp nm" style="font-size:30px;font-weight:500;line-height:1.1;transition:color .2s">' + esc(m.name) + '</span>' +
        '<span style="font:500 16px/1.45 \'Manrope\',sans-serif;color:#4A4341">' + esc(m.role) + '</span></div></a>';
    }).join('');
  }

  /* ------------------------------------------------------------ акции */
  var OFFER_WHAT = {
    'beauty-day': 'Маникюр с покрытием, вечерняя укладка и экспресс-уход за один визит',
    'perfect-brows': 'Архитектура и долговременная укладка бровей',
    'hair-care': 'Стрижка на средние волосы и восстанавливающий уход'
  };
  function offers() {
    var box = $('#offer-list');
    if (!box) return;
    box.innerHTML = C.offers.filter(function (o) { return o.services && o.price; }).map(function (o) {
      var what = OFFER_WHAT[o.slug] || o.services.map(function (l) { return l.replace(/\s[\d\s ]+$/, ''); }).join(', ');
      return '<a href="' + VL.url.offer(o.slug) + '" class="offer-row">' +
        '<span style="display:flex;flex-direction:column;gap:6px;min-width:0"><span class="disp t" style="font-size:clamp(22px,2vw,28px);font-weight:500;line-height:1.15">' + esc(o.title) + '</span><span style="font:400 15px/1.5 \'Manrope\',sans-serif;color:#DCCFD2">' + esc(what) + '</span></span>' +
        '<span style="display:flex;flex-direction:column;align-items:flex-end;gap:4px"><span style="font:700 20px/1 \'Manrope\',sans-serif">' + F.money(o.price) + '</span>' +
        (o.priceOld ? '<s style="font:500 14px/1 \'Manrope\',sans-serif;color:#C9AEB5"><span class="vh" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">вместо </span>' + F.money(o.priceOld) + '</s>' : '') + '</span>' +
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>';
    }).join('');
  }

  /* ------------------------------------------------------------ lightbox */
  function lightbox(list, start) {
    var i = start || 0;
    var m = VL.modal({
      label: 'Просмотр работы', wide: true,
      html: '<div class="lb-stage"><img alt=""></div>' +
        '<div class="lb-bar"><div class="lb-cap"><b></b><span></span></div>' +
        '<div class="lb-nav"><button type="button" data-p aria-label="Предыдущая работа">' + ARR_L + '</button><span class="lb-pos" aria-live="polite"></span><button type="button" data-n aria-label="Следующая работа">' + ARR + '</button></div></div>' +
        '<div class="lb-acts"></div>',
      onClose: function () { document.removeEventListener('keydown', onKey); }
    });
    var el = m.el;
    el.classList.add('lb');
    var img = el.querySelector('.lb-stage img');
    function show(k) {
      i = (k + list.length) % list.length;
      var p = list[i], s = C.serviceByName(p.service), cat = C.category(p.category), master = C.master(p.master);
      img.classList.add('ld');
      img.onload = function () { img.classList.remove('ld'); };
      img.src = 'assets/images/' + p.image;
      img.alt = p.title + (p.masterName ? ', мастер ' + p.masterName : '');
      el.querySelector('.lb-cap b').textContent = p.title;
      el.querySelector('.lb-cap span').textContent = [p.masterName, cat && cat.name].filter(Boolean).join(' · ');
      el.querySelector('.lb-pos').textContent = (i + 1) + ' / ' + list.length;
      var svc = (s && s.cat === p.category) ? s : (cat && cat.services.find(function (x) { return x.name === p.service; })) || s;
      el.querySelector('.lb-acts').innerHTML =
        (svc ? '<a href="' + VL.url.booking({ items: [C.bookId(svc.cat, svc.id)], master: master ? master.id : null }) + '">Записаться на «' + esc(svc.name) + '»</a>' : '') +
        (master ? '<a href="' + VL.url.master(master.slug) + '">Мастер: ' + esc(master.name) + '</a>' : '') +
        '<a href="portfolio.html">Всё портфолио</a>';
    }
    function onKey(e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    }
    document.addEventListener('keydown', onKey);
    el.querySelector('[data-p]').addEventListener('click', function () { show(i - 1); });
    el.querySelector('[data-n]').addEventListener('click', function () { show(i + 1); });
    swipe(el.querySelector('.lb-stage'), function (dir) { show(i + dir); });
    show(i);
  }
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

  /* ------------------------------------------------------------ работы */
  function works() {
    var box = $('#pf-grid');
    if (!box) return;
    var list = (VL.data.portfolio || []).slice(0, 6);
    box.innerHTML = list.map(function (p, k) {
      return '<div class="p' + (k + 1) + '"><button type="button" class="pfi" data-i="' + k + '" aria-label="Открыть работу: ' + esc(p.title) + ', мастер ' + esc(p.masterName) + '">' +
        '<img class="ph" src="assets/images/' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover">' +
        '<span class="cap"><span style="font:700 15px/1.3 \'Manrope\',sans-serif;color:#211D1C">' + esc(p.title) + '</span><span style="font:500 13px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(p.masterName) + '</span></span></button></div>';
    }).join('');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.pfi');
      if (b) lightbox(list, +b.dataset.i);
    });
  }

  /* ------------------------------------------------------------ отзывы */
  var REVIEWS = [
    { text: 'Пришла с просьбой «освежить, но не потерять длину». Мария убрала ровно столько, сколько нужно, и показала, как укладывать за десять минут.', name: 'Ольга К.', meta: 'Женская стрижка · Мария Соколова · ноябрь 2026', stars: 5 },
    { text: 'Боялась холодного оттенка, а Виктория предложила мягкий бежевый AirTouch и объяснила, почему он не уйдёт в жёлтый. Без спешки, с чаем.', name: 'Ирина С.', meta: 'AirTouch · Виктория Орлова · ноябрь 2026', stars: 5 },
    { text: 'Записался онлайн за минуту, пришёл — меня уже ждали. Аккуратно и без лишних разговоров. Теперь только сюда.', name: 'Дмитрий Л.', meta: 'Мужская стрижка · Мария Соколова · октябрь 2026', stars: 5 },
    { text: 'Покрытие держится третью неделю. Единственное — в субботу днём в зоне ожидания было шумновато.', name: 'Наталья В.', meta: 'Маникюр с покрытием · Анна Белова · октябрь 2026', stars: 4 }
  ];
  var STAR = '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"></path>';
  function reviewHtml(r) {
    var stars = '';
    for (var k = 0; k < 5; k++) stars += '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="' + (k < r.stars ? '#852D45' : 'none') + '" stroke="#852D45" stroke-width="1.3">' + STAR + '</svg>';
    return '<div class="rv-in"><div role="img" aria-label="Оценка ' + r.stars + ' из 5" style="display:flex;gap:4px">' + stars + '</div>' +
      '<blockquote class="disp" style="margin:0;font-weight:400;font-size:clamp(28px,3vw,42px);line-height:1.3;letter-spacing:-.005em">«' + esc(r.text) + '»</blockquote>' +
      '<figcaption style="display:flex;flex-wrap:wrap;gap:6px 20px;align-items:baseline"><span style="font:700 18px/1.3 \'Manrope\',sans-serif">' + esc(r.name) + '</span><span style="font:500 15px/1.4 \'Manrope\',sans-serif;color:#6E6663">' + esc(r.meta) + '</span></figcaption></div>';
  }
  function reviews() {
    var fig = $('#rv-fig'), pos = $('#rv-pos'), sec = $('#reviews');
    if (!fig) return;
    var i = 0, busy = false;
    fig.style.gap = '0';
    fig.innerHTML = reviewHtml(REVIEWS[0]);
    // точки-индикаторы под счётчиком
    var dots = document.createElement('div');
    dots.className = 'rv-dots';
    dots.setAttribute('role', 'group');
    dots.setAttribute('aria-label', 'Выбор отзыва');
    dots.innerHTML = REVIEWS.map(function (r, k) { return '<button type="button" data-k="' + k + '" aria-label="Отзыв ' + (k + 1) + ' из ' + REVIEWS.length + '"><span></span></button>'; }).join('');
    pos.parentNode.parentNode.appendChild(dots);
    function paint() {
      pos.textContent = (i + 1) + ' / ' + REVIEWS.length;
      $$('button', dots).forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function go(k, dir) {
      var n = (k + REVIEWS.length) % REVIEWS.length;
      if (n === i || busy) return;
      dir = dir || (n > i ? 1 : -1);
      i = n;
      paint();
      var old = fig.firstChild;
      if (reduced || !old) { fig.innerHTML = reviewHtml(REVIEWS[i]); return; }
      busy = true;
      old.classList.add(dir > 0 ? 'out-l' : 'out-r');
      setTimeout(function () {
        fig.style.minHeight = fig.offsetHeight + 'px';
        fig.innerHTML = reviewHtml(REVIEWS[i]);
        var nw = fig.firstChild;
        nw.classList.add(dir > 0 ? 'pre-l' : 'pre-r');
        void nw.offsetWidth;
        nw.classList.remove('pre-l', 'pre-r');
        setTimeout(function () { fig.style.minHeight = ''; busy = false; }, 380);
      }, 260);
    }
    $('#rv-prev').addEventListener('click', function () { go(i - 1, -1); });
    $('#rv-next').addEventListener('click', function () { go(i + 1, 1); });
    dots.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) go(+b.dataset.k); });
    sec.addEventListener('keydown', function (e) {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1, -1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1, 1); }
    });
    swipe(fig, function (d) { go(i + d, d); });
    paint();
  }

  /* ------------------------------------------------------------ сертификат */
  function gift() {
    var box = $('#g-dens'), go = $('#g-go'), amountEl = $('#g-amount'), card = $('#g-card');
    if (!box) return;
    var rules = (VL.data.rules && VL.data.rules.giftCertificate) || { nominals: [3000, 5000, 10000, 15000, 20000], custom: { min: 2000, max: 50000 } };
    var min = rules.custom.min, max = rules.custom.max;
    var amount = 10000, custom = false, valid = true;
    box.innerHTML = rules.nominals.map(function (n) {
      return '<button type="button" class="den" data-n="' + n + '" aria-pressed="false">' + F.money(n) + '</button>';
    }).join('') + '<button type="button" class="den" data-n="custom" aria-pressed="false">Свой</button>';
    var wrap = document.createElement('div');
    wrap.className = 'g-custom';
    wrap.hidden = true;
    wrap.innerHTML = '<label for="g-custom-inp">Своя сумма, от ' + F.money(min) + ' до ' + F.money(max) + '</label>' +
      '<input id="g-custom-inp" type="text" inputmode="numeric" autocomplete="off" placeholder="Например, 7 000" aria-describedby="g-custom-err">' +
      '<p class="g-err" id="g-custom-err" aria-live="polite"></p>';
    box.parentNode.insertBefore(wrap, box.nextSibling);
    var inp = wrap.querySelector('input'), err = wrap.querySelector('.g-err');

    function setCard(n) {
      var label = F.money(n);
      if (amountEl.textContent === label) return;
      card.setAttribute('aria-label', 'Подарочный сертификат VELORA на ' + label);
      if (reduced) { amountEl.textContent = label; return; }
      amountEl.classList.add('swap');
      card.classList.add('bump');
      setTimeout(function () { amountEl.textContent = label; amountEl.classList.remove('swap'); }, 180);
      setTimeout(function () { card.classList.remove('bump'); }, 420);
    }
    function paint() {
      $$('.den', box).forEach(function (b) {
        var on = custom ? b.dataset.n === 'custom' : +b.dataset.n === amount;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      wrap.hidden = !custom;
      go.href = valid ? 'gift-cards.html?amount=' + amount : 'gift-cards.html';
      go.setAttribute('aria-disabled', valid ? 'false' : 'true');
    }
    function readCustom() {
      var v = parseInt(inp.value.replace(/\D/g, ''), 10);
      if (inp.value.replace(/\D/g, '')) inp.value = F.num(v);
      if (!v) { valid = false; err.textContent = inp.value ? '' : 'Введите сумму'; }
      else if (v < min) { valid = false; err.textContent = 'Минимальная сумма — ' + F.money(min); }
      else if (v > max) { valid = false; err.textContent = 'Максимальная сумма — ' + F.money(max); }
      else { valid = true; err.textContent = ''; amount = v; setCard(v); }
      inp.setAttribute('aria-invalid', valid ? 'false' : 'true');
      paint();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('.den');
      if (!b) return;
      if (b.dataset.n === 'custom') {
        custom = true;
        paint();
        inp.focus();
        if (inp.value) readCustom(); else { valid = false; err.textContent = ''; paint(); }
        return;
      }
      custom = false; valid = true; amount = +b.dataset.n; err.textContent = '';
      setCard(amount);
      paint();
    });
    inp.addEventListener('input', readCustom);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (valid) location.href = go.href; } });
    go.addEventListener('click', function (e) {
      if (!valid) {
        e.preventDefault();
        err.textContent = err.textContent || 'Введите сумму от ' + F.money(min) + ' до ' + F.money(max);
        inp.setAttribute('aria-invalid', 'true');
        inp.focus();
      }
    });
    paint();
  }

  VL.ready(function () {
    quickBooking();
    directions();
    popular();
    team();
    offers();
    works();
    reviews();
    gift();
  });
})();
