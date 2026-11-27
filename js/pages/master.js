/* VELORA — профиль мастера: master.html?m=<slug> (по умолчанию alexandra-mironova). */
(function () {
  'use strict';
  var VL = window.VL, esc = VL.esc, D = window.VELORA_DATA;

  /* ------------------------------------------------------------ контент
     В data.js у мастеров только базовые поля — тексты профиля живут здесь. */
  var CONTENT = {
    am: {
      gen: 'Александры', dat: 'Александре', kicker: 'Арт-директор · стилист-колорист', strength: 'Сложный цвет',
      hero: 'master-alexandra-mironova-hero.webp', heroAlt: 'Портрет: Александра Миронова в салоне у зеркала', heroW: 1120,
      quote: 'Цвет должен жить с вами, а не требовать визита каждые три недели.',
      bio: [
        'Александра пришла в профессию через фотографию — и до сих пор смотрит на волосы как на свет: где он ложится, где уходит в тень. Она ведёт обучение команды VELORA по окрашиванию и отвечает за единый стандарт цвета в салоне.',
        'Любит работы, которые хорошо отрастают: мягкие переходы, тёплые нюансы, точный тон у лица. Перед сложным окрашиванием всегда проводит консультацию и честно говорит, сколько визитов понадобится.'
      ],
      focus: ['AirTouch и Balayage', 'Коррекция цвета', 'Седина и мягкий блонд', 'Стрижки под отращивание'],
      edu: [
        ['2014', 'Колледж индустрии красоты, специальность «Парикмахерское искусство»'],
        ['2017', 'Авторский курс «Архитектура цвета»: колористика и нейтрализация'],
        ['2020', 'Сертификат преподавателя по технике AirTouch'],
        ['2024', 'Интенсив по коррекции цвета и выходу из тёмных оттенков']
      ],
      reviews: [
        { r: 5, text: 'Выходила из чёрного в светлый за два визита — Александра сразу честно это сказала. Результат мягкий, без рыжины.', name: 'Евгения М.', svc: 'Сложное окрашивание', date: 'октябрь 2026' },
        { r: 5, text: 'Отрастает красиво: через два месяца никто не понял, что я давно не была в салоне.', name: 'Полина Р.', svc: 'AirTouch', date: 'сентябрь 2026' },
        { r: 4, text: 'Цвет идеальный. Процедура заняла дольше, чем я планировала, хотя время было указано при записи.', name: 'Анастасия Т.', svc: 'Balayage', date: 'август 2026' }
      ]
    },
    vo: {
      gen: 'Виктории', dat: 'Виктории', kicker: 'Стилист-колорист', strength: 'AirTouch',
      quote: 'Хороший блонд — это когда хочется трогать волосы, а не прятать их под шапку.',
      bio: [
        'Виктория восемь лет работает с осветлением и знает, как сохранить волосам блеск даже после нескольких тонов вверх. В VELORA она отвечает за направление AirTouch и мягких растяжек цвета.',
        'Между окрашиваниями предлагает тонирование вместо полного обновления — так цвет остаётся свежим, а волосы меньше устают. К каждому визиту подбирает домашний уход и объясняет, как продлить результат.',
        'По выходным собирает голливудские локоны для торжеств и терпеливо стрижёт самых маленьких гостей.'
      ],
      focus: ['AirTouch и мягкий блонд', 'Тонирование без желтизны', 'Голливудские локоны', 'Детские стрижки'],
      edu: [
        ['2018', 'Курс техник растяжки цвета и AirTouch'],
        ['2020', 'Повышение квалификации: холодные оттенки блонда'],
        ['2023', 'Мастер-класс по вечерним укладкам и локонам'],
        ['2025', 'Семинар по восстановлению волос после осветления']
      ],
      reviews: [
        { r: 5, text: 'Впервые блонд без желтизны через месяц. Виктория расписала уход по дням — работает.', name: 'Ксения Л.', svc: 'AirTouch', date: 'ноябрь 2026' },
        { r: 5, text: 'Пришла освежить цвет, ушла с идеальным холодным бежевым за час с небольшим.', name: 'Ирина В.', svc: 'Тонирование', date: 'октябрь 2026' },
        { r: 5, text: 'Локоны продержались всю свадьбу подруги и даже танцы. Спасибо за терпение и юмор!', name: 'Дарина К.', svc: 'Локоны', date: 'август 2026' }
      ]
    },
    ms: {
      gen: 'Марии', dat: 'Марии', kicker: 'Парикмахер-стилист', strength: 'Короткие стрижки',
      quote: 'Стрижка удалась, если утром на укладку уходит пять минут.',
      bio: [
        'Мария влюблена в чёткую форму: боб, каре, пикси и чёлка-шторка — её любимые задачи. Она смотрит, как волосы ложатся сами, и строит стрижку так, чтобы та держала форму без фена и средств.',
        'Половина её гостей — мужчины: Мария стрижёт быстро, аккуратно оформляет бороду и подсказывает, как поддерживать форму между визитами.',
        'Перед стрижкой всегда задаёт пару вопросов о том, сколько времени вы готовы тратить на укладку, — и честно отговаривает от форм, которые будут мешать.'
      ],
      focus: ['Боб и пикси', 'Мужские стрижки и борода', 'Чёлка-шторка', 'Укладка брашинг'],
      edu: [
        ['2020', 'Школа парикмахерского мастерства, базовый курс'],
        ['2021', 'Курс мужских стрижек и оформления бороды'],
        ['2023', 'Геометрические стрижки: боб, каре, пикси'],
        ['2025', 'Интенсив по стрижкам на сухие волосы']
      ],
      reviews: [
        { r: 5, text: 'Наконец-то каре, которое не надо укладывать. Помыла, высушила — и форма на месте.', name: 'Ольга Н.', svc: 'Женская стрижка', date: 'ноябрь 2026' },
        { r: 5, text: 'Хожу к Марии полгода: быстро, точно, без лишних разговоров. Борода — отдельное спасибо.', name: 'Алексей Д.', svc: 'Мужская стрижка', date: 'октябрь 2026' },
        { r: 4, text: 'Укладка отличная, но хотелось бы чуть больше объёма у корней. В следующий раз скажу заранее.', name: 'Марина С.', svc: 'Укладка', date: 'сентябрь 2026' }
      ]
    },
    ab: {
      gen: 'Анны', dat: 'Анне', kicker: 'Мастер ногтевого сервиса', strength: 'Укрепление',
      quote: 'Идеальный маникюр незаметен — пока вы не посмотрите на руки.',
      bio: [
        'Анна семь лет работает с натуральными ногтями и умеет вернуть форму даже самым тонким и ломким пластинам. Покрытие наносит под самую кутикулу, поэтому маникюр отрастает аккуратно и выглядит свежим до трёх недель.',
        'Любит нюдовые и молочные оттенки, но всегда держит под рукой палитру для смелых решений. Особенно внимательна к педикюру: работает аппаратно, бережно и без спешки.'
      ],
      focus: ['Покрытие под кутикулу', 'Укрепление тонких ногтей', 'Нюдовые оттенки', 'Аппаратный педикюр'],
      edu: [
        ['2019', 'Сертификат мастера маникюра и педикюра'],
        ['2020', 'Курс аппаратного маникюра'],
        ['2022', 'Укрепление и выравнивание ногтевой пластины'],
        ['2024', 'Курс по педикюру при проблемной коже стоп']
      ],
      reviews: [
        { r: 5, text: 'Покрытие держится три недели без единого скола. Ногти стали заметно крепче.', name: 'Светлана Г.', svc: 'Маникюр с покрытием', date: 'ноябрь 2026' },
        { r: 5, text: 'Аккуратнее педикюра у меня ещё не было. Анна всё объясняет и работает очень бережно.', name: 'Татьяна П.', svc: 'Педикюр с покрытием', date: 'октябрь 2026' },
        { r: 5, text: 'Пришла с ломкими ногтями после наращивания — через два визита их не узнать.', name: 'Юлия Ф.', svc: 'Укрепление ногтей', date: 'август 2026' }
      ]
    },
    el: {
      gen: 'Екатерины', dat: 'Екатерине', kicker: 'Мастер маникюра и педикюра', strength: 'Дизайн',
      quote: 'Дизайн — это одна точная линия, а не десять наклеек.',
      bio: [
        'Екатерина пришла в ногтевой сервис из графического дизайна и перенесла туда любовь к минимализму: тонкий френч, графичные линии, аккуратные акценты на одном-двух пальцах.',
        'Рисует от руки, без трафаретов, и всегда предлагает пару вариантов под ваш стиль и гардероб. Педикюр делает так же тщательно, как маникюр, — с покрытием, которое не скалывается в открытой обуви.'
      ],
      focus: ['Френч тонкой линией', 'Графичный дизайн', 'Минимализм', 'Педикюр с покрытием'],
      edu: [
        ['2021', 'Сертификат мастера маникюра и педикюра'],
        ['2022', 'Курс художественного дизайна ногтей'],
        ['2023', 'Мастер-класс «Френч и тонкие линии»'],
        ['2025', 'Повышение квалификации по комбинированному маникюру']
      ],
      reviews: [
        { r: 5, text: 'Френч такой тонкий и ровный, что подруги спрашивали, не накладные ли это ногти.', name: 'Алина Б.', svc: 'Маникюр с покрытием', date: 'ноябрь 2026' },
        { r: 5, text: 'Попросила «что-нибудь графичное» — получила маленький шедевр. Екатерина чувствует стиль.', name: 'Вера Ш.', svc: 'Дизайн', date: 'сентябрь 2026' },
        { r: 4, text: 'Педикюр отличный, немного задержались с началом, но Екатерина предупредила заранее.', name: 'Нина О.', svc: 'Педикюр с покрытием', date: 'июль 2026' }
      ]
    },
    sv: {
      gen: 'Софии', dat: 'Софии', kicker: 'Мастер бровей и ресниц', strength: 'Архитектура бровей',
      quote: 'Брови должны подчёркивать лицо, а не спорить с ним.',
      bio: [
        'София строит форму бровей по пропорциям лица, а не по моде сезона. Перед работой делает разметку и обсуждает её с вами — изменить можно всё, пока не взят пинцет.',
        'Мягко подбирает оттенок, чтобы брови выглядели естественно и при дневном свете, и на фото. Ламинирование ресниц делает с бережными составами — после процедуры можно сразу краситься и умываться на следующий день.'
      ],
      focus: ['Архитектура бровей', 'Долговременная укладка', 'Ламинирование ресниц', 'Подбор оттенка'],
      edu: [
        ['2020', 'Курс бровиста: коррекция и окрашивание'],
        ['2021', 'Архитектура бровей по пропорциям лица'],
        ['2022', 'Долговременная укладка бровей и ламинирование ресниц'],
        ['2025', 'Колористика для бровей: смешивание оттенков']
      ],
      reviews: [
        { r: 5, text: 'Впервые брови выглядят как мои, только лучше. София очень точно подобрала цвет.', name: 'Екатерина Ж.', svc: 'Архитектура бровей', date: 'ноябрь 2026' },
        { r: 5, text: 'Ламинирование держится уже шесть недель, ресницы как после туши. Хожу без макияжа.', name: 'Лилия А.', svc: 'Ламинирование ресниц', date: 'октябрь 2026' },
        { r: 5, text: 'Объяснила, как ухаживать за укладкой дома, — и всё держится, даже после бассейна.', name: 'Мария Е.', svc: 'Долговременная укладка бровей', date: 'сентябрь 2026' }
      ]
    },
    em: {
      gen: 'Елизаветы', dat: 'Елизавете', kicker: 'Визажист', strength: 'Свадебный макияж',
      quote: 'Макияж должен пережить и банкет, и объятия, и слёзы радости.',
      bio: [
        'Елизавета восемь лет работает с невестами, фотографами и гостями торжеств. Её макияж выглядит лёгким вживую и при этом держится весь день — на свету, в камере и в танце.',
        'Перед свадьбой проводит репетицию образа, подбирает оттенки к платью и свету площадки. Для съёмок работает с учётом объектива и света: никакого эффекта маски на фото.',
        'Если вы не любите яркий макияж, скажите об этом — Елизавета умеет сделать заметно красивее, оставаясь собой.'
      ],
      focus: ['Свадебный макияж', 'Вечерний образ', 'Макияж для съёмки', 'Репетиция образа'],
      edu: [
        ['2018', 'Школа визажа, профессиональный курс'],
        ['2019', 'Курс свадебного и вечернего макияжа'],
        ['2021', 'Макияж для фото- и видеосъёмки'],
        ['2024', 'Мастер-класс по стойкому макияжу для чувствительной кожи']
      ],
      reviews: [
        { r: 5, text: 'Макияж пережил двенадцать часов свадьбы, слёзы и дождь. На фото — именно я, только сияющая.', name: 'Анна К.', svc: 'Свадебный макияж', date: 'сентябрь 2026' },
        { r: 5, text: 'Пришла перед корпоративом без идей — Елизавета предложила образ, который мне правда идёт.', name: 'Регина Т.', svc: 'Вечерний макияж', date: 'ноябрь 2026' },
        { r: 5, text: 'Снимали каталог при сложном свете — ни одного пересвета на коже. Будем работать ещё.', name: 'Валерия М.', svc: 'Макияж для фотосессии', date: 'июнь 2026' }
      ]
    },
    dr: {
      gen: 'Дарьи', dat: 'Дарье', kicker: 'Эстетический и SPA-уход', strength: 'Уход за лицом',
      quote: 'Уход — это час, когда о вас заботятся, а не вы о ком-то.',
      bio: [
        'Дарья девять лет занимается эстетическим уходом и массажем. Перед процедурой изучает состояние кожи и подбирает программу под сезон, возраст и ваш ритм жизни — без агрессивных средств и лишних шагов.',
        'Её ритуалы любят за тишину и внимание к деталям: тёплые полотенца, мягкий свет, массаж без спешки. Многие гости приходят «просто выдохнуть» — и возвращаются уже за регулярным уходом.'
      ],
      focus: ['Уход по типу кожи', 'Массаж лица', 'SPA-ритуалы', 'Уход за руками и стопами'],
      edu: [
        ['2017', 'Медицинский колледж, специализация «Косметология»'],
        ['2019', 'Курс классического и скульптурного массажа лица'],
        ['2021', 'SPA-технологии и ритуалы для тела'],
        ['2025', 'Семинар по уходу за чувствительной кожей']
      ],
      reviews: [
        { r: 5, text: 'Лучший массаж лица в моей жизни. Отёки ушли, кожа сияет, а я впервые за месяц выспалась.', name: 'Елена Р.', svc: 'Расслабляющий массаж лица', date: 'ноябрь 2026' },
        { r: 5, text: 'Ритуал «Тишина» — два часа абсолютного покоя. Подарила маме сертификат, она в восторге.', name: 'Карина И.', svc: 'SPA-ритуал «Тишина»', date: 'октябрь 2026' },
        { r: 4, text: 'Уход отличный, кожа стала заметно ровнее. Хотелось бы чуть больше вариантов времени по вечерам.', name: 'Софья Н.', svc: 'Увлажняющий уход', date: 'сентябрь 2026' }
      ]
    }
  };

  var DIMS = { 'pf-06': [1400, 601], 'pf-07': [1400, 700], 'pf-25': [1400, 933] };
  var SQUARE = ['pf-02', 'pf-05', 'pf-08', 'pf-09', 'pf-10', 'pf-14', 'pf-19', 'pf-21', 'pf-24', 'pf-26'];
  function dims(id) { return DIMS[id] || (SQUARE.indexOf(id) !== -1 ? [1254, 1254] : (/^pf-(03|04|12|17|20|22|27|30)$/.test(id) ? [1050, 1400] : [1120, 1400])); }

  var WD_GEN = ['воскресенья', 'понедельника', 'вторника', 'среды', 'четверга', 'пятницы', 'субботы'];
  var WD_FULL = ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'];
  var WD_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
  var ARROW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
  var ARROW_L = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"></path></svg>';
  var CROSS = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';

  /* Рабочие дни из daysOff: «Вт–Сб», «Кроме среды», «Ежедневно» */
  function workDays(off) {
    if (!off.length) return 'Ежедневно';
    if (off.length === 1) return 'Кроме ' + WD_GEN[off[0]];
    // ищем непрерывный диапазон рабочих дней (в порядке пн..вс)
    var order = [1, 2, 3, 4, 5, 6, 0];
    var work = order.filter(function (d) { return off.indexOf(d) === -1; });
    var idx = work.map(function (d) { return order.indexOf(d); });
    var contiguous = idx.every(function (v, i) { return i === 0 || v === idx[i - 1] + 1; });
    if (contiguous) return WD_SHORT[work[0]] + '–' + WD_SHORT[work[work.length - 1]];
    // диапазон «через воскресенье»
    var start = order.find(function (d, i) { return off.indexOf(d) === -1 && off.indexOf(order[(i + 6) % 7]) !== -1; });
    var end = order.find(function (d, i) { return off.indexOf(d) === -1 && off.indexOf(order[(i + 1) % 7]) !== -1; });
    return WD_SHORT[start] + '–' + WD_SHORT[end];
  }

  function shortDay(iso) {
    var t = VL.date.today();
    if (iso === t) return 'Сегодня';
    if (iso === VL.date.add(t, 1)) return 'Завтра';
    var d = VL.date.parse(iso);
    return WD_SHORT[d.getDay()] + ', ' + d.getDate();
  }

  /* Ближайшие 4 окна: до двух в день, с интервалом от 3 часов */
  function nearestSlots(mid) {
    var out = [], today = VL.date.today();
    for (var k = 0; k <= VL.HORIZON_DAYS && out.length < 4; k++) {
      var iso = VL.date.add(today, k);
      var r = VL.schedule.day(iso, mid, null, 60);
      if (r.status !== 'free') continue;
      var free = r.slots.filter(function (s) { return s.ok; });
      var a = free[0], b = free.find(function (s) { return s.t >= a.t + 180; });
      out.push({ date: iso, t: a.t });
      if (b && out.length < 4) out.push({ date: iso, t: b.t });
    }
    return out;
  }

  function ctaWhen(f) {
    return VL.fmt.relDay(f.date) + ', в ' + VL.fmt.hm(f.t);
  }

  /* ------------------------------------------------------------ lightbox */
  function lightbox(items, start, opener) {
    var i = start, lastFocus = opener || document.activeElement, sx = 0, sy = 0;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ov = document.createElement('div');
    ov.className = 'lb';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = '<div class="lb-in"><div class="lb-media"><img alt=""></div>' +
      '<div class="lb-panel"><span class="lb-pos" aria-live="polite" style="font:600 14px/1 \'Manrope\',sans-serif;color:#DCC6CB"></span>' +
      '<p class="disp lb-t"></p><dl class="lb-dl"></dl><a class="btn btn-white lb-book" style="margin-top:8px">Записаться на эту услугу</a>' +
      '<div class="lb-nav"><button type="button" class="lbb" data-d="-1" aria-label="Предыдущая работа">' + ARROW_L + '</button>' +
      '<button type="button" class="lbb" data-d="1" aria-label="Следующая работа">' + ARROW + '</button>' +
      '<button type="button" class="lbb" data-x aria-label="Закрыть" style="margin-left:auto">' + CROSS + '</button></div></div></div>';
    document.body.appendChild(ov);
    document.documentElement.classList.add('vl-lock');
    var img = ov.querySelector('.lb-media img');
    if (items.length < 2) VL.$$('[data-d]', ov).forEach(function (b) { b.hidden = true; });

    function fill() {
      var it = items[i];
      ov.setAttribute('aria-label', it.title);
      img.src = it.src; img.alt = it.title; img.width = it.w; img.height = it.h;
      ov.querySelector('.lb-pos').textContent = (i + 1) + ' из ' + items.length;
      ov.querySelector('.lb-t').textContent = it.title;
      ov.querySelector('.lb-dl').innerHTML =
        '<dt>Услуга</dt><dd>' + (it.svcHref ? '<a href="' + esc(it.svcHref) + '">' + esc(it.svc) + '</a>' : esc(it.svc)) + '</dd>' +
        (it.master ? '<dt>Мастер</dt><dd><a href="' + esc(it.master.href) + '">' + esc(it.master.name) + '</a></dd>' : '');
      ov.querySelector('.lb-book').href = it.book;
      [-1, 1].forEach(function (d) { var n = items[(i + d + items.length) % items.length]; new Image().src = n.src; });
    }
    function go(d) {
      if (items.length < 2) return;
      i = (i + d + items.length) % items.length;
      if (reduce) { fill(); return; }
      img.classList.add(d > 0 ? 'out-l' : 'out-r');
      setTimeout(function () {
        fill();
        img.style.transition = 'none';
        img.classList.remove('out-l', 'out-r');
        img.classList.add(d > 0 ? 'out-r' : 'out-l');
        void img.offsetWidth;
        img.style.transition = '';
        img.classList.remove('out-l', 'out-r');
      }, 180);
    }
    function close() {
      ov.classList.remove('show');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { ov.remove(); if (!document.querySelector('.vl-overlay,.lb')) document.documentElement.classList.remove('vl-lock'); }, reduce ? 0 : 250);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        var f = VL.$$('button:not([hidden]),a[href]', ov);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    }
    ov.addEventListener('click', function (e) {
      var d = e.target.closest('[data-d]');
      if (d) return go(+d.dataset.d);
      if (e.target.closest('[data-x]') || e.target === ov || e.target.classList.contains('lb-in') || e.target.classList.contains('lb-media')) close();
    });
    var media = ov.querySelector('.lb-media');
    media.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    media.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) go(dx < 0 ? 1 : -1);
    }, { passive: true });
    document.addEventListener('keydown', onKey);
    fill();
    requestAnimationFrame(function () { ov.classList.add('show'); ov.querySelector('[data-x]').focus(); });
  }

  /* -------------------------------------------------------------- render */
  function years(n) { return n + '\u00a0' + VL.fmt.plural(n, 'год', 'года', 'лет'); }

  function render(m, C) {
    var first = m.name.split(' ')[0];
    var today = VL.date.today();
    var services = VL.catalog.servicesForMaster(m.id);
    var works = D.portfolio.filter(function (p) { return p.master === m.slug; });
    var slots = nearestSlots(m.id);
    var ff = VL.schedule.firstFree(m.id, null, 60);
    var bookMaster = VL.url.booking({ master: m.id });
    var heroSrc = 'assets/images/' + (C.hero || m.photo);

    // график на 7 дней
    var week = '';
    for (var k = 0; k < 7; k++) {
      var iso = VL.date.add(today, k), d = VL.date.parse(iso);
      var st = VL.schedule.day(iso, m.id, null, 60).status;
      var long = VL.fmt.Day(iso);
      var inner = '<small>' + WD_SHORT[d.getDay()].toLowerCase() + '</small>' + d.getDate() + '<i aria-hidden="true"></i>';
      if (st === 'free') week += '<a href="' + esc(VL.url.booking({ master: m.id, date: iso })) + '" aria-label="' + esc(long) + ': есть свободное время, записаться">' + inner + '</a>';
      else week += '<span class="d ' + (st === 'off' ? 'off' : 'full') + '" aria-label="' + esc(long) + ': ' + (st === 'off' ? 'выходной' : 'всё занято') + '">' + inner + '</span>';
    }

    var h = '';
    /* HERO */
    h += '<section aria-labelledby="name" class="wrap" style="padding-top:32px;padding-bottom:112px">' +
      '<nav aria-label="Хлебные крошки" style="font:500 14px/1.4 \'Manrope\',sans-serif;color:#6E6663;display:flex;gap:10px;flex-wrap:wrap;margin-bottom:32px"><a href="index.html" style="color:#6E6663">Главная</a><span aria-hidden="true">/</span><a href="masters.html" style="color:#6E6663">Мастера</a><span aria-hidden="true">/</span><span aria-current="page" style="color:#211D1C">' + esc(m.name) + '</span></nav>' +
      '<div style="display:flex;flex-wrap:wrap;gap:48px clamp(48px,6vw,104px);align-items:stretch">' +
      '<img class="mh-img" src="' + esc(heroSrc) + '" alt="' + esc(C.heroAlt || 'Портрет: ' + m.name) + '" fetchpriority="high" width="' + (C.heroW || 1050) + '" height="1400">' +
      '<div style="flex:1 1 440px;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:36px">' +
      '<div style="display:flex;flex-direction:column;gap:20px"><p class="kicker">' + esc(C.kicker) + '</p>' +
      '<h1 id="name" class="disp" style="margin:0;font-weight:500;font-size:clamp(48px,6.4vw,96px);line-height:.95;letter-spacing:-.025em">' + m.name.split(' ').map(esc).join('<br>') + '</h1>' +
      '<p class="disp" style="margin:0;font-style:italic;font-size:clamp(22px,2.2vw,30px);line-height:1.35;color:#4A4341;max-width:520px">«' + esc(C.quote) + '»</p></div>' +
      '<dl style="margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr));gap:20px;border-top:1.5px solid #211D1C;padding-top:24px">' +
      '<div><dt style="font:600 14px/1.4 \'Manrope\',sans-serif;color:#6E6663">Опыт</dt><dd style="margin:6px 0 0;font:700 20px/1.3 \'Manrope\',sans-serif">' + esc(years(m.experienceYears)) + '</dd></div>' +
      '<div><dt style="font:600 14px/1.4 \'Manrope\',sans-serif;color:#6E6663">Сильная сторона</dt><dd style="margin:6px 0 0;font:700 20px/1.3 \'Manrope\',sans-serif">' + esc(C.strength) + '</dd></div>' +
      '<div><dt style="font:600 14px/1.4 \'Manrope\',sans-serif;color:#6E6663">Принимает</dt><dd style="margin:6px 0 0;font:700 20px/1.3 \'Manrope\',sans-serif">' + esc(workDays(m.daysOff)) + '</dd></div></dl>' +
      '<div style="display:flex;flex-direction:column;gap:14px"><p style="margin:0;font:700 15px/1.3 \'Manrope\',sans-serif">Ближайшее свободное время</p>' +
      (slots.length
        ? '<div style="display:flex;flex-wrap:wrap;gap:8px">' + slots.map(function (s) {
          return '<a href="' + esc(VL.url.booking({ master: m.id, date: s.date })) + '" class="slot" aria-label="Записаться: ' + esc(VL.fmt.Day(s.date) + ', ' + VL.fmt.hm(s.t)) + '">' + esc(shortDay(s.date)) + ' <span>' + VL.fmt.hm(s.t) + '</span></a>';
        }).join('') + '</div>'
        : '<p style="margin:0;font:500 15px/1.5 \'Manrope\',sans-serif;color:#6E6663">В ближайшие два месяца окон нет — оставьте заявку по телефону.</p>') +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><p style="margin:0;font:700 15px/1.3 \'Manrope\',sans-serif">График на неделю</p><div class="wk">' + week + '</div>' +
      '<p style="margin:0;font:500 13px/1.5 \'Manrope\',sans-serif;color:#6E6663">Выходные: ' + esc(m.daysOff.slice().sort(function (a, b) { return ((a + 6) % 7) - ((b + 6) % 7); }).map(function (x) { return WD_FULL[x]; }).join(', ')) + '. Перерыв ' + esc(m.break || '14:00–14:45') + '. Пунктир — выходной, серым — всё занято.</p></div>' +
      '<a href="' + esc(bookMaster) + '" class="btn btn-wine mh-btn" style="align-self:flex-start">Записаться к ' + esc(C.dat) + '</a>' +
      '</div></div></section>';

    /* ABOUT */
    h += '<section aria-labelledby="about-t" style="background:#FFFFFF"><div class="wrap" style="padding-top:112px;padding-bottom:112px;display:flex;flex-wrap:wrap;gap:48px clamp(48px,7vw,120px)">' +
      '<h2 id="about-t" class="h2" style="flex:0 1 340px">О мастере</h2>' +
      '<div style="flex:1 1 520px;min-width:0;display:flex;flex-direction:column;gap:22px;max-width:760px">' +
      C.bio.map(function (p, i) { return '<p style="margin:0;font:400 19px/1.7 \'Manrope\',sans-serif;color:' + (i ? '#4A4341' : '#211D1C') + '">' + esc(p) + '</p>'; }).join('') +
      '<ul style="list-style:none;margin:12px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:10px">' + C.focus.map(function (f) { return '<li class="chipl">' + esc(f) + '</li>'; }).join('') + '</ul>' +
      '<h3 style="margin:28px 0 0;font:700 15px/1.3 \'Manrope\',sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6E6663">Образование и сертификаты</h3>' +
      '<ul class="edu">' + C.edu.map(function (e) { return '<li><b>' + esc(e[0]) + '</b><span>' + esc(e[1]) + '</span></li>'; }).join('') + '</ul>' +
      '</div></div></section>';

    /* SERVICES */
    h += '<section aria-labelledby="svc-t" class="wrap" style="padding-top:112px;padding-bottom:112px;display:flex;flex-wrap:wrap;gap:48px clamp(48px,7vw,120px)">' +
      '<div style="flex:0 1 340px;display:flex;flex-direction:column;gap:18px"><h2 id="svc-t" class="h2">Услуги и цены</h2>' +
      '<p style="margin:0;font:500 16px/1.6 \'Manrope\',sans-serif;color:#6E6663">Цены как в общем прайсе. Нажмите на строку, чтобы записаться к ' + esc(C.dat) + ', или на название — чтобы узнать об услуге подробнее.</p></div>' +
      '<div style="flex:1 1 560px;min-width:0;border-top:1.5px solid #211D1C" data-stagger>' +
      services.map(function (s) {
        var book = VL.url.booking({ items: [VL.catalog.bookId(s.cat, s.id)], master: m.id });
        return '<div class="svc-row"><a class="stretch" href="' + esc(book) + '" aria-label="Записаться к ' + esc(C.dat) + ': ' + esc(s.name) + ', ' + esc(s.priceLabel) + '"></a>' +
          '<span style="min-width:0"><a class="disp nm" href="' + esc(VL.url.service(s.cat, s.id)) + '" style="font-size:clamp(21px,1.9vw,26px);font-weight:500;line-height:1.2;transition:color .2s">' + esc(s.name) + '</a>' +
          '<span class="cat">' + esc(VL.catalog.catShort[s.cat] || s.catName) + '</span></span>' +
          '<span class="dur" style="font:500 15px/1.3 \'Manrope\',sans-serif;color:#6E6663">' + esc(s.durationLabel) + '</span>' +
          '<span style="font:700 18px/1.3 \'Manrope\',sans-serif;text-align:right;white-space:nowrap">' + esc(s.priceLabel) + '</span>' +
          '<span class="go" aria-hidden="true">' + ARROW + '</span></div>';
      }).join('') + '</div></section>';

    /* WORKS */
    h += '<section aria-labelledby="w-t" style="background:#FFFFFF"><div class="wrap" style="padding-top:112px;padding-bottom:112px">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:24px;margin-bottom:40px"><h2 id="w-t" class="h2">Работы ' + esc(C.gen) + '</h2>' +
      '<a href="portfolio.html' + (works.length ? '?m=' + esc(m.slug) : '') + '" class="alink">' + (works.length > 5 ? 'Все работы (' + works.length + ') →' : 'Всё портфолио →') + '</a></div>';
    if (works.length) {
      var n = Math.min(works.length, 5);
      h += '<div class="pf n' + n + '" data-stagger>' + works.slice(0, 5).map(function (w, i) {
        var dm = dims(w.id);
        return '<div class="p' + (i + 1) + '"><button type="button" class="tile" data-i="' + i + '" aria-label="Открыть: ' + esc(w.title) + '"><img src="assets/images/' + esc(w.image) + '" alt="' + esc(w.title) + '" loading="lazy" width="' + dm[0] + '" height="' + dm[1] + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><span class="cap">' + esc(w.title) + '</span></button></div>';
      }).join('') + '</div>';
    } else {
      h += '<div class="pf-empty"><p class="disp" style="margin:0;font-size:30px;line-height:1.15">Результат ухода сложно сфотографировать</p>' +
        '<p style="margin:0;font:400 17px/1.65 \'Manrope\',sans-serif;color:#4A4341;max-width:620px">Работ ' + esc(C.gen) + ' нет в портфолио: эффект процедур лучше почувствовать на себе. Посмотрите отзывы гостей ниже или работы других мастеров.</p>' +
        '<a href="portfolio.html" class="alink">Смотреть портфолио салона →</a></div>';
    }
    h += '</div></section>';

    /* REVIEWS */
    h += '<section aria-labelledby="r-t" class="wrap" style="padding-top:112px;padding-bottom:112px">' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:40px"><h2 id="r-t" class="h2">Отзывы</h2>' +
      '<p data-demo style="margin:0;font:500 14px/1.5 \'Manrope\',sans-serif;color:#6E6663">Демонстрационные отзывы, имена вымышлены</p></div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:40px 48px" data-stagger>' +
      C.reviews.map(function (r) {
        return '<figure style="margin:0;display:flex;flex-direction:column;gap:18px;border-top:1.5px solid #211D1C;padding-top:24px">' +
          '<span style="font:700 15px/1 \'Manrope\',sans-serif;color:#852D45" aria-label="Оценка ' + r.r + ' из 5">' + '★★★★★'.slice(0, r.r) + '<span style="color:#D9D1CC">' + '★★★★★'.slice(r.r) + '</span> &nbsp;' + r.r + ' из 5</span>' +
          '<blockquote class="disp" style="margin:0;font-size:23px;line-height:1.45">' + esc(r.text) + '</blockquote>' +
          '<figcaption style="font:500 15px/1.5 \'Manrope\',sans-serif;color:#6E6663"><b style="color:#211D1C">' + esc(r.name) + '</b> · ' + esc(r.svc) + ' · ' + esc(r.date) + '</figcaption></figure>';
      }).join('') + '</div></section>';

    /* CTA */
    h += '<section aria-labelledby="cta-t" style="background:#451D2A;color:#FFFFFF"><div class="wrap" style="padding-top:96px;padding-bottom:96px;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:32px 64px">' +
      '<div style="display:flex;flex-direction:column;gap:14px;max-width:680px"><p style="margin:0;font:700 13px/1.3 \'Manrope\',sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#DCC6CB">Ближайшее окно</p>' +
      '<h2 id="cta-t" class="disp" style="margin:0;font-weight:500;font-size:clamp(34px,4.4vw,64px);line-height:1.02">' + (ff ? esc(ctaWhen(ff)) : 'Свободных окон пока нет') + '</h2></div>' +
      '<a href="' + esc(ff ? VL.url.booking({ master: m.id, date: ff.date }) : bookMaster) + '" class="btn btn-white">Записаться к ' + esc(C.dat) + '</a></div></section>';

    /* OTHER MASTERS */
    var same = VL.catalog.masters.filter(function (x) { return x.id !== m.id && x.specialization === m.specialization; });
    var others = same.slice();
    var title = m.specialization === 'hair' ? 'Другие колористы и стилисты' : 'Другие мастера';
    if (m.specialization !== 'hair') VL.catalog.masters.forEach(function (x) { if (others.length < 3 && x.id !== m.id && others.indexOf(x) === -1) others.push(x); });
    h += '<section aria-labelledby="o-t" class="wrap" style="padding-top:96px;padding-bottom:112px;display:flex;flex-wrap:wrap;gap:40px clamp(48px,7vw,120px)">' +
      '<div style="flex:0 1 340px;display:flex;flex-direction:column;gap:18px"><h2 id="o-t" class="disp" style="margin:0;font-weight:500;font-size:clamp(30px,3vw,42px);line-height:1.1">' + esc(title) + '</h2><a href="masters.html" class="alink" style="font-size:15px">Вся команда →</a></div>' +
      '<div style="flex:1 1 520px;min-width:0;border-bottom:1px solid #E5DFDB">' +
      others.map(function (x) {
        return '<a href="' + esc(VL.url.master(x.slug)) + '" class="mini"><span style="width:72px;height:88px;flex:none;overflow:hidden"><img src="' + esc(x.image) + '" alt="" loading="lazy" style="width:72px;height:88px;object-fit:cover;display:block"></span>' +
          '<span style="display:flex;flex-direction:column;gap:4px;min-width:0"><span class="disp nm" style="font-size:26px;font-weight:500;line-height:1.15">' + esc(x.name) + '</span><span style="font:500 15px/1.4 \'Manrope\',sans-serif;color:#6E6663">' + esc(x.role) + ' · ' + esc(years(x.experienceYears)) + '</span></span>' +
          '<span class="go2" aria-hidden="true">' + ARROW + '</span></a>';
      }).join('') + '</div></section>';

    var main = document.getElementById('mp');
    main.innerHTML = h;

    // lightbox работ
    var items = works.map(function (w) {
      var s = VL.catalog.serviceByName(w.service), dm = dims(w.id);
      return {
        src: 'assets/images/' + w.image, w: dm[0], h: dm[1], title: w.title, svc: w.service,
        svcHref: s ? VL.url.service(s.cat, s.id) : null, master: null,
        book: VL.url.booking({ items: s ? [VL.catalog.bookId(s.cat, s.id)] : [], master: m.id })
      };
    });
    main.addEventListener('click', function (e) {
      var t = e.target.closest('.tile');
      if (t) lightbox(items, +t.dataset.i, t);
    });
  }

  VL.ready(function () {
    var q = VL.qs('m');
    var m = VL.catalog.master(q || 'alexandra-mironova');
    if (!m || (q && m.slug !== q && m.id !== q)) { location.replace(VL.url.notFound()); return; }
    var C = CONTENT[m.id];
    if (!C) { location.replace(VL.url.notFound()); return; }
    document.title = 'VELORA — ' + m.name;
    render(m, C);
  });
})();
