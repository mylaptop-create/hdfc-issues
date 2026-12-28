// Theme: default light, remembered choice, no flash.
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('themeBtn');
  var icon = document.getElementById('themeIcon');
  var moon = 'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z';
  var sun = 'M12 4V2m0 20v-2m8-8h2m-20 0h2m11.3-7.3 1.4-1.4M6.3 17.7l-1.4 1.4m0-14.2 1.4 1.4m9.4 9.4 1.4 1.4M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z';

  function paint() {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (icon) icon.setAttribute('d', dark ? sun : moon);
    if (btn) btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#0d0e10' : '#faf9f7');
  }

  if (btn) {
    paint();
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('hdl-theme', next); } catch (e) {}
      paint();
    });
  }
})();

// Scroll reveal
(function () {
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if (!('IntersectionObserver' in window) || !items.length) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();

// Active nav marker: colour plus an aria-current flag, not colour alone
(function () {
  var links = [].slice.call(document.querySelectorAll('.nav a[data-nav]'));
  var targets = links.map(function (a) { return document.getElementById(a.getAttribute('data-nav')); }).filter(Boolean);
  if (!targets.length || !('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      links.forEach(function (a) {
        var on = a.getAttribute('data-nav') === en.target.id;
        a.classList.toggle('active', on);
        if (on) { a.setAttribute('aria-current', 'true'); }
        else { a.removeAttribute('aria-current'); }
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach(function (t) { io.observe(t); });
})();

// Image lightbox for screenshot evidence
(function () {
  var box = document.getElementById('lightbox');
  if (!box) return;
  var img = document.getElementById('lbImg');
  var cap = document.getElementById('lbCap');
  var close = document.getElementById('lbClose');
  var opener = null;

  function focusables() {
    return [].slice.call(box.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return el.offsetParent !== null; });
  }

  function hide() {
    box.classList.remove('open');
    box.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    img.removeAttribute('src');
    if (opener) { opener.focus(); opener = null; }
  }

  function show(src, caption, trigger) {
    opener = trigger || null;
    img.src = src;
    img.alt = caption || '';
    cap.textContent = caption || '';
    box.classList.add('open');
    box.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
    close.focus();
  }

  box.setAttribute('aria-hidden', 'true');

  document.addEventListener('click', function (e) {
    var a = e.target.closest('.js-lightbox');
    if (!a) return;
    e.preventDefault();
    show(a.getAttribute('href'), a.getAttribute('data-cap'), a);
  });
  close.addEventListener('click', hide);
  box.addEventListener('click', function (e) { if (e.target === box) hide(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') { hide(); return; }
    if (e.key === 'Tab') {
      // keep focus inside the modal: cycle through its visible controls
      var list = focusables();
      if (!list.length) { e.preventDefault(); return; }
      var i = list.indexOf(document.activeElement);
      if (e.shiftKey) {
        e.preventDefault();
        list[(i <= 0 ? list.length : i) - 1].focus();
      } else {
        e.preventDefault();
        list[(i + 1) % list.length].focus();
      }
    }
  });
})();
