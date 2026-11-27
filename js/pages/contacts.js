/* Контакты: статус «открыто сейчас» по часам работы, копирование адреса */
(function () {
  'use strict';
  VL.ready(function () {
    var lead = VL.$('main .lead');
    if (lead) {
      var badge = document.createElement('p');
      badge.className = 'open-now';
      badge.setAttribute('aria-live', 'polite');
      lead.insertAdjacentElement('afterend', badge);
      var update = function () {
        var now = new Date(), iso = VL.date.today(), t = VL.date.nowMin();
        var close = VL.schedule.close(iso);
        if (t >= 600 && t < close) {
          badge.className = 'open-now';
          badge.innerHTML = '<i aria-hidden="true"></i>Сейчас открыто · до ' + VL.fmt.hm(close);
        } else {
          var next = t < 600 ? 'сегодня' : 'завтра';
          badge.className = 'open-now closed';
          badge.innerHTML = '<i aria-hidden="true"></i>Сейчас закрыто · откроемся ' + next + ' в 10:00';
        }
        void now;
      };
      update();
      setInterval(update, 60000);
    }

    // Подсветка сегодняшних часов
    VL.$$('main dd').forEach(function (dd) {
      if (/Пн–Пт/.test(dd.textContent)) {
        var wd = new Date().getDay(), weekend = wd === 0 || wd === 6;
        dd.innerHTML = dd.innerHTML.replace(weekend ? 'Сб–Вс 10:00–20:00' : 'Пн–Пт 10:00–21:00', function (m) { return '<span class="hours-today">' + m + ' — сегодня</span>'; });
      }
      if (/ул\. Тихая/.test(dd.textContent) && !dd.querySelector('.copy')) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'copy';
        b.textContent = 'Скопировать';
        b.addEventListener('click', function () {
          var txt = VL.data.salon.address + ', вход со двора';
          (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () {
            VL.toast('Адрес скопирован');
          }, function () { VL.toast(txt, { icon: 'info' }); });
        });
        dd.appendChild(b);
      }
    });

    initMap();
  });

  /* =====================================================================
     Интерактивная карта: MapLibre GL + векторные тайлы OpenFreeMap (OSM),
     перекрашенные в палитру VELORA. Пока карта не загрузилась (или если
     сервис недоступен) — показывается SVG-схема из макета.
     ===================================================================== */
  var ML_VER = '4.7.1';
  var ML_JS = 'https://unpkg.com/maplibre-gl@' + ML_VER + '/dist/maplibre-gl.js';
  var ML_CSS = 'https://unpkg.com/maplibre-gl@' + ML_VER + '/dist/maplibre-gl.css';
  var STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';

  var C = {
    bg: '#F3EFEA', land: '#EFEAE4', park: '#E4E3D7', wood: '#DFDED1', water: '#D5D0CF',
    building: '#E4DDD7', buildingLine: '#D9D0C9',
    road: '#FFFFFF', roadCase: '#E6DED7', path: '#FFFFFF', rail: '#DCD3CC',
    label: '#8A817D', labelStrong: '#4A4341', halo: '#F3EFEA', accent: '#852D45'
  };

  function loadAsset(tag, attrs) {
    return new Promise(function (res, rej) {
      var el = document.createElement(tag);
      Object.keys(attrs).forEach(function (k) { el[k] = attrs[k]; });
      el.onload = res; el.onerror = rej;
      document.head.appendChild(el);
    });
  }

  /* Перекраска стиля positron под бренд */
  function brandStyle(style) {
    var RU = ['coalesce', ['get', 'name:ru'], ['get', 'name'], ['get', 'name:latin']];
    style.layers = style.layers.filter(function (l) {
      return !/^(boundary|label_country|label_state|highway-shield|road_shield|aeroway|airport|landcover_ice|landcover_glacier)/.test(l.id);
    });
    style.layers.forEach(function (l) {
      var p = l.paint = l.paint || {};
      var id = l.id;
      if (l.type === 'background') p['background-color'] = C.bg;
      else if (id === 'park') p['fill-color'] = C.park;
      else if (id === 'landcover_wood') p['fill-color'] = C.wood;
      else if (id === 'water') p['fill-color'] = C.water;
      else if (id === 'waterway') p['line-color'] = C.water;
      else if (id === 'landuse_residential') p['fill-color'] = C.land;
      else if (id === 'building') { p['fill-color'] = C.building; p['fill-outline-color'] = C.buildingLine; }
      else if (/casing/.test(id)) p['line-color'] = C.roadCase;
      else if (/^(highway|tunnel|road)/.test(id) && l.type === 'line') { p['line-color'] = /path/.test(id) ? C.path : C.road; if (/path/.test(id)) p['line-opacity'] = 0.85; }
      else if (/^road_area/.test(id)) p['fill-color'] = C.bg;
      else if (/^railway/.test(id)) p['line-color'] = /dashline/.test(id) ? C.bg : C.rail;
      if (l.type === 'symbol') {
        l.layout = l.layout || {};
        if (l.layout['text-field']) l.layout['text-field'] = RU;
        p['text-color'] = /^label_(city|town|village|other)/.test(id) ? C.labelStrong : (/water/.test(id) ? '#8C8A90' : C.label);
        p['text-halo-color'] = C.halo;
        p['text-halo-width'] = 1.4;
      }
    });
    return style;
  }

  function initMap() {
    var box = document.getElementById('vl-map');
    var geo = VL.data.salon.geo;
    if (!box || !geo) return;
    var started = false;
    var start = function () {
      if (started) return;
      started = true;
      var timeout = setTimeout(function () { fail('timeout'); }, 12000);
      loadAsset('link', { rel: 'stylesheet', href: ML_CSS }).catch(function () {});
      Promise.all([
        loadAsset('script', { src: ML_JS, async: true }),
        fetch(STYLE_URL).then(function (r) { if (!r.ok) throw new Error('style'); return r.json(); })
      ]).then(function (res) {
        clearTimeout(timeout);
        build(box, geo, brandStyle(res[1]));
      }).catch(function (e) { clearTimeout(timeout); fail(e); });
    };
    function fail() {
      if (box.classList.contains('ready')) return;
      if (!box.querySelector('.vmap-note')) {
        var n = document.createElement('p');
        n.className = 'vmap-note';
        n.textContent = 'Интерактивная карта недоступна — показана схема.';
        box.appendChild(n);
      }
    }
    // Загружаем карту, только когда блок близко к экрану
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '300px' });
      io.observe(box);
    } else start();
  }

  function build(box, geo, style) {
    var ml = window.maplibregl;
    var center = [geo.lon, geo.lat];
    var canvas = document.createElement('div');
    canvas.className = 'vmap-canvas';
    box.appendChild(canvas);
    box.removeAttribute('role');

    var map = new ml.Map({
      container: canvas, style: style, center: center, zoom: geo.zoom || 16,
      minZoom: 12, maxZoom: 19, pitch: 0, attributionControl: false,
      cooperativeGestures: true, dragRotate: false, pitchWithRotate: false,
      locale: {
        'CooperativeGesturesHandler.WindowsHelpText': 'Чтобы приблизить карту, прокручивайте с зажатым Ctrl',
        'CooperativeGesturesHandler.MacHelpText': 'Чтобы приблизить карту, прокручивайте с зажатым ⌘',
        'CooperativeGesturesHandler.MobileHelpText': 'Двигайте карту двумя пальцами'
      }
    });
    map.touchZoomRotate.disableRotation();
    map.addControl(new ml.AttributionControl({ compact: true, customAttribution: 'Стиль — VELORA' }), 'bottom-right');

    /* --- интерфейс поверх карты */
    var ui = document.createElement('div');
    ui.className = 'vmap-ui';
    var metro = geo.metro || [];
    ui.innerHTML =
      '<div class="vmap-top" role="group" aria-label="Пеший маршрут от метро">' +
      metro.map(function (m, i) {
        return '<button type="button" class="vmap-chip' + (i === 0 ? ' on' : '') + '" data-route="' + m.id + '" aria-pressed="' + (i === 0) + '">' +
          '<i style="background:' + m.color + '">М</i>' + VL.esc(m.name) + ' <small>' + m.walk + ' мин</small></button>';
      }).join('') + '</div>' +
      '<div class="vmap-zoom"><button type="button" data-z="1" aria-label="Приблизить">+</button><button type="button" data-z="-1" aria-label="Отдалить">−</button>' +
      '<button type="button" data-z="0" aria-label="Показать салон" title="Показать салон"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="3.5"></circle><path d="M12 2v4M12 18v4M2 12h4M18 12h4"></path></svg></button></div>' +
      '<div class="vmap-bottom">' +
      '<a class="vmap-go" target="_blank" rel="noopener noreferrer" href="https://yandex.ru/maps/?rtext=~' + geo.lat + ',' + geo.lon + '&rtt=pd"><span class="vm-full">Маршрут в Яндекс Картах</span><span class="vm-short">Яндекс Карты</span> ↗</a>' +
      '<a class="vmap-go alt" target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/dir/?api=1&destination=' + geo.lat + ',' + geo.lon + '&travelmode=walking">Google Maps ↗</a>' +
      '</div>';
    box.appendChild(ui);

    /* --- подписи на карте: скрыты, появляются при наведении/нажатии и прячутся сами */
    var HIDE_MS = 3500;
    function reveal(el) {
      clearTimeout(el.__t);
      el.classList.add('open');
      el.__t = setTimeout(function () { el.classList.remove('open'); }, HIDE_MS);
    }
    function hoverable(el) {
      el.addEventListener('mouseenter', function () { clearTimeout(el.__t); el.classList.add('open'); });
      el.addEventListener('mouseleave', function () { clearTimeout(el.__t); el.__t = setTimeout(function () { el.classList.remove('open'); }, 1200); });
      el.addEventListener('focus', function () { reveal(el); });
    }

    /* --- метка салона */
    var pin = document.createElement('div');
    pin.className = 'vpin';
    pin.setAttribute('role', 'button');
    pin.setAttribute('tabindex', '0');
    pin.setAttribute('aria-label', 'VELORA, вход со двора');
    pin.innerHTML = '<b></b><span class="vcard"><strong>VELORA</strong>вход со двора · до ' + VL.fmt.hm(VL.schedule.close(VL.date.today())) + '</span>';
    pin.addEventListener('click', function (e) { e.stopPropagation(); reveal(pin); });
    pin.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reveal(pin); } });
    hoverable(pin);
    new ml.Marker({ element: pin }).setLngLat(center).addTo(map);

    /* --- станции метро: только значок «М», название — при наведении/нажатии */
    var metroEls = {};
    metro.forEach(function (m) {
      var el = document.createElement('div');
      el.className = 'vmetro';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', 'Метро «' + m.name + '», ' + m.walk + ' минут пешком — показать маршрут');
      el.innerHTML = '<i style="background:' + m.color + '">М</i><em>' + VL.esc(m.name) + ' <span>· ' + m.walk + ' мин</span></em>';
      el.addEventListener('click', function (e) { e.stopPropagation(); reveal(el); showRoute(m.id); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter') { reveal(el); showRoute(m.id); } });
      hoverable(el);
      metroEls[m.id] = el;
      new ml.Marker({ element: el, anchor: 'center' }).setLngLat(m.route[0]).addTo(map);
    });

    var current = metro[0] && metro[0].id;
    var animId;
    function routeData(coords) { return { type: 'Feature', geometry: { type: 'LineString', coordinates: coords } }; }
    function bounds(coords) {
      var b = new ml.LngLatBounds(coords[0], coords[0]);
      coords.forEach(function (c) { b.extend(c); });
      return b;
    }
    function fitPad() { var w = box.clientWidth; return w < 520 ? { top: 80, bottom: 90, left: 60, right: 120 } : { top: 90, bottom: 100, left: 110, right: 120 }; }

    /* Прорисовка маршрута: точки добавляются постепенно */
    function drawRoute(coords) {
      cancelAnimationFrame(animId);
      var src = map.getSource('route');
      if (VL.reducedMotion) { src.setData(routeData(coords)); return; }
      var t0 = performance.now(), dur = 1400;
      // длины сегментов для равномерной скорости
      var seg = [0];
      for (var i = 1; i < coords.length; i++) {
        var dx = coords[i][0] - coords[i - 1][0], dy = coords[i][1] - coords[i - 1][1];
        seg.push(seg[i - 1] + Math.sqrt(dx * dx + dy * dy));
      }
      var total = seg[seg.length - 1];
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur);
        k = 1 - Math.pow(1 - k, 3);
        var target = total * k, out = [coords[0]];
        for (var j = 1; j < coords.length; j++) {
          if (seg[j] <= target) out.push(coords[j]);
          else {
            var f = (target - seg[j - 1]) / (seg[j] - seg[j - 1] || 1);
            out.push([coords[j - 1][0] + (coords[j][0] - coords[j - 1][0]) * f, coords[j - 1][1] + (coords[j][1] - coords[j - 1][1]) * f]);
            break;
          }
        }
        src.setData(routeData(out.length > 1 ? out : [coords[0], coords[0]]));
        if (k < 1) animId = requestAnimationFrame(step);
      })(t0);
    }
    function showRoute(id, opts) {
      var m = metro.find(function (x) { return x.id === id; });
      if (!m) return;
      current = id;
      if (!(opts && opts.instant) && metroEls[id]) setTimeout(function () { reveal(metroEls[id]); }, 900);
      VL.$$('[data-route]', ui).forEach(function (b) { var on = b.dataset.route === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      map.fitBounds(bounds(m.route.concat([center])), { padding: fitPad(), duration: opts && opts.instant ? 0 : 900, maxZoom: 17 });
      setTimeout(function () { drawRoute(m.route); }, opts && opts.instant ? 0 : 450);
    }

    map.on('load', function () {
      map.addSource('route', { type: 'geojson', data: routeData([center, center]) });
      map.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#FFFFFF', 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 5, 18, 11] } });
      map.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': C.accent, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 2.5, 18, 5], 'line-dasharray': [1.4, 1.6] } });
      box.classList.add('ready');
      // атрибуция свёрнута в значок «i», раскрывается по клику
      var att = box.querySelector('.maplibregl-ctrl-attrib');
      if (att) att.classList.remove('maplibregl-compact-show');
      var note = box.querySelector('.vmap-note'); if (note) note.remove();
      if (current) showRoute(current, { instant: true });
      setTimeout(function () { reveal(pin); }, 600);
    });
    map.on('error', function (e) { if (!box.classList.contains('ready')) console.warn('Карта: ', e && e.error && e.error.message); });

    ui.addEventListener('click', function (e) {
      var r = e.target.closest('[data-route]');
      if (r) { showRoute(r.dataset.route); return; }
      var z = e.target.closest('[data-z]');
      if (z) {
        var d = +z.dataset.z;
        if (d) map.easeTo({ zoom: map.getZoom() + d, duration: 350 });
        else { map.easeTo({ center: center, zoom: 17, duration: 800 }); setTimeout(function () { reveal(pin); }, 800); }
      }
    });
    window.addEventListener('resize', function () { map.resize(); });
  }
})();
