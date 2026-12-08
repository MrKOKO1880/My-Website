/* Local mirror helpers: full-page navigation + reveal fallback. */
(function () {
  // Framer's own router rewrites the URL before our handler runs, so resolve
  // every relative href against the URL the document was actually loaded from.
  var BASE = location.href;
  var BASE_PATH = location.pathname;

  // 1) Framer's client router cannot fetch page data from the mirror, so a click
  //    on an internal link changes the URL but leaves the old page on screen.
  //    Force a real navigation instead.
  window.addEventListener(
    'click',
    function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var raw = a.getAttribute('href');
      if (raw && raw.indexOf('data:framer/page-link') === 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        location.assign('/My-Website/contact/');
        return;
      }
      if (!raw || raw.indexOf('data:') === 0 || raw.indexOf('mailto:') === 0 || raw.indexOf('http') === 0) return;
      var routeMap = { '#work': '/My-Website/ideation/', '#services': '/My-Website/visual-journey/', '#archive': '/My-Website/project/', '#reviews': '/My-Website/presentation/', '#testimonial': '/My-Website/presentation/' };
      var hashKey = raw.indexOf('#') > -1 ? raw.slice(raw.indexOf('#')) : '';
      if (routeMap[hashKey] && raw.indexOf('/work/') === -1) {
        e.preventDefault();
        e.stopImmediatePropagation();
        location.assign(routeMap[hashKey]);
        return;
      }
      if (raw.indexOf('./work/') === 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        location.assign('/My-Website/ideation/');
        return;
      }
      var url = new URL(raw, BASE);
      if (url.origin !== location.origin) return;
      // in-page anchors keep the default behaviour
      if (url.pathname === BASE_PATH && url.hash) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.__shimNavigated = true;
      var target = url.pathname + url.search + url.hash;
      var here = location.pathname + location.search + location.hash;
      if (target === here) {
        // Framer's router already pushed the new URL; assigning it again would be
        // a no-op, so reload to actually fetch the page from the mirror.
        location.reload();
      } else {
        location.assign(target);
      }
    },
    true
  );

  // 2) The footer address is an SVG whose fit-text scaling overflows once the
  //    template's shorter email is replaced. Swap in plain flowing type.
  function fitEmail() {
    var svg = document.querySelector('svg[data-framer-name="Footer Email"]');
    if (!svg || svg.__swapped) return;
    var host = svg.parentElement;
    if (!host) return;
    svg.__swapped = true;
    svg.style.display = 'none';
    var mail = document.createElement('a');
    mail.href = 'mailto:zyk1880@gmail.com';
    mail.textContent = 'zyk1880@gmail.com';
    mail.style.cssText =
      'display:block;font-family:"Bricolage Grotesque",Inter,sans-serif;font-weight:800;' +
      'font-size:clamp(26px,7.6vw,104px);line-height:0.94;letter-spacing:-0.045em;' +
      'color:#F6F0E4;text-decoration:none;white-space:nowrap;max-width:100%;';
    host.appendChild(mail);
  }

  // 3) Scroll-in animations never fire off the official Framer domain; show the
  //    content instead of leaving it at opacity 0.
  var isCasePage = location.pathname.indexOf('/work/') === 0;
  if (!isCasePage) {
    window.addEventListener('load', function () {
      fitEmail();
      setTimeout(fitEmail, 1200);
    });
    return;
  }
  function reveal() {
    var nodes = document.querySelectorAll('#main [style*="opacity"]');
    for (var i = 0; i < nodes.length; i++) {
      var s = nodes[i].style;
      if (s.opacity === '0' || s.opacity === '0.0' || s.opacity === '0.00') {
        s.opacity = '1';
        s.transform = 'none';
      }
    }
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      reveal();
    });
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', function () {
    reveal();
    setTimeout(reveal, 800);
    setTimeout(reveal, 2500);
  });
  schedule();
})();

