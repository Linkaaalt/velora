/* =========================================================================
   VELORA — общее ядро сайта (без бэкенда).
   Данные: window.VELORA_DATA (js/data.js)
   Всё, что «как будто на сервере», живёт в localStorage браузера.
   Публичный API — window.VL (см. описание в README.md).
   ========================================================================= */
(function () {
  'use strict';
  var D = window.VELORA_DATA;
  var VL = (window.VL = {});
  VL.data = D;

  /* ---------------------------------------------------------------- utils */
  VL.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  VL.qs = function (name) { return new URLSearchParams(location.search).get(name); };
  VL.$ = function (sel, root) { return (root || document).querySelector(sel); };
  VL.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  VL.slug = function (s) {
    return String(s).toLowerCase().split('').map(function (c) { return TR[c] != null ? TR[c] : c; }).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  };

  /* ----------------------------------------------------------- formatting */
  var MONTHS_G = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  var MONTHS_N = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  var WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  var WD_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };

  VL.fmt = {
    money: function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₽'; },
    num: function (n) { return Math.round(n).toLocaleString('ru-RU').replace(/ /g, ' '); },
    hm: function (t) { return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); },
    dur: function (min) {
      var h = Math.floor(min / 60), m = min % 60;
      return (h ? h + ' ч' : '') + (h && m ? ' ' : '') + (m ? m + ' мин' : '') || '0 мин';
    },
    plural: function (n, one, few, many) {
      var a = n % 10, b = n % 100;
      if (a === 1 && b !== 11) return one;
      if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
      return many;
    },
    /* «пт, 28 ноября» */
    day: function (iso) { var d = VL.date.parse(iso); return WD[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS_G[d.getMonth()]; },
    /* «Пт, 28 ноября» */
    Day: function (iso) { return cap(VL.fmt.day(iso)); },
    /* «Пт, 28 ноября 2026» */
    dayLong: function (iso) { var d = VL.date.parse(iso); return VL.fmt.Day(iso) + ' ' + d.getFullYear(); },
    /* «28 ноября 2026» */
    date: function (iso) { var d = VL.date.parse(iso); return d.getDate() + ' ' + MONTHS_G[d.getMonth()] + ' ' + d.getFullYear(); },
    weekday: function (iso) { return WD_FULL[VL.date.parse(iso).getDay()]; },
    month: function (y, m) { return MONTHS_N[m] + ' ' + y; },
    monthG: function (m) { return MONTHS_G[m]; },
    /* «Сегодня» / «Завтра» / «Пт, 28 ноября» */
    relDay: function (iso) {
      var t = VL.date.today();
      if (iso === t) return 'Сегодня, ' + VL.fmt.day(iso).split(', ')[1];
      if (iso === VL.date.add(t, 1)) return 'Завтра, ' + VL.fmt.day(iso).split(', ')[1];
      return VL.fmt.Day(iso);
    },
    phone: function (v) {
      var d = (v || '').replace(/\D/g, '');
      if (!d) return '';
      if (d[0] === '8') d = '7' + d.slice(1);
      if (d[0] !== '7') d = '7' + d;
      d = d.slice(0, 11);
      var p = d.slice(1), o = '+7';
      if (p.length) o += ' (' + p.slice(0, 3);
      if (p.length >= 3) o += ')';
      if (p.length > 3) o += ' ' + p.slice(3, 6);
      if (p.length > 6) o += '-' + p.slice(6, 8);
      if (p.length > 8) o += '-' + p.slice(8, 10);
      return o;
    }
  };
  VL.valid = {
    name: function (v) { return (v || '').trim().length >= 2; },
    phone: function (v) { return (v || '').replace(/\D/g, '').length === 11; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || ''); }
  };
  /* Маска телефона для любого <input>: VL.phoneMask(input) */
  VL.phoneMask = function (input) {
    input.addEventListener('input', function () { input.value = VL.fmt.phone(input.value); });
    input.addEventListener('focus', function () { if (!input.value) input.value = '+7 ('; });
    input.addEventListener('blur', function () { if (input.value.replace(/\D/g, '').length <= 1) input.value = ''; });
  };

  /* ---------------------------------------------------------------- dates */
  var pad = function (n) { return String(n).padStart(2, '0'); };
  VL.date = {
    iso: function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); },
    parse: function (iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); },
    /* «Сейчас» по времени салона (Europe/Moscow), как Date с местными полями = московское время */
    now: function () {
      try {
        var p = {};
        new Intl.DateTimeFormat('en-GB', { timeZone: D.rules.timezone || 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
          .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
        return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second);
      } catch (e) { return new Date(); }
    },
    today: function () { return VL.date.iso(VL.date.now()); },
    add: function (iso, n) { var d = VL.date.parse(iso); d.setDate(d.getDate() + n); return VL.date.iso(d); },
    diff: function (a, b) { return Math.round((VL.date.parse(b) - VL.date.parse(a)) / 864e5); },
    nowMin: function () { var n = VL.date.now(); return n.getHours() * 60 + n.getMinutes(); },
    /* Дата+минуты -> Date */
    at: function (iso, min) { var d = VL.date.parse(iso); d.setMinutes(min); return d; }
  };
  VL.HORIZON_DAYS = 60; // запись открыта на 60 дней вперёд

  /* -------------------------------------------------------------- catalog */
  var CAT_MASTERS = { hair: ['am', 'vo', 'ms'], color: ['am', 'vo'], nails: ['ab', 'el'], brows: ['sv'], makeup: ['em'], face: ['dr'], spa: ['dr'] };
  var SVC_MASTERS = { 'Мужская стрижка': ['ms'], 'Оформление бороды': ['ms'], 'Детская стрижка': ['vo', 'ms'], 'Сложное окрашивание': ['am'] };
  var CAT_SHORT = { hair: 'Волосы', color: 'Окрашивание', nails: 'Ногти', brows: 'Брови и ресницы', makeup: 'Макияж', face: 'Лицо', spa: 'SPA' };
  var SPEC_LABEL = { hair: 'Волосы и цвет', nails: 'Ногти', brows: 'Брови и ресницы', makeup: 'Макияж', care: 'Уход и SPA' };
  var SPEC_CATS = { hair: ['hair', 'color'], nails: ['nails'], brows: ['brows'], makeup: ['makeup'], care: ['face', 'spa'] };

  function parseDur(s) {
    /* -> [min, max] в минутах */
    var str = String(s).replace(/\s+/g, ' ');
    var r = str.match(/(\d+)\s*[–-]\s*(\d+)\s*мин/);
    if (r) return [+r[1], +r[2]];
    var h = str.match(/(\d+)\s*ч/), m = str.match(/(\d+)\s*мин/);
    var v = (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0);
    return [v, v];
  }
  function parsePrice(s) { return parseInt(String(s).replace(/\D/g, ''), 10) || 0; }

  var cats = D.categories.map(function (c) {
    var services = c.services.map(function (s) {
      var dr = parseDur(s.duration);
      var variants;
      if (s.variants) {
        var parts = s.variants.split(' · ');
        variants = parts.map(function (p, i) {
          var mm = p.match(/^(.*?)\s([\d\s]+)$/);
          var label = mm ? mm[1].trim() : p;
          var price = mm ? parsePrice(mm[2]) : parsePrice(p);
          var dur;
          if (/мин$/.test(label)) dur = parseDur(label)[0];
          else if (parts.length === 1) dur = dr[0];
          else if (i === parts.length - 1) dur = dr[1];
          else dur = dr[0];
          return { id: VL.slug(label), label: label, price: price, dur: dur };
        });
      } else {
        variants = [{ id: '', label: '', price: parsePrice(s.price), dur: dr[0] }];
      }
      return {
        id: VL.slug(s.name), cat: c.id, catName: c.name, name: s.name, description: s.description,
        durationLabel: s.duration, priceLabel: s.price, from: /^от/.test(s.price),
        priceFrom: Math.min.apply(null, variants.map(function (v) { return v.price; })),
        variants: variants,
        masters: SVC_MASTERS[s.name] || CAT_MASTERS[c.id] || []
      };
    });
    return {
      id: c.id, name: c.name, short: CAT_SHORT[c.id] || c.name, image: c.image, description: c.description, services: services,
      priceFrom: Math.min.apply(null, services.map(function (s) { return s.priceFrom; })),
      masters: CAT_MASTERS[c.id] || []
    };
  });

  var masters = D.masters.map(function (m, i) {
    return Object.assign({}, m, {
      index: i,
      specLabel: SPEC_LABEL[m.specialization] || '',
      cats: SPEC_CATS[m.specialization] || [],
      initials: m.name.split(' ').map(function (w) { return w[0]; }).join(''),
      image: 'assets/images/' + m.photo
    });
  });

  VL.catalog = {
    categories: cats,
    catShort: CAT_SHORT,
    category: function (id) { return cats.find(function (c) { return c.id === id; }) || null; },
    allServices: function () { return cats.reduce(function (a, c) { return a.concat(c.services); }, []); },
    service: function (catId, slug) {
      var c = VL.catalog.category(catId);
      return c ? c.services.find(function (s) { return s.id === slug; }) || null : null;
    },
    /* найти услугу по названию (для портфолио/акций) */
    serviceByName: function (name) {
      return VL.catalog.allServices().find(function (s) { return s.name === name; }) || null;
    },
    count: function () { return VL.catalog.allServices().length; },

    masters: masters,
    master: function (idOrSlug) { return masters.find(function (m) { return m.id === idOrSlug || m.slug === idOrSlug; }) || null; },
    mastersForCat: function (catId) { return (CAT_MASTERS[catId] || []).map(VL.catalog.master); },
    servicesForMaster: function (id) {
      return VL.catalog.allServices().filter(function (s) { return s.masters.indexOf(id) !== -1; });
    },

    /* Позиции для онлайн-записи. id = "<cat>/<slug>" или "<cat>/<slug>~<variant>" */
    bookItems: function () {
      var out = [];
      cats.forEach(function (c) {
        c.services.forEach(function (s) {
          s.variants.forEach(function (v) {
            out.push({
              id: c.id + '/' + s.id + (v.id ? '~' + v.id : ''), svcId: s.id, cat: c.id,
              name: s.name + (v.label ? ', ' + v.label.toLowerCase() : ''), baseName: s.name, variant: v.label,
              price: v.price, dur: v.dur, from: s.from && s.variants.length === 1, masters: s.masters.slice()
            });
          });
        });
      });
      return out;
    },
    bookItem: function (id) {
      if (/^offer:/.test(id)) return VL.catalog.offerItem(id.slice(6));
      return VL.catalog.bookItems().find(function (x) { return x.id === id; }) || null;
    },
    /* id позиции записи по услуге и (необязательно) варианту */
    bookId: function (catId, svcSlug, variantId) {
      var s = VL.catalog.service(catId, svcSlug);
      if (!s) return null;
      var v = s.variants.find(function (x) { return x.id === variantId; }) || s.variants.find(function (x) { return x.id === 'srednie'; }) || s.variants[0];
      return catId + '/' + s.id + (v.id ? '~' + v.id : '');
    },

    offers: D.offers,
    offer: function (slug) { return D.offers.find(function (o) { return o.slug === slug; }) || null; },
    /* Комплекс по акции — одна позиция записи с фикс. ценой */
    offerItem: function (slug) {
      var o = VL.catalog.offer(slug);
      if (!o || !o.services) return null;
      var dur = 0, all = [];
      o.services.forEach(function (line) {
        var name = line.replace(/\s[\d\s]+$/, '');
        var it = VL.catalog.bookItems().find(function (x) { return x.name === name || x.baseName === name.split(',')[0] && x.name.toLowerCase() === name.toLowerCase(); })
          || VL.catalog.bookItems().find(function (x) { return x.baseName === name.split(',')[0]; });
        if (it) { dur += it.dur; all.push(it.masters); }
      });
      // мастер, который выполняет весь комплекс; если такого нет — ведущий мастер первой услуги, остальное делает команда
      var inter = all.length ? all.reduce(function (acc, l) { return acc.filter(function (m) { return l.indexOf(m) !== -1; }); }, all[0].slice()) : [];
      var team = all.length > 1 && !inter.length;
      var ms = inter.length ? inter : (all[0] || null);
      return { team: team, id: 'offer:' + slug, svcId: slug, cat: 'offer', name: 'Комплекс «' + o.title + '»', baseName: o.title, price: o.price, priceOld: o.priceOld, dur: dur || 120, masters: ms || ['am'], offer: slug, note: o.services.map(function (l) { return l.replace(/\s[\d\s]+$/, ''); }).join(', ') };
    }
  };

  /* ------------------------------------------------------------- schedule */
  var DISCOUNT_CATS = ['hair', 'color', 'nails', 'brows'];
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  VL.schedule = {
    STEP: 30,
    BREAK: [840, 885], // 14:00–14:45
    open: function () { return 600; },
    close: function (iso) { var wd = VL.date.parse(iso).getDay(); return wd === 0 || wd === 6 ? 1200 : 1260; },
    isOff: function (mid, iso) { var m = VL.catalog.master(mid); return !m || m.daysOff.indexOf(VL.date.parse(iso).getDay()) !== -1; },
    /* «занятость» мастера (имитация чужих записей) + записи из localStorage */
    busy: function (mid, iso, excludeId) {
      var m = VL.catalog.master(mid);
      var h = hash(iso + ':' + mid);
      var out = [];
      if (h % 13 === 0) out.push([0, 24 * 60]); // день полностью занят
      var b1 = 600 + (h % 8) * 30, b2 = 960 + ((h >> 3) % 5) * 30;
      out.push([b1, b1 + 90], [b2, b2 + 60]);
      if ((h >> 7) % 3 === 0) { var b3 = 690 + ((h >> 9) % 4) * 30; out.push([b3, b3 + 60]); }
      VL.store.list().forEach(function (a) {
        if (a.status === 'upcoming' && a.date === iso && a.master === mid && a.id !== excludeId) out.push([a.start, a.start + a.dur]);
      });
      return out;
    },
    /* Слоты одного мастера: null — выходной; иначе [{t, ok, mid}] */
    slotsFor: function (mid, iso, dur, excludeId) {
      if (VL.schedule.isOff(mid, iso)) return null;
      var close = VL.schedule.close(iso), busy = VL.schedule.busy(mid, iso, excludeId);
      var today = VL.date.today(), minStart = iso === today ? VL.date.nowMin() + 60 : 0;
      var br = VL.schedule.BREAK, out = [];
      for (var s = 600; s + dur <= close; s += 30) {
        var ok = s >= minStart && !(s < br[1] && br[0] < s + dur);
        for (var i = 0; ok && i < busy.length; i++) if (s < busy[i][1] && busy[i][0] < s + dur) ok = false;
        out.push({ t: s, ok: ok, mid: mid });
      }
      return out;
    },
    /* Слоты дня для выбора: masterSel — id или 'any'; candidates — список id мастеров для 'any'.
       -> {status: 'past'|'closed'|'off'|'full'|'free', slots: [{t, ok, mid}]} */
    day: function (iso, masterSel, candidates, dur, excludeId) {
      dur = dur || 60;
      var today = VL.date.today();
      if (iso < today) return { status: 'past', slots: [] };
      if (VL.date.diff(today, iso) > VL.HORIZON_DAYS) return { status: 'closed', slots: [] };
      var ids = masterSel === 'any' ? (candidates || []) : [masterSel];
      var lists = ids.map(function (id) { return VL.schedule.slotsFor(id, iso, dur, excludeId); }).filter(Boolean);
      if (!lists.length) return { status: 'off', slots: [] };
      // мастер с наименьшей загрузкой назначается первым
      var slots = lists[0].map(function (x, i) {
        var hit = null;
        lists.forEach(function (l) { if (!hit && l[i] && l[i].ok) hit = l[i]; });
        return { t: x.t, ok: !!hit, mid: hit ? hit.mid : null };
      });
      return { status: slots.some(function (s) { return s.ok; }) ? 'free' : 'full', slots: slots };
    },
    /* Ближайшее свободное окно -> {date, t, mid} | null */
    firstFree: function (masterSel, candidates, dur, fromIso, excludeId) {
      var d = fromIso || VL.date.today();
      for (var k = 0; k <= VL.HORIZON_DAYS; k++) {
        var iso = VL.date.add(d, k);
        var r = VL.schedule.day(iso, masterSel, candidates, dur, excludeId);
        var f = r.slots.find(function (s) { return s.ok; });
        if (f) return { date: iso, t: f.t, mid: f.mid };
      }
      return null;
    },
    /* Мастера, которые выполняют все выбранные позиции */
    compat: function (items) {
      if (!items.length) return [];
      return items.reduce(function (acc, s) { return acc.filter(function (m) { return s.masters.indexOf(m) !== -1; }); }, items[0].masters.slice());
    },
    /* Расчёт стоимости: скидка 15% за первый визит на волосы/цвет/ногти/брови */
    price: function (items, firstVisit) {
      var sub = items.reduce(function (a, x) { return a + x.price; }, 0);
      var disc = firstVisit ? Math.round(items.filter(function (x) { return DISCOUNT_CATS.indexOf(x.cat) !== -1; }).reduce(function (a, x) { return a + x.price; }, 0) * 0.15) : 0;
      return { subtotal: sub, discount: disc, total: sub - disc, dur: items.reduce(function (a, x) { return a + x.dur; }, 0) };
    },
    /* Можно ли отменить/перенести без штрафа (за 12 часов) */
    canChange: function (a) {
      return (VL.date.at(a.date, a.start) - VL.date.now()) / 36e5 >= D.rules.cancelPolicyHours;
    }
  };

  /* ---------------------------------------------------------------- store */
  var K = { appts: 'velora:appointments', contact: 'velora:contact', gifts: 'velora:gifts', seeded: 'velora:seeded:v1' };
  var cache = {};
  window.addEventListener('storage', function () { cache = {}; });
  function read(k, def) { if (k in cache) return JSON.parse(cache[k]); try { var raw = localStorage.getItem(k); var v = JSON.parse(raw); if (raw != null) cache[k] = raw; return v == null ? def : v; } catch (e) { return def; } }
  function write(k, v) { delete cache[k]; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* приватный режим */ } window.dispatchEvent(new CustomEvent('velora:store', { detail: { key: k } })); }
  var LET = 'ABCEHKMPTX';
  VL.makeId = function (iso, t) {
    var d = VL.date.parse(iso);
    return 'VL-' + pad(d.getDate()) + pad(d.getMonth() + 1) + '-' + VL.fmt.hm(t).replace(':', '') + '-' + LET[Math.floor(Math.random() * LET.length)] + Math.floor(Math.random() * 10);
  };

  VL.store = {
    list: function () {
      var list = read(K.appts, []);
      var now = VL.date.now(), changed = false;
      list.forEach(function (a) {
        if (a.status === 'upcoming' && VL.date.at(a.date, a.start + a.dur) < now) { a.status = 'done'; changed = true; }
      });
      if (changed) { delete cache[K.appts]; localStorage.setItem(K.appts, JSON.stringify(list)); }
      return list;
    },
    get: function (id) { return VL.store.list().find(function (a) { return a.id === id; }) || null; },
    add: function (a) {
      var list = VL.store.list();
      a.createdAt = new Date().toISOString();
      a.status = a.status || 'upcoming';
      a.history = a.history || [{ at: a.createdAt, text: 'Запись создана онлайн' }];
      list.unshift(a);
      write(K.appts, list);
      return a;
    },
    update: function (id, patch, note) {
      var list = VL.store.list();
      var a = list.find(function (x) { return x.id === id; });
      if (!a) return null;
      Object.assign(a, patch);
      if (note) (a.history = a.history || []).push({ at: new Date().toISOString(), text: note });
      write(K.appts, list);
      return a;
    },
    cancel: function (id) { return VL.store.update(id, { status: 'cancelled', cancelledAt: new Date().toISOString() }, 'Запись отменена гостем'); },
    reschedule: function (id, iso, t, mid) {
      var a = VL.store.get(id);
      if (!a) return null;
      var note = 'Перенос: ' + VL.fmt.Day(a.date) + ' ' + VL.fmt.hm(a.start) + ' → ' + VL.fmt.Day(iso) + ' ' + VL.fmt.hm(t);
      return VL.store.update(id, { date: iso, start: t, master: mid || a.master }, note);
    },
    remove: function (id) { write(K.appts, VL.store.list().filter(function (a) { return a.id !== id; })); },
    clearAll: function () {
      cache = {};
      localStorage.removeItem(K.contact);
      localStorage.removeItem(K.gifts);
      localStorage.setItem(K.seeded, '1'); // не пересоздавать демо-записи
      write(K.appts, []);
    },
    contact: function () { return read(K.contact, null); },
    saveContact: function (c) { write(K.contact, c); },
    gifts: function () { return read(K.gifts, []); },
    addGift: function (g) { var l = VL.store.gifts(); l.unshift(g); write(K.gifts, l); return g; },
    /* Демо-записи, чтобы раздел «Мои записи» не был пустым при первом визите */
    seed: function () {
      if (localStorage.getItem(K.seeded)) return;
      var today = VL.date.today();
      function workDay(iso, mid, dir) { var k = 0; while (VL.schedule.isOff(mid, iso) && k++ < 7) iso = VL.date.add(iso, dir || 1); return iso; }
      function mk(ids, mid, iso, t, status, first) {
        var items = ids.map(VL.catalog.bookItem).filter(Boolean);
        var p = VL.schedule.price(items, first);
        return {
          id: VL.makeId(iso, t), items: items.map(function (x) { return { id: x.id, name: x.name, price: x.price, dur: x.dur, cat: x.cat }; }),
          masterSel: mid, master: mid, date: iso, start: t, dur: p.dur, subtotal: p.subtotal, discount: p.discount, total: p.total, first: !!first,
          contact: { name: 'Анна Демидова', phone: '+7 (900) 123-45-67', email: 'anna.demo@example.com', comment: '' },
          status: status, demo: true, createdAt: new Date().toISOString(),
          history: [{ at: new Date().toISOString(), text: 'Запись создана онлайн' }].concat(status === 'cancelled' ? [{ at: new Date().toISOString(), text: 'Запись отменена гостем' }] : [])
        };
      }
      var list = [
        mk(['hair/zhenskaya-strizhka~srednie', 'color/tonirovanie~srednie'], 'vo', workDay(VL.date.add(today, 1), 'vo'), 660, 'upcoming', true),
        mk(['nails/manikyur-s-pokrytiem'], 'ab', workDay(VL.date.add(today, 7), 'ab'), 960, 'upcoming', false),
        mk(['brows/arhitektura-brovey'], 'sv', workDay(VL.date.add(today, -44), 'sv', -1), 750, 'done', true),
        mk(['face/uvlazhnyayuschiy-uhod'], 'dr', workDay(VL.date.add(today, -25), 'dr', -1), 900, 'cancelled', false)
      ];
      delete cache[K.appts];
      localStorage.setItem(K.appts, JSON.stringify(list));
      localStorage.setItem(K.seeded, '1');
    }
  };
  try { VL.store.seed(); } catch (e) { /* localStorage недоступен */ }

  /* ---------------------------------------------------------------- urls */
  VL.url = {
    home: function () { return 'index.html'; },
    category: function (c) { return 'category.html?c=' + encodeURIComponent(c); },
    service: function (c, s) { return 'service.html?c=' + encodeURIComponent(c) + '&s=' + encodeURIComponent(s); },
    master: function (slug) { return 'master.html?m=' + encodeURIComponent(slug); },
    offer: function (slug) { return 'offer.html?o=' + encodeURIComponent(slug); },
    appointment: function (id) { return 'appointment.html?id=' + encodeURIComponent(id); },
    /* booking.html?items=hair/zhenskaya-strizhka~srednie,color/...&master=vo&date=2026-11-28 */
    booking: function (p) {
      p = p || {};
      var q = [];
      if (p.items && p.items.length) q.push('items=' + p.items.map(encodeURIComponent).join(','));
      if (p.master) q.push('master=' + encodeURIComponent(p.master));
      if (p.date) q.push('date=' + encodeURIComponent(p.date));
      if (p.offer) q.push('offer=' + encodeURIComponent(p.offer));
      if (p.repeat) q.push('repeat=' + encodeURIComponent(p.repeat));
      return 'booking.html' + (q.length ? '?' + q.join('&') : '');
    },
    notFound: function () { return '404.html'; }
  };

  /* ------------------------------------------------------------------ UI */
  var ICONS = {
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
    info: '<circle cx="12" cy="12" r="9"></circle><path d="M12 11v6M12 7.5v.5"></path>',
    warn: '<path d="M12 3l9.5 17h-19z"></path><path d="M12 10v4.5M12 17.5v.5"></path>'
  };
  var toastTimer, toastQ = [], toastBusy = false;
  VL.toast = function (msg, opts) {
    toastQ.push([msg, opts || {}]);
    if (!toastBusy) nextToast();
  };
  function nextToast() {
    var item = toastQ.shift();
    if (!item) { toastBusy = false; return; }
    toastBusy = true;
    var msg = item[0], opts = item[1];
    var el = document.getElementById('vl-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'vl-toast';
      el.className = 'vl-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DCC6CB" stroke-width="2" aria-hidden="true">' + (ICONS[opts.icon || 'ok'] || ICONS.ok) + '</svg><span>' + VL.esc(msg) + '</span>';
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(toastTimer);
    // если в очереди есть ещё сообщения — показываем текущее короче
    var t = toastQ.length ? 2200 : (opts.timeout || 3500);
    toastTimer = setTimeout(function () {
      el.classList.remove('show');
      setTimeout(nextToast, toastQ.length ? 260 : 0);
    }, t);
  }

  /* Модальное окно. VL.modal({html, label, onClose, wide}) -> {el, close} */
  var lastFocus;
  VL.modal = function (o) {
    lastFocus = document.activeElement;
    var ov = document.createElement('div');
    ov.className = 'vl-overlay';
    ov.innerHTML = '<div class="vl-dialog' + (o.wide ? ' wide' : '') + '" role="' + (o.role || 'dialog') + '" aria-modal="true" aria-label="' + VL.esc(o.label || '') + '" tabindex="-1">' +
      (o.noClose ? '' : '<button type="button" class="vl-x" aria-label="Закрыть" data-close><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>') +
      o.html + '</div>';
    document.body.appendChild(ov);
    document.documentElement.classList.add('vl-lock');
    var dlg = ov.firstChild;
    requestAnimationFrame(function () { ov.classList.add('show'); var f = dlg.querySelector('[autofocus],button:not([data-close]),input,a'); (f || dlg).focus(); });
    function close(val) {
      ov.classList.remove('show');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { ov.remove(); if (!document.querySelector('.vl-overlay')) document.documentElement.classList.remove('vl-lock'); }, 200);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      if (o.onClose) o.onClose(val);
    }
    function onKey(e) {
      if (e.key === 'Escape' && !o.noClose) close(false);
      if (e.key === 'Tab') {
        var f = VL.$$('button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex="0"]', dlg);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', function (e) {
      if ((e.target === ov && !o.noClose) || e.target.closest('[data-close]')) close(false);
    });
    return { el: dlg, close: close };
  };
  /* Подтверждение. VL.confirm({title, text, ok, cancel}) -> Promise<boolean> */
  VL.confirm = function (o) {
    return new Promise(function (resolve) {
      var done = false;
      var m = VL.modal({
        role: 'alertdialog', label: o.title,
        html: '<h2 class="vl-h3">' + VL.esc(o.title) + '</h2>' + (o.text ? '<p class="vl-body">' + VL.esc(o.text) + '</p>' : '') +
          '<div class="vl-actions"><button type="button" class="btn btn-wine" data-ok>' + VL.esc(o.ok || 'Подтвердить') + '</button>' +
          '<button type="button" class="btn btn-outline" data-close>' + VL.esc(o.cancel || 'Отмена') + '</button></div>',
        onClose: function () { if (!done) resolve(false); }
      });
      m.el.querySelector('[data-ok]').addEventListener('click', function () { done = true; resolve(true); m.close(true); });
    });
  };
  /* Заглушка для того, что без бэкенда невозможно */
  VL.stub = function (title, text) {
    VL.modal({ label: title, html: '<p class="kicker" style="margin:0">Демо-режим</p><h2 class="vl-h3">' + VL.esc(title) + '</h2><p class="vl-body">' + VL.esc(text) + '</p><div class="vl-actions"><button type="button" class="btn btn-wine" data-close>Понятно</button></div>' });
  };

  /* ------------------------------------------------------------- layout */
  var MARK = '<svg width="24" height="24" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 12h15l13.5 38L32 58z" fill="#FFFFFF"></path><path d="M30.5 58L50 12h4L33 58z" fill="#FFFFFF"></path></svg>';
  function buildMobileMenu() {
    var header = document.querySelector('header');
    if (!header || !header.querySelector('.wrap') || header.querySelector('.vl-burger')) return;
    var row = header.querySelector('.wrap > div:last-child') || header.querySelector('.wrap');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vl-burger';
    btn.setAttribute('aria-label', 'Открыть меню');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><span></span><span></span>';
    row.appendChild(btn);

    var page = document.body.dataset.page;
    var cfg = D.demo;
    var item = function (href, label) { return '<a href="' + href + '" class="mi"' + (href.indexOf(page + '.html') === 0 ? ' aria-current="page"' : '') + '>' + label + '<span aria-hidden="true">→</span></a>'; };
    var menu = document.createElement('div');
    menu.className = 'vl-menu';
    menu.setAttribute('role', 'dialog');
    menu.setAttribute('aria-modal', 'true');
    menu.setAttribute('aria-label', 'Меню');
    menu.hidden = true;
    menu.innerHTML =
      (cfg.demoMode && cfg.showDemoBanner ? '<div class="vl-menu-demo">Демо-сайт · <a href="' + VL.esc(cfg.developerTelegramUrl) + '" target="_blank" rel="noopener noreferrer">Заказать подобный ↗</a></div>' : '') +
      '<div class="vl-menu-top"><a href="index.html" class="vl-menu-logo" aria-label="VELORA — на главную">' + MARK + '<span class="disp">VELORA</span></a>' +
      '<button type="button" class="vl-menu-x" aria-label="Закрыть меню"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.7" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>' +
      '<nav aria-label="Основная навигация" class="vl-menu-nav">' +
      item('services.html', 'Услуги') + item('prices.html', 'Прайс') + item('masters.html', 'Мастера') + item('portfolio.html', 'Наши работы') + item('about.html', 'О салоне') + item('contacts.html', 'Контакты') +
      '</nav><div class="vl-menu-sub"><a href="offers.html" class="mi2">Акции</a><a href="gift-cards.html" class="mi2">Сертификаты</a><a href="appointments.html" class="mi2">Мои записи</a><a href="' + D.salon.phoneHref + '" class="mi2">Позвонить</a></div>' +
      '<div class="vl-menu-foot"><p>' + VL.esc(D.salon.address.replace('Москва, ', '')) + ' · ' + VL.esc(D.salon.hoursShort) + '</p><a href="booking.html" class="btn btn-wine">Записаться онлайн</a></div>';
    document.body.appendChild(menu);

    function open() {
      menu.hidden = false;
      requestAnimationFrame(function () { menu.classList.add('show'); });
      btn.setAttribute('aria-expanded', 'true');
      document.documentElement.classList.add('vl-lock');
      menu.querySelector('.vl-menu-x').focus();
    }
    function close() {
      menu.classList.remove('show');
      btn.setAttribute('aria-expanded', 'false');
      document.documentElement.classList.remove('vl-lock');
      setTimeout(function () { menu.hidden = true; }, 250);
      btn.focus();
    }
    btn.addEventListener('click', open);
    menu.querySelector('.vl-menu-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) close(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960 && !menu.hidden) close(); });
  }

  function markActiveNav() {
    var page = document.body.dataset.page;
    var map = { category: 'services', service: 'services', master: 'masters', offer: 'offers', appointment: 'appointments' };
    var target = (map[page] || page) + '.html';
    VL.$$('header nav a').forEach(function (a) {
      if (a.getAttribute('href') === target) a.setAttribute('aria-current', 'page');
    });
  }

  function applyDemo() {
    var c = D.demo;
    if (!c.demoMode || !c.showDemoBanner) VL.$$('.demo-bar').forEach(function (e) { e.remove(); });
    if (!c.demoMode || !c.showDeveloperCredit) VL.$$('.credit').forEach(function (e) { e.remove(); });
    if (!c.demoMode) {
      document.documentElement.classList.add('no-demo');
      VL.$$('footer span').forEach(function (s) { if (/Демонстрационный проект/.test(s.textContent) && s.children.length === 0) s.textContent = '© ' + new Date().getFullYear() + ' VELORA'; });
    }
    VL.$$('a[href^="https://t.me/"]').forEach(function (a) { a.href = c.developerTelegramUrl; });
  }

  /* Категории в подвале и мозаике ведут на свою страницу */
  function fixCategoryLinks() {
    VL.$$('a[href="services.html"], a[href="category.html"]').forEach(function (a) {
      var txt = (a.textContent || '').trim();
      var c = cats.find(function (x) { return txt === x.name || txt.indexOf(x.name + ' ') === 0 || txt.indexOf(x.name + '\n') === 0; });
      if (c && !a.closest('header nav') && !a.closest('.vl-menu')) a.setAttribute('href', VL.url.category(c.id));
    });
  }

  /* Мягкое появление секций при прокрутке */
  function reveal() {
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var els = VL.$$('main > section, main > div > section').slice(1);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vl-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // уже на экране
      el.classList.add('vl-rv');
      io.observe(el);
    });
  }

  /* Формы без action не перезагружают страницу */
  document.addEventListener('submit', function (e) { if (!e.target.getAttribute('action')) e.preventDefault(); });

  /* ============================================================ motion */
  var REDUCED = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  VL.reducedMotion = REDUCED;

  /* Появление дочерних элементов лесенкой. VL.animateIn(container, {stagger:60, selector}) */
  VL.animateIn = function (container, o) {
    if (!container) return;
    o = o || {};
    var kids = o.selector ? VL.$$(o.selector, container) : Array.prototype.slice.call(container.children);
    if (REDUCED) return;
    var step = o.stagger == null ? 55 : o.stagger, max = o.max || 14;
    kids.forEach(function (el, i) {
      el.classList.remove('vl-ain');
      void el.offsetWidth;
      el.style.animationDelay = Math.min(i, max) * step + 'ms';
      el.classList.add('vl-ain');
      el.addEventListener('animationend', function h() { el.classList.remove('vl-ain'); el.style.animationDelay = ''; el.removeEventListener('animationend', h); });
    });
  };

  /* data-stagger: дети контейнера появляются лесенкой при прокрутке */
  function staggerOnScroll() {
    var els = VL.$$('[data-stagger]');
    if (!els.length) return;
    if (REDUCED || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { VL.animateIn(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    els.forEach(function (el) { if (!el.__vlSt) { el.__vlSt = 1; io.observe(el); } });
  }
  VL.refreshStagger = staggerOnScroll;

  /* Плавное раскрытие <details> */
  function smoothDetails() {
    if (REDUCED) return;
    document.addEventListener('click', function (e) {
      var sum = e.target.closest('details > summary');
      if (!sum) return;
      var d = sum.parentElement;
      if (d.__anim) return;
      e.preventDefault();
      var start = d.offsetHeight;
      if (d.open) {
        var end = sum.offsetHeight;
        d.classList.add('vl-closing');
        d.__anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
        d.__anim.onfinish = function () { d.open = false; d.__anim = null; d.classList.remove('vl-closing'); };
      } else {
        d.open = true;
        var full = d.offsetHeight;
        d.__anim = d.animate({ height: [start + 'px', full + 'px'] }, { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
        d.__anim.onfinish = function () { d.__anim = null; };
        var body = Array.prototype.slice.call(d.children).filter(function (c) { return c !== sum; });
        body.forEach(function (c) { c.animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 340, easing: 'ease-out' }); });
      }
    });
  }

  /* Мягкий переход между страницами */
  function pageTransitions() {
    if (REDUCED) return;
    document.documentElement.classList.add('vl-enter');
    var unhide = function () { document.documentElement.classList.remove('vl-enter'); };
    requestAnimationFrame(function () { requestAnimationFrame(unhide); });
    setTimeout(unhide, 120); // фоновые вкладки не крутят rAF — страница не должна остаться невидимой
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var href = a.getAttribute('href');
      if (!href || href[0] === '#' || /^(tel:|mailto:|https?:|javascript:)/.test(href) || a.target === '_blank' || a.hasAttribute('download') || a.hasAttribute('data-no-transition') || a.hasAttribute('data-leave')) return;
      var url = new URL(a.href); // a.href учитывает <base> (нужно для 404 на GitHub Pages)
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      e.preventDefault();
      if (window.VL_beforeLeave && window.VL_beforeLeave(url.href) === false) return;
      document.documentElement.classList.add('vl-leave');
      setTimeout(function () { location.href = url.href; }, 180);
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) document.documentElement.classList.remove('vl-leave'); });
  }

  /* Ленивые фото проявляются после загрузки */
  function imgFade() {
    if (REDUCED) return;
    VL.$$('main img[loading="lazy"]').forEach(function (img) {
      if (img.complete && img.naturalWidth) return;
      img.classList.add('vl-img');
      img.addEventListener('load', function () { img.classList.add('vl-img-on'); }, { once: true });
      img.addEventListener('error', function () { img.classList.add('vl-img-on'); }, { once: true });
    });
  }

  /* ====================================================== custom select
     Любой <select> превращается в анимированный список. Исходный select
     остаётся в DOM (формы, change/input), значение синхронизируется. */
  var CHEV = '<svg class="vl-sel-chev" width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 1l5 5 5-5"></path></svg>';
  var COPY = ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth', 'borderTopStyle', 'borderRightStyle', 'borderBottomStyle', 'borderLeftStyle',
    'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'backgroundColor', 'minHeight', 'textAlign'];
  var openSel = null;
  var selId = 0;

  function enhanceSelect(sel) {
    if (sel.__vl || sel.multiple || sel.hasAttribute('data-native') || sel.size > 1) return;
    sel.__vl = true;
    var cs = getComputedStyle(sel);
    var hasChev = sel.parentElement && sel.parentElement.querySelector(':scope > .chev');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vl-sel-btn ' + sel.className;
    btn.id = sel.id ? sel.id + '-vl' : 'vl-sel-' + (++selId);
    COPY.forEach(function (p) { btn.style[p] = cs[p]; });
    if (sel.style.cssText) btn.style.cssText += ';' + sel.style.cssText;
    btn.style.width = '100%';
    btn.style.display = 'flex';
    if (!hasChev) btn.style.paddingRight = Math.max(parseFloat(cs.paddingRight) || 0, 40) + 'px';
    btn.style.backgroundImage = 'none';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span class="vl-sel-val"></span>' + (hasChev ? '' : CHEV);
    sel.classList.add('vl-sel-native');
    sel.setAttribute('tabindex', '-1');
    sel.setAttribute('aria-hidden', 'true');
    sel.insertAdjacentElement('afterend', btn);
    if (hasChev) hasChev.classList.add('vl-chev-ext');
    btn.__chev = hasChev || btn.querySelector('.vl-sel-chev');

    // подписи <label for>
    if (sel.id) {
      VL.$$('label[for="' + sel.id + '"]').forEach(function (l) { l.setAttribute('for', btn.id); l.id = l.id || btn.id + '-l'; btn.setAttribute('aria-labelledby', l.id + ' ' + btn.id); });
    }
    if (!btn.getAttribute('aria-labelledby') && sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));

    function label() {
      var o = sel.options[sel.selectedIndex];
      btn.querySelector('.vl-sel-val').textContent = o ? o.textContent : '';
      btn.disabled = sel.disabled;
      btn.classList.toggle('vl-sel-empty', !o || o.value === '');
    }
    sel.__vlLabel = label;
    label();
    // программная установка value/selectedIndex
    ['value', 'selectedIndex'].forEach(function (prop) {
      var d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, prop);
      Object.defineProperty(sel, prop, { configurable: true, get: function () { return d.get.call(this); }, set: function (v) { d.set.call(this, v); label(); } });
    });
    new MutationObserver(label).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'selected', 'class'] });
    sel.addEventListener('change', label);

    btn.addEventListener('click', function () { if (openSel && openSel.sel === sel) closeSelect(); else openSelect(sel, btn); });
    btn.addEventListener('keydown', function (e) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].indexOf(e.key) !== -1 && !(openSel && openSel.sel === sel)) { e.preventDefault(); openSelect(sel, btn); }
    });
  }

  function closeSelect(focusBtn) {
    if (!openSel) return;
    var s = openSel; openSel = null;
    s.btn.setAttribute('aria-expanded', 'false');
    s.btn.classList.remove('open');
    if (s.btn.__chev) s.btn.__chev.classList.remove('vl-chev-up');
    s.panel.classList.remove('show');
    if (s.back) s.back.classList.remove('show');
    window.removeEventListener('scroll', s.pos, true);
    window.removeEventListener('resize', s.pos);
    document.removeEventListener('mousedown', s.outside, true);
    document.removeEventListener('touchstart', s.outside, true);
    setTimeout(function () { s.panel.remove(); if (s.back) s.back.remove(); if (s.sheet) document.documentElement.classList.remove('vl-lock'); }, 260);
    if (focusBtn !== false) s.btn.focus();
  }

  function openSelect(sel, btn) {
    closeSelect(false);
    var sheet = window.innerWidth <= 640;
    var panel = document.createElement('div');
    panel.className = 'vl-sel-panel' + (sheet ? ' sheet' : '');
    panel.setAttribute('role', 'listbox');
    panel.id = btn.id + '-list';
    panel.setAttribute('aria-labelledby', btn.getAttribute('aria-labelledby') || btn.id);
    var title = '';
    var lab = btn.getAttribute('aria-labelledby') && document.getElementById(btn.getAttribute('aria-labelledby').split(' ')[0]);
    if (sheet) title = '<div class="vl-sel-head"><span>' + VL.esc(lab ? lab.textContent : (sel.getAttribute('aria-label') || 'Выберите')) + '</span><button type="button" class="vl-sel-close" aria-label="Закрыть">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>';
    var html = '', idx = 0;
    Array.prototype.forEach.call(sel.children, function (ch) {
      if (ch.tagName === 'OPTGROUP') {
        html += '<div class="vl-sel-group" role="presentation">' + VL.esc(ch.label) + '</div>';
        Array.prototype.forEach.call(ch.children, function (o) { html += opt(o); });
      } else if (ch.tagName === 'OPTION') html += opt(ch);
    });
    function opt(o) {
      var i = Array.prototype.indexOf.call(sel.options, o);
      var on = i === sel.selectedIndex;
      var hidden = o.hidden ? ' hidden' : '';
      return '<div class="vl-sel-opt' + (on ? ' on' : '') + '" role="option" id="' + panel.id + '-' + i + '" data-i="' + i + '" aria-selected="' + on + '"' + (o.disabled ? ' aria-disabled="true"' : '') + hidden + ' style="--d:' + Math.min(idx++, 12) * 18 + 'ms">' +
        '<span>' + VL.esc(o.textContent) + '</span><svg class="vl-sel-tick" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></div>';
    }
    panel.innerHTML = title + '<div class="vl-sel-list">' + html + '</div>';
    var back = null;
    if (sheet) {
      back = document.createElement('div');
      back.className = 'vl-sel-back';
      document.body.appendChild(back);
      back.addEventListener('click', function () { closeSelect(); });
      document.documentElement.classList.add('vl-lock');
    }
    document.body.appendChild(panel);
    var list = panel.querySelector('.vl-sel-list');
    var opts = VL.$$('.vl-sel-opt:not([aria-disabled]):not([hidden])', panel);
    var active = opts.find(function (o) { return o.classList.contains('on'); }) || opts[0];

    function pos() {
      if (sheet) return;
      var r = btn.getBoundingClientRect();
      var below = window.innerHeight - r.bottom - 12, above = r.top - 12;
      var up = below < 260 && above > below;
      var maxH = Math.min(360, Math.max(160, up ? above : below));
      panel.style.left = Math.max(8, Math.min(r.left, window.innerWidth - Math.max(r.width, 220) - 8)) + 'px';
      panel.style.minWidth = Math.max(r.width, 220) + 'px';
      panel.style.maxWidth = Math.max(r.width, Math.min(420, window.innerWidth - 16)) + 'px';
      list.style.maxHeight = maxH + 'px';
      panel.classList.toggle('up', up);
      if (up) { panel.style.top = ''; panel.style.bottom = (window.innerHeight - r.top + 6) + 'px'; }
      else { panel.style.bottom = ''; panel.style.top = (r.bottom + 6) + 'px'; }
      if (r.bottom < 0 || r.top > window.innerHeight) closeSelect(false);
    }
    function setActive(o) {
      if (!o) return;
      if (active) active.classList.remove('act');
      active = o; o.classList.add('act');
      btn.setAttribute('aria-activedescendant', o.id);
      var lr = list.getBoundingClientRect(), or = o.getBoundingClientRect();
      if (or.top < lr.top) list.scrollTop -= lr.top - or.top + 4;
      else if (or.bottom > lr.bottom) list.scrollTop += or.bottom - lr.bottom + 4;
    }
    function choose(o) {
      var i = +o.dataset.i;
      var changed = i !== sel.selectedIndex;
      VL.$$('.vl-sel-opt.on', panel).forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
      o.classList.add('on'); o.setAttribute('aria-selected', 'true');
      sel.selectedIndex = i;
      if (changed) {
        sel.dispatchEvent(new Event('input', { bubbles: true }));
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        btn.classList.remove('vl-pop'); void btn.offsetWidth; btn.classList.add('vl-pop');
      }
      setTimeout(function () { closeSelect(); }, 120);
    }
    panel.addEventListener('click', function (e) {
      if (e.target.closest('.vl-sel-close')) return closeSelect();
      var o = e.target.closest('.vl-sel-opt');
      if (o && !o.hasAttribute('aria-disabled')) choose(o);
    });
    panel.addEventListener('mousemove', function (e) { var o = e.target.closest('.vl-sel-opt:not([aria-disabled])'); if (o && o !== active) setActive(o); });
    var typed = '', typedT;
    function onKey(e) {
      if (!openSel || openSel.panel !== panel) return document.removeEventListener('keydown', onKey, true);
      var i = opts.indexOf(active);
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(opts[Math.min(opts.length - 1, i + 1)]); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(opts[Math.max(0, i - 1)]); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(opts[0]); }
      else if (e.key === 'End') { e.preventDefault(); setActive(opts[opts.length - 1]); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (active) choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSelect(); }
      else if (e.key === 'Tab') { closeSelect(false); }
      else if (e.key.length === 1) {
        typed += e.key.toLowerCase(); clearTimeout(typedT); typedT = setTimeout(function () { typed = ''; }, 600);
        var f = opts.find(function (o) { return o.textContent.trim().toLowerCase().indexOf(typed) === 0; });
        if (f) setActive(f);
      }
    }
    document.addEventListener('keydown', onKey, true);
    var outside = function (e) { if (!panel.contains(e.target) && !btn.contains(e.target)) closeSelect(false); };
    openSel = { sel: sel, btn: btn, panel: panel, back: back, pos: pos, outside: outside, sheet: sheet };
    pos();
    window.addEventListener('scroll', pos, true);
    window.addEventListener('resize', pos);
    if (!sheet) { document.addEventListener('mousedown', outside, true); document.addEventListener('touchstart', outside, true); }
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-controls', panel.id);
    btn.classList.add('open');
    if (btn.__chev) btn.__chev.classList.add('vl-chev-up');
    requestAnimationFrame(function () {
      panel.classList.add('show'); if (back) back.classList.add('show');
      setActive(active);
      if (active) list.scrollTop = Math.max(0, active.offsetTop - list.clientHeight / 2);
    });
  }

  VL.enhanceSelects = function (root) { VL.$$('select', root).forEach(enhanceSelect); };

  VL.ready = function (fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); };
  VL.ready(function () {
    applyDemo();
    buildMobileMenu();
    markActiveNav();
    fixCategoryLinks();
    smoothDetails();
    pageTransitions();
    var hdr = document.querySelector('body > div > header, body > header');
    if (hdr) { var onS = function () { hdr.classList.toggle('vl-scrolled', window.scrollY > 4); }; onS(); window.addEventListener('scroll', onS, { passive: true }); }
    VL.enhanceSelects();
    // селекты и stagger-контейнеры, которые страницы дорисовывают позже
    new MutationObserver(function (ms) {
      var need = false;
      ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && (n.tagName === 'SELECT' || n.querySelector && n.querySelector('select,[data-stagger]'))) need = true; }); });
      if (need) { VL.enhanceSelects(); staggerOnScroll(); }
    }).observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { reveal(); staggerOnScroll(); imgFade(); }, 0);
  });
})();
