/* Small, dependency-free. No network calls, no storage, no tracking. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nt = document.getElementById('navtoggle'), hd = document.querySelector('header.site');
  if (nt && hd) nt.addEventListener('click', function () { var o = hd.classList.toggle('open'); nt.setAttribute('aria-expanded', o); });
  // Moon: tap it. Lines are from the game's own text.
  var moon = document.getElementById('moon'), say = document.getElementById('moonsay');
  if (moon && say) {
    var lines = ["The ridge has been loud.", "A pale light hangs over the green, with no hand under it.", "The hills have gone thin, child."], i = 0;
    var glow = document.querySelector('.moonglow');
    moon.addEventListener('click', function () {
      say.textContent = lines[i++ % lines.length];
      say.classList.add('on');
      if (glow && !reduce) { glow.classList.remove('flare'); void glow.offsetWidth; glow.classList.add('flare'); }
      else if (glow) { glow.classList.add('still-bright'); setTimeout(function () { glow.classList.remove('still-bright'); }, 1200); }
    });
  }
  // Creature cards: tap or press Enter/Space to turn over.
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('click', function () {
      var on = c.classList.toggle('flipped');
      c.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });
  // Something watching from the trees, once, when the footer comes into view.
  var peek = document.getElementById('peek'), psay = document.getElementById('peek-say');
  if (peek && 'IntersectionObserver' in window) {
    var shown = false, io = new IntersectionObserver(function (es) {
      if (shown || !es[0].isIntersecting) return;
      shown = true; io.disconnect();
      setTimeout(function () { peek.hidden = false; requestAnimationFrame(function () { peek.classList.add('up'); }); }, reduce ? 0 : 1800);
    }, { threshold: 0.6 });
    io.observe(document.querySelector('footer.site'));
    peek.addEventListener('click', function () {
      psay.textContent = 'Keep up if you can.';
      psay.hidden = false;
      setTimeout(function () { psay.hidden = true; peek.classList.remove('up'); }, 2600);
    });
  }

  // ---- Hero magic: lantern light, shy eyes, fireflies and embers, one hidden visitor ----
  var hero = document.querySelector('.hero'), art = hero && hero.querySelector('.hero-art');
  if (hero && art) {
    var dark = document.getElementById('litdark'), lg = document.getElementById('litglow');
    var eyes = [].slice.call(hero.querySelectorAll('.eyes'));
    var zone = document.getElementById('gzone'), ghost = document.getElementById('ghost'), gsay = document.getElementById('ghostsay');
    var LORE = 'A white deer with flowering antlers, and a breath of blue smoke where it steps.';
    var found = false, dwell = 0, clicks = 0, clickT = 0, off = 0, raf = 0, px = 0, py = 0, touchy = false;
    function inZone(x, y) {
      var r = zone.getBoundingClientRect(), pad = 14;
      return x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad;
    }
    function reveal() {
      if (found) return; found = true;
      gsay.textContent = LORE; ghost.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { ghost.classList.add('show'); }); });
      setTimeout(function () { ghost.classList.remove('show'); setTimeout(function () { ghost.hidden = true; }, 1800); }, 8000);
    }
    function frame() {
      raf = 0;
      var r = art.getBoundingClientRect();
      var hr = hero.getBoundingClientRect();
      var lx = px - r.left, ly = py - r.top;
      dark.style.setProperty('--lx', lx + 'px'); dark.style.setProperty('--ly', ly + 'px');
      lg.style.setProperty('--lx', lx + 'px'); lg.style.setProperty('--ly', ly + 'px');
      eyes.forEach(function (e) {
        var b = e.getBoundingClientRect(), dx = px - (b.left + b.width / 2), dy = py - (b.top + b.height / 2);
        e.classList.toggle('shy', dx * dx + dy * dy < 130 * 130);
      });
      if (!found) {
        if (inZone(px, py)) { if (!dwell) dwell = setTimeout(reveal, 1300); } else if (dwell) { clearTimeout(dwell); dwell = 0; }
      }
    }
    function move(e) {
      px = e.clientX; py = e.clientY; touchy = e.pointerType === 'touch';
      clearTimeout(off); hero.classList.add('lit');
      if (ghost && !ghost.dataset.w) { ghost.dataset.w = 1; ghost.querySelector('img').loading = 'eager'; }
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function leave(e) {
      if (dwell) { clearTimeout(dwell); dwell = 0; }
      off = setTimeout(function () { hero.classList.remove('lit'); eyes.forEach(function (x) { x.classList.remove('shy'); }); }, touchy ? 1400 : 80);
    }
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerdown', move, { passive: true });
    hero.addEventListener('pointerleave', leave);
    hero.addEventListener('pointerup', function (e) { if (e.pointerType === 'touch') leave(e); });
    hero.addEventListener('pointercancel', leave);
    hero.addEventListener('click', function (e) {
      if (found || !inZone(e.clientX, e.clientY)) return;
      clearTimeout(clickT); clicks++; clickT = setTimeout(function () { clicks = 0; }, 2500);
      if (clicks >= 3) reveal();
    });
    // fireflies and embers
    var motes = document.getElementById('motes');
    if (motes && !reduce) {
      var n = window.innerWidth < 761 ? 9 : 16;
      for (var k = 0; k < n; k++) {
        var m = document.createElement('i'), ember = k % 3 === 0, s = ember ? 2 + Math.random() * 2 : 2 + Math.random() * 2.5;
        m.className = 'mote ' + (ember ? 'ember' : 'fly');
        m.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (ember ? 55 + Math.random() * 40 : 28 + Math.random() * 55).toFixed(1) + '%;width:' + s.toFixed(1) + 'px;height:' + s.toFixed(1) + 'px;' +
          '--d:' + (10 + Math.random() * 10).toFixed(1) + 's;--dl:-' + (Math.random() * 18).toFixed(1) + 's;' +
          '--dx:' + ((Math.random() - .5) * (ember ? 50 : 120)).toFixed(0) + 'px;--dy:' + (ember ? -(60 + Math.random() * 110) : (Math.random() - .5) * 70).toFixed(0) + 'px';
        motes.appendChild(m);
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { motes.classList.toggle('paused', !es[0].isIntersecting); }).observe(hero);
      }
    }
  }
})();

/* world parallax: scene backdrops drift slower than the page */
(function () {
  var bgs = [].slice.call(document.querySelectorAll('.scene-bg'));
  if (!bgs.length || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var tick = false;
  function run() { tick = false; var vh = innerHeight;
    bgs.forEach(function (b) { var r = b.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      b.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - vh / 2) * -0.18).toFixed(1) + 'px,0)'; }); }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();

/* fireflies: each wanders near its place in the scene; catch one and it blooms into its note */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var open = null, opener = null, busy = null;
  var flies = [].slice.call(document.querySelectorAll('.hs'));
  var st = flies.map(function (f, k) { return { f: f, p: k * 1.9 + 0.7, a: 0.00031 + k * 0.00004, b: 0.00023 + k * 0.00005, sp: 1, want: 1, t: 0, last: 0 }; });
  flies.forEach(function (f, k) {
    function hold() { st[k].want = 0; } function go() { st[k].want = 1; }
    f.addEventListener('pointerenter', hold); f.addEventListener('pointerleave', go);
    f.addEventListener('touchstart', hold, { passive: true }); f.addEventListener('touchend', function () { setTimeout(go, 700); });
    f.addEventListener('focus', hold); f.addEventListener('blur', go);
  });
  if (!reduce && flies.length) {
    var R = Math.min(34, innerWidth * 0.06);
    (function loop(now) {
      st.forEach(function (s) {
        var dt = s.last ? Math.min(now - s.last, 50) : 16; s.last = now;
        s.sp += (s.want - s.sp) * 0.08; if (s.f.getAttribute('aria-expanded') === 'true') s.sp = 0;
        s.t += dt * s.sp;
        var x = Math.sin(s.t * s.a + s.p) * R + Math.sin(s.t * s.a * 2.3 + s.p) * R * 0.35;
        var y = Math.cos(s.t * s.b + s.p) * R * 0.7 + Math.sin(s.t * s.a * 1.7) * R * 0.25;
        s.f.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      });
      requestAnimationFrame(loop);
    })(0);
  }
  function origin(n, btn) { var r = n.getBoundingClientRect(), q = btn.getBoundingClientRect();
    return ((q.left + q.width / 2 - r.left) / r.width * 100).toFixed(1) + '% ' + ((q.top + q.height / 2 - r.top) / r.height * 100).toFixed(1) + '%'; }
  var ROT = 'rotate(-.8deg) ';
  function close(back) { if (!open) return; var n = open, btn = opener; open = opener = null;
    btn.setAttribute('aria-expanded', 'false'); btn.classList.remove('bloom'); if (back) btn.focus();
    if (!n.animate) { n.hidden = true; return; }
    n.style.transformOrigin = origin(n, btn);
    var an = n.animate(reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: ROT + 'scale(1)', opacity: 1 }, { transform: ROT + 'scale(.04)', opacity: 0 }], { duration: reduce ? 160 : 320, easing: 'ease-in' });
    busy = an; an.onfinish = function () { if (open !== n) n.hidden = true; busy = null; }; }
  function show(btn) { var n = document.getElementById(btn.getAttribute('data-note')); if (!n) return;
    if (open === n) { close(true); return; } close(false); if (busy) { busy.finish(); }
    n.hidden = false; open = n; opener = btn; btn.setAttribute('aria-expanded', 'true'); btn.classList.add('bloom');
    if (n.animate) { n.style.transformOrigin = origin(n, btn);
      n.animate(reduce ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: ROT + 'scale(.04)', opacity: 0, filter: 'brightness(2.2)' }, { opacity: 1, offset: .35 }, { transform: ROT + 'scale(1)', opacity: 1, filter: 'brightness(1)' }], { duration: reduce ? 160 : 560, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
    var a = n.querySelector('a'); if (a && !matchMedia('(hover: none)').matches) a.focus({ preventScroll: true }); }
  var moon = document.getElementById('moon'), hg = document.querySelector('.hs.h-game'), viaHs = false;
  flies.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation();
    if (b === hg && moon && open !== document.getElementById('n-game')) { close(false); viaHs = true; moon.click(); viaHs = false; } show(b); }); });
  if (moon && hg) moon.addEventListener('click', function (e) { if (viaHs) return; e.stopPropagation(); if (open !== document.getElementById('n-game')) show(hg); });
  document.querySelectorAll('.nc-x').forEach(function (x) { x.addEventListener('click', function (e) { e.stopPropagation(); close(true); }); });
  document.addEventListener('click', function (e) { if (open && !open.contains(e.target)) close(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
})();

/* depth: art split into layers that shift at different speeds (mouse, tilt, touch drag) */
(function () {
  var art = document.querySelector('.hero-art'), hero = document.querySelector('.hero');
  var DEPTH_ON = false; /* Nick 3:48 PM: no depth effect (switched off, not deleted) */
  if (!DEPTH_ON || !art || !hero) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var tx = 0, ty = 0, x = 0, y = 0, lastIn = -1e9, sx = 0, sy = 0, bx = 0, by = 0;
  function cl(v) { return v < -1 ? -1 : v > 1 ? 1 : v; }
  hero.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return;
    var r = hero.getBoundingClientRect(); tx = cl((e.clientX - r.left) / r.width * 2 - 1); ty = cl((e.clientY - r.top) / r.height * 2 - 1); lastIn = performance.now(); });
  hero.addEventListener('touchstart', function (e) { var t = e.touches[0]; sx = t.clientX; sy = t.clientY; bx = tx; by = ty; }, { passive: true });
  hero.addEventListener('touchmove', function (e) { var t = e.touches[0]; tx = cl(bx + (t.clientX - sx) / 140); ty = cl(by + (t.clientY - sy) / 220); lastIn = performance.now(); }, { passive: true });
  function tilt(e) { if (e.gamma == null) return; tx = cl(e.gamma / 22); ty = cl((e.beta - 40) / 28); lastIn = performance.now(); }
  var D = window.DeviceOrientationEvent, btn = document.querySelector('.tilt-btn');
  var touchTilt = matchMedia('(hover: none) and (pointer: coarse)').matches && ('ontouchstart' in window);
  if (!touchTilt) { /* desktop: mouse only, no tilt pill */ }
  else if (D && typeof D.requestPermission === 'function') {
    if (btn) { btn.hidden = false; btn.addEventListener('click', function (e) { e.stopPropagation();
      D.requestPermission().then(function (p) { if (p === 'granted') addEventListener('deviceorientation', tilt); btn.hidden = true; }).catch(function () { btn.hidden = true; }); }); }
  } else if (D) addEventListener('deviceorientation', tilt);
  (function loop(now) {
    var idle = now - lastIn > 2500, gx = tx, gy = ty;
    if (idle) { gx = Math.sin(now / 3100) * 0.45; gy = Math.cos(now / 4300) * 0.3; }
    x += (gx - x) * 0.06; y += (gy - y) * 0.06;
    art.style.setProperty('--px', x.toFixed(3)); art.style.setProperty('--py', y.toFixed(3));
    requestAnimationFrame(loop);
  })(0);
})();
