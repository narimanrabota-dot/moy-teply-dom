/* Переключатель серий в каталоге. Полоса добавляется разметкой,
   поэтому без JS страница остаётся такой, какой была: видны все серии. */
(function () {
  var bar = document.querySelector('.serbar');
  if (!bar) return;
  var btns = [].slice.call(bar.querySelectorAll('.serbar__b'));
  var sers = [].slice.call(document.querySelectorAll('.ser[data-ser]'));

  function apply(f) {
    sers.forEach(function (s) { s.hidden = f !== 'all' && s.dataset.ser !== f; });
    btns.forEach(function (b) {
      var on = b.dataset.f === f;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    /* хеш держит выбор при перезагрузке и в ссылке, которой делятся */
    var hash = f === 'all' ? '#catalog' : '#catalog=' + f;
    if (location.hash !== hash) history.replaceState(history.state, '', hash);
  }

  /* После фильтра страница становится короче. Если полоса уже прилипла,
     прокрутка оставалась на месте — и человек оказывался в «Отзывах», а не
     у выбранной серии. Поднимаем к первой видимой серии, под полосу. */
  function toTop() {
    var s = sers.filter(function (x) { return !x.hidden; })[0];
    if (!s) return;
    /* низ полосы считаем по месту, где она стоит прилипшей: после скрытия серий
       каталог короче и полосу утягивает вверх вместе с ним — замер её прямо сейчас врёт */
    var stick = (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight;
    var y = s.getBoundingClientRect().top + window.pageYOffset - stick - 24;
    if (window.pageYOffset > y) {
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
    }
  }

  btns.forEach(function (b) {
    b.addEventListener('click', function () { apply(b.dataset.f); toTop(); });
  });

  function fromAddress(initial) {
    var m = /^#catalog(?:=(.*))?$/.exec(location.hash);
    if (!m) return;
    var choice = btns.find(function (b) { return !b.hidden && b.dataset.f === m[1]; });
    apply(choice ? choice.dataset.f : 'all');
    if (!m[1]) return; // у #catalog есть собственный HTML-якорь

    /* Для #catalog=серия браузер не найдёт якорь. Дождёмся раскладки
       обложки и шрифтов, не сбрасывая восстановленное место при «Назад». */
    var target = location.hash;
    var reveal = function () {
      if (location.hash !== target || (initial && window.scrollY > 0)) return;
      bar.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    if (initial) document.fonts.ready.then(function () { requestAnimationFrame(reveal); });
    else requestAnimationFrame(reveal);
  }
  fromAddress(true);
  window.addEventListener('hashchange', function () { fromAddress(false); });
}());
