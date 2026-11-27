/* VELORA — онлайн-запись: мастер из 5 шагов + экран успеха.
   Состояние живёт в памяти и в sessionStorage (черновик на случай перезагрузки),
   шаги — в history (кнопка «назад» браузера ходит по шагам). */
(function () {
  'use strict';
  var VL = window.VL;
  if (!VL) return;
  var D = VL.data, F = VL.fmt, esc = VL.esc, $ = VL.$, $$ = VL.$$;
  var DEMO = !!(D.demo && D.demo.demoMode);
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LABELS = ['Услуги', 'Мастер', 'Дата и время', 'Контакты', 'Подтверждение'];
  var TITLES = ['Выберите услуги', 'Выберите мастера', 'Выберите дату и время', 'Ваши контакты', 'Проверьте запись'];
  var DRAFT_KEY = 'velora:booking-draft';
  var ALL = VL.catalog.bookItems();
  var CATS = [['all', 'Все']].concat(VL.catalog.categories.map(function (c) { return [c.id, c.short]; }));
  var DISCOUNT_CATS = ['hair', 'color', 'nails', 'brows'];
  var ADDRESS = D.salon.address + ', вход со двора';

  var ICON_WARN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7.5v5.5M12 16.5v.5"></path></svg>';
  var ICON_INFO = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8v.5"></path></svg>';
  var ICON_CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M6 15l6-6 6 6"></path></svg>';

  /* ------------------------------------------------------------ данные */
  var itemCache = {};
  function getItem(id) {
    if (!id) return null;
    if (!(id in itemCache)) itemCache[id] = VL.catalog.bookItem(id);
    return itemCache[id];
  }
  ALL.forEach(function (x) { itemCache[x.id] = x; });

  var st = {
    step: 1, cat: 'all', q: '', sel: [], master: 'any', date: null, t: null, assigned: null,
    vy: 0, vm: 0, name: '', phone: '', email: '', comment: '', first: true, save: false, consent: false,
    errors: {}, busy: false, conflict: false, calMode: 'strip', sumOpen: false, presetMaster: null, done: null
  };

  function selItems() { return st.sel.map(getItem).filter(Boolean); }
  function compat(items) { return VL.schedule.compat(items || selItems()); }
  function calc() { return VL.schedule.price(selItems(), st.first); }
  function durNow() { return calc().dur || 60; }
  function hasOffer() { return selItems().some(function (x) { return x.cat === 'offer'; }); }
  function master(id) { return VL.catalog.master(id); }

  /* кэш расписания: сбрасывается при любом изменении выбора */
  var dayCache = {};
  function resetCache() { dayCache = {}; }
  function dayInfo(iso, masterSel) {
    var ms = masterSel || st.master;
    var key = iso + '|' + ms;
    if (!dayCache[key]) dayCache[key] = VL.schedule.day(iso, ms, compat(), durNow());
    return dayCache[key];
  }
  function firstFree(masterSel, fromIso) {
    var ms = masterSel || st.master;
    var from = fromIso || VL.date.today();
    for (var k = 0; k <= VL.HORIZON_DAYS; k++) {
      var iso = VL.date.add(from, k);
      if (VL.date.diff(VL.date.today(), iso) > VL.HORIZON_DAYS) break;
      var r = dayInfo(iso, ms);
      var f = r.slots.find(function (s) { return s.ok && visibleSlot(iso, s.t); });
      if (f) return { date: iso, t: f.t, mid: f.mid };
    }
    return null;
  }
  /* сегодня не показываем уже прошедшее время */
  function visibleSlot(iso, t) { return iso !== VL.date.today() || t >= VL.date.nowMin(); }

  function whenLabel(iso, t, dur) {
    if (!iso || t == null) return 'Не выбрано';
    return F.Day(iso) + ', ' + F.hm(t) + '–' + F.hm(t + dur);
  }
  function masterLabel() {
    if (st.master === 'any') {
      var a = st.assigned && master(st.assigned);
      return a ? a.name + ' (назначен)' : 'Любой свободный';
    }
    var m = master(st.master);
    return m ? m.name : 'Любой свободный';
  }
  function expLabel(m) { return m.experienceYears + ' ' + F.plural(m.experienceYears, 'год', 'года', 'лет'); }
  function norm(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').trim(); }

  function validate() {
    var e = {};
    if (!VL.valid.name(st.name)) e.name = 'Укажите имя — минимум 2 буквы';
    if (!VL.valid.phone(st.phone)) e.phone = 'Введите номер полностью: +7 (900) 000-00-00';
    if (st.email && !VL.valid.email(st.email.trim())) e.email = 'Проверьте адрес — например, name@mail.ru';
    if (!st.consent) e.consent = 'Без согласия на обработку данных запись невозможна';
    return e;
  }
  function stepOk(n) {
    if (n === 1 || n === 2) return st.sel.length > 0;
    if (n === 3) return st.t != null && !!st.date;
    return true;
  }
  /* нельзя оказаться на шаге, для которого нет данных */
  function clampStep(n) {
    n = Math.max(1, Math.min(5, n | 0 || 1));
    if (n >= 2 && !st.sel.length) return 1;
    if (n >= 4 && (st.t == null || !st.date)) return 3;
    if (n >= 5 && Object.keys(validate()).length) return 4;
    return n;
  }

  /* ------------------------------------------------------------ черновик */
  var DRAFT_FIELDS = ['step', 'cat', 'q', 'sel', 'master', 'date', 't', 'assigned', 'vy', 'vm', 'name', 'phone', 'email', 'comment', 'first', 'save', 'consent', 'calMode', 'presetMaster'];
  function saveDraft() {
    if (st.done) return;
    var o = { search: location.search };
    DRAFT_FIELDS.forEach(function (k) { o[k] = st[k]; });
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(o)); } catch (e) { /* приватный режим */ }
  }
  function readDraft() {
    try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY)); } catch (e) { return null; }
  }
  function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) { /* */ } }

  /* ------------------------------------------------------------ рендер: каркас */
  var els = {};
  function cacheEls() {
    ['bk-steps', 'bk-steps-list', 'bk-flow', 'bk-body', 'step-kick', 'step-title', 'bk-sum', 'sum-items', 'sum-dl', 'sum-tot',
      'sum-toggle', 'sum-back', 'bk-next', 'sum-hint', 'sum-backl', 'bk-ok', 'bk-scrim'].forEach(function (id) { els[id] = document.getElementById(id); });
  }

  function animateIn(container, opts) {
    if (REDUCED || !container) return;
    if (typeof VL.animateIn === 'function') { try { VL.animateIn(container, opts || { stagger: 30 }); } catch (e) { /* */ } }
  }

  function renderStepper() {
    els['bk-steps-list'].innerHTML = LABELS.map(function (l, i) {
      var n = i + 1, done = n < st.step, cur = n === st.step;
      return '<li class="' + (cur ? 'is-cur' : '') + '"><button type="button" class="st' + (done ? ' done' : cur ? ' cur' : '') + '"' +
        (done ? ' data-go="' + n + '" aria-label="Шаг ' + n + ': ' + l + ' — вернуться"' : ' disabled') +
        (cur ? ' aria-current="step"' : '') + '><i aria-hidden="true">' + (done ? '✓' : n) + '</i><span>' + l + '</span></button></li>';
    }).join('') + '<li class="bk-count" aria-hidden="true">' + st.step + '/5</li>';
  }

  function renderHead() {
    els['step-kick'].textContent = 'Шаг ' + st.step + ' из 5';
    els['step-title'].textContent = TITLES[st.step - 1];
    document.title = TITLES[st.step - 1] + ' — онлайн-запись VELORA';
  }

  function renderBody() {
    var b = els['bk-body'];
    var html = [renderS1, renderS2, renderS3, renderS4, renderS5][st.step - 1]();
    b.innerHTML = '<div class="bk-pane" data-step="' + st.step + '">' + html + '</div>';
    if (st.step === 1) { renderOptions(); bindS1(); }
    if (st.step === 3) { renderCal(); renderSlots(); }
    if (st.step === 4) bindS4();
  }

  function render() {
    renderStepper();
    renderHead();
    renderBody();
    renderSummary();
    saveDraft();
  }

  /* ------------------------------------------------------------ шаг 1 */
  function renderS1() {
    var pm = st.presetMaster && master(st.presetMaster);
    var notice = '';
    if (pm && !st.sel.length) {
      notice = '<p class="note">' + ICON_INFO + '<span>Вы записываетесь к мастеру <b>' + esc(pm.name) + '</b>. Отмечены услуги, которые она выполняет; остальные можно выбрать с другим мастером.</span></p>';
    }
    return notice +
      '<div class="s1">' +
      '<div class="fld"><label for="b-q" class="flab">Поиск услуги</label>' +
      '<input id="b-q" class="inp" type="search" placeholder="Например, «стрижка»" autocomplete="off" enterkeyhint="search" value="' + esc(st.q) + '"></div>' +
      '<div role="group" aria-label="Направление" class="tabs" id="b-tabs">' +
      CATS.map(function (c) {
        var on = st.cat === c[0];
        return '<button type="button" class="tab' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-cat="' + c[0] + '">' + esc(c[1]) + '</button>';
      }).join('') + '</div>' +
      '<p class="cnt" id="b-cnt" aria-live="polite"></p>' +
      '<div class="optlist" id="b-list"></div>' +
      '</div>';
  }

  function optRow(x, sel, cur) {
    var on = st.sel.indexOf(x.id) !== -1;
    var blocked = !on && sel.length > 0 && compat(sel.concat([x])).length === 0;
    var pm = st.presetMaster;
    var mine = pm && !sel.length && x.masters.indexOf(pm) !== -1;
    var sub = F.dur(x.dur) + (x.cat !== 'offer' ? ' · ' + esc(VL.catalog.catShort[x.cat] || '') : ' · ' + esc(x.note || ''));
    return '<div class="opt' + (on ? ' is-on' : '') + (blocked ? ' is-blocked' : '') + (x.cat === 'offer' ? ' is-offer' : '') + '">' +
      '<div class="opt-txt"><span class="disp opt-n">' + esc(x.name) + '</span><span class="opt-sub">' + sub + (mine ? ' · <b style="color:#2F6B48">у выбранного мастера</b>' : '') + '</span>' +
      (blocked ? '<span class="opt-warn">Выполняет другой мастер — оформите отдельной записью</span>' : '') + '</div>' +
      '<span class="opt-p">' + (x.priceOld ? '<s>' + F.money(x.priceOld) + '</s>' : '') + F.money(x.price) + '</span>' +
      '<button type="button" class="add' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-toggle="' + esc(x.id) + '"' + (blocked ? ' disabled' : '') +
      ' aria-label="' + (on ? 'Убрать: ' : 'Добавить: ') + esc(x.name) + '">' + (on ? 'Добавлено ✓' : 'Добавить') + '</button></div>';
  }

  function renderOptions(focusId, animate) {
    var list = document.getElementById('b-list');
    if (!list) return;
    var sel = selItems();
    var q = norm(st.q);
    var found = ALL.filter(function (x) {
      if (st.cat !== 'all' && x.cat !== st.cat) return false;
      if (!q) return true;
      return norm(x.name).indexOf(q) !== -1 || norm(VL.catalog.catShort[x.cat]).indexOf(q) !== -1;
    });
    var html = '';
    /* комплекс по акции — всегда сверху, если выбран */
    sel.filter(function (x) { return x.cat === 'offer'; }).forEach(function (x) { html += optRow(x, sel); });
    var lastCat = null;
    found.forEach(function (x) {
      if (st.cat === 'all' && x.cat !== lastCat) {
        lastCat = x.cat;
        html += '<p class="opt-g">' + esc(VL.catalog.category(x.cat).name) + '</p>';
      }
      html += optRow(x, sel);
    });
    if (!found.length) html += '<p class="empty">Ничего не нашлось. Попробуйте другое слово или выберите направление «Все».</p>';
    list.innerHTML = html;
    var cnt = document.getElementById('b-cnt');
    if (cnt) cnt.textContent = found.length ? 'Найдено ' + found.length + ' ' + F.plural(found.length, 'позиция', 'позиции', 'позиций') + (st.sel.length ? ' · выбрано ' + st.sel.length : '') : 'Ничего не найдено';
    if (focusId) {
      var btn = list.querySelector('[data-toggle="' + (window.CSS && CSS.escape ? CSS.escape(focusId) : focusId) + '"]');
      if (btn) btn.focus({ preventScroll: true });
    }
    if (animate) animateIn(list, { stagger: 18 });
  }

  function bindS1() {
    var q = document.getElementById('b-q');
    if (q) q.addEventListener('input', function () { st.q = q.value; renderOptions(null, false); saveDraft(); });
  }

  function toggleItem(id) {
    var it = getItem(id);
    if (!it) return;
    var on = st.sel.indexOf(id) !== -1;
    if (on) st.sel = st.sel.filter(function (x) { return x !== id; });
    else {
      var next = selItems().concat([it]);
      if (!compat(next).length) return;
      st.sel = st.sel.concat([id]);
      VL.toast('Добавлено: ' + it.name, { icon: 'ok', timeout: 1800 });
    }
    afterSelChange();
    if (st.step === 1) renderOptions(id);
  }

  function afterSelChange() {
    var c = compat();
    if (st.master !== 'any' && c.indexOf(st.master) === -1) st.master = 'any';
    st.t = null; st.assigned = null; st.conflict = false;
    resetCache();
    if (!st.sel.length && st.step > 1) { goStep(1, { replace: true }); return; }
    if (st.step >= 4) { goStep(3, { replace: true }); VL.toast('Состав записи изменился — выберите время заново', { icon: 'info' }); return; }
    if (st.step === 2 || st.step === 3) renderBody();
    renderSummary();
    saveDraft();
  }

  /* ------------------------------------------------------------ шаг 2 */
  function renderS2() {
    var c = compat();
    var opts = [{ id: 'any' }].concat(c.map(function (id) { return { id: id }; }));
    var teamIt = selItems().find(function (x) { return x.team; });
    var hint = teamIt
      ? 'Комплекс «' + VL.esc(teamIt.baseName) + '» проводят несколько специалистов. Выберите ведущего мастера — остальных администратор подберёт под это же время.'
      : 'Показаны только мастера, которые выполняют все выбранные услуги.';
    return '<p class="lead">' + hint + '</p>' +
      '<div class="mgrid" id="b-masters">' + opts.map(function (o) {
        var on = st.master === o.id;
        var f = firstFree(o.id);
        var next = f ? 'Ближайшее: ' + F.relDay(f.date).replace(/^(\S)/, function (s) { return s.toLowerCase(); }) + ', ' + F.hm(f.t) : 'Нет свободного времени на ' + VL.HORIZON_DAYS + ' дней';
        var ph, name, sub;
        if (o.id === 'any') {
          ph = '<span class="m-ph" aria-hidden="true">∗</span>';
          name = 'Любой свободный мастер';
          sub = 'Назначим специалиста автоматически · ' + c.length + ' ' + F.plural(c.length, 'мастер', 'мастера', 'мастеров');
        } else {
          var m = master(o.id);
          ph = '<span class="m-ph" aria-hidden="true" style="background:#E5DFDB"><img src="' + esc(m.image) + '" alt="" width="72" height="88" loading="lazy"></span>';
          name = m.name;
          sub = m.role + ' · ' + expLabel(m);
        }
        return '<button type="button" class="mopt' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-master="' + o.id + '">' + ph +
          '<span class="m-txt"><span class="disp m-n">' + esc(name) + '</span><span class="m-sub">' + esc(sub) + '</span>' +
          '<span class="m-next' + (f ? '' : ' none') + '">' + esc(next) + '</span></span></button>';
      }).join('') + '</div>';
  }

  function pickMaster(id) {
    if (id !== 'any' && compat().indexOf(id) === -1) return;
    st.master = id; st.t = null; st.assigned = null; st.conflict = false;
    resetCache();
    $$('#b-masters .mopt').forEach(function (b) {
      var on = b.getAttribute('data-master') === id;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
    renderSummary(); saveDraft();
  }

  /* ------------------------------------------------------------ шаг 3 */
  function monthBounds() {
    var t = VL.date.parse(VL.date.today());
    var e = VL.date.parse(VL.date.add(VL.date.today(), VL.HORIZON_DAYS));
    return { min: t.getFullYear() * 12 + t.getMonth(), max: e.getFullYear() * 12 + e.getMonth() };
  }
  function setView(iso) { var d = VL.date.parse(iso); st.vy = d.getFullYear(); st.vm = d.getMonth(); }
  function ensureDate() {
    if (st.date && dayInfo(st.date).status === 'free' && dayInfo(st.date).slots.some(function (s) { return s.ok && visibleSlot(st.date, s.t); })) {
      if (!st.vy) setView(st.date);
      return;
    }
    var f = firstFree(null, st.date && st.date > VL.date.today() ? st.date : null) || firstFree();
    st.date = f ? f.date : null;
    st.t = null; st.assigned = null;
    setView(st.date || VL.date.today());
  }

  function renderS3() {
    ensureDate();
    return (st.conflict ? '<p class="note warn" role="alert">' + ICON_WARN + '<span>Это время только что стало недоступно. Выберите другое — остальные данные сохранены.</span></p>' : '') +
      '<div class="s3" data-cal="' + st.calMode + '">' +
      '<div class="cal">' +
      '<div class="cal-acts"><button type="button" class="lnk" id="b-near">Ближайшая свободная дата</button>' +
      '<button type="button" class="lnk cal-mode" id="cal-mode" aria-pressed="' + (st.calMode === 'grid') + '">' + (st.calMode === 'grid' ? 'Лентой' : 'Календарь') + '</button></div>' +
      '<div class="strip" id="b-strip" role="group" aria-label="Ближайшие дни"></div>' +
      '<div class="cal-month" id="b-month"></div>' +
      '<div class="legend"><span style="display:flex;gap:6px;align-items:center"><i></i>есть время</span><span style="text-decoration:line-through">нет мест</span><span>вых — ' + (st.master === 'any' ? 'выходной у мастеров' : 'выходной мастера') + '</span></div>' +
      '</div>' +
      '<div class="slots" id="b-slots" aria-live="polite"></div>' +
      '</div>';
  }

  var STATUS_ARIA = { past: 'прошедшая дата', closed: 'запись ещё не открыта', off: 'выходной', full: 'нет свободного времени', free: 'есть свободное время' };
  var STATUS_NOTE = { past: '', closed: '', off: 'вых', full: 'нет мест', free: '' };

  function renderCal() {
    var box = document.getElementById('b-month');
    if (!box) return;
    var y = st.vy, m = st.vm, today = VL.date.today();
    var b = monthBounds(), cur = y * 12 + m;
    var first = new Date(y, m, 1).getDay(), offset = (first + 6) % 7, days = new Date(y, m + 1, 0).getDate();
    var cells = '';
    for (var i = 0; i < offset; i++) cells += '<span class="day blank" aria-hidden="true"></span>';
    for (var d = 1; d <= days; d++) {
      var iso = VL.date.iso(new Date(y, m, d));
      var r = dayInfo(iso);
      var status = r.status;
      if (status === 'free' && !r.slots.some(function (s) { return s.ok && visibleSlot(iso, s.t); })) status = 'full';
      var isSel = iso === st.date && status === 'free';
      cells += '<button type="button" class="day ' + status + (isSel ? ' sel' : '') + (iso === today ? ' today' : '') + '"' + (status !== 'free' ? ' disabled' : '') +
        ' data-day="' + iso + '" aria-pressed="' + isSel + '" aria-label="' + d + ' ' + F.monthG(m) + (iso === today ? ', сегодня' : '') + ': ' + STATUS_ARIA[status] + '">' + d + '<small aria-hidden="true">' + STATUS_NOTE[status] + '</small></button>';
    }
    box.innerHTML =
      '<div class="cal-top"><button type="button" class="tab" id="cal-prev" aria-label="Предыдущий месяц"' + (cur <= b.min ? ' disabled' : '') + '>‹</button>' +
      '<p aria-live="polite" class="disp cal-m">' + F.month(y, m) + '</p>' +
      '<button type="button" class="tab" id="cal-next" aria-label="Следующий месяц"' + (cur >= b.max ? ' disabled' : '') + '>›</button></div>' +
      '<div class="cal-wd" aria-hidden="true"><span>ПН</span><span>ВТ</span><span>СР</span><span>ЧТ</span><span>ПТ</span><span>СБ</span><span>ВС</span></div>' +
      '<div class="cal-grid" role="group" aria-label="' + F.month(y, m) + '">' + cells + '</div>';
    renderStrip();
  }

  var WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  function renderStrip() {
    var box = document.getElementById('b-strip');
    if (!box) return;
    var today = VL.date.today(), html = '';
    for (var k = 0; k <= VL.HORIZON_DAYS; k++) {
      var iso = VL.date.add(today, k), dt = VL.date.parse(iso);
      if (k === 0 || dt.getDate() === 1) html += '<span class="strip-m" aria-hidden="true">' + F.monthG(dt.getMonth()).slice(0, 3) + '</span>';
      var r = dayInfo(iso), status = r.status;
      if (status === 'free' && !r.slots.some(function (s) { return s.ok && visibleSlot(iso, s.t); })) status = 'full';
      var on = iso === st.date && status === 'free';
      var small = status === 'off' ? 'вых' : status === 'full' ? 'нет' : (k === 0 ? 'сег' : WD[dt.getDay()]);
      html += '<button type="button" class="d ' + status + (on ? ' on' : '') + '" data-day="' + iso + '"' + (status !== 'free' ? ' disabled' : '') +
        ' aria-pressed="' + on + '" aria-label="' + esc(F.Day(iso)) + ': ' + STATUS_ARIA[status] + '">' + dt.getDate() + '<small aria-hidden="true">' + small + '</small></button>';
    }
    box.innerHTML = html;
    scrollStripToSel(false);
  }
  function scrollStripToSel(smooth) {
    var box = document.getElementById('b-strip');
    var on = box && box.querySelector('.d.on');
    if (!on || !box.clientWidth) return;
    var left = on.offsetLeft - box.offsetLeft - 16 - 64;
    box.scrollTo({ left: Math.max(0, left), behavior: smooth && !REDUCED ? 'smooth' : 'auto' });
  }

  function renderSlots(animate) {
    var box = document.getElementById('b-slots');
    if (!box) return;
    if (!st.date) {
      box.innerHTML = '<p class="disp slots-t">Свободного времени нет</p><p class="small">На ближайшие ' + VL.HORIZON_DAYS + ' дней у ' + (st.master === 'any' ? 'подходящих мастеров' : 'этого мастера') + ' всё занято. Выберите другого мастера или позвоните нам: <a href="' + D.salon.phoneHref + '">' + esc(D.salon.phone) + '</a>.</p>';
      return;
    }
    var r = dayInfo(st.date);
    var slots = r.slots.filter(function (s) { return visibleSlot(st.date, s.t); });
    if (r.status !== 'free' || !slots.some(function (s) { return s.ok; })) {
      box.innerHTML = '<p class="disp slots-t">Выберите дату в календаре</p>';
      return;
    }
    var groups = [['Утро', function (t) { return t < 720; }], ['День', function (t) { return t >= 720 && t < 1020; }], ['Вечер', function (t) { return t >= 1020; }]];
    var dur = durNow();
    var html = '<p class="disp slots-t">' + esc(F.relDay(st.date)) + '</p>';
    groups.forEach(function (g) {
      var list = slots.filter(function (s) { return g[1](s.t); });
      if (!list.length) return;
      html += '<div class="sg"><p class="sg-l">' + g[0] + '</p><div class="sg-grid">' + list.map(function (s) {
        var on = s.t === st.t;
        var who = s.ok && st.master === 'any' && s.mid ? ', мастер ' + master(s.mid).name : '';
        return '<button type="button" class="slot' + (on ? ' on' : '') + '" data-slot="' + s.t + '"' + (s.ok ? '' : ' disabled') + ' aria-pressed="' + on + '" aria-label="' + F.hm(s.t) + '–' + F.hm(s.t + dur) + (s.ok ? who : ', занято') + '">' + F.hm(s.t) + '</button>';
      }).join('') + '</div></div>';
    });
    var assigned = st.master === 'any' && st.assigned ? master(st.assigned) : null;
    html += '<p class="small" id="b-assigned">' + (assigned ? 'Вас примет <b style="color:#211D1C">' + esc(assigned.name) + '</b> — свободный мастер на это время. ' : '') +
      'Показано время начала. Учтены длительность всех услуг (' + F.dur(dur) + '), перерывы и уже занятые интервалы.</p>';
    box.innerHTML = html;
    if (animate) animateIn(box, { stagger: 25 });
  }

  function pickDay(iso) {
    if (iso === st.date) return;
    st.date = iso; st.t = null; st.assigned = null; st.conflict = false;
    setView(iso);
    $$('[data-day]').forEach(function (b) {
      var on = b.getAttribute('data-day') === iso;
      b.classList.toggle('sel', on && b.classList.contains('day'));
      b.classList.toggle('on', on && b.classList.contains('d'));
      b.setAttribute('aria-pressed', on);
    });
    var conflictNote = $('#bk-body .note.warn');
    if (conflictNote) conflictNote.remove();
    scrollStripToSel(true);
    renderSlots(true);
    renderSummary(); saveDraft();
    /* на телефоне — подвести к слотам */
    if (window.innerWidth <= 640) {
      var box = document.getElementById('b-slots');
      if (box && box.getBoundingClientRect().top > window.innerHeight * 0.7) box.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
    }
  }
  function pickSlot(t) {
    var r = dayInfo(st.date);
    var s = r.slots.find(function (x) { return x.t === t; });
    if (!s || !s.ok) return;
    st.t = t; st.assigned = s.mid; st.conflict = false;
    $$('#b-slots .slot').forEach(function (b) {
      var on = +b.getAttribute('data-slot') === t;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
    });
    var a = document.getElementById('b-assigned');
    if (a) {
      var m = st.master === 'any' && st.assigned ? master(st.assigned) : null;
      a.innerHTML = (m ? 'Вас примет <b style="color:#211D1C">' + esc(m.name) + '</b> — свободный мастер на это время. ' : '') +
        'Показано время начала. Учтены длительность всех услуг (' + F.dur(durNow()) + '), перерывы и уже занятые интервалы.';
    }
    renderSummary(); saveDraft();
    pulse(els['bk-next']);
  }
  function shiftMonth(dir) {
    var b = monthBounds(), cur = st.vy * 12 + st.vm + dir;
    if (cur < b.min || cur > b.max) return;
    st.vy = Math.floor(cur / 12); st.vm = cur % 12;
    renderCal();
    var g = $('#b-month .cal-grid');
    if (g && !REDUCED) { g.classList.remove('slide-l', 'slide-r'); void g.offsetWidth; g.classList.add(dir > 0 ? 'slide-l' : 'slide-r'); }
    saveDraft();
  }
  function nearest() {
    var f = firstFree();
    if (!f) { VL.toast('Свободного времени на ближайшие ' + VL.HORIZON_DAYS + ' дней нет', { icon: 'warn' }); return; }
    var monthChanged = VL.date.parse(f.date).getMonth() !== st.vm;
    st.date = null;
    setView(f.date);
    if (monthChanged) renderCal();
    pickDay(f.date);
    VL.toast('Ближайшее свободное: ' + F.relDay(f.date) + ', ' + F.hm(f.t), { icon: 'info' });
  }

  /* ------------------------------------------------------------ шаг 4 */
  function field(id, label, opt, inputHtml) {
    return '<div class="fld"><label for="f-' + id + '" class="flab">' + label + (opt ? ' <span>— необязательно</span>' : '') + '</label>' + inputHtml +
      '<p id="e-' + id + '" class="err" role="alert" hidden></p></div>';
  }
  function renderS4() {
    var off = hasOffer();
    return '<form class="s4" id="b-form" novalidate>' +
      (DEMO ? '<div class="demo-fill" data-demo><span>Для демонстрации можно не вводить настоящие данные.</span><button type="button" class="lnk" id="fill-demo">Заполнить демо-данными</button></div>' : '') +
      field('name', 'Имя', false, '<input id="f-name" class="inp" autocomplete="name" autocapitalize="words" value="' + esc(st.name) + '">') +
      field('phone', 'Телефон', false, '<input id="f-phone" class="inp" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (900) 000-00-00" value="' + esc(st.phone) + '">') +
      field('email', 'Email', true, '<input id="f-email" class="inp" type="email" inputmode="email" autocomplete="email" placeholder="name@mail.ru" value="' + esc(st.email) + '">') +
      '<div class="fld"><label for="f-comment" class="flab">Комментарий <span>— необязательно</span></label>' +
      '<textarea id="f-comment" class="inp" maxlength="500" placeholder="Например: недавно окрашивалась дома">' + esc(st.comment) + '</textarea></div>' +
      '<div class="chks">' +
      '<label class="chk"><input type="checkbox" id="f-first"' + (st.first ? ' checked' : '') + '><span>Это мой первый визит в VELORA — применить скидку 15%' +
      '<small>' + (off ? 'Скидка не суммируется с комплексом по акции и применяется только к отдельным услугам.' : 'Действует на волосы, окрашивание, ногти, брови и ресницы.') + '</small></span></label>' +
      '<label class="chk"><input type="checkbox" id="f-save"' + (st.save ? ' checked' : '') + '><span>Запомнить контакты на этом устройстве для следующих записей</span></label>' +
      '<label class="chk"><input type="checkbox" id="f-consent"' + (st.consent ? ' checked' : '') + '><span>Согласен(на) на обработку персональных данных согласно <a href="privacy.html" target="_blank" rel="noopener">политике конфиденциальности</a></span></label>' +
      '<p id="e-consent" class="err" role="alert" hidden></p>' +
      '</div></form>';
  }
  function showErrors(e) {
    ['name', 'phone', 'email', 'consent'].forEach(function (k) {
      var p = document.getElementById('e-' + k);
      var inp = document.getElementById('f-' + k);
      if (!p) return;
      if (e[k]) {
        p.innerHTML = ICON_WARN + '<span>' + esc(e[k]) + '</span>';
        p.hidden = false;
        if (inp) { inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', 'e-' + k); if (k !== 'consent') inp.classList.add('bad'); }
      } else {
        p.hidden = true; p.innerHTML = '';
        if (inp) { inp.removeAttribute('aria-invalid'); inp.removeAttribute('aria-describedby'); inp.classList.remove('bad'); }
      }
    });
  }
  function liveCheck(k) {
    if (!st.errors[k]) return;
    var e = validate();
    st.errors[k] = e[k];
    if (!e[k]) delete st.errors[k];
    showErrors(st.errors);
  }
  function bindS4() {
    var name = $('#f-name'), phone = $('#f-phone'), email = $('#f-email'), comment = $('#f-comment');
    VL.phoneMask(phone);
    name.addEventListener('input', function () { st.name = name.value; liveCheck('name'); saveDraft(); });
    phone.addEventListener('input', function () { st.phone = phone.value; liveCheck('phone'); saveDraft(); });
    phone.addEventListener('blur', function () { st.phone = phone.value; });
    email.addEventListener('input', function () { st.email = email.value; liveCheck('email'); saveDraft(); });
    email.addEventListener('blur', function () {
      st.email = email.value.trim(); email.value = st.email;
      if (st.email && !VL.valid.email(st.email)) { st.errors.email = validate().email; showErrors(st.errors); }
    });
    comment.addEventListener('input', function () { st.comment = comment.value; saveDraft(); });
    $('#f-first').addEventListener('change', function (e) { st.first = e.target.checked; renderSummary(); saveDraft(); });
    $('#f-save').addEventListener('change', function (e) { st.save = e.target.checked; saveDraft(); });
    $('#f-consent').addEventListener('change', function (e) { st.consent = e.target.checked; liveCheck('consent'); saveDraft(); });
    $('#b-form').addEventListener('submit', function (e) { e.preventDefault(); goNext(); });
    showErrors(st.errors);
  }
  function fillDemo() {
    st.name = 'Анна Демидова'; st.phone = '+7 (900) 123-45-67'; st.email = 'anna.demo@example.com'; st.consent = true; st.errors = {};
    $('#f-name').value = st.name; $('#f-phone').value = st.phone; $('#f-email').value = st.email; $('#f-consent').checked = true;
    showErrors({});
    saveDraft();
    VL.toast('Поля заполнены вымышленными данными', { icon: 'info' });
  }

  /* ------------------------------------------------------------ шаг 5 */
  function renderS5() {
    var items = selItems(), p = calc();
    var rows = [
      { l: 'Услуги', v: items.map(function (x) { return esc(x.name) + ' — ' + F.money(x.price); }).join('\n') + '<small>Длительность: ' + F.dur(p.dur) + '</small>', s: 1 },
      { l: 'Мастер', v: esc(masterLabel()), s: 2 },
      { l: 'Дата и время', v: esc(whenLabel(st.date, st.t, p.dur)), s: 3 },
      { l: 'Контакты', v: esc(st.name.trim()) + '\n' + esc(st.phone) + (st.email ? '\n' + esc(st.email) : '') + (st.comment.trim() ? '<small>«' + esc(st.comment.trim()) + '»</small>' : ''), s: 4 },
      { l: 'Стоимость', v: F.money(p.total) + (p.discount ? '<small>Скидка первого визита −' + F.money(p.discount) + ' · оплата после процедуры</small>' : '<small>Оплата после процедуры</small>'), s: 0 }
    ];
    return '<div class="rv">' + rows.map(function (r) {
      return '<div class="rv-row"><span class="rv-l">' + r.l + '</span><span class="rv-v">' + r.v + '</span>' +
        (r.s ? '<button type="button" class="lnk" data-edit="' + r.s + '" aria-label="Изменить: ' + r.l + '">Изменить</button>' : '<span></span>') + '</div>';
    }).join('') +
      '<p class="rv-note">Отменить или перенести визит можно в «<a href="appointments.html">Моих записях</a>» не позднее чем за ' + D.rules.cancelPolicyHours + ' часов. Оплата — после процедуры. <a href="booking-policy.html">Правила записи</a></p>' +
      '</div>';
  }

  function confirmBooking() {
    if (st.busy) return;
    st.busy = true; st.conflict = false;
    renderSummary();
    $$('#bk-body [data-edit]').forEach(function (b) { b.disabled = true; });
    setTimeout(function () {
      var items = selItems(), p = VL.schedule.price(items, st.first), c = compat(items);
      var mid = null, slot;
      var pref = st.master === 'any' ? st.assigned : st.master;
      if (pref) {
        slot = VL.schedule.day(st.date, pref, null, p.dur).slots.find(function (x) { return x.t === st.t; });
        if (slot && slot.ok) mid = pref;
      }
      if (!mid && st.master === 'any') {
        slot = VL.schedule.day(st.date, 'any', c, p.dur).slots.find(function (x) { return x.t === st.t; });
        if (slot && slot.ok) mid = slot.mid;
      }
      st.busy = false;
      if (!mid) {
        st.conflict = true; st.t = null; st.assigned = null;
        resetCache();
        VL.toast('Это время только что заняли — выберите другое', { icon: 'warn', timeout: 5000 });
        goStep(3);
        return;
      }
      var id;
      do { id = VL.makeId(st.date, st.t); } while (VL.store.get(id));
      var offer = items.find(function (x) { return x.cat === 'offer'; });
      var a = {
        id: id,
        items: items.map(function (x) { return { id: x.id, name: x.name, price: x.price, dur: x.dur, cat: x.cat }; }),
        masterSel: st.master, master: mid, date: st.date, start: st.t, dur: p.dur,
        subtotal: p.subtotal, discount: p.discount, total: p.total, first: !!st.first,
        contact: { name: st.name.trim(), phone: st.phone, email: st.email.trim(), comment: st.comment.trim() },
        status: 'upcoming'
      };
      if (offer) a.offer = offer.offer;
      if (st.save) VL.store.saveContact({ name: a.contact.name, phone: a.contact.phone, email: a.contact.email });
      VL.store.add(a);
      st.done = a;
      clearDraft();
      try { history.replaceState({ vl: 1, success: a.id }, '', 'booking.html?success=' + encodeURIComponent(a.id)); } catch (e) { /* */ }
      renderSuccess(a, true);
    }, 900);
  }

  /* ------------------------------------------------------------ сводка */
  function renderSummary() {
    var items = selItems(), p = calc();
    var hasSel = items.length > 0;
    els['sum-items'].innerHTML = hasSel
      ? '<ul class="sum-list">' + items.map(function (x) {
        return '<li><span class="l"><span class="n">' + esc(x.name) + '</span><span class="du">' + F.dur(x.dur) + '</span></span>' +
          '<span class="r"><span class="p">' + (x.priceOld ? '<s>' + F.money(x.priceOld) + '</s>' : '') + F.money(x.price) + '</span>' +
          '<button type="button" class="lnk" data-remove="' + esc(x.id) + '" aria-label="Убрать ' + esc(x.name) + '"' + (st.busy ? ' disabled' : '') + '>убрать</button></span></li>';
      }).join('') + '</ul>'
      : '<p class="sum-empty">Добавьте хотя бы одну услугу.</p>';
    els['sum-dl'].innerHTML =
      '<dt>Мастер</dt><dd>' + esc(hasSel ? masterLabel() : '—') + '</dd>' +
      '<dt>Когда</dt><dd>' + esc(whenLabel(st.date, st.t, p.dur)) + '</dd>' +
      '<dt>Длительность</dt><dd>' + (p.dur ? F.dur(p.dur) : '—') + '</dd>';
    els['sum-tot'].innerHTML =
      '<div class="sum-row"><span>Стоимость</span><span>' + F.money(p.subtotal) + '</span></div>' +
      (p.discount ? '<div class="sum-row disc"><span>Знакомство с VELORA −15%</span><span>−' + F.money(p.discount) + '</span></div>' : '') +
      '<div class="sum-total"><span>Итого</span><span class="disp">' + F.money(p.total) + '</span></div>';

    /* компактная плашка для телефона */
    var t1 = !hasSel ? 'Услуги не выбраны' : items.length === 1 ? items[0].name : items.map(function (x) { return x.baseName; }).join(' + ');
    var t2 = st.t != null ? whenLabel(st.date, st.t, p.dur).replace(/, (\d{2}:\d{2})/, ' · $1') : hasSel ? items.length + ' ' + F.plural(items.length, 'услуга', 'услуги', 'услуг') + ' · ' + F.dur(p.dur) : 'Подробнее о записи';
    els['sum-toggle'].innerHTML = '<span class="tl"><span class="t1"><span>' + esc(t1) + '</span>' + ICON_CHEV + '</span><span class="t2">' + esc(t2) + '</span></span>' +
      '<span class="tr">' + (p.discount ? '<s>' + F.money(p.subtotal) + '</s>' : '') + '<span class="disp">' + F.money(p.total) + '</span></span>';
    els['sum-toggle'].setAttribute('aria-label', (st.sumOpen ? 'Свернуть' : 'Показать') + ' детали записи: ' + t1 + ', итого ' + F.money(p.total));

    var ok = stepOk(st.step);
    var btn = els['bk-next'];
    btn.textContent = st.busy ? 'Проверяем время…' : st.step === 5 ? 'Подтвердить запись' : 'Продолжить';
    btn.disabled = st.busy || !ok;
    btn.setAttribute('aria-busy', st.busy ? 'true' : 'false');
    btn.classList.toggle('is-busy', st.busy);
    var hint = !ok ? (st.step <= 2 ? 'Добавьте хотя бы одну услугу' : st.step === 3 ? 'Выберите дату и время, чтобы продолжить' : '') : '';
    els['sum-hint'].textContent = hint;
    els['sum-hint'].hidden = !hint;
    els['sum-backl'].hidden = st.step === 1;
    els['sum-back'].hidden = st.step === 1;
    els['sum-backl'].disabled = st.busy;
    els['sum-back'].disabled = st.busy;
    measureBar();
  }

  function setSumOpen(open) {
    st.sumOpen = !!open;
    els['bk-sum'].classList.toggle('open', st.sumOpen);
    els['sum-toggle'].setAttribute('aria-expanded', st.sumOpen);
    els['bk-scrim'].classList.toggle('show', st.sumOpen);
    var lbl = els['sum-toggle'].getAttribute('aria-label') || '';
    els['sum-toggle'].setAttribute('aria-label', lbl.replace(/^(Свернуть|Показать)/, st.sumOpen ? 'Свернуть' : 'Показать'));
    if (st.sumOpen && !REDUCED) { var d = document.getElementById('sum-det'); d.classList.remove('sheet-in'); void d.offsetWidth; d.classList.add('sheet-in'); }
  }
  function measureBar() {
    if (window.innerWidth > 960 || st.sumOpen) return;
    document.documentElement.style.setProperty('--barh', els['bk-sum'].offsetHeight + 'px');
  }
  function pulse(el) {
    if (!el || REDUCED) return;
    el.classList.remove('pulse'); void el.offsetWidth; el.classList.add('pulse');
  }

  /* ------------------------------------------------------------ навигация */
  function goStep(n, opts) {
    opts = opts || {};
    var target = clampStep(n);
    var dir = target >= st.step ? 1 : -1;
    var changed = target !== st.step;
    st.step = target;
    if (st.step !== 3) st.conflict = st.conflict && st.step === 3;
    try {
      if (opts.replace || !changed) history.replaceState({ vl: 1, step: st.step }, '');
      else if (!opts.noHistory) history.pushState({ vl: 1, step: st.step }, '');
    } catch (e) { /* */ }
    setSumOpen(false);
    render();
    if (changed || opts.force) afterStepChange(dir);
  }
  function afterStepChange(dir) {
    var pane = $('#bk-body .bk-pane');
    if (pane && !REDUCED) { pane.classList.add(dir < 0 ? 'enter-back' : 'enter'); }
    if (pane) animateIn(pane.querySelector('.mgrid') || pane.querySelector('.rv') || null, { stagger: 40 });
    var top = els['bk-steps'];
    var y = top.getBoundingClientRect().top + window.pageYOffset;
    if (window.pageYOffset > y) window.scrollTo({ top: y, behavior: REDUCED ? 'auto' : 'smooth' });
    els['step-title'].focus({ preventScroll: true });
  }
  function goNext() {
    if (st.busy) return;
    if (st.step === 4) {
      var e = validate();
      st.errors = e;
      showErrors(e);
      var keys = ['name', 'phone', 'email', 'consent'].filter(function (k) { return e[k]; });
      if (keys.length) {
        var f = document.getElementById('f-' + keys[0]);
        if (f) {
          f.focus({ preventScroll: true });
          f.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
          var fld = f.closest('.fld,.chk');
          if (fld && !REDUCED) { fld.classList.remove('shake'); void fld.offsetWidth; fld.classList.add('shake'); }
        }
        return;
      }
      if (st.save) VL.store.saveContact({ name: st.name.trim(), phone: st.phone, email: st.email.trim() });
    }
    if (st.step === 5) { confirmBooking(); return; }
    if (!stepOk(st.step)) return;
    goStep(st.step + 1);
  }
  function goBack() {
    if (st.busy || st.step <= 1) return;
    goStep(st.step - 1);
  }

  /* ------------------------------------------------------------ успех */
  function renderSuccess(a, fresh) {
    var m = master(a.master);
    var upcoming = a.status === 'upcoming';
    var statusText = { done: 'Визит уже состоялся.', cancelled: 'Эта запись отменена.' }[a.status] || '';
    els['bk-steps'].hidden = true;
    els['bk-flow'].hidden = true;
    els['bk-scrim'].classList.remove('show');
    var box = els['bk-ok'];
    box.hidden = false;
    box.innerHTML =
      '<div class="ok-l">' +
      '<span class="ok-ic' + (fresh && !REDUCED ? ' draw' : '') + '" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"></path></svg></span>' +
      '<h1 id="ok-t" class="disp ok-h" tabindex="-1">' + (upcoming ? 'Запись сохранена' : 'Запись ' + esc(a.id)) + '</h1>' +
      '<p class="ok-p">' + (upcoming
        ? 'Номер записи <b>' + esc(a.id) + '</b>. Время закреплено за вами в этом браузере — управлять визитом можно в «Моих записях».'
        : esc(statusText) + ' Номер записи <b>' + esc(a.id) + '</b>.') + '</p>' +
      (DEMO ? '<p class="note" data-demo>' + ICON_INFO + '<span>Это демонстрационная запись: салон её не получит, SMS и email в демо-режиме не отправляются, визит и оплата не предполагаются.</span></p>' : '') +
      '<div class="ok-acts">' +
      '<a href="appointments.html" class="btn btn-wine">Мои записи</a>' +
      '<a href="' + VL.url.appointment(a.id) + '" class="btn btn-line">Открыть запись</a>' +
      (upcoming ? '<button type="button" class="btn btn-line" id="ok-ics">Добавить в календарь (.ics)</button>' : '') +
      '<a href="index.html" class="btn btn-ghost">На главную</a>' +
      '</div>' +
      (upcoming ? '' : '<p class="small"><a href="' + VL.url.booking({ repeat: a.id }) + '">Записаться снова на те же услуги</a></p>') +
      '</div>' +
      '<dl class="ok-dl">' +
      '<dt>Услуги</dt><dd>' + a.items.map(function (x) { return esc(x.name); }).join('\n') + '</dd>' +
      '<dt>Мастер</dt><dd>' + esc(m ? m.name : '—') + '</dd>' +
      '<dt>Когда</dt><dd>' + esc(whenLabel(a.date, a.start, a.dur)) + '</dd>' +
      '<dt>Длительность</dt><dd>' + F.dur(a.dur) + '</dd>' +
      (a.discount ? '<dt>Скидка</dt><dd>−' + F.money(a.discount) + ' · первый визит</dd>' : '') +
      '<dt>Итого</dt><dd class="tot">' + F.money(a.total) + '</dd>' +
      '<dt>Гость</dt><dd>' + esc(a.contact ? a.contact.name + '\n' + a.contact.phone : '—') + '</dd>' +
      '<dt>Адрес</dt><dd>' + esc(ADDRESS) + '</dd>' +
      '</dl>';
    document.title = (upcoming ? 'Запись сохранена' : 'Запись ' + a.id) + ' — VELORA';
    if (!REDUCED) { box.classList.remove('enter'); void box.offsetWidth; box.classList.add('enter'); }
    window.scrollTo({ top: 0, behavior: 'auto' });
    var h = document.getElementById('ok-t');
    if (h) h.focus({ preventScroll: true });
    var ics = document.getElementById('ok-ics');
    if (ics) ics.addEventListener('click', function () { downloadIcs(a); });
    if (fresh) VL.toast('Запись ' + a.id + ' сохранена', { icon: 'ok' });
  }

  function renderNotFound(id) {
    els['bk-steps'].hidden = true;
    els['bk-flow'].hidden = true;
    var box = els['bk-ok'];
    box.hidden = false;
    box.innerHTML = '<div class="ok-l"><h1 id="ok-t" class="disp ok-h" tabindex="-1">Запись не найдена</h1>' +
      '<p class="ok-p">Записи <b>' + esc(id) + '</b> нет в этом браузере. Записи хранятся только на устройстве, где были созданы.</p>' +
      '<div class="ok-acts"><a href="booking.html" class="btn btn-wine">Записаться онлайн</a><a href="appointments.html" class="btn btn-line">Мои записи</a><a href="index.html" class="btn btn-ghost">На главную</a></div></div>';
    document.title = 'Запись не найдена — VELORA';
  }

  /* ---------------------------- .ics (RFC 5545) */
  function icsEsc(s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  function icsFold(line) {
    var enc = window.TextEncoder ? new TextEncoder() : null;
    if (!enc) return line;
    var out = '', cur = '', bytes = 0;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i], b = enc.encode(ch).length;
      if (bytes + b > (out ? 74 : 75)) { out += (out ? '\r\n ' : '') + cur; cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    }
    return out ? out + '\r\n ' + cur : cur;
  }
  function icsDT(iso, min) { var d = VL.date.at(iso, min); return VL.date.iso(d).replace(/-/g, '') + 'T' + F.hm(d.getHours() * 60 + d.getMinutes()).replace(':', '') + '00'; }
  function buildIcs(a) {
    var m = master(a.master);
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var desc = 'Запись ' + a.id + '\n' + a.items.map(function (x) { return '— ' + x.name; }).join('\n') +
      '\nМастер: ' + (m ? m.name : '—') + '\nИтого: ' + F.money(a.total).replace(/\u00a0/g, ' ') + ' (оплата после процедуры)' +
      '\nОтмена или перенос — не позднее чем за ' + D.rules.cancelPolicyHours + ' ч.\nТелефон салона: ' + D.salon.phone;
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//VELORA//Online booking//RU', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Moscow', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0300', 'TZOFFSETTO:+0300', 'TZNAME:MSK', 'END:STANDARD', 'END:VTIMEZONE',
      'BEGIN:VEVENT',
      'UID:' + a.id + '@velora.example',
      'DTSTAMP:' + stamp,
      'DTSTART;TZID=Europe/Moscow:' + icsDT(a.date, a.start),
      'DTEND;TZID=Europe/Moscow:' + icsDT(a.date, a.start + a.dur),
      'SUMMARY:' + icsEsc('VELORA: ' + a.items.map(function (x) { return x.name; }).join(', ')),
      'LOCATION:' + icsEsc(ADDRESS),
      'DESCRIPTION:' + icsEsc(desc),
      'STATUS:CONFIRMED',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc('Визит в VELORA через 2 часа'), 'TRIGGER:-PT2H', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }
  function downloadIcs(a) {
    try {
      var blob = new Blob([buildIcs(a)], { type: 'text/calendar;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url; link.download = 'velora-' + a.id + '.ics';
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      VL.toast('Файл для календаря скачан', { icon: 'ok' });
    } catch (e) {
      VL.toast('Не удалось создать файл календаря', { icon: 'warn' });
    }
  }

  /* ------------------------------------------------------------ события */
  function onClick(e) {
    var t = e.target.closest('button,a');
    if (!t) {
      if (e.target === els['bk-scrim']) setSumOpen(false);
      return;
    }
    if (t.hasAttribute('data-leave')) return;
    if (t.disabled) return;
    var v;
    if ((v = t.getAttribute('data-go'))) return goStep(+v);
    if ((v = t.getAttribute('data-toggle'))) return toggleItem(v);
    if ((v = t.getAttribute('data-cat'))) {
      st.cat = v;
      $$('#b-tabs .tab').forEach(function (b) { var on = b.getAttribute('data-cat') === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: REDUCED ? 'auto' : 'smooth' });
      renderOptions(null, true); saveDraft();
      return;
    }
    if ((v = t.getAttribute('data-master'))) return pickMaster(v);
    if ((v = t.getAttribute('data-day'))) return pickDay(v);
    if ((v = t.getAttribute('data-slot'))) return pickSlot(+v);
    if ((v = t.getAttribute('data-remove'))) {
      st.sel = st.sel.filter(function (x) { return x !== v; });
      afterSelChange();
      if (st.step === 1) renderOptions();
      return;
    }
    if ((v = t.getAttribute('data-edit'))) return goStep(+v);
    switch (t.id) {
      case 'bk-next': return goNext();
      case 'sum-back': case 'sum-backl': return goBack();
      case 'sum-toggle': return setSumOpen(!st.sumOpen);
      case 'cal-prev': return shiftMonth(-1);
      case 'cal-next': return shiftMonth(1);
      case 'b-near': return nearest();
      case 'fill-demo': return fillDemo();
      case 'cal-mode':
        st.calMode = st.calMode === 'grid' ? 'strip' : 'grid';
        var s3 = $('.s3'); if (s3) s3.setAttribute('data-cal', st.calMode);
        t.textContent = st.calMode === 'grid' ? 'Лентой' : 'Календарь';
        t.setAttribute('aria-pressed', st.calMode === 'grid');
        if (st.calMode === 'strip') scrollStripToSel(false);
        saveDraft();
        return;
    }
  }

  function onPop(e) {
    if (st.done) { location.replace(VL.url.booking()); return; }
    var s = e.state;
    if (!s || !s.vl || !s.step) return;
    var target = clampStep(s.step);
    var dir = target >= st.step ? 1 : -1;
    var changed = target !== st.step;
    st.step = target;
    if (target !== s.step) { try { history.replaceState({ vl: 1, step: target }, ''); } catch (er) { /* */ } }
    setSumOpen(false);
    render();
    if (changed) afterStepChange(dir);
  }

  /* ------------------------------------------------------------ старт */
  function initFromParams() {
    var warn = [], msgs = [];
    var note = function (m) { msgs.push(m); };
    var ids = [];
    var add = function (id) { var it = getItem(id); if (it) { if (ids.indexOf(it.id) === -1) ids.push(it.id); } else warn.push(id); };
    var pOffer = VL.qs('offer'), pItems = VL.qs('items'), pRepeat = VL.qs('repeat'), pMaster = VL.qs('master'), pDate = VL.qs('date');
    var masterId = null, repeat = null;

    if (pOffer) {
      var oi = VL.catalog.offerItem(pOffer);
      if (oi) { itemCache[oi.id] = oi; ids.push(oi.id); }
      else note('Акция не найдена — выберите услуги вручную');
    }
    if (pItems) pItems.split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(add);
    if (pRepeat) {
      repeat = VL.store.get(pRepeat);
      if (repeat) {
        repeat.items.forEach(function (x) { add(x.id); });
        if (repeat.master) masterId = repeat.master;
        st.first = false;
      } else note('Прошлая запись не найдена в этом браузере');
    }
    if (warn.length) note('Некоторые услуги не найдены в каталоге');

    /* оставляем только совместимый набор (у всех позиций должен быть общий мастер) */
    var kept = [], dropped = 0;
    ids.forEach(function (id) {
      var next = kept.concat([id]);
      if (compat(next.map(getItem)).length) kept = next; else dropped++;
    });
    if (dropped) note('Часть услуг выполняет другой мастер — оформите их отдельной записью');
    st.sel = kept;

    if (pMaster && pMaster !== 'any') {
      var m = master(pMaster);
      if (m) masterId = m.id;
    }
    if (masterId) {
      if (!kept.length) { st.presetMaster = masterId; st.master = masterId; masterId = null; }
      else if (compat().indexOf(masterId) !== -1) st.master = masterId;
      else {
        var mm = master(masterId);
        note((mm ? mm.name : 'Этот мастер') + ' не выполняет выбранные услуги — выберите другого мастера');
        masterId = null;
      }
    }
    if (pDate && /^\d{4}-\d{2}-\d{2}$/.test(pDate) && pDate >= VL.date.today() && VL.date.diff(VL.date.today(), pDate) <= VL.HORIZON_DAYS) {
      st.date = pDate; setView(pDate);
    }

    /* контакты: сохранённые → из повторяемой записи */
    var saved = VL.store.contact();
    if (saved) {
      st.name = saved.name || ''; st.phone = saved.phone ? F.phone(saved.phone) : ''; st.email = saved.email || '';
      st.save = true; st.first = false;
    } else if (repeat && repeat.contact) {
      st.name = repeat.contact.name || ''; st.phone = repeat.contact.phone || ''; st.email = repeat.contact.email || '';
    }

    if (msgs.length) VL.toast(msgs.join(' · '), { icon: 'info', timeout: 4000 + 1500 * msgs.length });
    st.step = kept.length ? (masterId && st.master !== 'any' ? 3 : 2) : 1;
  }

  function init() {
    cacheEls();
    document.addEventListener('click', onClick);
    /* «Вернуться на сайт» с незавершённой записью — спросить (capture: раньше переходов страницы из core) */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-leave]');
      if (!a || !st.sel.length || st.done || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var href = a.getAttribute('href');
      VL.confirm({ title: 'Прервать запись?', text: 'Выбранные услуги и время не сохранятся.', ok: 'Выйти', cancel: 'Продолжить запись' })
        .then(function (yes) { if (yes) { clearDraft(); location.href = href; } });
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st.sumOpen) { setSumOpen(false); els['sum-toggle'].focus(); } });
    window.addEventListener('popstate', onPop);
    window.addEventListener('velora:store', function () {
      if (st.done || st.busy) return;
      resetCache();
      if (st.step === 3) { renderCal(); renderSlots(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 960 && st.sumOpen) setSumOpen(false); measureBar(); });
    if ('ResizeObserver' in window) new ResizeObserver(measureBar).observe(els['bk-sum']);

    /* экран успеха для существующей записи */
    var sid = VL.qs('success');
    if (sid) {
      var a = VL.store.get(sid);
      if (a) { st.done = a; renderSuccess(a, false); } else renderNotFound(sid);
      return;
    }

    /* восстановление черновика после перезагрузки страницы */
    var draft = readDraft();
    var hs = history.state;
    if (draft && draft.search === location.search && hs && hs.vl && hs.step) {
      DRAFT_FIELDS.forEach(function (k) { if (k in draft) st[k] = draft[k]; });
      st.sel = (st.sel || []).filter(function (id) {
        if (/^offer:/.test(id)) { var oi = VL.catalog.offerItem(id.slice(6)); if (oi) itemCache[id] = oi; return !!oi; }
        return !!getItem(id);
      });
      if (st.t != null && st.date) {
        var s = VL.schedule.day(st.date, st.master, compat(), durNow()).slots.find(function (x) { return x.t === st.t; });
        if (!s || !s.ok) { st.t = null; st.assigned = null; }
      }
      st.step = clampStep(hs.step);
    } else {
      initFromParams();
    }
    try { history.replaceState({ vl: 1, step: st.step }, ''); } catch (e) { /* */ }
    render();
    measureBar();
  }

  VL.ready(init);
})();
