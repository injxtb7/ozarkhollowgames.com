/* Small, dependency-free. No network calls, no storage, no tracking. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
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
})();
