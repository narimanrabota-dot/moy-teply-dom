/* Поведение шапки. Общий для всех вариантов.
   Чинит: меню за пределами экрана при скролле, залипание меню при resize,
   отсутствие Escape / клика вне / блокировки фона / ловушки фокуса. */
(function () {
  var hdr  = document.querySelector('.hdr');
  var burg = document.querySelector('.burg');
  var mnav = document.getElementById('mnav');
  var sent = document.querySelector('.sentinel');
  if (!hdr) return;

  /* ── шапка «поднялась над контентом» ──
     Маячок высотой 1px в начале потока. Пока он виден — страница вверху.
     rootMargin здесь строго нулевой: отрицательный выводил маячок за границу
     наблюдения ещё до прокрутки, и шапка была уплотнённой всегда. */
  if (sent && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      hdr.classList.toggle('is-stuck', !e[0].isIntersecting);
    }).observe(sent);
  } else {
    var ticking = false;
    function syncStuck() {
      hdr.classList.toggle('is-stuck', window.scrollY > 0);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(syncStuck); }
    }, { passive: true });
    syncStuck();
  }

  if (!burg || !mnav) return;

  var savedY = 0, savedStyle = '';
  var compact = window.matchMedia('(max-width:1140px)');

  /* У шапки одна открытая панель. Enter по-прежнему ведёт по ссылке
     раздела, стрелка вниз открывает его список после Escape. */
  var expanded = null;
  function showSub(link) {
    if (expanded === link) return;
    if (expanded) expanded.setAttribute('aria-expanded', 'false');
    expanded = link;
    if (!link) return;
    link.setAttribute('aria-expanded', 'true');
    link.nextElementSibling.scrollTop = 0;
  }
  hdr.querySelectorAll('.nav__item').forEach(function (item) {
    var link = item.querySelector('a[aria-haspopup]');
    var panel = item.querySelector('.nav__sub');
    if (!link || !panel) return;
    link.setAttribute('aria-expanded', 'false');
    item.addEventListener('pointerenter', function () {
      /* Проход указателя через соседний заголовок не должен прятать
         выбранную с клавиатуры ссылку, пока она ждёт Enter. */
      if (expanded && expanded !== link && expanded.nextElementSibling.contains(document.activeElement)) return;
      showSub(link);
    });
    item.addEventListener('pointerleave', function () {
      if (expanded === link && !item.contains(document.activeElement)) showSub(null);
    });
    item.addEventListener('focusin', function () { showSub(link); });
    item.addEventListener('focusout', function (e) {
      if (expanded === link && !item.contains(e.relatedTarget)) showSub(null);
    });
    link.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown') return;
      var first = panel.querySelector('a[href]');
      if (!first) return;
      e.preventDefault();
      showSub(link);
      first.focus();
    });
  });

  function isOpen() { return mnav.classList.contains('on'); }

  function open() {
    savedY = window.scrollY;
    savedStyle = document.body.style.cssText;
    mnav.classList.add('on');
    burg.setAttribute('aria-expanded', 'true');
    burg.setAttribute('aria-label', 'Закрыть меню');
    document.body.style.cssText =
      'position:fixed;top:' + (-savedY) + 'px;left:0;right:0;width:100%;overflow:hidden';
    mnav.scrollTop = 0;
    var scroller = mnav.querySelector('.mnav__scroll');
    if (scroller) scroller.scrollTop = 0;
    var first = mnav.querySelector('.mnav__tg, a[href]');
    if (first) first.focus({ preventScroll: true });
  }

  function close(returnFocus) {
    if (!isOpen()) return;
    mnav.classList.remove('on');
    burg.setAttribute('aria-expanded', 'false');
    burg.setAttribute('aria-label', 'Меню');
    document.body.style.cssText = savedStyle;
    void document.body.offsetHeight;   /* форс-reflow: без него высота ещё нулевая
                                          и scrollTo зажимается в 0 */
    window.scrollTo({ top: savedY, behavior: 'instant' });
    if (returnFocus !== false) burg.focus({ preventScroll: true });
  }

  burg.addEventListener('click', function () { isOpen() ? close() : open(); });

  /* закрытие по ссылке — closest, а не tagName: внутри <a> бывают вложенные теги */
  mnav.addEventListener('click', function (e) {
    if (e.target.closest('a')) close(false);
  });

  /* Escape + ловушка фокуса */
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || document.querySelector('#callback:not([hidden])')) return;
    if (e.key === 'Escape' && expanded) {
      e.preventDefault();
      if (expanded.parentElement.contains(document.activeElement)) expanded.focus({ preventScroll: true });
      showSub(null);
      return;
    }
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var f = [burg].concat([].filter.call(mnav.querySelectorAll('a[href],button'), function (el) {
      return !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0;
    }));
    var i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0)           { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i < 0 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  });

  /* клик вне меню */
  document.addEventListener('pointerdown', function (e) {
    if (isOpen() && !mnav.contains(e.target) && !burg.contains(e.target) && !e.target.closest('#callback')) close(false);
  });

  /* Даже на широком экране меню может не поместиться при увеличении
     размера букв. Считаем только первую строку, без ширины подменю. */
  var row = hdr.querySelector('.dn'), nav = hdr.querySelector('.nav');
  var brand = hdr.querySelector('.logo'), call = hdr.querySelector('.dn > .btn');
  function fitMenu() {
    var tight = false;
    if (!compact.matches && row && nav && brand && call) {
      var style = getComputedStyle(row);
      var space = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      var need = brand.offsetWidth + call.offsetWidth + 2 * parseFloat(style.columnGap);
      need += (nav.children.length - 1) * parseFloat(getComputedStyle(nav).columnGap);
      for (var i = 0; i < nav.children.length; i++) need += nav.children[i].getBoundingClientRect().width;
      tight = need > space;
    }
    var focused = document.activeElement;
    hdr.classList.toggle('hdr--tight', tight);
    if (compact.matches || tight) {
      showSub(null);
      if (focused === call || (nav && nav.contains(focused))) burg.focus({preventScroll:true});
    } else {
      close(false);
      if (nav && (mnav.contains(focused) || focused === burg)) nav.querySelector('a').focus({preventScroll:true});
    }
  }
  fitMenu();
  window.addEventListener('resize', fitMenu, {passive:true});
  if ('ResizeObserver' in window && row && nav && brand && call) {
    var fitObserver = new ResizeObserver(fitMenu);
    [row, brand, call].forEach(function (el) { fitObserver.observe(el); });
    [].forEach.call(nav.children, function (el) { fitObserver.observe(el); });
  }

  /* ── реальная высота залипшей шапки ────────────────────
     --hdr-h раньше был жёстко записан как 72px и давно разошёлся
     с правдой: шапка занимает 129px и липнет на 16, то есть её низ
     на 145. Всё, что липнет ниже (полоса серий) и все якоря считали
     отступ от устаревшего числа и уезжали под шапку.
     Меряем на самом деле и кладём в --hdr-stick; шапка ещё и
     уплотняется при прокрутке, поэтому пересчитываем на скролл. */
  /* липнет обёртка, поэтому и отступ сверху читаем с неё, а не со шапки */
  var wrap = hdr.closest('.shell--hdr') || hdr;
  var lastH = 0;
  function measure() {
    var h = Math.round(wrap.getBoundingClientRect().bottom);
    if (h === lastH) return;
    lastH = h;
    document.documentElement.style.setProperty('--hdr-stick', h + 'px');
  }
  measure();
  addEventListener('resize', measure, { passive: true });
  addEventListener('scroll', measure, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(hdr);
})();

