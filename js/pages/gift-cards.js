/* VELORA — подарочные сертификаты: конструктор, живое превью, PNG-открытка */
(function () {
  'use strict';
  var VL = window.VL, D = window.VELORA_DATA, esc = VL.esc;
  var RULE = D.rules.giftCertificate;
  var NOMINALS = RULE.nominals, MIN = RULE.custom.min, MAX = RULE.custom.max, MONTHS = RULE.validityMonths;
  var DESIGNS = {
    wine: { label: 'Винный', bg: '#852D45', fg: '#FFFFFF' },
    ivory: { label: 'Слоновая кость', bg: '#F0ECE7', fg: '#211D1C' },
    graphite: { label: 'Графит', bg: '#211D1C', fg: '#FFFFFF' }
  };
  var DEF = { to: 'Для самого близкого человека', wish: 'Время, которое принадлежит только тебе', from: 'с любовью', num: '№ будет присвоен при создании' };
  var EASE = 'cubic-bezier(.2,.7,.2,1)';

  var S = { amount: NOMINALS.indexOf(10000) !== -1 ? 10000 : NOMINALS[0], custom: '', design: 'wine', to: '', from: '', wish: '', gift: null };

  function reduced() { return !Element.prototype.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function money(n) { return VL.fmt.money(n); }
  function customValue() { var v = parseInt(String(S.custom).replace(/\D/g, ''), 10); return isNaN(v) ? null : v; }
  function amount() {
    if (S.amount !== 'custom') return S.amount;
    var v = customValue();
    return v != null && v >= MIN && v <= MAX ? v : 0;
  }
  function customErr() {
    if (S.amount !== 'custom' || S.custom === '') return '';
    var v = customValue();
    // «мало» показываем после ухода из поля, «много» — сразу
    return v == null || (v < MIN && S.customTouched) || v > MAX ?'Укажите сумму от ' + VL.fmt.num(MIN) + ' до ' + VL.fmt.num(MAX) + ' ₽' : '';
  }
  function validUntil(fromIso) {
    var d = VL.date.parse(fromIso || VL.date.today());
    var day = d.getDate();
    d.setMonth(d.getMonth() + MONTHS);
    if (d.getDate() !== day) d.setDate(0); // 31 января + 1 мес -> последний день февраля
    return VL.date.iso(d);
  }
  var ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function makeNumber() {
    var taken = VL.store.gifts().map(function (g) { return g.number; });
    for (var k = 0; k < 20; k++) {
      var b = new Uint8Array(8);
      (window.crypto || window.msCrypto).getRandomValues(b);
      var s = Array.prototype.map.call(b, function (x) { return ALPH[x % ALPH.length]; }).join('');
      var n = 'VL-GC-' + s.slice(0, 4) + '-' + s.slice(4);
      if (taken.indexOf(n) === -1) return n;
    }
    return 'VL-GC-' + Date.now().toString(36).toUpperCase().slice(-8).replace(/(.{4})/, '$1-');
  }
  function lines(g) {
    g = g || S;
    return {
      to: g.to ? 'Для ' + g.to : DEF.to,
      wish: g.wish || DEF.wish,
      from: g.from ? 'от ' + g.from : DEF.from,
      num: g.number ? '№ ' + g.number + ' · до ' + VL.fmt.date(g.validUntil) : DEF.num
    };
  }

  /* ---------------------------------------------------------- preview */
  var lastAmount = null;
  function bump(el) {
    if (reduced() || !el) return;
    el.animate([{ opacity: 0, transform: 'translateY(30%)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
  }
  function setText(id, txt) {
    var el = document.getElementById(id);
    if (el.textContent === txt) return;
    el.textContent = txt;
  }
  function preview() {
    var g = S.gift || S;
    var d = DESIGNS[g.design] || DESIGNS.wine;
    var card = VL.$('#gc-card');
    card.style.setProperty('--bg', d.bg);
    card.style.setProperty('--fg', d.fg);
    card.dataset.design = g.design;
    var a = S.gift ? S.gift.amount : amount();
    var label = a ? money(a) : '— ₽';
    var L = lines(g);
    setText('gc-to-line', L.to);
    setText('gc-wish-line', L.wish);
    setText('gc-from-line', L.from);
    setText('gc-num-line', L.num);
    var am = VL.$('#gc-amount');
    if (lastAmount !== label) {
      am.textContent = label;
      if (lastAmount !== null) { bump(am); bump(VL.$('#gc-total')); }
      lastAmount = label;
    }
    card.setAttribute('aria-label', 'Сертификат VELORA на ' + label + ', оформление «' + d.label + '». ' + L.to + '. ' + L.wish + ' ' + L.from + '.' + (S.gift ? ' Номер ' + S.gift.number + '.' : ''));
  }

  /* ------------------------------------------------------------- form */
  function renderControls() {
    VL.$('#gc-dens').innerHTML = NOMINALS.map(function (x) {
      var on = S.amount === x;
      return '<button type="button" class="den' + (on ? ' on' : '') + '" data-den="' + x + '" aria-pressed="' + on + '">' + money(x) + '</button>';
    }).join('') + '<button type="button" class="den' + (S.amount === 'custom' ? ' on' : '') + '" data-den="custom" aria-pressed="' + (S.amount === 'custom') + '">Своя сумма</button>';
    VL.$('#gc-designs').innerHTML = Object.keys(DESIGNS).map(function (k) {
      var on = S.design === k;
      return '<button type="button" class="sw' + (on ? ' on' : '') + '" data-design="' + k + '" aria-pressed="' + on + '" aria-label="' + esc(DESIGNS[k].label) + '" title="' + esc(DESIGNS[k].label) + '"><span style="background:' + DESIGNS[k].bg + '"></span></button>';
    }).join('');
    VL.$('#gc-design-name').textContent = DESIGNS[S.design].label;
    var wrap = VL.$('#gc-custom-wrap');
    var wasHidden = wrap.hidden;
    wrap.hidden = S.amount !== 'custom';
    if (wasHidden && !wrap.hidden && !reduced()) wrap.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE });
    updateState();
  }
  function updateState() {
    var err = customErr();
    var e = VL.$('#g-custom-e'), inp = VL.$('#g-custom');
    e.hidden = !err; e.textContent = err;
    inp.classList.toggle('bad', !!err);
    if (err) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid');
    var a = amount();
    VL.$('#gc-total').textContent = a ? money(a) : '— ₽';
    VL.$('#gc-valid').textContent = 'Действует до ' + VL.fmt.date(validUntil());
    VL.$('#gc-create').disabled = !a;
    VL.$('#gc-wish-count').textContent = S.wish.length;
    preview();
  }

  /* -------------------------------------------------------- result */
  function showResult(g) {
    var build = VL.$('#gc-build'), done = VL.$('#gc-done');
    done.innerHTML =
      '<span class="ok" aria-hidden="true"><svg class="gc-check" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></span>' +
      '<h2 class="h3" style="font-size:34px" tabindex="-1" id="gc-done-h">Сертификат создан</h2>' +
      '<p class="body">Номинал <b style="color:#211D1C">' + money(g.amount) + '</b>, действует до <b style="color:#211D1C">' + esc(VL.fmt.date(g.validUntil)) + '</b>. Сертификат сохранён в этом браузере — скачайте открытку и отправьте получателю.</p>' +
      '<span class="num"><span>' + esc(g.number) + '</span></span>' +
      '<div class="acts"><button type="button" class="btn btn-wine" data-act="png"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"></path></svg>Скачать PNG</button>' +
      '<button type="button" class="btn btn-outline" data-act="copy">Скопировать номер</button>' +
      '<button type="button" class="btn btn-outline" data-act="again">Оформить ещё</button></div>' +
      '<a href="appointments.html" class="alink" style="font-size:15px">Все мои сертификаты <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>' +
      '<p class="demo-note" data-demo style="margin:0">Демо-режим: оплата не проводилась, сертификат не даёт права на реальную услугу.</p>';
    build.hidden = true;
    done.hidden = false;
    done.classList.remove('anim'); void done.offsetWidth; done.classList.add('anim');
    if (!reduced()) {
      Array.prototype.forEach.call(done.children, function (c, i) {
        if (i === 0) return;
        c.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 120 + i * 70, easing: EASE, fill: 'backwards' });
      });
      var card = VL.$('#gc-card');
      card.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.03) rotate(-0.6deg)' }, { transform: 'scale(1)' }], { duration: 700, easing: EASE });
    }
    VL.$('#gc-done-h').focus({ preventScroll: true });
    var top = VL.$('#gc-make').getBoundingClientRect().top;
    if (top < 0 || window.innerWidth <= 960) VL.$(window.innerWidth <= 960 ? '#gc-stage' : '#gc-make').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  }

  function create() {
    var a = amount();
    if (!a) { VL.$('#g-custom').focus(); return; }
    var btn = VL.$('#gc-create');
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span>Оформляем…';
    setTimeout(function () {
      var today = VL.date.today();
      var g = {
        number: makeNumber(), amount: a, balance: a, design: S.design,
        to: S.to.trim(), from: S.from.trim(), wish: S.wish.trim(),
        createdAt: new Date().toISOString(), validUntil: validUntil(today), demo: true, paid: false
      };
      VL.store.addGift(g);
      S.gift = g;
      btn.textContent = 'Создать сертификат';
      preview();
      showResult(g);
      VL.toast('Сертификат ' + g.number + ' создан');
    }, reduced() ? 200 : 750);
  }

  function again() {
    S.gift = null; S.to = ''; S.wish = '';
    VL.$('#g-to').value = ''; VL.$('#g-wish').value = '';
    var done = VL.$('#gc-done'), build = VL.$('#gc-build');
    done.hidden = true; done.innerHTML = '';
    build.hidden = false;
    renderControls();
    if (!reduced()) {
      Array.prototype.forEach.call(build.children, function (c, i) {
        c.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 50, easing: EASE, fill: 'backwards' });
      });
    }
    VL.$('#gc-form').scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    VL.$('#g-to').focus({ preventScroll: true });
  }

  /* ---------------------------------------------------------- clipboard */
  function copy(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  /* --------------------------------------------------------- PNG card */
  function spaced(ctx, text, x, y, spacing, align) {
    var chars = Array.from(text);
    var w = chars.reduce(function (s, c) { return s + ctx.measureText(c).width; }, 0) + spacing * (chars.length - 1);
    var cx = align === 'right' ? x - w : x;
    ctx.textAlign = 'left';
    chars.forEach(function (c) { ctx.fillText(c, cx, y); cx += ctx.measureText(c).width + spacing; });
    return w;
  }
  function wrap(ctx, text, maxW, maxLines) {
    var out = [];
    String(text).split(/\n/).forEach(function (para) {
      var words = para.split(/\s+/), line = '';
      words.forEach(function (w) {
        var t = line ? line + ' ' + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      });
      out.push(line);
    });
    if (out.length > maxLines) {
      out = out.slice(0, maxLines);
      var last = out[maxLines - 1];
      while (last && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      out[maxLines - 1] = last.replace(/\s+$/, '') + '…';
    }
    return out;
  }
  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('600 64px "Playfair Display"', 'VELORA'),
      document.fonts.load('500 190px "Playfair Display"', '0123456789 ₽'),
      document.fonts.load('700 30px "Manrope"', 'ПОДАРОЧНЫЙ'),
      document.fonts.load('500 42px "Manrope"', 'Для'),
      document.fonts.load('600 32px "Manrope"', 'от'),
      document.fonts.load('400 40px "Manrope"', 'Время')
    ]).catch(function () { /* офлайн — системные шрифты */ }).then(function () { return document.fonts.ready; });
  }
  function drawCard(g) {
    return loadFonts().then(function () {
      var W = 1600, H = 1000, P = 112;
      var d = DESIGNS[g.design] || DESIGNS.wine;
      var L = lines(g);
      var cv = document.createElement('canvas');
      cv.width = W; cv.height = H;
      var ctx = cv.getContext('2d');
      ctx.fillStyle = d.bg; ctx.fillRect(0, 0, W, H);
      // мягкий блик и большой знак бренда
      var gr = ctx.createRadialGradient(W * 0.85, H * 0.1, 0, W * 0.85, H * 0.1, W * 0.7);
      gr.addColorStop(0, d.fg === '#FFFFFF' ? 'rgba(255,255,255,.10)' : 'rgba(133,45,69,.07)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.globalAlpha = d.fg === '#FFFFFF' ? 0.06 : 0.05;
      ctx.fillStyle = d.fg;
      ctx.translate(W - 560, 120); ctx.scale(11, 11);
      var p1 = new Path2D('M8 12h15l13.5 38L32 58z'), p2 = new Path2D('M30.5 58L50 12h4L33 58z');
      ctx.fill(p1); ctx.fill(p2);
      ctx.restore();

      ctx.fillStyle = d.fg;
      ctx.textBaseline = 'alphabetic';
      // верх: логотип + подпись
      ctx.save(); ctx.translate(P, P - 6); ctx.scale(1.1, 1.1); ctx.fill(p1); ctx.fill(p2); ctx.restore();
      ctx.font = '600 64px "Playfair Display", Georgia, serif';
      spaced(ctx, 'VELORA', P + 96, P + 54, 13);
      ctx.globalAlpha = 0.85;
      ctx.font = '700 30px "Manrope", system-ui, sans-serif';
      spaced(ctx, 'ПОДАРОЧНЫЙ СЕРТИФИКАТ', W - P, P + 46, 4.5, 'right');
      // середина: кому и пожелание
      ctx.globalAlpha = 0.9;
      ctx.font = '500 44px "Manrope", system-ui, sans-serif';
      var to = wrap(ctx, L.to, W - 2 * P, 1)[0];
      ctx.font = 'italic 400 40px "Manrope", system-ui, sans-serif';
      var wl = wrap(ctx, L.wish, W - 2 * P - 120, 3);
      var blockH = 60 + wl.length * 58;
      var y0 = H / 2 - blockH / 2 + 30;
      ctx.font = '500 44px "Manrope", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(to, P, y0);
      ctx.globalAlpha = 0.8;
      ctx.font = 'italic 400 40px "Manrope", system-ui, sans-serif';
      wl.forEach(function (l, i) { ctx.fillText(l, P, y0 + 66 + i * 58); });
      // низ: сумма + от кого / номер / срок
      ctx.globalAlpha = 1;
      ctx.font = '500 190px "Playfair Display", Georgia, serif';
      ctx.fillText(money(g.amount).replace(/ /g, ' '), P - 6, H - P);
      ctx.globalAlpha = 0.85;
      ctx.font = '600 32px "Manrope", system-ui, sans-serif';
      ctx.textAlign = 'right';
      var meta = [L.from, '№ ' + g.number, 'Действует до ' + VL.fmt.date(g.validUntil)];
      meta.forEach(function (t, i) { ctx.fillText(t, W - P, H - P - (meta.length - 1 - i) * 48); });
      ctx.globalAlpha = 0.6;
      ctx.font = '500 24px "Manrope", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(D.salon.address + ' · ' + D.salon.phone + (D.demo.demoMode ? ' · демо-сертификат' : ''), P, H - 40);
      return cv;
    });
  }
  function downloadPng(g, btn) {
    var old = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<span class="spin" aria-hidden="true"></span>Готовим файл…';
    drawCard(g).then(function (cv) {
      return new Promise(function (res, rej) {
        if (cv.toBlob) cv.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/png');
        else rej(new Error('toBlob'));
      });
    }).then(function (blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'velora-sertifikat-' + g.number + '.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      VL.toast('Открытка скачана');
    }).catch(function () {
      VL.toast('Не удалось подготовить файл. Попробуйте ещё раз', { icon: 'warn' });
    }).then(function () { btn.disabled = false; btn.innerHTML = old; });
  }

  /* ---------------------------------------------------------- 3D tilt */
  function tilt() {
    var stage = VL.$('#gc-stage'), card = VL.$('#gc-card');
    var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)');
    var raf = 0;
    stage.addEventListener('pointermove', function (e) {
      if (!fine || !fine.matches || reduced()) return;
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        stage.classList.add('tilt');
        card.style.transform = 'rotateX(' + ((0.5 - y) * 10).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 14).toFixed(2) + 'deg) translateZ(0)';
        card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
    });
    stage.addEventListener('pointerleave', function () {
      cancelAnimationFrame(raf);
      stage.classList.remove('tilt');
      card.style.transform = '';
    });
  }

  /* ------------------------------------------------------------ init */
  VL.ready(function () {
    VL.$('#gc-lead').textContent = 'Сертификат на любые услуги и к любому мастеру. Номинал от ' + VL.fmt.num(Math.min.apply(null, NOMINALS)) + ' до ' + money(Math.max.apply(null, NOMINALS)) +
      ' или свой, действует ' + MONTHS + ' ' + VL.fmt.plural(MONTHS, 'месяц', 'месяца', 'месяцев') + ', остаток сохраняется.';
    VL.$('#g-custom-l').textContent = 'Своя сумма, ₽ (от ' + VL.fmt.num(MIN) + ' до ' + VL.fmt.num(MAX) + ')';
    var c = VL.store.contact();
    if (c && c.name) { S.from = c.name.split(' ')[0]; VL.$('#g-from').value = S.from; }

    // Сумма, выбранная на главной: ?amount=3333 — номинал или «своя сумма»
    var qa = parseInt(String(VL.qs('amount') || '').replace(/\D/g, ''), 10);
    if (qa) {
      if (NOMINALS.indexOf(qa) !== -1) S.amount = qa;
      else {
        S.amount = 'custom';
        S.custom = String(qa).slice(0, 6);
        S.customTouched = true;
        VL.$('#g-custom').value = VL.fmt.num(+S.custom);
      }
    }

    VL.$('#gc-dens').addEventListener('click', function (e) {
      var b = e.target.closest('[data-den]');
      if (!b) return;
      S.amount = b.dataset.den === 'custom' ? 'custom' : +b.dataset.den;
      renderControls();
      var f = VL.$('[data-den="' + b.dataset.den + '"]');
      if (S.amount === 'custom') VL.$('#g-custom').focus(); else if (f) f.focus();
    });
    VL.$('#gc-designs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-design]');
      if (!b) return;
      S.design = b.dataset.design;
      renderControls();
      VL.$('[data-design="' + S.design + '"]', VL.$('#gc-designs')).focus();
    });
    var custom = VL.$('#g-custom');
    custom.addEventListener('input', function () {
      var digits = custom.value.replace(/\D/g, '').slice(0, 6);
      custom.value = digits ? VL.fmt.num(+digits) : '';
      S.custom = digits;
      updateState();
    });
    custom.addEventListener('blur', function () { S.customTouched = true; updateState(); });
    custom.addEventListener('keydown', function (e) { if (e.key === 'Enter') { S.customTouched = true; updateState(); } });
    VL.$('#g-to').addEventListener('input', function (e) { S.to = e.target.value.slice(0, 40); updateState(); });
    VL.$('#g-from').addEventListener('input', function (e) { S.from = e.target.value.slice(0, 40); updateState(); });
    VL.$('#g-wish').addEventListener('input', function (e) {
      if (e.target.value.length > 160) e.target.value = e.target.value.slice(0, 160);
      S.wish = e.target.value; updateState();
    });
    VL.$('#gc-form').addEventListener('submit', function (e) { e.preventDefault(); if (!S.gift) create(); });
    VL.$('#gc-done').addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b || !S.gift) return;
      if (b.dataset.act === 'png') downloadPng(S.gift, b);
      else if (b.dataset.act === 'copy') {
        copy(S.gift.number).then(function (ok) {
          VL.toast(ok ? 'Номер ' + S.gift.number + ' скопирован' : 'Не удалось скопировать — выделите номер вручную', { icon: ok ? 'ok' : 'warn' });
        });
      } else if (b.dataset.act === 'again') again();
    });
    tilt();
    renderControls();
  });
})();
