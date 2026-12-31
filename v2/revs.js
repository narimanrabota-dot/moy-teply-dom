/* Общее окно отзывов, видео на главной и галерей строительства.
   Источник назначаем только после нажатия. */
(function () {
  var root = document.getElementById('rvw');
  if (!root) return;
  var v    = document.getElementById('rvwV'),
      t    = document.getElementById('rvwT'),
      e    = document.getElementById('rvwE'),
      x    = document.getElementById('rvwX'),
      prev = document.getElementById('rvwPrev'),
      next = document.getElementById('rvwNext'),
      box  = v.parentNode,
      frame = null, list = [], cur = 0, curName = '', last = null;

  // Старые страницы поставляют div. Нативный dialog делает фон недоступным до закрытия.
  var w = document.createElement('dialog');
  w.id = root.id; w.className = root.className;
  w.setAttribute('aria-label', root.getAttribute('aria-label') || 'Просмотр');
  w.append(...root.childNodes);
  root.replaceWith(w);
  var stage = document.createElement('div');
  stage.className = 'rvw__stage';
  box.replaceWith(stage); stage.appendChild(box);

  var retry = document.createElement('button');
  retry.type = 'button'; retry.className = 'rvw__retry'; retry.textContent = 'Повторить';
  e.setAttribute('role','status');
  e.replaceChildren('Не удалось загрузить видео', retry);
  retry.addEventListener('click', function () { x.focus(); render(); });

  function reset() {
    if (frame) { frame.remove(); frame = null; }
    if (v.hasAttribute('src')) { v.pause(); v.removeAttribute('src'); v.load(); }
    v.hidden = true;
    e.classList.remove('on');
    box.style.removeProperty('--rvw-ratio');
  }

  function fit(width, height) {
    if (width && height) box.style.setProperty('--rvw-ratio', width / height);
  }
  v.addEventListener('loadedmetadata', function () { fit(v.videoWidth, v.videoHeight); });
  v.addEventListener('error', function () {
    if (!w.open || !v.hasAttribute('src') || !v.error) return;
    console.warn('Не удалось загрузить видео', v.getAttribute('src'), v.error.code);
    var active = document.activeElement === v;
    v.hidden = true; box.style.removeProperty('--rvw-ratio');
    e.classList.add('on');
    if (active) retry.focus();
  });

  function render() {
    reset();
    var it = list[cur], caption = it.c || '';
    if (caption === curName || caption === curName + ' · часть ' + (cur + 1)) caption = '';
    var count = list.length > 1 ? (cur + 1) + '\u00a0из\u00a0' + list.length : '';
    t.textContent = [curName, count, caption].filter(Boolean).join(' · ');
    t.scrollTop = 0;
    prev.hidden = next.hidden = list.length < 2;

    if (it.t === 'i') {
      frame = document.createElement('img');
      frame.onload = function () { if (frame === this) fit(this.naturalWidth, this.naturalHeight); };
      frame.src = it.s; frame.alt = it.c || curName;
      box.appendChild(frame);
    } else if (it.s.indexOf('http') === 0) {
      frame = document.createElement('iframe');
      frame.src = it.s; frame.title = curName; frame.loading = 'lazy';
      frame.setAttribute('allow', 'autoplay; fullscreen; encrypted-media');
      frame.setAttribute('allowfullscreen', '');
      box.appendChild(frame);
    } else {
      v.hidden = false;
      v.src = it.s; v.play().catch(function () {});
    }
  }

  function step(d) { cur = (cur + d + list.length) % list.length; render(); }

  function open(b, homeSrc, horizontal) {
    curName = b.dataset.t || '';
    if (b.dataset.items) {
      try { list = JSON.parse(b.dataset.items); } catch (err) { list = []; }
    } else {
      list = [{ t: 'v', s: homeSrc || b.dataset.embed || b.dataset.src }];
    }
    if (!list.length || !list[0].s) return;
    cur = 0; last = b;
    w.classList.toggle('hvm', !!homeSrc);
    v.classList.toggle('hvm__v', !!homeSrc);
    x.classList.toggle('hvm__x', !!homeSrc);
    w.classList.add('on');
    w.showModal();
    render();
    if (homeSrc && !horizontal) fit(9,16);
    x.focus({preventScroll:true});
  }
  window.hvOpen = function (src, btn, horizontal) { open(btn, src, horizontal); };

  function close() {
    if (!w.open) return;
    w.close(); w.classList.remove('on');
    reset();
    if (last && last.isConnected) last.focus({preventScroll:true});
  }

  // Дать браузеру пройти все встроенные кнопки video, затем вернуть Tab в начало.
  var end = document.createElement('span');
  end.tabIndex = 0; end.style.position = 'absolute';
  end.addEventListener('focus', function () { x.focus({preventScroll:true}); });
  w.appendChild(end);
  x.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Tab' || !ev.shiftKey) return;
    ev.preventDefault();
    var target = !next.hidden ? next : !v.hidden ? v : frame || retry;
    target.focus({preventScroll:true});
  });
  document.querySelectorAll('.rev,.pc[data-items],.c[data-items]').forEach(function (b) {
    b.addEventListener('click', function () { open(b); });
  });
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
  x.addEventListener('click', close);
  w.addEventListener('click', function (ev) { if (ev.target === w || ev.target === stage) close(); });
  w.addEventListener('cancel', function (ev) { ev.preventDefault(); close(); });
  w.addEventListener('keydown', function (ev) {
    if (ev.target === v || list.length < 2) return;
    if (ev.key === 'ArrowLeft') step(-1);
    if (ev.key === 'ArrowRight') step(1);
  });

  // Жест по шкале оставляем плееру, по остальной части кадра листаем галерею.
  var start = null;
  w.addEventListener('touchstart', function (ev) {
    start = ev.touches.length === 1 && list.length > 1 ? ev.touches[0] : null;
    if (start && ev.target === v && start.clientY > v.getBoundingClientRect().bottom - 72) start = null;
  }, { passive: true });
  w.addEventListener('touchcancel', function () { start = null; }, { passive: true });
  w.addEventListener('touchend', function (ev) {
    if (!start) return;
    var dx = ev.changedTouches[0].clientX - start.clientX;
    var dy = ev.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(48, 1.2 * Math.abs(dy))) step(dx < 0 ? 1 : -1);
  }, { passive: true });
}());
