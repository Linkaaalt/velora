/* VELORA — «Мои записи»: список записей из localStorage (VL.store) */
(function () {
  'use strict';
  var VL = window.VL, D = window.VELORA_DATA, esc = VL.esc;

  var TABS = ['up', 'done', 'cancelled'];
  var STATUS = { up: 'upcoming', done: 'done', cancelled: 'cancelled' };
  var EMPTY = {
    up: ['Предстоящих записей нет', 'Выберите услугу и удобное время — запись появится здесь.'],
    done: ['Завершённых визитов пока нет', 'Прошедшие визиты появятся здесь, и их можно будет повторить в один клик.'],
    cancelled: ['Отменённых записей нет', 'Здесь будут записи, которые вы отменили.']
  };
  var BADGE = {
    upcoming: '<span class="badge b-up"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>Предстоит</span>',
    done: '<span class="badge b-done"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>Завершена</span>',
    cancelled: '<span class="badge b-cancel"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>Отменена</span>'
  };
  var PHONE_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" style="flex:none;margin-top:2px"><path d="M12 3l9.5 17h-19z"></path><path d="M12 10v4.5M12 17.5v.5"></path></svg>';
  var DESIGNS = { wine: '#852D45', ivory: '#F0ECE7', graphite: '#211D1C' };

  var tab = TABS.indexOf((location.hash || '').slice(1)) !== -1 ? location.hash.slice(1) : 'up';
  var cleared = false;

  /* ---------------------------------------------------------- motion */
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  var EASE = 'cubic-bezier(.2,.7,.2,1)';
  function animIn(el) {
    if (!el || reduced()) return;
    if (VL.animateIn) { VL.animateIn(el, { stagger: 60 }); return; }
    if (!el.animate) return;
    Array.prototype.forEach.call(el.children, function (c, i) {
      c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: i * 60, easing: EASE, fill: 'backwards' });
    });
  }
  /* карточка схлопывается: прозрачность, сдвиг, затем высота -> 0 */
  function collapse(el) {
    return new Promise(function (done) {
      if (!el || reduced() || !el.animate) { done(); return; }
      var h = el.offsetHeight;
      el.style.overflow = 'hidden';
      var an = el.animate([
        { height: h + 'px', opacity: 1, transform: 'none', marginBottom: '0px' },
        { height: h + 'px', opacity: 0, transform: 'translateX(24px)', offset: 0.45 },
        { height: '0px', opacity: 0, transform: 'translateX(24px)', paddingTop: '0px', paddingBottom: '0px', borderWidth: '0px', marginBottom: '-16px' }
      ], { duration: 520, easing: EASE, fill: 'forwards' });
      an.onfinish = done; an.oncancel = done;
    });
  }
  function pulse(el) {
    if (el && el.animate && !reduced()) el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.07)' }, { transform: 'scale(1)' }], { duration: 420, easing: EASE });
  }

  function when(a) { return VL.fmt.dayLong(a.date) + ', ' + VL.fmt.hm(a.start) + '–' + VL.fmt.hm(a.start + a.dur); }
  function sorted(list, st) {
    var l = list.filter(function (a) { return a.status === STATUS[st]; });
    l.sort(function (x, y) {
      var k = (x.date + VL.fmt.hm(x.start)).localeCompare(y.date + VL.fmt.hm(y.start));
      return st === 'up' ? k : -k;
    });
    return l;
  }

  function card(a) {
    var m = VL.catalog.master(a.master);
    var url = VL.url.appointment(a.id);
    var photo = m ? '<img class="ph" src="' + esc(m.image) + '" alt="" loading="lazy" width="80" height="100">' : '<span class="ph-i" aria-hidden="true">V</span>';
    var svc = (m ? '<a href="' + esc(VL.url.master(m.slug)) + '">' + esc(m.name) + '</a> · ' : '') +
      a.items.map(function (x) { return esc(x.name); }).join(' · ') +
      (a.discount > 0 ? ' · скидка первого визита' : '');
    var sum = '<span class="sum">' + (a.discount > 0 ? '<s>' + VL.fmt.money(a.subtotal) + '</s>' : '') + VL.fmt.money(a.total) + '</span>';
    var acts = '';
    if (a.status === 'upcoming') {
      acts = '<a href="' + esc(url) + '" class="btn btn-outline btn-sm">Подробнее</a>';
      if (VL.schedule.canChange(a)) {
        acts += '<a href="' + esc(url + '&reschedule=1') + '" class="btn btn-outline btn-sm">Перенести</a>' +
          '<button type="button" class="btn btn-sm btn-cx" data-cancel="' + esc(a.id) + '">Отменить</button>';
      } else {
        acts += '<p class="ap-warn">' + PHONE_ICON + '<span>До визита меньше ' + D.rules.cancelPolicyHours + ' часов — перенос и отмена онлайн недоступны. Позвоните нам: <a href="' + esc(D.salon.phoneHref) + '">' + esc(D.salon.phone) + '</a></span></p>';
      }
    } else if (a.status === 'done') {
      acts = '<a href="' + esc(VL.url.booking({ repeat: a.id })) + '" class="btn btn-wine btn-sm">Повторить запись</a>' +
        '<a href="' + esc(url) + '" class="btn btn-outline btn-sm">Подробнее</a>';
    } else {
      acts = '<a href="' + esc(VL.url.booking({ repeat: a.id })) + '" class="btn btn-outline btn-sm">Записаться снова</a>' +
        '<a href="' + esc(url) + '" class="lnk">Подробнее</a>';
    }
    return '<article class="ap-card is-' + esc(a.status) + '" aria-label="Запись ' + esc(a.id) + '">' + photo +
      '<div class="info"><div class="meta"><span class="num">' + esc(a.id) + '</span>' + (BADGE[a.status] || '') + '</div>' +
      '<a class="when" href="' + esc(url) + '">' + esc(when(a)) + '</a>' +
      '<span class="svc">' + svc + '</span></div>' + sum +
      '<div class="acts">' + acts + '</div></article>';
  }

  function giftsBlock() {
    var box = VL.$('#ap-gifts');
    var gifts = VL.store.gifts();
    if (!gifts.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = '<h2 class="h3">Мои сертификаты</h2>' + gifts.map(function (g) {
      var expired = g.validUntil && g.validUntil < VL.date.today();
      return '<div class="gf"><span class="sw-mini" style="background:' + (DESIGNS[g.design] || DESIGNS.wine) + ';' + (g.design === 'ivory' ? 'border:1px solid #D9D1CC' : '') + '" aria-hidden="true"></span>' +
        '<div class="gi"><span class="gn">' + esc(g.number) + '</span><span class="gd">' +
        (g.to ? 'Для ' + esc(g.to) + ' · ' : '') + (expired ? 'Срок действия истёк ' : 'Действует до ') + esc(g.validUntil ? VL.fmt.date(g.validUntil) : '—') + '</span></div>' +
        '<span class="ga">' + VL.fmt.money(g.amount) + '</span></div>';
    }).join('') + '<a href="gift-cards.html" class="alink" style="font-size:15px;align-self:flex-start">Оформить ещё сертификат <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></a>';
  }

  function render() {
    var list = VL.store.list();
    var counts = {};
    TABS.forEach(function (t) {
      counts[t] = list.filter(function (a) { return a.status === STATUS[t]; }).length;
      var c = VL.$('[data-count="' + t + '"]');
      if (c) c.textContent = counts[t];
      var b = VL.$('#tab-' + t);
      var on = t === tab;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    var panel = VL.$('#ap-list');
    panel.setAttribute('aria-labelledby', 'tab-' + tab);
    var items = sorted(list, tab);
    if (!items.length) {
      var e = cleared && !list.length ? ['Данные удалены', 'Все записи, сертификаты и сохранённые контакты удалены из этого браузера.'] : EMPTY[tab];
      panel.innerHTML = '<div class="ap-empty"><p class="t">' + esc(e[0]) + '</p><p class="lead" style="max-width:460px">' + esc(e[1]) + '</p><a href="booking.html" class="btn btn-wine">Записаться онлайн</a></div>';
    } else {
      panel.innerHTML = items.map(card).join('');
    }
    VL.$('#ap-live').textContent = { up: 'Предстоящие', done: 'Завершённые', cancelled: 'Отменённые' }[tab] + ': ' + counts[tab];
    VL.$('#ap-clear').hidden = !list.length && !VL.store.gifts().length && !VL.store.contact();
    giftsBlock();
  }

  function pick(t, focus) {
    tab = t;
    try { history.replaceState(null, '', t === 'up' ? location.pathname + location.search : '#' + t); } catch (e) { /* file:// */ }
    render();
    animIn(VL.$('#ap-list'));
    if (focus) VL.$('#tab-' + t).focus();
  }

  VL.ready(function () {
    var tabs = VL.$('#ap-tabs');
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (b) pick(b.dataset.tab);
    });
    tabs.addEventListener('keydown', function (e) {
      var i = TABS.indexOf(tab), n = null;
      if (e.key === 'ArrowRight') n = (i + 1) % TABS.length;
      else if (e.key === 'ArrowLeft') n = (i + TABS.length - 1) % TABS.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = TABS.length - 1;
      if (n != null) { e.preventDefault(); pick(TABS[n], true); }
    });

    VL.$('#ap-list').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cancel]');
      if (!b) return;
      var a = VL.store.get(b.dataset.cancel);
      if (!a) return;
      if (!VL.schedule.canChange(a)) { render(); VL.toast('До визита меньше 12 часов — отмена только по телефону', { icon: 'warn' }); return; }
      VL.confirm({
        title: 'Отменить запись?',
        text: 'Запись ' + a.id + ' на ' + when(a) + ' будет отменена. Время освободится для других гостей.',
        ok: 'Да, отменить', cancel: 'Оставить запись'
      }).then(function (ok) {
        if (!ok) return;
        collapse(b.closest('.ap-card')).then(function () {
          VL.store.cancel(a.id);
          VL.toast('Запись отменена, время освобождено');
          pulse(VL.$('#tab-cancelled'));
        });
      });
    });

    VL.$('#ap-clear').addEventListener('click', function () {
      VL.confirm({
        title: 'Удалить данные из браузера?',
        text: 'Все записи, сертификаты и сохранённые контакты будут удалены из этого браузера. Действие нельзя отменить.',
        ok: 'Удалить', cancel: 'Не удалять'
      }).then(function (ok) {
        if (!ok) return;
        try { localStorage.removeItem('velora:gifts'); } catch (e) { /* приватный режим */ }
        cleared = true;
        Promise.all(VL.$$('.ap-card, .gf').map(collapse)).then(function () {
          VL.store.clearAll();
          VL.toast('Данные удалены из браузера');
          animIn(VL.$('#ap-list'));
        });
      });
    });

    window.addEventListener('velora:store', render);
    window.addEventListener('storage', render); // изменения из другой вкладки
    window.addEventListener('hashchange', function () {
      var h = location.hash.slice(1);
      if (TABS.indexOf(h) !== -1 && h !== tab) pick(h);
    });
    render();
    animIn(VL.$('#ap-list'));
    // запись переходит в «завершённые» сама, когда визит прошёл
    var sig = function () { return VL.store.list().map(function (a) { return a.status + (VL.schedule.canChange(a) ? 1 : 0); }).join(); };
    var last = sig();
    setInterval(function () { var s = sig(); if (s !== last) { last = s; render(); } }, 60000);
  });
})();
