/* Карусель первого экрана. Листается сама каждые 6 секунд — столько длятся ролики шапки
   (владелец 25.09.2026): слайд меняется, когда ролик доиграл. Человек листает стрелкой
   или свайпом, и после этого у слайда снова полные 6 секунд.
   Наведение мыши не останавливает. Пауза — по кнопке, пока вкладка скрыта, шапка ушла
   с экрана, открыто окно заявки или по шапке ходят клавишей Tab. */
(function () {
  var box = document.querySelector('[data-hero]');
  if (!box) return;
  var slides = box.querySelectorAll('.hsl');
  var next = box.querySelector('.v2n');
  if (slides.length < 2 || !next) return;

  var stop = document.createElement('button');
  stop.className = 'hero-pause';
  stop.type = 'button';
  var held = false;
  next.before(stop);
  var STEP = 6000;
  var i = 0;

  /* Фон слайдов, кроме первого, лежит в data-bg и подставляется после загрузки
     страницы: иначе телефон на первом экране тянет все фоны разом (1,5 МБ).
     Перед показом слайда фон ставится сразу — на случай, если листают раньше. */
  function paint(el) {
    var ph = el && el.querySelector('[data-bg]');
    if (ph) { ph.style.backgroundImage = 'url(' + ph.getAttribute('data-bg') + ')'; ph.removeAttribute('data-bg'); }
  }
  function paintAll() { slides.forEach ? slides.forEach(paint) : [].forEach.call(slides, paint); }
  if (document.readyState === 'complete') setTimeout(paintAll, 300);
  else window.addEventListener('load', function () { setTimeout(paintAll, 300); });
  var timer = null;
  next.setAttribute('aria-label', 'Следующий экран, 2 из ' + slides.length);
  function show(n) {
    slides[i].classList.remove('is-on');
    slides[i].setAttribute('aria-hidden', 'true');
    i = (n + slides.length) % slides.length;
    paint(slides[i]);
    slides[i].classList.add('is-on');
    slides[i].removeAttribute('aria-hidden');
    box.querySelectorAll('video').forEach(function (v) { v.pause(); });
    var v = slides[i].querySelector('video');
    if (v && !calm) v.currentTime = 0;
    next.setAttribute('aria-label',
      'Следующий экран, ' + ((i + 2 > slides.length) ? 1 : i + 2) + ' из ' + slides.length);
    plan();
  }
  next.addEventListener('click', function () { show(i + 1); });

  var start = null;
  box.addEventListener('touchstart', function (e) {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  box.addEventListener('touchcancel', function () { start = null; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (!start) return;
    var dx = e.changedTouches[0].clientX - start.clientX;
    var dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, 1.2 * Math.abs(dy))) show(i + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Автолистание. По фокусу стоим, только если последней нажата клавиша Tab:
     Chrome фокусирует и кнопку, нажатую мышью, — тогда пауза была бы вечной,
     а без паузы фокус с клавиатуры пропал бы на скрытом слайде. */
  var cb = document.getElementById('callback');
  var seen = true;   /* без IntersectionObserver считаем, что шапка на экране */
  var kb = false;
  function paused() {
    return held || document.hidden || !seen || (cb && !cb.hidden) ||
      (kb && box.contains(document.activeElement) && document.activeElement !== stop);
  }
  /* «уменьшить движение» в системе — сами не листаем, только стрелкой и свайпом */
  var motion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  var calm = motion && motion.matches;
  function syncMotion() {
    calm = motion && motion.matches;
    if (calm && document.activeElement === stop) next.focus({ preventScroll: true });
    stop.hidden = !!calm;
    stop.classList.toggle('is-held', held);
    stop.title = held ? 'Продолжить показ слайдов' : 'Приостановить показ слайдов';
    stop.setAttribute('aria-label', stop.title);
    plan();
  }
  stop.addEventListener('click', function () {
    held = !held;
    syncMotion();
  });
  if (motion && motion.addEventListener) motion.addEventListener('change', syncMotion);
  function plan() {
    clearTimeout(timer);
    var run = !calm && !paused();
    var video = slides[i].querySelector('video');
    if (video) {
      if (!run) { video.autoplay = false; video.pause(); }
      else if (video.paused) video.play().catch(function () {});
    }
    if (run) timer = setTimeout(function () { show(i + 1); }, STEP);
  }

  document.addEventListener('visibilitychange', plan);
  if (cb && window.MutationObserver) {
    new MutationObserver(plan).observe(cb, { attributes: true, attributeFilter: ['hidden'] });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Tab') kb = true; }, true);
  document.addEventListener('pointerdown', function () { if (kb) { kb = false; plan(); } }, true);
  box.addEventListener('focusin', function () { if (kb) plan(); });
  /* во время focusout фокус ещё не перешёл на новый элемент */
  box.addEventListener('focusout', function () { if (kb) setTimeout(plan, 0); });
  if (window.IntersectionObserver) {
    /* на экране — видна хотя бы половина шапки или половина окна, если шапка выше окна */
    new IntersectionObserver(function (list) {
      var e = list[list.length - 1];
      var half = Math.min(e.boundingClientRect.height, window.innerHeight) / 2;
      var now = e.isIntersecting && e.intersectionRect.height >= half;
      if (now !== seen) { seen = now; plan(); }
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] }).observe(box);
  }
  /* ролик первого слайда стартует чуть позже страницы — отсчёт 6 секунд от его начала */
  var v0 = slides[0].querySelector('video');
  if (v0) v0.addEventListener('playing', function once() { v0.removeEventListener('playing', once); if (i === 0) plan(); });
  syncMotion();
})();