/* ── типографика: предлоги и союзы не висят в конце строки ──
   «Снято осенью у / готового дома», «Починковский м. / о.» — короткое
   слово приклеиваем неразрывным пробелом к следующему, а тире — к
   предыдущему. Только текст на экране: разметку, скрипты, поля ввода
   и подписи к SEO не трогаем. */
(function () {
  var SHORT = /(^|[\s(«„"])(а|без|в|во|да|для|до|за|и|из|к|ко|ли|на|над|не|ни|но|о|об|от|по|под|при|про|с|со|у|я)\s+(?=[^\s—–-])/gi;
  var DASH = /(\S)\s+([—–]\s)/g;
  /* «26 дней», «2 года», «100 ₽» сохраняем вместе. В «8,1 с террасой»
     короткое слово уже приклеено к следующему, перед ним нужен перенос. */
  var NUM = /(\d)\s+(?!(?:с|в|к|до|и)(?:\s|$))(?=[а-яё₽%])/gi;
  /* размер «9,6 × 8,1» и «терраса 18,3 м²» не рвутся посередине */
  var MUL = /\s+×\s+/g;
  /* разделитель «·» не начинает строку */
  var DOT = /\s+·\s+/g;
  var LBL = /(терраса|дом|площадь|общая)\s+(?=\d)/gi;
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE|NOSCRIPT|TITLE|SVG)$/;
  function fix(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        for (var p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) {
          if (p.nodeType === 1 && (SKIP.test(p.nodeName.toUpperCase()) || p.isContentEditable)) return NodeFilter.FILTER_REJECT;
        }
        return /\s/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) {
      /* дважды: у двух коротких слов подряд («и в доме») второе иначе пропускается */
      var v = t.nodeValue.replace(SHORT, '$1$2\u00a0').replace(SHORT, '$1$2\u00a0').replace(DASH, '$1\u00a0$2').replace(NUM, '$1\u00a0').replace(MUL, '\u00a0×\u00a0').replace(DOT, '\u00a0· ').replace(LBL, '$1\u00a0');
      if (v !== t.nodeValue) t.nodeValue = v;
    });
  }
  function run() { fix(document.body); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();

/* ── пункты меню-якоря ведут на главную, если блока на этой странице нет ──
   Шапка одна на все страницы: «Отзывы», «Контакты»
   на каталоге, подборках и «Отзывах» вели в пустоту. */
(function () {
  [].forEach.call(document.querySelectorAll('.nav a[href^="#"], .mnav a[href^="#"], .ft a[href^="#"]'), function (a) {
    var id = a.getAttribute('href').slice(1);
    if (!id || document.getElementById(id)) return;
    a.setAttribute('href', './#' + id);
    a.removeAttribute('aria-current');
  });
})();

/* ── мобильное меню: разделы свёрнуты, подпункты — по нажатию ──
   Выбор владельца 24.09.2026: «Как строим» и «Как заказать» не раскрыты
   сразу, а открываются нажатием на раздел. Раздел становится кнопкой;
   если его собственной страницы нет среди подпунктов, она встаёт первой.
   Все разделы свёрнуты, даже раздел текущей страницы. */
(function () {
  var mnav = document.getElementById('mnav');
  if (!mnav) return;
  var kids = [].slice.call(mnav.children);
  kids.forEach(function (a, i) {
    if (a.tagName !== 'A' || a.classList.contains('mnav__sub') || !a.nextElementSibling ||
        !a.nextElementSibling.classList.contains('mnav__sub')) return;
    var grp = document.createElement('div');
    grp.className = 'mnav__grp';
    grp.id = 'mnav-g' + i;
    var subs = [];
    for (var n = a.nextElementSibling; n && n.classList.contains('mnav__sub'); n = n.nextElementSibling) subs.push(n);
    var href = a.getAttribute('href');
    if (!subs.some(function (s) { return s.getAttribute('href') === href; })) {
      var own = a.cloneNode(true);
      own.className = 'mnav__sub';
      grp.appendChild(own);
    }
    subs.forEach(function (s) { grp.appendChild(s); });
    var on = false;   /* владелец: всегда свёрнуты, открываются только нажатием */
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'mnav__tg';
    b.setAttribute('aria-controls', grp.id);
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    b.innerHTML = '<span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    b.firstChild.textContent = a.textContent;
    grp.hidden = !on;
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      grp.hidden = !open;
    });
    a.replaceWith(b);
    b.after(grp);
  });

  /* Раскладка как в настройках iPhone: разделы — одна белая карточка,
     телефон и мессенджеры — вторая, «Заказать звонок» прижата к низу. */
  function card(cls) { var d = document.createElement('div'); d.className = 'mnav__card ' + cls; return d; }
  var nav = card('mnav__card--nav'), talk = card('mnav__card--talk');
  var sep = mnav.querySelector('.mnav__sep');
  var tel = mnav.querySelector('.tel--2');
  var btn = mnav.querySelector('.btn');
  [].slice.call(mnav.children).forEach(function (el) {
    if (el === sep || el === tel || el === btn) return;
    if (el.classList.contains('mnav__ic')) talk.appendChild(el);
    else nav.appendChild(el);
  });
  if (tel) talk.insertBefore(tel, talk.firstChild);
  if (sep) sep.remove();
  var scroller = document.createElement('div');
  scroller.className = 'mnav__scroll';
  scroller.appendChild(nav);
  if (talk.children.length) scroller.appendChild(talk);
  mnav.insertBefore(scroller, mnav.firstChild);
})();

/* ── «Калькулятор» из меню открывает окно калькулятора на этой же странице ──
   Адрес ./?kalk остаётся запасным: без скрипта он откроет главную с калькулятором. */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href$="?kalk"]');
  if (!a || !window.KNB || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  window.KNB.button.click();
});

