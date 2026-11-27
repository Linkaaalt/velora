/* VELORA — детали записи: appointment.html?id=VL-...  (&reschedule=1 — сразу открыть перенос) */
(function () {
  'use strict';
  var VL = window.VL, D = window.VELORA_DATA, esc = VL.esc;
  var PAGE = 10; // рабочих дней мастера на одной «странице» переноса

  var BADGE = {
    upcoming: '<span class="badge b-up"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>Предстоит</span>',
    done: '<span class="badge b-done"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>Завершена</span>',
    cancelled: '<span class="badge b-cancel"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>Отменена</span>'
  };
  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var WARN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" style="flex:none;margin-top:2px"><path d="M12 3l9.5 17h-19z"></path><path d="M12 10v4.5M12 17.5v.5"></path></svg>';
  var INFO = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6E6663" stroke-width="1.7" aria-hidden="true" style="flex:none;margin-top:2px"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8v.5"></path></svg>';

  var id = VL.qs('id');
  var R = { open: VL.qs('reschedule') === '1', page: null, day: null, t: null };

  /* ---------------------------------------------------------- helpers */
  // похожие кириллические буквы -> латиница (в номерах только ABCEHKMPTX)
  var LOOK = { 'А': 'A', 'В': 'B', 'С': 'C', 'Е': 'E', 'Н': 'H', 'К': 'K', 'М': 'M', 'Р': 'P', 'Т': 'T', 'Х': 'X' };
  function norm(s) {
    return String(s || '').toUpperCase().replace(/[АВСЕНКМРТХ]/g, function (c) { return LOOK[c]; }).replace(/[^A-Z0-9]/g, '').replace(/^VL/, '');
  }
  function findByNumber(q) {
    var n = norm(q);
    if (!n) return null;
    return VL.store.list().find(function (a) { return norm(a.id) === n; }) || null;
  }
  function sameYear(iso) { return iso.slice(0, 4) === VL.date.today().slice(0, 4); }
  function when(a, iso, t) {
    iso = iso || a.date; t = t == null ? a.start : t;
    return (sameYear(iso) ? VL.fmt.Day(iso) : VL.fmt.dayLong(iso)) + ', ' + VL.fmt.hm(t) + '–' + VL.fmt.hm(t + a.dur);
  }
  function stamp(at) {
    var d = new Date(at);
    if (isNaN(d)) return '';
    return VL.fmt.date(VL.date.iso(d)) + ', ' + VL.fmt.hm(d.getHours() * 60 + d.getMinutes());
  }
  function firstName(m) { return m ? m.name.split(' ')[0] : 'мастер'; }
  function dropParam(name) {
    try {
      var u = new URL(location.href);
      u.searchParams.delete(name);
      history.replaceState(null, '', u.pathname.split('/').pop() + (u.search || '') + u.hash);
    } catch (e) { /* file:// */ }
  }

  /* ---------------------------------------------------------- motion */
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  function reduced() { return !Element.prototype.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function stagger(el, step) {
    if (!el || reduced()) return;
    if (VL.animateIn && step == null) { VL.animateIn(el, { stagger: 60 }); return; }
    Array.prototype.forEach.call(el.children, function (c, i) {
      c.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: i * (step || 60), easing: EASE, fill: 'backwards' });
    });
  }
  /* плавная высота: раскрыть / свернуть */
  function expand(el) {
    if (!el || reduced()) return;
    var h = el.offsetHeight;
    el.style.overflow = 'hidden';
    el.animate([{ height: '0px', opacity: 0, paddingTop: '0px', paddingBottom: '0px' }, { height: h + 'px', opacity: 1 }], { duration: 480, easing: EASE })
      .onfinish = function () { el.style.overflow = ''; };
  }
  function shrink(el) {
    return new Promise(function (done) {
      if (!el || reduced()) { done(); return; }
      el.style.overflow = 'hidden';
      var an = el.animate([{ height: el.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0, paddingTop: '0px', paddingBottom: '0px', borderWidth: '0px' }], { duration: 360, easing: EASE, fill: 'forwards' });
      an.onfinish = done; an.oncancel = done;
    });
  }
  function flash(el) {
    if (el && !reduced()) el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
  }

  function resolve() {
    var list = VL.store.list();
    if (id) return VL.store.get(id);
    var up = list.filter(function (a) { return a.status === 'upcoming'; })
      .sort(function (x, y) { return (x.date + VL.fmt.hm(x.start)).localeCompare(y.date + VL.fmt.hm(y.start)); });
    return up[0] || null;
  }

  /* ------------------------------------------------------ empty state */
  function renderEmpty(kind) {
    var has = VL.store.list().length > 0;
    var title = kind === 'nf' ? 'Запись не найдена в этом браузере' : 'Предстоящих записей нет';
    var text = kind === 'nf'
      ? 'Записи хранятся только на устройстве и в браузере, где их сделали. Проверьте номер — он есть в подтверждении записи.'
      : (has ? 'Все ваши визиты уже прошли или отменены. Найдите запись по номеру или посмотрите полный список.' : 'В этом браузере пока нет записей. Выберите услугу и удобное время — запись появится здесь.');
    document.title = 'VELORA — ' + (kind === 'nf' ? 'запись не найдена' : 'мои записи');
    VL.$('#ad-crumb').textContent = kind === 'nf' ? 'Запись не найдена' : 'Запись';
    VL.$('#ad-head').innerHTML = '<div style="display:flex;flex-direction:column;gap:14px">' +
      (kind === 'nf' && id ? '<span class="ad-num">' + esc(id) + '</span>' : '') +
      '<h1 class="h1 ad-h1">' + (kind === 'nf' ? 'Запись не найдена' : 'Мои записи') + '</h1></div>';
    VL.$('#ad-body').innerHTML = '<div class="ad-empty"><p class="t">' + esc(title) + '</p><p class="lead">' + esc(text) + '</p>' +
      '<form class="ad-find" id="ad-find" novalidate role="search" aria-label="Найти запись по номеру">' +
      '<label for="ad-q" class="sr-only">Номер записи</label>' +
      '<input id="ad-q" class="inp" placeholder="Номер записи, например VL-2811-1100-K7" autocomplete="off" spellcheck="false" aria-describedby="ad-q-e">' +
      '<button type="submit" class="btn btn-wine">Найти запись</button>' +
      '<p id="ad-q-e" class="err" role="alert" style="flex:1 1 100%" hidden></p></form>' +
      '<div style="display:flex;flex-wrap:wrap;gap:12px 28px;align-items:center">' +
      (has ? '<a href="appointments.html" class="alink" style="font-size:15px">Все мои записи ' + ARROW + '</a>' : '') +
      '<a href="booking.html" class="alink" style="font-size:15px">Записаться онлайн ' + ARROW + '</a></div>' +
      '<p class="ad-note">Записывались по телефону или на другом устройстве? Позвоните нам: <a href="' + esc(D.salon.phoneHref) + '">' + esc(D.salon.phone) + '</a></p></div>';
    var f = VL.$('#ad-find'), q = VL.$('#ad-q'), e = VL.$('#ad-q-e');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = q.value.trim();
      if (!v) { e.hidden = false; e.textContent = 'Введите номер записи'; q.focus(); return; }
      var a = findByNumber(v);
      if (!a) { e.hidden = false; e.textContent = 'Запись с таким номером в этом браузере не найдена'; q.setAttribute('aria-invalid', 'true'); return; }
      location.href = VL.url.appointment(a.id);
    });
    q.addEventListener('input', function () { e.hidden = true; q.removeAttribute('aria-invalid'); });
  }

  /* ----------------------------------------------------- reschedule */
  function workDays(a) {
    var out = [], today = VL.date.today();
    for (var k = 0; k <= VL.HORIZON_DAYS; k++) {
      var iso = VL.date.add(today, k);
      if (!VL.schedule.isOff(a.master, iso)) out.push(iso);
    }
    return out;
  }
  function rPanel(a) {
    var m = VL.catalog.master(a.master);
    var days = workDays(a);
    var pages = Math.max(1, Math.ceil(days.length / PAGE));
    if (R.day == null || days.indexOf(R.day) === -1) {
      // по умолчанию — день текущей записи, иначе первый день со свободным временем
      R.day = days.indexOf(a.date) !== -1 ? a.date : (days.find(function (d) { return VL.schedule.day(d, a.master, null, a.dur, a.id).status === 'free'; }) || days[0]);
      R.page = Math.max(0, Math.floor(days.indexOf(R.day) / PAGE));
    }
    if (R.page == null) R.page = 0;
    var slice = days.slice(R.page * PAGE, R.page * PAGE + PAGE);
    var dayBtns = slice.map(function (iso) {
      var st = VL.schedule.day(iso, a.master, null, a.dur, a.id).status;
      var on = iso === R.day;
      var sub = iso === VL.date.today() ? 'сегодня' : (st === 'free' ? 'есть время' : 'нет мест');
      var p = VL.fmt.Day(iso).split(', ');
      return '<button type="button" class="day' + (on ? ' on' : '') + '" data-day="' + iso + '" aria-pressed="' + on + '"' + (st !== 'free' ? ' disabled' : '') +
        ' aria-label="' + esc(VL.fmt.Day(iso) + (st === 'free' ? ', есть свободное время' : ', нет свободного времени')) + '">' +
        '<span>' + esc(p[0] + ', ' + p[1]) + '</span><small>' + esc(sub) + '</small></button>';
    }).join('');

    var day = VL.schedule.day(R.day, a.master, null, a.dur, a.id);
    var slots;
    if (day.status === 'free') {
      slots = '<div class="ad-slots" role="group" aria-label="Время">' + day.slots.map(function (s) {
        var cur = R.day === a.date && s.t === a.start;
        var on = s.t === R.t;
        if (cur) return '<button type="button" class="slot cur" disabled aria-label="' + VL.fmt.hm(s.t) + ', текущее время записи" title="Текущее время записи">' + VL.fmt.hm(s.t) + '</button>';
        return '<button type="button" class="slot' + (on ? ' on' : '') + '" data-t="' + s.t + '" aria-pressed="' + on + '"' + (s.ok ? '' : ' disabled') +
          ' aria-label="' + VL.fmt.hm(s.t) + (s.ok ? '' : ', занято') + '">' + VL.fmt.hm(s.t) + '</button>';
      }).join('') + '</div>';
    } else {
      var msg = { off: firstName(m) + ' в этот день не работает.', full: 'На этот день всё занято — выберите другой.', past: 'Этот день уже прошёл.', closed: 'Запись на эту дату ещё не открыта.' }[day.status];
      slots = '<p class="ad-msg">' + esc(msg) + '</p>';
    }
    var sum = R.t != null ? 'Новое время: ' + when(a, R.day, R.t) : 'Выберите день и время';
    var from = slice.length ? VL.fmt.Day(slice[0]).split(', ')[1] : '', to = slice.length ? VL.fmt.Day(slice[slice.length - 1]).split(', ')[1] : '';

    return '<div class="ad-r" id="ad-r" role="region" aria-labelledby="ad-r-h"><div class="ad-r-top"><h2 class="h3" id="ad-r-h">Перенос записи</h2><button type="button" class="lnk" data-act="r-close">Закрыть</button></div>' +
      '<p class="body" style="font-size:16px">Показано время, когда ' + esc(firstName(m)) + ' свободна на все ' + esc(VL.fmt.dur(a.dur)) + '. Номер записи сохранится.</p>' +
      '<div class="ad-days-wrap"><button type="button" class="ad-nav" data-act="prev" aria-label="Предыдущие дни"' + (R.page <= 0 ? ' disabled' : '') + '><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M15 6l-6 6 6 6"></path></svg></button>' +
      '<div class="ad-days" role="group" aria-label="День: ' + esc(from + ' — ' + to) + '">' + dayBtns + '</div>' +
      '<button type="button" class="ad-nav" data-act="next" aria-label="Следующие дни"' + (R.page >= pages - 1 ? ' disabled' : '') + '><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 6l6 6-6 6"></path></svg></button></div>' +
      slots +
      '<p class="ad-sum" aria-live="polite">' + esc(sum) + '</p>' +
      '<button type="button" class="btn btn-wine" style="align-self:flex-start" data-act="r-save"' + (R.t == null ? ' disabled' : '') + '>Сохранить перенос</button></div>';
  }

  /* ------------------------------------------------------------ main */
  function render() {
    var a = resolve();
    if (!a) { renderEmpty(id ? 'nf' : 'none'); return; }
    var m = VL.catalog.master(a.master);
    var up = a.status === 'upcoming';
    var can = up && VL.schedule.canChange(a);
    if (!can) R.open = false;
    document.title = 'VELORA — запись ' + a.id;
    VL.$('#ad-crumb').textContent = a.id;

    VL.$('#ad-head').innerHTML = '<div style="display:flex;flex-direction:column;gap:14px"><span class="ad-num">' + esc(a.id) + '</span><h1 class="h1 ad-h1">' + esc(when(a)).replace(/(\d\d:\d\d–\d\d:\d\d)$/, '<span style="white-space:nowrap">$1</span>') + '</h1></div><div>' + (BADGE[a.status] || '') + '</div>';

    var rows = a.items.map(function (x) {
      return '<tr><td>' + esc(x.name) + '</td><td class="d">' + esc(VL.fmt.dur(x.dur)) + '</td><td class="p">' + VL.fmt.money(x.price) + '</td></tr>';
    }).join('');
    if (a.discount > 0) rows += '<tr class="disc"><td>Скидка 15% на первый визит</td><td class="d"></td><td class="p">−' + VL.fmt.money(a.discount) + '</td></tr>';
    rows += '<tr class="tot"><td>Итого</td><td class="d">' + esc(VL.fmt.dur(a.dur)) + '</td><td class="p"><span>' + VL.fmt.money(a.total) + '</span></td></tr>';

    var c = a.contact || {};
    var guest = c.name || c.phone ? '<div class="ad-guest"><span>Гость: <b>' + esc(c.name || '—') + '</b></span>' + (c.phone ? '<span>' + esc(c.phone) + '</span>' : '') + (c.comment ? '<span style="flex:1 1 100%">Комментарий: ' + esc(c.comment) + '</span>' : '') + '</div>' : '';

    var masterBlock = m
      ? '<div class="ad-master"><img src="' + esc(m.image) + '" alt="" loading="lazy" width="72" height="88"><span style="display:flex;flex-direction:column;gap:4px"><span style="font:600 14px/1 \'Manrope\',sans-serif;color:#6E6663">Мастер</span><a href="' + esc(VL.url.master(m.slug)) + '" class="disp">' + esc(m.name) + '</a><span style="font:500 15px/1.4 \'Manrope\',sans-serif;color:#6E6663">' + esc(m.role) + '</span></span></div>'
      : '';

    var hist = (a.history || []).slice().reverse();
    var histBlock = hist.length ? '<div class="ad-box" style="gap:12px"><h2 class="h3" style="font-size:24px">История изменений</h2><ol class="ad-hist" reversed>' + hist.map(function (h) {
      return '<li><time datetime="' + esc(h.at) + '">' + esc(stamp(h.at)) + '</time><span>' + esc(h.text) + '</span></li>';
    }).join('') + '</ol></div>' : '';

    var phone = '<a href="' + esc(D.salon.phoneHref) + '">' + esc(D.salon.phone) + '</a>';
    var repeatUrl = VL.url.booking({ repeat: a.id });
    var acts;
    if (up) {
      acts = (can
        ? '<button type="button" class="btn btn-outline" data-act="r-open" aria-expanded="' + R.open + '" aria-controls="ad-r">Перенести</button>'
        : '<p class="ad-warn">' + WARN + '<span>До визита меньше ' + D.rules.cancelPolicyHours + ' часов — перенос и отмена онлайн недоступны. Позвоните нам: ' + phone + '</span></p>') +
        '<button type="button" class="btn btn-outline" data-act="ics">Добавить в календарь (.ics)</button>' +
        (can ? '<button type="button" class="btn btn-cx" data-act="cancel">Отменить запись</button>' : '') +
        '<a href="' + esc(repeatUrl) + '" class="lnk" style="align-self:center">Повторить с теми же услугами</a>';
    } else if (a.status === 'done') {
      acts = '<a href="' + esc(repeatUrl) + '" class="btn btn-wine">Повторить запись</a>' +
        '<a href="booking.html" class="lnk" style="align-self:center">Записаться на другую услугу</a>';
    } else {
      acts = '<a href="' + esc(repeatUrl) + '" class="btn btn-wine">Записаться снова</a>' +
        '<a href="appointments.html" class="lnk" style="align-self:center">Все мои записи</a>';
    }
    var statusNote = a.status === 'cancelled' ? '<p class="ad-note">Запись отменена' + (a.cancelledAt ? ' ' + esc(stamp(a.cancelledAt)) : '') + '. Время освобождено для других гостей.</p>'
      : a.status === 'done' ? '<p class="ad-note">Визит состоялся. Спасибо, что выбрали VELORA!</p>' : '';

    VL.$('#ad-body').innerHTML =
      '<div class="ad-main"><div class="ad-box">' + masterBlock +
      '<table class="ad-tbl"><caption class="sr-only">Услуги и стоимость</caption><tbody>' + rows + '</tbody></table>' +
      '<p class="ad-note">Цена и длительность зафиксированы на момент записи. Оплата — после визита.</p>' + guest + '</div>' +
      '<div id="ad-r-slot">' + (R.open ? rPanel(a) : '') + '</div>' + histBlock + '</div>' +
      '<aside class="ad-side"><div class="ad-acts">' + acts + '</div>' + statusNote +
      '<div style="padding:4px 0;display:flex;flex-direction:column;gap:8px"><span class="flab">Адрес</span><span class="body" style="font-size:16px">' + esc(D.salon.address) + ', вход со двора</span><a href="contacts.html" class="alink" style="font-size:15px">Как добраться ' + ARROW + '</a></div>' +
      '<p style="margin:0;font:500 14px/1.6 \'Manrope\',sans-serif;color:#6E6663">Перенос и отмена — не позднее чем за ' + D.rules.cancelPolicyHours + ' часов. <a href="booking-policy.html">Условия записи</a></p>' +
      '<p class="demo-note" data-demo style="margin:0">' + INFO + 'Демо-режим: изменения сохраняются только в этом браузере, салон их не получает.</p></aside>';
    keepDayVisible();
  }

  /* на телефоне дни листаются горизонтально — выбранный держим в зоне видимости */
  function keepDayVisible() {
    var on = VL.$('.ad-days .day.on');
    if (!on) return;
    var s = on.parentNode, rs = s.getBoundingClientRect(), ro = on.getBoundingClientRect();
    if (ro.left < rs.left || ro.right > rs.right) s.scrollLeft += ro.left - rs.left - 8;
  }
  function renderR(focusSel) {
    var a = resolve();
    if (!a) return;
    var slot = VL.$('#ad-r-slot');
    slot.innerHTML = R.open ? rPanel(a) : '';
    keepDayVisible();
    var b = VL.$('[data-act="r-open"]');
    if (b) b.setAttribute('aria-expanded', R.open);
    if (focusSel) { var f = VL.$(focusSel, slot); if (f && !f.disabled) f.focus(); }
  }

  /* ------------------------------------------------------------- .ics */
  function icsEsc(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function fold(line) {
    // строки .ics не длиннее 75 байт (UTF-8)
    var out = [], cur = '', bytes = 0, enc = new TextEncoder();
    Array.from(line).forEach(function (ch) {
      var n = enc.encode(ch).length;
      if (bytes + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += n;
    });
    out.push(cur);
    return out.join('\r\n ');
  }
  function icsTime(iso, t) { return iso.replace(/-/g, '') + 'T' + VL.fmt.hm(t).replace(':', '') + '00'; }
  function downloadIcs(a) {
    var m = VL.catalog.master(a.master);
    var now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var desc = 'Запись ' + a.id + '\n' + a.items.map(function (x) { return x.name; }).join(', ') +
      (m ? '\nМастер: ' + m.name : '') + '\nСтоимость: ' + VL.fmt.money(a.total).replace(/\u00a0/g, ' ') +
      '\nТелефон салона: ' + D.salon.phone + '\nПеренос и отмена — не позднее чем за ' + D.rules.cancelPolicyHours + ' часов.';
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VELORA//Online booking//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Moscow', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0300', 'TZNAME:MSK', 'END:STANDARD', 'END:VTIMEZONE',
      'BEGIN:VEVENT',
      'UID:' + a.id + '@velora.example',
      'DTSTAMP:' + now,
      'DTSTART;TZID=Europe/Moscow:' + icsTime(a.date, a.start),
      'DTEND;TZID=Europe/Moscow:' + icsTime(a.date, a.start + a.dur),
      'SUMMARY:' + icsEsc('VELORA — ' + a.items.map(function (x) { return x.name; }).join(', ')),
      'LOCATION:' + icsEsc(D.salon.address + ', вход со двора'),
      'DESCRIPTION:' + icsEsc(desc),
      'STATUS:CONFIRMED',
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc('Визит в VELORA через 2 часа'), 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    var blob = new Blob([lines.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'velora-' + a.id + '.ics';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    VL.toast('Файл календаря скачан — откройте его, чтобы добавить визит');
  }

  /* ---------------------------------------------------------- events */
  VL.ready(function () {
    var root = VL.$('#ad-root');
    function closePanel(focusBtn) {
      shrink(VL.$('#ad-r')).then(function () {
        R.open = false; R.t = null; dropParam('reschedule');
        renderR();
        var ob = VL.$('[data-act="r-open"]'); if (ob && focusBtn) ob.focus();
      });
    }
    root.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act],[data-day],[data-t]');
      if (!el || el.disabled) return;
      var a = resolve();
      if (!a) return;
      if (el.dataset.day) {
        R.day = el.dataset.day; R.t = null;
        renderR('[data-day="' + R.day + '"]');
        if (VL.$('.ad-slots')) stagger(VL.$('.ad-slots'), 14); else flash(VL.$('.ad-msg'));
        return;
      }
      if (el.dataset.t) {
        R.t = +el.dataset.t;
        // без перерисовки: только переключаем выбранный слот (анимация .slot.on в CSS)
        VL.$$('.ad-slots .slot.on').forEach(function (b) { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); });
        el.classList.add('on'); el.setAttribute('aria-pressed', 'true');
        VL.$('.ad-sum').textContent = 'Новое время: ' + when(a, R.day, R.t);
        VL.$('[data-act="r-save"]').disabled = false;
        return;
      }
      switch (el.dataset.act) {
        case 'r-open':
          if (!VL.schedule.canChange(a)) { render(); return; }
          if (R.open) { closePanel(); return; }
          R.open = true; R.t = null;
          renderR();
          var p = VL.$('#ad-r');
          expand(p);
          p.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
          var f = VL.$('.day.on', p) || VL.$('.day:not(:disabled)', p); if (f) f.focus({ preventScroll: true });
          break;
        case 'r-close':
          closePanel(true);
          break;
        case 'prev': case 'next':
          R.page += el.dataset.act === 'next' ? 1 : -1;
          var days = workDays(a).slice(R.page * PAGE, R.page * PAGE + PAGE);
          var firstFree = days.find(function (d) { return VL.schedule.day(d, a.master, null, a.dur, a.id).status === 'free'; });
          R.day = firstFree || days[0]; R.t = null;
          renderR('[data-act="' + el.dataset.act + '"]');
          stagger(VL.$('.ad-days'), 30);
          break;
        case 'r-save':
          if (R.t == null) return;
          if (!VL.schedule.canChange(a)) { VL.toast('До визита меньше 12 часов — перенос только по телефону', { icon: 'warn' }); R.open = false; render(); return; }
          var chk = VL.schedule.day(R.day, a.master, null, a.dur, a.id).slots.find(function (s) { return s.t === R.t; });
          if (!chk || !chk.ok) { VL.toast('Это время только что заняли — выберите другое', { icon: 'warn' }); R.t = null; renderR(); return; }
          var iso = R.day, t = R.t;
          el.disabled = true;
          shrink(VL.$('#ad-r')).then(function () {
            R.open = false; R.t = null; R.day = null; R.page = null;
            dropParam('reschedule');
            VL.store.reschedule(a.id, iso, t, a.master); // -> 'velora:store' -> render()
            VL.toast('Запись перенесена. Номер сохранён');
            window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });
            flash(VL.$('.ad-h1'));
            var last = VL.$('.ad-hist li'); flash(last);
          });
          break;
        case 'cancel':
          VL.confirm({ title: 'Отменить запись?', text: 'Визит ' + when(a) + ' будет отменён, время освободится для других гостей.', ok: 'Да, отменить', cancel: 'Оставить' })
            .then(function (ok) {
              if (!ok) return;
              R.open = false;
              VL.store.cancel(a.id);
              VL.toast('Запись отменена, время освобождено');
              flash(VL.$('#ad-head .badge'));
              stagger(VL.$('.ad-acts'));
            });
          break;
        case 'ics':
          downloadIcs(a);
          break;
      }
    });
    window.addEventListener('velora:store', render);
    window.addEventListener('storage', render);
    render();
    if (R.open && VL.$('#ad-r')) setTimeout(function () { VL.$('#ad-r').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150);
  });
})();
