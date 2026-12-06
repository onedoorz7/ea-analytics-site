/* EA Analytics site script: theme switch, phone menu, booking bar, reveals and the small live pieces.
   No libraries. Everything degrades to static content without JS or with reduced motion. */
(function () {
  var doc = document.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = location.pathname.replace(/^\/|\/$/g, '') || 'home';

  function ev(name) {
    try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: name + ' / ' + page, title: document.title, event: true }); } catch (e) {}
  }
  function onView(el, fn, threshold) {
    if (!('IntersectionObserver' in window)) { fn(el); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } });
    }, { threshold: threshold || 0.15 });
    io.observe(el);
  }
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- theme: dark = code view, light = dashboard view ---------- */
  var modeBtns = $$('.mode button');
  var themeHooks = [];
  function setTheme(t, save) {
    doc.setAttribute('data-theme', t);
    modeBtns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === t)); });
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.content = t === 'light' ? '#f4f5f8' : '#0b0f1a';
    if (save) try { localStorage.setItem('ea-theme', t); } catch (e) {}
    themeHooks.forEach(function (f) { f(t); });
  }
  window.eaTheme = { onChange: function (f) { themeHooks.push(f); } };
  setTheme(doc.getAttribute('data-theme') || 'dark');
  function anchor() {
    var els = $$('main > section, main > article, main > div'), fb = null;
    for (var i = 0; i < els.length; i++) {
      var r = els[i].getBoundingClientRect();
      if (r.top >= 40 && r.top < innerHeight * 0.7) return { el: els[i], off: r.top };
      if (!fb && r.bottom > 96) fb = { el: els[i], off: r.top };
    }
    return fb;
  }
  function switchView(t) {
    if (doc.getAttribute('data-theme') === t) return;
    ev(t === 'light' ? 'view-dashboard' : 'view-code');
    var a = anchor();
    function apply() { setTheme(t, true); if (a) window.scrollBy(0, a.el.getBoundingClientRect().top - a.off); }
    if (reduced) { apply(); return; }
    if (document.startViewTransition) { document.startViewTransition(apply); return; }
    doc.classList.add('vswitch');
    setTimeout(function () { apply(); requestAnimationFrame(function () { doc.classList.remove('vswitch'); }); }, 170);
  }
  modeBtns.forEach(function (b) { b.addEventListener('click', function () { switchView(b.getAttribute('data-m')); }); });

  /* ---------- phone menu ---------- */
  var mb = document.querySelector('.menu-btn');
  if (mb) {
    var setMenu = function (open) { doc.classList.toggle('menu-open', open); mb.setAttribute('aria-expanded', String(open)); };
    mb.addEventListener('click', function () { setMenu(!doc.classList.contains('menu-open')); });
    $$('.sheet a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- phone booking bar: appears after the first screen ---------- */
  var mbar = document.querySelector('.mbar');
  var hero = document.querySelector('.hero');
  var dots = [];
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = scrollY;
    if (mbar) {
      var foot = document.querySelector('footer');
      var nearEnd = foot && foot.getBoundingClientRect().top < innerHeight;
      mbar.classList.toggle('show', y > innerHeight * 0.6 && !nearEnd && !doc.classList.contains('menu-open'));
    }
    dots.forEach(function (d) { d.fade(y); });
    if (prog) prog.update();
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- reveals ---------- */
  doc.classList.add('js');
  $$('.rv, .rvs, .steps, .spark').forEach(function (el) { onView(el, function (e) { e.classList.add('in'); }, 0.12); });

  /* ---------- typing: .cmd lines and SQL windows ---------- */
  function segsOf(el) {
    var out = [];
    (function walk(n, cls) {
      [].forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) { if (c.textContent) out.push([c.textContent, cls]); }
        else if (c.nodeType === 1) walk(c, c.className || cls);
      });
    })(el, '');
    return out;
  }
  function type(el, speed, done) {
    var segs = segsOf(el);
    el.textContent = '';
    var caret = document.createElement('span'); caret.className = 'caret'; el.appendChild(caret);
    var si = 0, ci = 0, node;
    (function tick() {
      if (si >= segs.length) { setTimeout(function () { if (!el.hasAttribute('data-keep')) caret.remove(); if (done) done(); }, 300); return; }
      var s = segs[si];
      if (ci === 0) { node = s[1] ? document.createElement('span') : document.createTextNode(''); if (s[1]) node.className = s[1]; el.insertBefore(node, caret); }
      node.textContent += s[0][ci++];
      if (ci >= s[0].length) { si++; ci = 0; }
      setTimeout(tick, speed);
    })();
  }
  $$('.cmd').forEach(function (el) {
    if (reduced) return;
    var h = el.offsetHeight; el.style.minHeight = h + 'px';
    onView(el, function () { type(el, el.getAttribute('data-speed') ? +el.getAttribute('data-speed') : 26); }, 0.5);
  });
  $$('.term').forEach(function (t) {
    var q = t.querySelector('.tq'), o = t.querySelector('.to');
    if (!q || !o) return;
    function rows() { o.classList.add('show'); $$('.tr', o).forEach(function (r, i) { setTimeout(function () { r.classList.add('in'); }, reduced ? 0 : 150 * i); }); }
    if (reduced || doc.getAttribute('data-theme') === 'light') { rows(); }
    themeHooks.push(function (th) { if (th === 'light') rows(); });
    if (reduced) return;
    q.style.minHeight = q.offsetHeight + 'px';
    var html = q.innerHTML; q.innerHTML = '';
    onView(t, function () { q.innerHTML = html; type(q, 14, rows); }, 0.4);
  });

  /* ---------- numbers count up ---------- */
  $$('[data-count]').forEach(function (el) {
    if (reduced) return;
    var target = parseFloat(el.getAttribute('data-count'));
    var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var pre = el.getAttribute('data-pre') || '', suf = el.getAttribute('data-suf') || '';
    var fmt = function (v) { return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf; };
    if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave the final value
    el.textContent = fmt(0);
    onView(el, function () {
      var t0 = performance.now(), dur = 1300;
      (function step(now) {
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(target * e);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }, 0.6);
  });

  /* ---------- charts: measure line length for the draw-in ---------- */
  $$('.spark .ln').forEach(function (p) { try { p.style.setProperty('--len', Math.ceil(p.getTotalLength())); } catch (e) {} });

  /* ---------- faint drifting dots behind the hero, fading on scroll ---------- */
  $$('.hero[data-dots]').forEach(function (h) {
    if (reduced) return;
    var cv = document.createElement('canvas'); cv.className = 'dots'; cv.setAttribute('aria-hidden', 'true');
    h.insertBefore(cv, h.firstChild);
    var cx = cv.getContext('2d'); if (!cx) return;
    var W, H, dpr, P = [], running = false, alpha = 1, rgb = '233,191,99', ink = '255,255,255';
    function colors() { var s = getComputedStyle(doc); rgb = s.getPropertyValue('--kwrgb').trim() || rgb; ink = s.getPropertyValue('--fg').trim() || ink; }
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1); W = h.offsetWidth; H = h.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, W * H / 9000));
      P = []; for (var i = 0; i < n; i++) P.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .12, vy: -.04 - Math.random() * .12, r: Math.random() < .2 ? 1.6 : 1, g: Math.random() < .25, a: .25 + Math.random() * .5 });
    }
    function draw() {
      if (!running) return;
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i]; p.x += p.vx; p.y += p.vy;
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        if (p.x < -4) p.x = W + 4; else if (p.x > W + 4) p.x = -4;
        cx.fillStyle = 'rgba(' + (p.g ? rgb : ink) + ',' + (p.a * (p.g ? .55 : .22)) + ')';
        cx.fillRect(p.x, p.y, p.r, p.r);
      }
      requestAnimationFrame(draw);
    }
    function start() { if (!running && alpha > 0 && !document.hidden) { running = true; requestAnimationFrame(draw); } }
    function stop() { running = false; }
    colors(); size(); start();
    themeHooks.push(colors);
    addEventListener('resize', function () { size(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    dots.push({ fade: function (y) { alpha = Math.max(0, 1 - y / (innerHeight * 0.45)); cv.style.opacity = alpha; if (alpha === 0) stop(); else start(); } });
  });

  /* ---------- articles: reading progress and table of contents ---------- */
  var prog = null;
  var pe = document.querySelector('.progress'), prose = document.querySelector('.prose');
  if (pe && prose) {
    prog = { update: function () {
      var r = prose.getBoundingClientRect(), total = r.height - innerHeight * 0.6;
      pe.style.transform = 'scaleX(' + Math.max(0, Math.min(1, -r.top / Math.max(1, total))) + ')';
    } };
  }
  var tocLinks = $$('.toc a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    tocLinks.forEach(function (a) { var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { tocLinks.forEach(function (a) { a.classList.remove('on'); }); if (map[e.target.id]) map[e.target.id].classList.add('on'); } });
    }, { rootMargin: '-80px 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { tio.observe(document.getElementById(id)); });
  }

  /* FAQ opens are a useful signal of what buyers ask */
  $$('.faq details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) ev('faq-open'); });
  });

  /* ---------- the work: switchable exhibits, auto-advancing while in view ---------- */
  $$('.ex').forEach(function (ex) {
    var tabs = $$('[role=tab]', ex), panels = $$('[role=tabpanel]', ex), cur = 0, seen = false;
    function count(p) {
      var b = p.querySelector('[data-x]'); if (!b || reduced) return;
      var t = parseFloat(b.getAttribute('data-x')), dec = (b.getAttribute('data-x').split('.')[1] || '').length, suf = b.getAttribute('data-suf') || '', t0 = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - t0) / 1000), e = 1 - Math.pow(1 - k, 3);
        b.textContent = (t * e).toFixed(dec) + suf;
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    function show(i, user) {
      i = (i + tabs.length) % tabs.length;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.hidden = k !== i; p.classList.remove('on'); });
      void panels[i].offsetWidth; panels[i].classList.add('on');
      count(panels[i]); cur = i;
      if (user) { ex.classList.remove('auto'); ev('work-' + tabs[i].getAttribute('data-n')); }
    }
    panels.forEach(function (p, k) { if (k) p.classList.remove('on'); });
    panels[0].classList.remove('on');
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { show(k, true); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); show(cur + d, true); tabs[cur].focus(); }
      });
      t.querySelector('.pg').addEventListener('animationend', function () { if (ex.classList.contains('auto')) show(cur + 1); });
    });
    var sx = null, sy = 0, body = ex.querySelector('.ex-body');
    body.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    body.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    if (!reduced) ex.classList.add('auto');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          ex.classList.toggle('run', e.isIntersecting);
          if (e.isIntersecting && !seen) { seen = true; show(0); }
        });
      }, { threshold: 0.45 }).observe(ex);
    } else show(0);
    ex.addEventListener('mouseenter', function () { ex.classList.remove('run'); });
    ex.addEventListener('mouseleave', function () { ex.classList.add('run'); });
  });

  /* ---------- phones: tools marquee and swipeable quotes ---------- */
  $$('.stack.hstack').forEach(function (st) {
    if (reduced) return;
    var items = $$('[role=listitem]', st); if (!items.length) return;
    var mq = document.createElement('span'); mq.className = 'mq';
    items.forEach(function (it) { mq.appendChild(it); });
    items.forEach(function (it) { var c = it.cloneNode(true); c.className = 'mqc'; c.removeAttribute('role'); c.setAttribute('aria-hidden', 'true'); mq.appendChild(c); });
    var vp = document.createElement('span'); vp.className = 'mqv'; vp.appendChild(mq); st.appendChild(vp); st.classList.add('mqon');
  });
  $$('.quotes').forEach(function (q) {
    var cards = $$('.qt', q); if (cards.length < 2) return;
    var nav = document.createElement('div'); nav.className = 'qdots';
    var dotsQ = cards.map(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Quote ' + (i + 1));
      b.addEventListener('click', function () { q.dataset.stopped = '1'; stopQ(); go(i); });
      nav.appendChild(b); return b;
    });
    q.parentNode.insertBefore(nav, q.nextSibling);
    function go(i) { q.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduced ? 'auto' : 'smooth' }); }
    function mark() {
      var i = Math.round(q.scrollLeft / Math.max(1, cards[1].offsetLeft - cards[0].offsetLeft));
      dotsQ.forEach(function (d, k) { if (k === i) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      return i;
    }
    q.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true });
    mark();
    var timer = null, vis = false;
    function stopQ() { clearInterval(timer); timer = null; }
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (n) { q.addEventListener(n, function () { q.dataset.stopped = '1'; stopQ(); }, { passive: true }); });
    if (!reduced && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        vis = es[0].isIntersecting;
        if (vis && timer === null && !q.dataset.stopped && getComputedStyle(nav).display !== 'none') timer = setInterval(function () { if (vis) go((mark() + 1) % cards.length); }, 6000);
        if (!vis && timer) { stopQ(); }
      }, { threshold: 0.6 }).observe(q);
    }
  });

  onScroll();
})();