/* --- round 10: the four-project showcase and the about statement ---------- */
(function () {
  var CARDS = [
    { name: "Project Premise", title: "Run, little one!", meta: "PROJECT 01",
      tag: "UNREAL ENGINE 5 · BLUEPRINT", label: "OPEN PRESENTATION ↗",
      href: "/My-Website/presentation/", img: "/My-Website/media/journey/s3-e-street.webp" },
    { name: "Project Origins", title: "Twilight Faces", meta: "PROJECT 02",
      tag: "MEDIAPIPE · FACE TRACKING · P5.JS", label: "LAUNCH THE DEMO ↗",
      href: "/My-Website/lab/twilight/", img: "/My-Website/media/proj-dusk.png" },
    { name: "Project Design question", title: "Jelly Harbor", meta: "PROJECT 03",
      tag: "WEBGPU · REAL-TIME WATER", label: "LAUNCH THE DEMO ↗",
      href: "/My-Website/lab/jelly-harbor/", img: "/My-Website/media/proj-jelly.png" },
    { name: "Project Open questions", title: "Interactive Tableware", meta: "PROJECT 04",
      tag: "UNREAL ENGINE 5 · VR · SOUND", label: "OPEN THE DECK ↗",
      href: "/My-Website/media/projects/vr-tableware.pdf", img: "/My-Website/media/proj-vr.png" }
  ];
  var OLD_TITLES = ["Premise", "Origins", "Design question", "Open questions"];

  function applyCards() {
    for (var i = 0; i < CARDS.length; i++) {
      var cfg = CARDS[i];
      var card = document.querySelector('a[data-framer-name="' + cfg.name + '"]');
      if (!card) continue;
      card.setAttribute("href", cfg.href);
      if (cfg.href.indexOf(".pdf") > -1 || cfg.href.indexOf("/My-Website/lab/") > -1) {
        card.setAttribute("target", "_blank");
        card.setAttribute("rel", "noopener");
      }
      var img = card.querySelector("img");
      if (img && img.getAttribute("src") !== cfg.img) {
        img.setAttribute("src", cfg.img);
        img.setAttribute("srcset", cfg.img + " 1600w");
      }
      var leaves = card.querySelectorAll("*");
      for (var j = 0; j < leaves.length; j++) {
        var el = leaves[j];
        if (el.children.length) continue;
        var t = (el.textContent || "").trim();
        if (!t) continue;
        if (/^chapter\s*\d+$/i.test(t)) el.textContent = cfg.meta;
        else if (OLD_TITLES.indexOf(t) > -1) el.textContent = cfg.title;
        else if (/↗/.test(t)) el.textContent = cfg.label;
        else if (t === t.toLowerCase() && t.length > 6) el.textContent = cfg.tag;
      }
    }
  }

  function applyAbout() {
    var nodes = document.querySelectorAll("#main p, #main div");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.children.length > 3) continue;
      var t = el.textContent || "";
      if (t.indexOf("I look for stories in every medium") > -1 && t.length < 320) {
        el.style.whiteSpace = "pre-line";
      }
    }
  }

  function run() {
    try { applyCards(); applyAbout(); } catch (e) {}
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
  [600, 1500, 3000, 6000].forEach(function (ms) { setTimeout(run, ms); });
  window.addEventListener("load", run);
})();

