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