// Добавляем этап в общую навигацию внутренних страниц.
document.querySelectorAll('a.nav__it[href="stroim-obvyazka.html"], a.mnav__it[href="stroim-obvyazka.html"]').forEach(function (item) {
  if (item.parentElement.querySelector('a[href="stroim-karkas-pola.html"]')) return;
  var floor = item.cloneNode(true);
  floor.href = 'stroim-karkas-pola.html';
  floor.querySelector('b').textContent = 'Каркас пола';
  floor.querySelector('small').textContent = 'Лаги, распорки и усиления · видео и техкарта';
  item.after(floor);
});

document.querySelectorAll('a.nav__it[href="stroim-karkas-pola.html"], a.mnav__it[href="stroim-karkas-pola.html"]').forEach(function (item) {
  if (item.parentElement.querySelector('a[href="stroim-vagonka.html"]')) return;
  var lining = item.cloneNode(true);
  lining.href = 'stroim-vagonka.html';
  lining.querySelector('b').textContent = 'Монтаж вагонки';
  lining.querySelector('small').textContent = 'Обрешётка, стыки и крепление · видео и техкарта';
  item.after(lining);
});

// Keep the full installation guide in the construction menu on older pages.
document.querySelectorAll('.nav__it[href="stroim-obvyazka.html"], .mnav__it[href="stroim-obvyazka.html"]').forEach(function (item) {
  item.querySelector('b').textContent = 'Обвязка дома';
  item.querySelector('small').textContent = 'Пакет досок и угловые узлы';
});
