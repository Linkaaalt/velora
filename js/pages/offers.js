/* VELORA — список акций: сроки от сегодняшней даты, таймер, завершённые акции. */
(function () {
  'use strict';
  var VL = window.VL, esc = VL.esc;

  var TEXT = {
    'first-visit': { alt: 'Гостья улыбается отражению в зеркале салона' },
    'beauty-day': { short: 'Маникюр с покрытием, вечерняя укладка и экспресс-уход для лица за один визит.', alt: 'Шёлковый платок, масло для волос и деревянный гребень на травертине' },
    'perfect-brows': { short: 'Архитектура бровей и долговременная укладка в одну запись.', alt: 'Инструменты бровиста на светлом камне' },
    'hair-care': { short: 'Стрижка на средние волосы и восстанавливающий уход.', alt: 'Средства для ухода за волосами на столике мастера' }
  };
  var COUNT = ['Одно предложение', 'Два предложения', 'Три предложения', 'Четыре предложения', 'Пять предложений', 'Шесть предложений', 'Семь предложений'];
  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var CAT_LABEL = { hair: 'волосы', color: 'окрашивание', nails: 'ногтевой сервис', brows: 'брови и ресницы', makeup: 'макияж', face: 'уход за лицом', spa: 'SPA' };

  function endOf(iso) { var d = VL.date.parse(iso); d.setHours(23, 59, 59, 999); return d; }
  function isEnded(o) { return o.validUntil && VL.date.today() > o.validUntil; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function cdText(o) {
    var ms = endOf(o.validUntil) - new Date();
    if (ms <= 0) return 'Акция завершилась';
    var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    if (d === 0) return 'Последний день · ' + pad(h) + ':' + pad(m) + ':' + pad(s);
    return 'Осталось ' + d + ' ' + VL.fmt.plural(d, 'день', 'дня', 'дней') + ' · ' + pad(h) + ':' + pad(m) + ':' + pad(s);
  }
  function short(o) {
    if (TEXT[o.slug] && TEXT[o.slug].short) return TEXT[o.slug].short;
    return (o.services || []).map(function (l) { return l.replace(/\s[\d\s]+$/, ''); }).join(', ') + '.';
  }
  function until(o) {
    var dd = 'до ' + VL.fmt.date(o.validUntil);
    return o.days ? o.days.split(',')[0] + ', ' + dd : dd.charAt(0).toUpperCase() + dd.slice(1);
  }
  function book(o) { return o.services ? VL.url.booking({ offer: o.slug }) : VL.url.booking(); }

  function card(o) {
    var ended = isEnded(o), href = VL.url.offer(o.slug);
    var price = o.price
      ? '<span style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><span style="font:700 22px/1 \'Manrope\',sans-serif">' + VL.fmt.money(o.price) + '</span><s style="font:500 15px/1 \'Manrope\',sans-serif;color:#6E6663">' + VL.fmt.money(o.priceOld) + '</s></span>'
      : '<span style="font:700 22px/1 \'Manrope\',sans-serif">−' + esc(o.discount) + '</span>';
    var saving = o.price ? '<span class="tag">−' + VL.fmt.money(o.priceOld - o.price) + '</span>' : '';
    return '<article class="card ocard' + (ended ? ' ended' : '') + '" data-slug="' + esc(o.slug) + '">' +
      '<a href="' + esc(href) + '" class="frame" style="display:block;aspect-ratio:3/2" aria-label="' + esc(o.title) + '"><img src="assets/images/' + esc(o.image) + '" alt="' + esc((TEXT[o.slug] || {}).alt || o.title) + '" loading="lazy" width="1400" height="933" style="width:100%;height:100%;object-fit:cover">' + (ended ? '<span class="tag" style="color:#6E6663">Завершена</span>' : saving) + '</a>' +
      '<div class="body-pad" style="padding:28px;display:flex;flex-direction:column;gap:14px;flex:1">' +
      '<span style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 12px;font:600 14px/1.3 \'Manrope\',sans-serif;color:#6E6663"><span>' + (ended ? 'Завершилась ' + esc(VL.fmt.date(o.validUntil)) : esc(until(o))) + '</span>' +
      (ended ? '' : '<span class="cd" data-cd="' + esc(o.slug) + '"><span class="dot" aria-hidden="true"></span><span class="cdt">' + esc(cdText(o)) + '</span></span>') + '</span>' +
      '<a href="' + esc(href) + '" class="disp nm" style="font-size:30px;font-weight:500;line-height:1.1;text-decoration:none;transition:color .2s">' + esc(o.title) + '</a>' +
      '<p class="body" style="font-size:16px">' + esc(short(o)) + '</p>' +
      '<div style="display:flex;flex-direction:column;gap:16px;margin-top:auto;padding-top:14px;border-top:1px solid #E5DFDB">' +
      '<div class="oacts">' + price + '<a href="' + esc(href) + '" class="alink" style="font-size:15px">Подробнее ' + ARROW + '</a></div>' +
      (ended ? '' : '<a href="' + esc(book(o)) + '" class="btn btn-wine btn-sm" style="align-self:flex-start">Записаться по акции</a>') +
      '</div></div></article>';
  }

  VL.ready(function () {
    var root = document.getElementById('of-root');
    if (!root) return;
    var offers = VL.catalog.offers;
    var active = offers.filter(function (o) { return !isEnded(o); });
    var ended = offers.filter(isEnded);
    var hero = active.find(function (o) { return !o.services && o.discount; });
    var rest = active.filter(function (o) { return o !== hero; });

    var lead = document.getElementById('of-lead');
    if (lead) lead.textContent = (active.length ? (COUNT[active.length - 1] || active.length + ' предложений') + ' с прозрачными условиями. ' : 'Сейчас действующих акций нет — следите за обновлениями. ') + 'Скидка считается автоматически при записи — в итоге вы увидите цену до и после неё.';

    var h = '';
    if (hero) {
      var cats = (hero.appliesTo || []).map(function (c) { return CAT_LABEL[c] || c; });
      h += '<section style="background:#451D2A;color:#FFFFFF"><div class="wrap" style="padding-top:88px;padding-bottom:88px;display:flex;flex-wrap:wrap;gap:48px clamp(48px,6vw,96px);align-items:center">' +
        '<div style="flex:1 1 440px;min-width:0;display:flex;flex-direction:column;gap:22px">' +
        '<p style="margin:0;font:700 13px/1.3 \'Manrope\',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#DCC6CB">Главное предложение · до ' + esc(VL.fmt.date(hero.validUntil)) + '</p>' +
        '<h2 class="disp" style="margin:0;font-weight:500;font-size:clamp(36px,4vw,58px);line-height:1.02">' + esc(hero.title) + '</h2>' +
        '<p class="disp" style="margin:0;font-weight:500;font-size:clamp(76px,9vw,136px);line-height:.85;letter-spacing:-.04em;color:#DCC6CB">−' + esc(hero.discount) + '</p>' +
        '<ul style="margin:0;padding-left:20px;font:400 17px/1.7 \'Manrope\',sans-serif;color:#EADDE0"><li>Для гостей, которые записываются впервые</li><li>Действует на ' + esc(cats.slice(0, -1).join(', ') + (cats.length > 1 ? ' и ' : '') + cats[cats.length - 1]) + '</li><li>Не суммируется с другими акциями</li></ul>' +
        '<span class="hero-cd" data-cd="' + esc(hero.slug) + '"><span class="dot" aria-hidden="true"></span><span class="cdt">' + esc(cdText(hero)) + '</span></span>' +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:16px 28px"><a href="' + esc(book(hero)) + '" class="btn btn-white">Записаться со скидкой</a>' +
        '<a href="' + esc(VL.url.offer(hero.slug)) + '" class="alink" style="color:#FFFFFF">Подробнее об условиях ' + ARROW + '</a></div>' +
        '<p style="margin:0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#C9BEBA">Отметьте «Первый визит» на шаге контактов — скидка пересчитается в итоге.</p></div>' +
        '<img src="assets/images/' + esc(hero.image) + '" alt="' + esc(TEXT[hero.slug] ? TEXT[hero.slug].alt : hero.title) + '" loading="lazy" width="1120" height="1400" style="flex:0 1 440px;min-width:0;width:100%;aspect-ratio:4/5;max-height:560px;object-fit:cover"></div></section>';
    }
    h += '<section class="wrap" style="padding-top:104px;padding-bottom:' + (ended.length ? '64px' : '104px') + '"><h2 class="h2" style="margin-bottom:40px">' + (hero ? 'Ещё предложения' : 'Действующие акции') + '</h2>';
    h += rest.length ? '<div class="ogrid" data-stagger>' + rest.map(card).join('') + '</div>'
      : '<p class="lead">Новые комплексы появятся совсем скоро. А пока можно записаться на любую услугу по прайсу.</p>';
    h += '<p style="margin:32px 0 0;font:500 15px/1.6 \'Manrope\',sans-serif;color:#6E6663;max-width:760px">Акции не суммируются между собой. Если к записи подходит несколько предложений, система применит самое выгодное. Подробнее — в <a href="booking-policy.html">условиях записи</a>.</p></section>';
    if (ended.length) {
      h += '<section class="wrap" style="padding-bottom:104px"><h2 class="h3" style="margin:0 0 24px;font-family:\'Playfair Display\',Georgia,serif;font-weight:500;font-size:clamp(26px,2.4vw,34px)">Завершённые акции</h2><div class="ogrid">' + ended.map(card).join('') + '</div></section>';
    }
    root.innerHTML = h;

    // живой таймер
    var els = VL.$$('[data-cd]', root);
    function tick() {
      els.forEach(function (el) {
        var o = VL.catalog.offer(el.dataset.cd);
        var t = el.querySelector('.cdt');
        if (o && t) t.textContent = cdText(o);
      });
    }
    if (els.length) setInterval(tick, 1000);
  });
})();
