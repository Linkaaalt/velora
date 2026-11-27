/* VELORA — страница услуги: service.html?c=<cat>&s=<slug>[&v=<variant>] */
(function () {
  'use strict';
  var C = VL.catalog, F = VL.fmt, esc = VL.esc, $ = VL.$, $$ = VL.$$;
  var ARR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARR_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>';
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Тексты-описания по направлениям (общий шаблон) */
  var T = {
    hair: {
      lead: 'Мастер учитывает текстуру волос и то, сколько времени вы готовы уделять укладке. Мытьё и уход по типу волос входят в стоимость.',
      how: [['Консультация', 'Обсуждаем задачу, длину и привычную укладку. 10 минут, без спешки.'], ['Мытьё и уход', 'Шампунь и маска по типу волос, лёгкий массаж головы.'], ['Работа мастера', 'Выполняем услугу с учётом текстуры и формы — аккуратно и ровно так, как договорились.'], ['Финиш и советы', 'Показываем, как повторить результат дома за 5–10 минут, и подбираем уход.']],
      for: ['Хотите освежить образ без радикальных перемен', 'Нужна укладка или причёска под событие', 'Волосам не хватает блеска и плотности', 'Важно, чтобы результат легко повторялся дома'],
      prep: ['Приходите с привычной укладкой — так мастеру проще понять, как вы носите волосы', 'Возьмите фото-референсы, если они есть', 'Обновлять форму стрижки — раз в 6–10 недель', 'Средства для дома мастер подберёт под тип волос']
    },
    color: {
      lead: 'Перед работой — консультация и, если нужно, тест пряди. Оттенок подбираем при дневном свете, итоговая цена известна до начала.',
      how: [['Диагностика', 'Оцениваем состояние волос, историю окрашиваний и желаемый результат.'], ['Подбор оттенка', 'Составляем формулу под ваш тон кожи и исходный цвет, при необходимости делаем тест пряди.'], ['Окрашивание', 'Наносим цвет по выбранной технике, контролируем время выдержки.'], ['Уход и укладка', 'Закрепляем цвет уходом, делаем лёгкую укладку и рассказываем, как сохранить оттенок.']],
      for: ['Хотите освежить или углубить натуральный цвет', 'Нужно закрасить седину или отросшие корни', 'Мечтаете о мягких переходах и бликах — AirTouch, balayage, мелирование', 'Нужно исправить неудачное домашнее окрашивание'],
      prep: ['Приходите с волосами, вымытыми накануне, без стайлинга', 'О недавнем домашнем окрашивании напишите в комментарии к записи', 'Первые 2–3 дня после визита лучше не мыть голову', 'Шампунь для окрашенных волос сохранит оттенок дольше']
    },
    nails: {
      lead: 'Инструменты проходят полный цикл стерилизации, крафт-пакет вскрываем при вас. Покрытие держится 3–4 недели.',
      how: [['Подготовка', 'Дезинфекция рук, снятие старого покрытия, если оно есть.'], ['Обработка', 'Форма, кутикула и боковые валики — аппаратом и ножницами.'], ['Покрытие или уход', 'Выравнивание, цвет или дизайн — по договорённости; без покрытия — полировка и масло.'], ['Финиш', 'Масло для кутикулы и советы по уходу до следующего визита.']],
      for: ['Нужен аккуратный базовый уход', 'Хотите стойкое покрытие на 3–4 недели', 'Ногти слоятся и требуют укрепления', 'Любите спокойный дизайн: френч, нюд, тонкие линии'],
      prep: ['Если на ногтях покрытие другого салона — добавьте при записи «Снятие покрытия»', 'Не распаривайте руки и стопы перед визитом', 'Используйте масло для кутикулы ежедневно', 'Обновлять покрытие — раз в 3–4 недели']
    },
    brows: {
      lead: 'Мастер подбирает форму по пропорциям лица и согласует её с вами до работы. Без эффекта «нарисованных» бровей.',
      how: [['Консультация', 'Смотрим на естественную форму и обсуждаем желаемый результат.'], ['Эскиз', 'Размечаем форму по пропорциям лица и согласовываем её с вами.'], ['Процедура', 'Коррекция, окрашивание, ламинирование или укладка — бережными составами.'], ['Уход', 'Наносим питательное масло и рассказываем, как ухаживать первые дни.']],
      for: ['Хотите ухоженные брови без ежедневного макияжа', 'Нужна новая форма или коррекция после отращивания', 'Мечтаете об открытом взгляде без наращивания', 'Готовитесь к событию или фотосессии'],
      prep: ['Не выщипывайте брови за 2–3 недели до архитектуры', 'Приходите без макияжа глаз и бровей — или снимем его в салоне', 'Первые 24 часа после ламинирования не мочите и не трите волоски', 'Обновлять форму — раз в 4–6 недель']
    },
    makeup: {
      lead: 'Образ под событие, свет и ваш стиль. Работаем профессиональной косметикой, которая держится весь день.',
      how: [['Разговор', 'Обсуждаем событие, образ, освещение и ваши пожелания.'], ['Подготовка кожи', 'Очищение, увлажнение и база под макияж по типу кожи.'], ['Макияж', 'Тон, скульптурирование, глаза и губы — стойкими средствами.'], ['Финиш', 'Фиксация, проверка при разном свете и советы, как освежить образ в течение дня.']],
      for: ['Важное событие: свадьба, выпускной, юбилей', 'Фото- или видеосъёмка', 'Деловая встреча, когда хочется выглядеть свежо', 'Хочется попробовать новый образ с профессионалом'],
      prep: ['Приходите с чистой кожей, без макияжа', 'Возьмите фото-референсы и, если можно, фото наряда', 'Для свадебного образа советуем пробный макияж заранее', 'Об аллергии напишите в комментарии к записи']
    },
    face: {
      lead: 'Косметический уход по типу кожи и сезону. Без аппаратных и инъекционных процедур — только руки мастера и профессиональные средства.',
      how: [['Диагностика кожи', 'Определяем тип и состояние кожи, подбираем средства.'], ['Очищение', 'Мягкое очищение и тонизирование, при необходимости — пилинг.'], ['Уход', 'Маска, сыворотка и массаж — по программе процедуры.'], ['Финиш', 'Финальный крем, SPF и рекомендации для домашнего ухода.']],
      for: ['Кожа выглядит уставшей и тусклой', 'Нужно увлажнение в отопительный сезон', 'Хочется расслабиться и отдохнуть', 'Готовитесь к событию и хотите свежий цвет лица'],
      prep: ['Приходите без макияжа — или снимем его в салоне', 'За 3 дня до ухода не используйте агрессивные пилинги', 'После процедуры не планируйте сауну и активный спорт в тот же день', 'Для заметного результата — курс из 4–6 процедур раз в 1–2 недели']
    },
    spa: {
      lead: 'Тёплый кабинет, мягкий свет и чай после процедуры. Время, когда можно ничего не решать.',
      how: [['Встреча', 'Уточняем самочувствие, пожелания и противопоказания.'], ['Подготовка', 'Тёплый кабинет, мягкий свет, аромат по вашему выбору.'], ['Процедура', 'Массаж, пилинг или уход по программе ритуала.'], ['Отдых', 'Время прийти в себя и чай в зоне отдыха — без спешки.']],
      for: ['Накопилась усталость и напряжение', 'Хочется подарить себе спокойный вечер', 'Нужно позаботиться о коже рук, стоп или тела', 'Ищете подарок — подойдёт сертификат на SPA-ритуал'],
      prep: ['Не ешьте плотно за час до массажа', 'Приходите за 10 минут, чтобы спокойно переодеться', 'После процедуры пейте больше воды', 'О противопоказаниях и беременности напишите в комментарии к записи']
    }
  };
  /* Индивидуальные тексты (пример из макета) */
  var OVERRIDE = {
    'hair/zhenskaya-strizhka': {
      lead: 'Форма, которая держится между визитами и легко укладывается дома. В стоимость входят консультация, мытьё, уход по типу волос и лёгкая укладка.',
      cta: 'Записаться на стрижку',
      how: [['Консультация', 'Обсуждаем форму, длину и то, как вы обычно укладываете волосы. 10 минут, без спешки.'], ['Мытьё и уход', 'Шампунь и маска по типу волос, лёгкий массаж головы.'], ['Стрижка', 'Работаем по сухим или влажным волосам — в зависимости от текстуры и формы.'], ['Укладка и советы', 'Показываем, как повторить укладку дома за 5–10 минут, и подбираем уход.']],
      for: ['Хотите освежить форму, не теряя длину', 'Отращиваете стрижку и нужна аккуратная переходная форма', 'Планируете смену образа — от каре до слоёв и чёлки', 'Нужна стрижка под окрашивание, которое запланировано позже'],
      prep: ['Приходите с привычной укладкой — так мастеру проще понять, как вы носите волосы', 'Возьмите фото-референсы, если они есть', 'Обновлять форму — раз в 6–10 недель, чёлку — раз в 3–4 недели', 'Средства для укладки мастер подберёт под тип волос']
    }
  };
  var LEGEND = { hair: 'Длина волос', color: 'Длина волос', spa: 'Длительность' };
  var VAR_LABEL = { 'Короткие': 'Короткие волосы', 'Средние': 'Средняя длина', 'Длинные': 'Длинные волосы', '60 мин': '60 минут', '90 мин': '90 минут' };
  var COMPLEMENT = {
    hair: ['hair/ukladka', 'hair/vosstanavlivayuschiy-uhod', 'color/tonirovanie', 'hair/strizhka-chelki'],
    color: ['hair/zhenskaya-strizhka', 'hair/vosstanavlivayuschiy-uhod', 'hair/ukladka'],
    nails: ['nails/ukreplenie-nogtey', 'nails/dizayn', 'spa/uhod-za-rukami', 'nails/pedikyur-s-pokrytiem'],
    brows: ['brows/okrashivanie-resnits', 'brows/laminirovanie-resnits', 'makeup/ekspress-makiyazh'],
    makeup: ['brows/korrektsiya-brovey', 'hair/vechernyaya-ukladka', 'face/ekspress-uhod'],
    face: ['face/rasslablyayuschiy-massazh-litsa', 'spa/uhod-za-rukami', 'brows/korrektsiya-brovey'],
    spa: ['face/ekspress-uhod', 'spa/uhod-za-stopami', 'nails/pedikyur']
  };
  var SPACE = [
    { image: 'int-05-treatment-room.webp', title: 'Кабинет ухода', alt: 'Кабинет ухода: кушетка, льняной текстиль и тёплый свет' },
    { image: 'int-06-waiting-lounge.webp', title: 'Зона отдыха', alt: 'Зона отдыха VELORA с креслами и чаем' },
    { image: 'int-02-reception.webp', title: 'Ресепшен', alt: 'Ресепшен VELORA' },
    { image: 'int-04-nail-room.webp', title: 'Светлый зал', alt: 'Светлый зал VELORA' }
  ];

  function fmtDur(m) { return m < 100 ? m + ' мин' : F.dur(m); }
  function plural(n, a, b, c) { return n + ' ' + F.plural(n, a, b, c); }
  function freeLabel(slot) {
    if (!slot) return null;
    var t = VL.date.today();
    var d = slot.date === t ? 'Сегодня' : slot.date === VL.date.add(t, 1) ? 'Завтра' : F.Day(slot.date);
    return d + ', ' + F.hm(slot.t);
  }
  function rowHtml(s) {
    return '<a href="' + VL.url.service(s.cat, s.id) + '" class="row" aria-label="' + esc(s.name + ', ' + s.priceLabel + ', ' + s.durationLabel) + '">' +
      '<span style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="disp nm" style="font-size:23px;font-weight:500;line-height:1.25;transition:color .2s">' + esc(s.name) + '</span>' +
      '<span style="font:400 14px/1.4 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.catName) + ' · ' + esc(s.description) + '</span><span class="dur-m">' + esc(s.durationLabel) + '</span></span>' +
      '<span class="dur" style="font:500 15px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.durationLabel) + '</span>' +
      '<span style="font:700 18px/1.3 \'Manrope\',sans-serif;text-align:right;white-space:nowrap">' + esc(s.priceLabel) + '</span>' +
      '<span class="go" aria-hidden="true">' + ARR + '</span></a>';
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
      var p = list[i], master = C.master(p.master);
      img.classList.add('ld');
      img.onload = function () { img.classList.remove('ld'); };
      img.src = 'assets/images/' + p.image;
      img.alt = p.title + (p.masterName ? ', мастер ' + p.masterName : '');
      el.querySelector('.lb-cap b').textContent = p.title;
      el.querySelector('.lb-cap span').textContent = [p.masterName, p.service].filter(Boolean).join(' · ');
      el.querySelector('.lb-pos').textContent = (i + 1) + ' / ' + list.length;
      el.querySelector('.lb-acts').innerHTML = (master ? '<a href="' + VL.url.master(master.slug) + '">Мастер: ' + esc(master.name) + '</a>' : '') + '<a href="portfolio.html?c=' + esc(p.category) + '">Портфолио направления</a>';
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
  function render(cat, s, v0) {
    var key = cat.id + '/' + s.id;
    var tx = Object.assign({}, T[cat.id] || T.hair, OVERRIDE[key] || {});
    var hasVar = s.variants.length > 1;
    var cur = hasVar ? (s.variants.find(function (v) { return v.id === v0; }) || s.variants[Math.min(1, s.variants.length - 1)]) : s.variants[0];

    var pf = VL.data.portfolio || [];
    var bySvc = pf.filter(function (p) { return p.category === cat.id && p.service === s.name; });
    var byCat = pf.filter(function (p) { return p.category === cat.id && bySvc.indexOf(p) === -1; });
    var works = bySvc.concat(byCat).slice(0, 4);
    var gal = works.slice(0, 3).map(function (p) { return { src: 'assets/images/' + p.image, alt: p.title + ', мастер ' + p.masterName }; });
    if (gal.length < 3) gal.unshift({ src: 'assets/images/' + cat.image, alt: cat.name + ' в VELORA' });
    SPACE.forEach(function (x) { if (gal.length < 3) gal.push({ src: 'assets/images/' + x.image, alt: x.alt }); });

    var crumbs = '<nav aria-label="Хлебные крошки" class="crumbs"><a href="index.html">Главная</a><span aria-hidden="true">/</span><a href="services.html">Услуги</a><span aria-hidden="true">/</span><a href="' + VL.url.category(cat.id) + '">' + esc(cat.name) + '</a><span aria-hidden="true">/</span><span aria-current="page" style="color:#211D1C">' + esc(s.name) + '</span></nav>';
    var gallery = '<div class="svc-gal" style="flex:1.15 1 520px;min-width:0;display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      '<img src="' + esc(gal[0].src) + '" alt="' + esc(gal[0].alt) + '" fetchpriority="high" style="grid-column:1/-1;width:100%;aspect-ratio:4/5;object-fit:cover">' +
      gal.slice(1, 3).map(function (g) { return '<img src="' + esc(g.src) + '" alt="' + esc(g.alt) + '" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover">'; }).join('') + '</div>';

    var vars = hasVar ? '<fieldset style="border:0;margin:0;padding:0;display:flex;flex-direction:column;gap:8px"><legend class="flab" style="padding:0;margin-bottom:10px">' + esc(LEGEND[cat.id] || 'Вариант') + '</legend>' +
      s.variants.map(function (v) {
        var on = v.id === cur.id;
        return '<button type="button" class="var' + (on ? ' on' : '') + '" data-v="' + esc(v.id) + '" aria-pressed="' + on + '"><span style="display:flex;gap:14px;align-items:center"><span class="dot" aria-hidden="true"></span>' + esc(VAR_LABEL[v.label] || v.label) + '</span><span style="font-weight:700;white-space:nowrap">' + F.money(v.price) + '</span></button>';
      }).join('') + '</fieldset>' : '';

    var priceTxt = hasVar ? F.money(cur.price) : s.priceLabel;
    var durTxt = 'Длительность: ' + (hasVar ? fmtDur(cur.dur) : s.durationLabel);
    var info = '<div class="svc-info" style="flex:1 1 420px;min-width:0;position:sticky;top:110px;display:flex;flex-direction:column;gap:26px">' +
      '<p class="kicker"><a href="' + VL.url.category(cat.id) + '" style="color:inherit;text-decoration:none">' + esc(cat.name) + '</a></p>' +
      '<h1 class="h1" style="font-size:clamp(42px,5vw,76px)">' + esc(s.name) + '</h1>' +
      '<p class="lead">' + (OVERRIDE[key] ? '' : esc(s.description) + '. ') + esc(tx.lead) + '</p>' + vars +
      '<div class="price-box" style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px 16px;border-top:1px solid #E5DFDB;padding-top:20px">' +
      '<span id="svc-dur" style="font:500 16px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(durTxt) + '</span>' +
      '<span class="disp price-roll" aria-live="polite" style="font-size:44px;font-weight:500"><span id="svc-price">' + esc(priceTxt) + '</span></span></div>' +
      '<a href="#" id="svc-book" class="btn btn-wine" style="width:100%">' + esc(tx.cta || 'Записаться на услугу') + '</a>' +
      '<p style="margin:0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">Цена фиксируется при записи. Без предоплаты — оплата после визита.' + (s.from && !hasVar ? ' Итоговая стоимость зависит от объёма работы — мастер согласует её до начала.' : '') + '</p></div>';

    var hero = '<section class="wrap" style="padding-top:32px;padding-bottom:104px">' + crumbs + '<div class="svc-hero" style="display:flex;flex-wrap:wrap;gap:48px clamp(40px,5vw,88px);align-items:flex-start;padding-top:40px">' + gallery + info + '</div></section>';

    var how = '<section aria-labelledby="how-t" style="background:#FFFFFF"><div class="wrap sec" style="padding-top:104px;padding-bottom:104px"><h2 id="how-t" class="h2" style="margin-bottom:40px">Как проходит</h2>' +
      '<ol data-stagger style="list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:0 32px">' + tx.how.map(function (h, k) {
        return '<li style="display:flex;flex-direction:column;gap:10px;padding:28px 0;border-top:1.5px solid #211D1C"><span class="disp" style="font-size:44px;line-height:1;color:#852D45" aria-hidden="true">0' + (k + 1) + '</span><span style="font:700 18px/1.3 \'Manrope\',sans-serif">' + esc(h[0]) + '</span><span class="body" style="font-size:16px">' + esc(h[1]) + '</span></li>';
      }).join('') + '</ol></div></section>';

    var ul = function (a) { return '<ul class="body" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px">' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; };
    var forWho = '<section class="wrap sec" style="padding-top:104px;padding-bottom:104px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:56px">' +
      '<div style="display:flex;flex-direction:column;gap:18px"><h2 class="h3" style="font-size:34px">Кому подходит</h2>' + ul(tx.for) + '</div>' +
      '<div style="display:flex;flex-direction:column;gap:18px"><h2 class="h3" style="font-size:34px">Подготовка и уход после</h2>' + ul(tx.prep) + '</div></section>';

    var it = C.bookItem(C.bookId(cat.id, s.id, cur.id));
    var masters = s.masters.map(C.master).filter(Boolean).map(function (m) { return { m: m, f: VL.schedule.firstFree(m.id, null, it ? it.dur : 60) }; })
      .sort(function (a, b) { if (!a.f) return 1; if (!b.f) return -1; return (a.f.date + F.hm(a.f.t)) < (b.f.date + F.hm(b.f.t)) ? -1 : 1; });
    var mList = '<div style="flex:1 1 420px;min-width:0"><h2 class="h2" style="margin-bottom:24px">' + (masters.length > 1 ? 'Мастера' : 'Мастер') + '</h2><div style="border-top:1.5px solid #211D1C">' + masters.map(function (x) {
      var f = freeLabel(x.f);
      return '<a href="' + VL.url.master(x.m.slug) + '" class="mrow" style="display:flex;gap:18px;align-items:center;padding:16px 0;border-bottom:1px solid #E5DFDB;text-decoration:none;color:#211D1C">' +
        '<img src="' + esc(x.m.image) + '" alt="" loading="lazy" style="width:72px;height:88px;flex:none;object-fit:cover">' +
        '<span style="display:flex;flex-direction:column;gap:4px;flex:1;min-width:0"><span class="disp mnm" style="font-size:24px;font-weight:500;transition:color .2s">' + esc(x.m.name) + '</span><span style="font:500 15px/1.4 \'Manrope\',sans-serif;color:#6E6663">' + esc(x.m.role) + ' · ' + plural(x.m.experienceYears, 'год', 'года', 'лет') + '</span></span>' +
        '<span class="free' + (f ? '' : ' none') + '" style="text-align:right;flex:none"><span style="display:block;font:500 12px/1.3 \'Manrope\',sans-serif;color:#6E6663">Ближайшее</span>' + (f ? esc(f) : 'нет окон') + '</span></a>';
    }).join('') + '</div><p style="margin:16px 0 0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">Не важно, к кому? При записи выберите «Любой свободный» — система назначит мастера на удобное время.</p></div>';

    var wBlock;
    if (works.length) {
      wBlock = '<div style="flex:1.3 1 520px;min-width:0"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px 16px;margin-bottom:24px"><h2 class="h2">Работы</h2><a href="portfolio.html?c=' + cat.id + '" class="alink">Все ' + ARR + '</a></div>' +
        '<div data-stagger style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 16px">' + works.map(function (p, k) {
          return '<button type="button" class="wk" data-w="' + k + '" aria-label="Открыть работу: ' + esc(p.title) + ', мастер ' + esc(p.masterName) + '"><span class="frame" style="aspect-ratio:1/1;display:block"><img src="assets/images/' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></span>' +
            '<span class="wt" style="font:600 15px/1.4 \'Manrope\',sans-serif;transition:color .2s">' + esc(p.title) + ' · <span class="muted">' + esc(p.masterName) + '</span></span></button>';
        }).join('') + '</div></div>';
    } else {
      wBlock = '<div style="flex:1.3 1 520px;min-width:0"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px 16px;margin-bottom:24px"><h2 class="h2">Пространство</h2><a href="about.html" class="alink">О салоне ' + ARR + '</a></div>' +
        '<div data-stagger style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 16px">' + SPACE.map(function (p) {
          return '<figure style="margin:0;display:flex;flex-direction:column;gap:14px"><span style="aspect-ratio:1/1;display:block;overflow:hidden"><img src="assets/images/' + p.image + '" alt="' + esc(p.alt) + '" loading="lazy" style="width:100%;height:100%;object-fit:cover;display:block"></span><figcaption style="font:600 15px/1.4 \'Manrope\',sans-serif">' + esc(p.title) + '</figcaption></figure>';
        }).join('') + '</div></div>';
    }
    var team = '<section style="background:#F0ECE7"><div class="wrap sec" style="padding-top:104px;padding-bottom:104px;display:flex;flex-wrap:wrap;gap:48px clamp(48px,6vw,96px)">' + mList + wBlock + '</div></section>';

    var comp = (COMPLEMENT[cat.id] || []).map(function (k) { var p = k.split('/'); return C.service(p[0], p[1]); })
      .filter(function (x) { return x && !(x.cat === s.cat && x.id === s.id); }).slice(0, 3);
    var same = cat.services.filter(function (x) { return x.id !== s.id && comp.indexOf(x) === -1; });
    var more = '<section class="wrap sec" style="padding-top:104px;padding-bottom:56px;display:flex;flex-wrap:wrap;gap:40px clamp(48px,7vw,120px)"><h2 class="h2" style="flex:0 1 320px">Дополнить визит</h2>' +
      '<div data-stagger style="flex:1 1 600px;min-width:0;border-top:1.5px solid #211D1C">' + comp.map(rowHtml).join('') + '</div></section>' +
      (same.length ? '<section class="wrap sec" style="padding-top:56px;padding-bottom:120px;display:flex;flex-wrap:wrap;gap:40px clamp(48px,7vw,120px)"><div style="flex:0 1 320px;display:flex;flex-direction:column;gap:16px"><h2 class="h3" style="font-size:34px">Ещё в направлении «' + esc(cat.name) + '»</h2><a href="' + VL.url.category(cat.id) + '" class="alink">Страница направления ' + ARR + '</a></div>' +
        '<div style="flex:1 1 600px;min-width:0;border-top:1.5px solid #211D1C">' + same.slice(0, 5).map(rowHtml).join('') + '</div></section>' : '');

    var root = $('#page-root');
    root.innerHTML = hero + how + forWho + team + more;

    /* ---- поведение ---- */
    var bookA = $('#svc-book'), priceEl = $('#svc-price'), durEl = $('#svc-dur');
    function setBook() {
      bookA.href = VL.url.booking({ items: [C.bookId(cat.id, s.id, cur.id)] });
      bookA.setAttribute('aria-label', (tx.cta || 'Записаться на услугу') + ': ' + s.name + (hasVar ? ', ' + (VAR_LABEL[cur.label] || cur.label).toLowerCase() : '') + ', ' + (hasVar ? F.money(cur.price) : s.priceLabel));
    }
    function rollTo(text) {
      if (priceEl.textContent === text) return;
      if (reduced) { priceEl.textContent = text; return; }
      priceEl.classList.remove('in');
      priceEl.classList.add('out');
      setTimeout(function () {
        priceEl.textContent = text;
        priceEl.classList.remove('out');
        priceEl.classList.add('pre');
        void priceEl.offsetWidth;
        priceEl.classList.remove('pre');
      }, 160);
    }
    setBook();
    root.addEventListener('click', function (e) {
      var vb = e.target.closest('[data-v]');
      if (vb) {
        var nv = s.variants.find(function (v) { return v.id === vb.dataset.v; });
        if (!nv || nv === cur) return;
        cur = nv;
        $$('.var', root).forEach(function (b) { var on = b.dataset.v === cur.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        rollTo(F.money(cur.price));
        durEl.textContent = 'Длительность: ' + fmtDur(cur.dur);
        setBook();
        try { var u = new URL(location.href); u.searchParams.set('v', cur.id); history.replaceState(null, '', u.pathname + u.search); } catch (err) { /* noop */ }
        return;
      }
      var w = e.target.closest('[data-w]');
      if (w) lightbox(works, +w.dataset.w);
    });
  }

  VL.ready(function () {
    var c = VL.qs('c'), sl = VL.qs('s');
    if (!c && !sl) { c = 'hair'; sl = 'zhenskaya-strizhka'; }
    var cat = C.category(c), s = cat && C.service(c, sl);
    if (!s) { location.replace(VL.url.notFound()); return; }
    document.title = s.name + ' — ' + cat.name + ' | VELORA';
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute('content', s.name + ': ' + s.description + '. ' + s.priceLabel + ', ' + s.durationLabel + '.');
    render(cat, s, VL.qs('v'));
  });
})();
