/* Документы: подсветка текущего раздела в оглавлении */
(function () {
  'use strict';
  VL.ready(function () {
    var links = VL.$$('.toc a'), heads = links.map(function (a) { return VL.$(a.getAttribute('href')); }).filter(Boolean);
    if (!heads.length || !('IntersectionObserver' in window)) return;
    var vis = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
      var cur = heads.find(function (h) { return vis[h.id]; });
      if (!cur) return;
      links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id); });
    }, { rootMargin: '-90px 0px -60% 0px' });
    heads.forEach(function (h) { io.observe(h); });
  });
})();