/* --- round 11: fit the six-letter hero name inside its column ------------ */
(function () {
  window.__fitName = function fitName() {
    var box = document.querySelector('[data-framer-name="Juno"]');
    if (!box) return;
    var h1 = box.querySelector("h1");
    if (!h1) return;
    h1.style.transform = "none";
    var boxW = box.clientWidth;
    var spans = h1.querySelectorAll("span");
    var textW = h1.scrollWidth;
    if (spans.length > 2) {
      var first = spans[2];
      var last = spans[spans.length - 1];
      textW = (last.offsetLeft + last.offsetWidth) - first.offsetLeft;
    }
    var target = boxW * 0.86;
    if (!boxW || !textW || textW <= target + 2) return;
    var ratio = Math.min(1, target / textW);
    h1.style.transformOrigin = "left center";
    h1.style.transform = "scale(" + ratio.toFixed(4) + ")";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", window.__fitName);
  else window.__fitName();
  [400, 1200, 2600, 5000].forEach(function (ms) { setTimeout(window.__fitName, ms); });
  window.addEventListener("resize", function () { setTimeout(function () { window.__fitName(); }, 300); });
})();


/* --- round 13: long greetings shrink to fit the sticker ------------------ */
(function () {
  function fitStickers() {
    var words = document.querySelectorAll('[data-framer-name="Word"]');
    for (var i = 0; i < words.length; i++) {
      var el = words[i];
      var line = el.querySelector("h3, h2, p, span");
      if (!line) continue;
      var word = (el.textContent || "").trim();
      if (word.indexOf("\n") >= 0) line.style.whiteSpace = "pre-line";
      var longest = word.split("\n").reduce(function (m, t) { return Math.max(m, t.length); }, 0);
      var len = longest;
      var ratio = len <= 4 ? 0.88 : len <= 7 ? 0.76 : len <= 9 ? 0.6 : len <= 12 ? 0.54 : 0.48;
      line.style.display = "inline-block";
      line.style.margin = "0";
      line.style.transformOrigin = "center center";
      line.style.transform = "scale(" + ratio + ")";
      var er = el.getBoundingClientRect();
      var tr2 = line.getBoundingClientRect();
      var dy = (er.top + er.height / 2) - (tr2.top + tr2.height / 2);
      if (Math.abs(dy) > 1.5) {
        line.style.transform = "scale(" + ratio + ") translateY(" + (dy / ratio).toFixed(1) + "px)";
      }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fitStickers);
  else fitStickers();
  [700, 1600, 3000].forEach(function (ms) { setTimeout(fitStickers, ms); });
  window.addEventListener("resize", function () { setTimeout(fitStickers, 250); });
})();

/* --- round 14: archive photo wall -> six drawings ------------------------- */
(function () {
  var ART = [
    { frame: "Archive Photo Center", file: "a-center.webp", ratio: 974 / 1200 },
    { frame: "Archive Photo L1", file: "a-l1.webp", ratio: 466 / 564 },
    { frame: "Archive Photo L2", file: "a-l2.webp", ratio: 1118 / 1200 },
    { frame: "Archive Photo L3", file: "a-l3.webp", ratio: 1 },
    { frame: "Archive Photo L4", file: "a-l4.webp", ratio: 1200 / 675 },
    { frame: "Archive Photo R1", file: "a-r1.webp", ratio: 1200 / 848 }
  ];
  function applyArchive() {
    var stage = document.querySelector('[data-framer-name="Archive Stage"]');
    if (!stage) return false;
    ART.forEach(function (item) {
      var frame = stage.querySelector('[data-framer-name="' + item.frame + '"]');
      if (!frame) return;
      var img = frame.querySelector("img");
      if (!img) return;
      var url = "/My-Website/media/archive/" + item.file;
      if (img.getAttribute("src") === url) return;
      img.removeAttribute("srcset");
      img.setAttribute("src", url);
      img.style.objectFit = "cover";
      var r = frame.getBoundingClientRect();
      if (item.ratio > 1.08 && r.height > 0) {
        frame.style.width = Math.round(r.height * item.ratio) + "px";
      }
    });
    return true;
  }
  function boot() { if (!applyArchive()) { setTimeout(applyArchive, 1200); setTimeout(applyArchive, 3000); } }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  [1500, 3000, 5000].forEach(function (ms) { setTimeout(applyArchive, ms); });
})();

/* --- round 15: replace the stock tiles and the portrait ------------------- */
(function () {
  var SWAPS = [
    { frame: 'Portrait', file: '/My-Website/media/avatar-yike.jpg' },
    { frame: 'Archive Photo R2', file: '/My-Website/media/art-jett.jpg' },
    { frame: 'Archive Photo R3', file: '/My-Website/media/art-clove.jpg' },
    { frame: 'Archive Photo R4', file: '/My-Website/media/art-sketch.jpg' }
  ];
  var busy = false;
  function applySwaps() {
    if (busy) return;
    busy = true;
    try {
      for (var i = 0; i < SWAPS.length; i++) {
        var s = SWAPS[i];
        var frames = document.querySelectorAll('[data-framer-name="' + s.frame + '"]');
        for (var j = 0; j < frames.length; j++) {
          var img = frames[j].querySelector('img');
          if (!img) continue;
          if (img.getAttribute('src') === s.file) continue;
          img.removeAttribute('srcset');
          img.removeAttribute('sizes');
          img.setAttribute('src', s.file);
          img.style.objectFit = 'cover';
        }
      }
    } finally { busy = false; }
  }
  function boot() {
    applySwaps();
    [800, 1600, 2600, 4200].forEach(function (ms) { setTimeout(applySwaps, ms); });
    if (window.MutationObserver) {
      new MutationObserver(applySwaps).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  // round 16: the nav CTA still says "let's talk" inside the Framer bundle, and
  // hydration rewrites the DOM after load, so rename it here instead of in the
  // HTML. Same for its target: /My-Website/about/ replaces /My-Website/contact/.
  (function () {
    function aboutUrl() {
      // local mirror is served from the domain root, GitHub Pages from /My-Website/
      var probe = document.querySelector('link[href*="/My-Website/"],script[src*="/My-Website/"],img[src*="/My-Website/"]');
      return (probe ? '/My-Website/' : '/') + 'about/';
    }
    function relabel(a) {
      var label = /[A-Z]{4}/.test(a.textContent) ? 'ABOUT ↗' : 'about ↗';
      var walker = document.createTreeWalker(a, NodeFilter.SHOW_TEXT, null);
      var node, hit = false;
      while ((node = walker.nextNode())) {
        if (/let[’']?s\s*talk/i.test(node.nodeValue)) {
          node.nodeValue = label;
          hit = true;
        }
      }
      a.setAttribute('href', aboutUrl());
      a.setAttribute('data-about-cta', '1');
      return hit;
    }
    function sweep() {
      var list = document.querySelectorAll('a[href]:not([data-about-cta])');
      for (var i = 0; i < list.length; i++) {
        var a = list[i];
        var t = a.textContent || '';
        if (/let[’']?s\s*talk/i.test(t) && t.length < 40) relabel(a);
      }
    }
    sweep();
    [300, 900, 1800, 3200].forEach(function (ms) { setTimeout(sweep, ms); });
    var mo = new MutationObserver(function () { sweep(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  })();
})();

/* --- round 17: visual journey folders --- */
(function () {
  var MAP = {
    'Base scene': '/My-Website/media/journey/s1-a-floor-bp.webp',
    'Core movement': '/My-Website/media/journey/s2-b-run.webp',
    'Collision systems': '/My-Website/media/journey/s3-c-rocks-1400.webp',
    'Full content': '/My-Website/media/journey/s2-a-island.webp',
    'The shop': '/My-Website/media/journey/s4-b-shop.webp',
    'Final packaging': '/My-Website/media/journey/s3-d-gameover.webp'
  };
  var busy = false;
  function sweep() {
    if (busy) return;
    busy = true;
    try {
      var imgs = document.querySelectorAll('[data-framer-name="Service Folders"] img[alt], [data-framer-name="Services"] img[alt]');
      for (var i = 0; i < imgs.length; i++) {
        var img = imgs[i];
        var want = MAP[(img.getAttribute('alt') || '').trim()];
        if (!want) continue;
        if ((img.getAttribute('src') || '') === want) continue;
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.setAttribute('src', want);
        img.style.objectFit = 'cover';
      }
    } finally { busy = false; }
  }
  function boot() {
    sweep();
    [700, 1500, 2600, 4000].forEach(function (ms) { setTimeout(sweep, ms); });
    if (window.MutationObserver) {
      new MutationObserver(sweep).observe(document.documentElement, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'alt']
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* --- round 18: fan mail stamps --- */
(function () {
  var STAMPS = [
    '/My-Website/media/journey/s4-a-menu-final.webp',
    '/My-Website/media/journey/s3-e-street.webp',
    '/My-Website/media/journey/s3-d-gameover.webp'
  ];
  var busy = false;
  function sweep() {
    if (busy) return;
    busy = true;
    try {
      var deck = document.querySelector('[data-framer-name="Fan Mail Deck"]');
      if (!deck) return;
      var imgs = deck.querySelectorAll('img');
      for (var i = 0; i < imgs.length && i < STAMPS.length; i++) {
        var img = imgs[i];
        if ((img.getAttribute('src') || '') === STAMPS[i]) continue;
        img.removeAttribute('srcset');
        img.removeAttribute('sizes');
        img.setAttribute('src', STAMPS[i]);
        img.style.objectFit = 'cover';
      }
    } finally { busy = false; }
  }
  function boot() {
    sweep();
    [700, 1500, 2600, 4000].forEach(function (ms) { setTimeout(sweep, ms); });
    if (window.MutationObserver) {
      new MutationObserver(sweep).observe(document.documentElement, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['src']
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
