// 作品详情页兜底：Framer 运行时在非官方域名下不触发滚动入场，这里把卡住的隐藏层释放出来
(function () {
  if (!location.pathname.startsWith('/work/')) return;
  var busy = false;
  function release() {
    if (busy) return;
    busy = true;
    requestAnimationFrame(function () {
      var nodes = document.querySelectorAll('#main [style*="opacity"]');
      for (var i = 0; i < nodes.length; i++) {
        var s = nodes[i].style;
        if (s.opacity === '0' || s.opacity === '0.0') {
          s.opacity = '1';
          if (s.transform && s.transform !== 'none') s.transform = 'none';
        }
      }
      busy = false;
    });
  }
  window.addEventListener('load', function () { release(); setTimeout(release, 800); setTimeout(release, 2500); });
  document.addEventListener('scroll', release, { passive: true });
  document.addEventListener('DOMContentLoaded', function () { release(); setTimeout(release, 1200); });
})();
