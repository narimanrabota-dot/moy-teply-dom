/* Форма «Заказать звонок»: окно, маска телефона, отправка заявки в amoCRM
   через приёмник заявок (tools/leads) и счётчик избранного. */
(function () {
  var ov   = document.getElementById('callback');
  if (!ov) return;
  var form = ov.querySelector('.cb');
  var tel  = ov.querySelector('#cb-tel');
  var err  = ov.querySelector('#cb-err');
  var ok   = ov.querySelector('#cb-ok');
  var go   = form && form.querySelector('.cb__go');
  if (!tel || !err || !ok || !go) return;
  var goT  = go.textContent;
  var last = null, from = null;   /* from — кнопка, которой открыли окно: у калькулятора дома свой расчёт */

  /* ── куда отправлять ───────────────────────────────
     ENDPOINT — адрес функции в Yandex Cloud: серверы в России, ключ amoCRM хранится там,
     а не в коде страницы. Пока адреса нет, заявка не уходит: человек видит телефон,
     заявка ждёт в очереди браузера. На localhost — локальный приёмник:
     python3 tools/leads/server.py --mock */
  var ENDPOINT = 'https://functions.yandexcloud.net/d4eajbj268aq0agbipmm';
  var LOCAL    = 'http://127.0.0.1:8138/lead';
  var PHONE    = '+7 978 251‑64‑69';
  var T0       = Date.now();

  function endpoint() {
    return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? LOCAL : ENDPOINT;
  }

  /* ── заголовок окна — надпись нажатой кнопки ───────
     «Получить презентацию» открывает окно «Получить презентацию», а не «Заказать звонок».
     Та же надпись уходит в amoCRM как тип заявки. */
  var head  = ov.querySelector('#cb-title');
  var sub   = ov.querySelector('.cb__p');
  var head0 = head ? head.textContent : 'Заказать звонок';
  var sub0  = sub ? sub.textContent : '';
  var kind  = head0;
  /* У разных действий одна форма. Поздний ответ относится только к
     своему действию и тому же составу расчёта. */
  var pending = new Map(), requestKey = '';

  function label(b) {
    if (!b || !b.hasAttribute || !b.hasAttribute('data-callback')) return '';
    return (b.getAttribute('data-cb-title') || b.textContent).replace(/\s+/g, ' ').trim().slice(0, 80);
  }

  /* ── открытие и закрытие ───────────────────────────── */
  /* На телефоне клавиатура может уменьшить только видимую часть окна.
     Учитываем её, оставляя масштабирование страницы самому браузеру. */
  var viewport = window.visualViewport;
  function fit() {
    if (ov.hidden || !viewport) return;
    var reduced = viewport.scale === 1 && viewport.height < window.innerHeight;
    ov.style.height = reduced ? viewport.height + 'px' : '';
    ov.style.top = reduced ? viewport.offsetTop + 'px' : '';
    if (form.contains(document.activeElement)) {
      document.activeElement.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }
  function open(trigger) {
    last = trigger || document.activeElement;
    from = trigger || null;
    reset();
    kind = label(trigger) || head0;
    requestKey = JSON.stringify([kind, context()]);
    var waiting = pending.get(requestKey);
    if (waiting) {
      tel.value = waiting.tg || format(waiting.phone);
      if (!waiting.tg) nocall.checked = !!waiting.nocall;
      state('sending');
    }
    calm.hidden = isNick(tel.value);
    if (head) head.textContent = kind;
    if (sub) sub.textContent = (trigger && trigger.getAttribute && trigger.getAttribute('data-cb-text')) || sub0;
    ov.hidden = false;
    document.body.classList.add('callback-open');
    if (viewport) {
      viewport.addEventListener('resize', fit);
      viewport.addEventListener('scroll', fit);
      fit();
    }
    form.scrollTop = 0;
    tel.focus({ preventScroll: true });
  }
  function close() {
    if (ov.hidden) return;
    ov.hidden = true;
    requestKey = '';
    if (viewport) {
      viewport.removeEventListener('resize', fit);
      viewport.removeEventListener('scroll', fit);
    }
    document.body.classList.remove('callback-open');
    if (!last || !last.isConnected || !last.getClientRects().length || getComputedStyle(last).visibility === 'hidden') {
      last = document.querySelector('.burg[aria-expanded="true"],.dn [data-callback]');
      if (!last || !last.getClientRects().length) last = document.querySelector('.burg');
    }
    if (last && last.focus) {
      last.focus({ preventScroll: true });
      /* За время заявки высота экрана могла поменяться. */
      if (last.closest('.knp,.mnav')) last.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  /* кнопки заявки ищем при нажатии, а не при загрузке: калькулятор дома дорисовывает свои кнопки позже */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-callback]');
    if (b) open(b);
  });
  ov.querySelectorAll('[data-cb-close]').forEach(function (b) {
    b.addEventListener('click', close);
  });
  ov.addEventListener('click', function (e) { if (e.target === ov) close(); });

  document.addEventListener('keydown', function (e) {
    if (ov.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation(); // меню или калькулятор под заявкой остаются открыты
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    /* ловушка фокуса: из окна нельзя уйти табом на страницу под ним */
    var f = [].filter.call(ov.querySelectorAll('button, input, a[href]'), function (el) {
      return !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0;
    });
    if (!f.length) return;
    var first = f[0], lastEl = f[f.length - 1];
    if (!ov.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? lastEl : first).focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
    else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
  }, true);

  /* ── маска +7 (___) ___-__-__ ──────────────────────── */
  function digits(v) { return v.replace(/\D/g, ''); }
  function format(raw) {
    var d = digits(raw);
    if (d[0] === '8') d = '7' + d.slice(1);      /* 8… → 7… */
    if (d[0] !== '7') d = '7' + d;                /* код страны всегда 7 */
    d = d.slice(0, 11);
    var p = d.slice(1);
    var out = '+7';
    if (p.length)      out += ' (' + p.slice(0, 3);
    if (p.length >= 3) out += ')';
    if (p.length > 3)  out += ' ' + p.slice(3, 6);
    if (p.length > 6)  out += '-' + p.slice(6, 8);
    if (p.length > 8)  out += '-' + p.slice(8, 10);
    return out;
  }
  /* одно поле: телефон или ник Telegram — что ввели, то и понимаем */
  function nick(v) {
    v = v.trim().replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i, '').replace(/^@/, '');
    return /^[A-Za-z][A-Za-z0-9_]{4,31}$/.test(v) ? '@' + v : '';
  }
  function isNick(v) { return /[A-Za-z@]/.test(v); }
  /* Одинаковые правила для обратного звонка, сообщения и подборки домов. */
  function parseContact(value) {
    if (isNick(value)) {
      var tg = nick(value);
      return tg ? { tg: tg } : null;
    }
    if (!/^[+\d\s()\-‑–]+$/.test(value)) return null;
    var d = digits(value);
    if (d.length === 10 && !/^\s*\+/.test(value)) d = '7' + d;
    return /^[78]\d{10}$/.test(d) ? { phone: '+7' + d.slice(1) } : null;
  }
  window.mtdParseContact = parseContact;
  function filled() { return !!parseContact(tel.value); }
  function bad() {
    err.hidden = false;
    tel.classList.add('is-bad');
    tel.setAttribute('aria-invalid', 'true');
    tel.focus();
    err.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  /* Скобку или дефис маска добавит снова. Вместе с разделителем
     удаляем соседнюю цифру, оставляя само редактирование браузеру. */
  tel.addEventListener('beforeinput', function (e) {
    var raw = tel.value, start = tel.selectionStart, end = tel.selectionEnd;
    if (e.isComposing || start !== end || isNick(raw)) return;
    if (e.inputType === 'deleteContentBackward' && start > 0) {
      while (start && !/\d/.test(raw[start - 1])) start--;
      if (start !== end) tel.setSelectionRange(Math.max(0, start - 1), end);
    } else if (e.inputType === 'deleteContentForward' && end < raw.length) {
      while (end < raw.length && !/\d/.test(raw[end])) end++;
      if (end !== start) tel.setSelectionRange(start, Math.min(end + 1, raw.length));
    }
  });
  function mask() {
    var raw = tel.value, d = digits(raw);
    if (isNick(raw)) return;
    if (!d) {
      if (/^[+\s()\-]*$/.test(raw)) tel.value = '';
      return;
    }
    var next = format(raw);
    if (next === raw) return;
    /* В середине строки считаем цифры, а не символы маски. */
    var pos = tel.selectionStart, count = digits(raw.slice(0, pos)).length;
    if (!/^[78]/.test(d)) count++;
    var caret = pos === raw.length ? next.length : 0;
    while (count && caret < next.length) {
      if (/\d/.test(next[caret++])) count--;
    }
    tel.value = next;
    tel.setSelectionRange(caret, caret);
  }
  tel.addEventListener('input', function (e) {
    if (e.isComposing) return;
    mask();
    calm.hidden = isNick(tel.value);
    if (filled()) { err.hidden = true; tel.classList.remove('is-bad'); tel.removeAttribute('aria-invalid'); }
  });
  tel.addEventListener('blur', function () { if (!isNick(tel.value) && digits(tel.value) === '7') tel.value = ''; });

  /* поле принимает и номер, и ник: клавиатура обычная, подписи — под оба варианта */
  tel.type = 'text';
  tel.setAttribute('inputmode', 'text');
  tel.setAttribute('autocapitalize', 'off');
  tel.setAttribute('spellcheck', 'false');
  tel.placeholder = '+7 (___) ___-__-__ или @ник';
  var lbl = ov.querySelector('.fld__l');
  if (lbl) lbl.textContent = 'Телефон или @ник в Telegram';
  err.textContent = 'Введите номер полностью или ник Telegram латиницей';
  if (sub && /Оставьте номер/.test(sub0)) { sub0 = 'Оставьте телефон или ник в Telegram — ответим, как вам удобно.'; sub.textContent = sub0; }
  if (/звонка/i.test(goT)) { goT = 'Жду ответа'; go.textContent = goT; }
  /* без звонков: галочка видна, когда ввели номер (на ник и так только пишем) */
  var calm = document.createElement('label');
  calm.className = 'chk';
  calm.innerHTML = '<input type="checkbox" id="cb-nocall"><span>Не звонить — только написать в мессенджер</span>';
  var okLbl = ok.closest('label');
  form.insertBefore(calm, okLbl || go);
  var nocall = calm.querySelector('input');

  /* скрытое поле: человек его не видит и не заполняет, бот заполняет всё подряд */
  var hp = document.createElement('input');
  hp.type = 'text';
  hp.name = 'cb_hp';
  hp.tabIndex = -1;
  hp.autocomplete = 'off';
  hp.setAttribute('aria-hidden', 'true');
  hp.style.cssText = 'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;opacity:0;pointer-events:none;clip-path:inset(50%)';
  form.appendChild(hp);

  /* ── хранилища: без них форма тоже работает ────────── */
  function sget(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function lget(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lset(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ── откуда пришёл человек: рекламная метка и сайт-источник первого захода на вкладке ── */
  (function () {
    var q = new URLSearchParams(location.search), utm = {}, any = false;
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'gclid'].forEach(function (k) {
      var v = q.get(k);
      if (v) { utm[k] = v.slice(0, 120); any = true; }
    });
    if (any && !sget('mtd:utm')) sset('mtd:utm', utm);
    var ref = '';
    try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (ref && ref !== location.hostname && !sget('mtd:ref')) sset('mtd:ref', ref);
    if (!sget('mtd:land')) sset('mtd:land', location.href.split('#')[0].slice(0, 400));   /* первая страница захода */
  })();

  /* ── что человек смотрел: дом, цена, отмеченные доп. опции (карточка проекта) ── */
  function text(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function context() {
    /* заявка из калькулятора дома (kalk-dom.js): дом, итог и строки расчёта — из калькулятора, а не из карточки под ним */
    var k = from && from.closest && from.closest('[data-cb-context="kalk"]');
    if (k && window.KNP && typeof window.KNP.context === 'function') {
      var kc = window.KNP.context();
      if (kc) return kc;
    }
    var c = { house: text(document.querySelector('.prod__t')), price: text(document.querySelector('.prod .price__v')) };
    var opts = [].map.call(document.querySelectorAll('tr.inc-opt input[type="checkbox"]:checked'), function (i) {
      return text(i.closest('tr').querySelector('.inc-ot > span'));
    }).filter(Boolean);
    if (opts.length) {
      var names = [].map.call(document.querySelectorAll('thead th.inc-h .inc-n'), text);
      c.options = opts;
      c.totals = [].map.call(document.querySelectorAll('[data-base][data-col]'), function (b) {
        return ((names[+b.getAttribute('data-col')] || '') + ' ' + text(b)).trim();
      });
    }
    return c;
  }

  /* ── очередь: заявка, которая не ушла, досылается при следующем заходе ── */
  var OUT = 'mtd:lead-outbox', LOCK = 'mtd:lead-flush', WEEK = 7 * 864e5;
  function outbox() {
    var list = lget(OUT);
    return (Array.isArray(list) ? list : []).filter(function (l) {
      return l && l.id && (l.phone || l.tg) && Date.now() - (l.at || 0) < WEEK;
    });
  }
  function save(list) {
    if (list.length) { lset(OUT, list); return; }
    try { localStorage.removeItem(OUT); } catch (e) {}
  }
  function queue(lead) {
    save(outbox().filter(function (l) { return l.id !== lead.id; }).concat([lead]));
  }
  function unqueue(lead) {
    save(outbox().filter(function (l) { return l.id !== lead.id; }));
  }

  function uid() {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2, 12);
  }

  function build() {
    var tg = isNick(tel.value) ? nick(tel.value) : '';
    var phone = tg ? undefined : '+' + digits(tel.value);
    /* та же заявка уже ждёт в очереди — отправляем её, чтобы в amoCRM не было двух сделок */
    var same = outbox().filter(function (l) { return (phone ? l.phone === phone : l.tg === tg) && l.kind === kind; })[0];
    var c = context();
    return {
      id: same ? same.id : uid(),
      at: same ? same.at : Date.now(),
      phone: phone,
      tg: tg || undefined,
      nocall: tg || nocall.checked ? true : undefined,
      kind: kind,
      page: location.href.split('#')[0],
      house: c.house || undefined,
      price: c.price || undefined,
      options: c.options,
      totals: c.totals,
      utm: sget('mtd:utm') || undefined,
      land: sget('mtd:land') || undefined,
      ref: sget('mtd:ref') || undefined,
      t: Date.now() - T0,
      hp: hp.value
    };
  }

  /* ── отправка ──────────────────────────────────────
     text/plain — «простой» запрос: браузер не спрашивает разрешения отдельным OPTIONS.
     «Заявка принята» — только если приёмник ответил ok, то есть сделка уже в amoCRM. */
  function post(lead) {
    var url = endpoint();
    if (!url || !window.fetch) return Promise.reject(new Error('Приёмник заявок не настроен'));
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : 0;
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(lead),
      credentials: 'omit',
      keepalive: true,
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.ok && j.ok) return j;
        var e = new Error('Приёмник заявок ответил ' + r.status);
        e.code = j.error || r.status;
        throw e;
      });
    }, function (e) {
      clearTimeout(timer);
      throw e;
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (form.dataset.state === 'sending') return;
    if (!filled()) { bad(); return; }
    if (!ok.checked) { ok.focus(); return; }
    send(build());
  });

  function state(s) {
    var busy = s === 'sending';
    form.dataset.state = s;
    form.setAttribute('aria-busy', String(busy));
    tel.readOnly = busy;
    ok.disabled = nocall.disabled = go.disabled = busy;
    go.textContent = busy ? 'Отправляем…' : goT;
  }

  function send(lead) {
    var key = requestKey;
    if (pending.has(key)) return;
    pending.set(key, lead);
    clearFailure();
    state('sending');
    tel.focus({ preventScroll: true });
    post(lead).then(function () {
      pending.delete(key);
      unqueue(lead);
      if (key === requestKey) done(lead);
    }, function (e) {
      pending.delete(key);
      var invalid = e && (e.code === 'bad_phone' || e.code === 'bad_tg');
      if (!invalid) queue(lead);
      if (key !== requestKey) return;
      if (invalid) { state(''); bad(); }
      else fail();
    });
  }

  function clearFailure() {
    var box = form.querySelector('.cb__err');
    if (box) box.remove();
  }

  function fail() {
    state('error');
    var box = form.querySelector('.cb__err');
    if (!box) {
      box = document.createElement('p');
      box.className = 'cb__err';
      box.setAttribute('role', 'alert');
      form.insertBefore(box, go);
    }
    box.innerHTML = 'Заявка не ушла. Позвоните нам: <a href="tel:+79782516469">' + PHONE + '</a> — или попробуйте ещё раз.';
    box.tabIndex = -1;
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  var okBox = null;
  function done(lead) {
    var phone = lead.phone ? format(lead.phone) : '';
    state('done');
    [].forEach.call(form.children, function (el) { el.style.display = 'none'; });
    okBox = document.createElement('div');
    okBox.className = 'cb__ok';
    okBox.setAttribute('role', 'status');
    okBox.innerHTML = '<b>Заявка принята</b><p></p><button type="button" class="btn btn--l">Закрыть</button>';
    okBox.querySelector('p').textContent = lead.tg
      ? 'Напишем вам в Telegram: ' + lead.tg + '. Звонить не будем.'
      : lead.nocall
        ? 'Напишем в мессенджер на ' + phone + ' в рабочее время: ПН–ВС 11:00–18:00. Звонить не будем.'
        : 'Перезвоним на ' + phone + ' в рабочее время: ПН–ВС 11:00–18:00.';
    okBox.querySelector('button').addEventListener('click', close);
    form.appendChild(okBox);
    okBox.querySelector('button').focus();
  }

  /* окно открыли снова — форма снова пустая, номер остаётся */
  function reset() {
    if (okBox) { okBox.remove(); okBox = null; }
    clearFailure();
    err.hidden = true;
    tel.classList.remove('is-bad');
    tel.removeAttribute('aria-invalid');
    [].forEach.call(form.children, function (el) { el.style.display = ''; });
    state('');
  }

  /* досылка очереди: через пару секунд после загрузки и когда появилась сеть */
  function flush() {
    var list = outbox();
    if (!list.length) { save(list); return; }
    if (!endpoint() || Date.now() - (lget(LOCK) || 0) < 30000) return;   /* другая вкладка уже досылает */
    lset(LOCK, Date.now());
    var i = 0;
    (function next() {
      var lead = list[i++];
      if (!lead) return;
      post(lead).then(function () { unqueue(lead); next(); }, function (e) {
        if (e && (e.code === 'bad_phone' || e.code === 'bad_tg')) { unqueue(lead); next(); }   /* сеть не вернулась — попробуем в другой раз */
      });
    })();
  }
  setTimeout(flush, 2500);

  /* ── заявка из других блоков сайта (svyaz.js: ярлык «Ответим без звонка» — только ник Telegram).
     extra: { kind, tg } или { kind, phone }. Не ушла — ждёт в очереди браузера, как обычная. */
  window.mtdLeadSend = function (extra) {
    var c = { house: text(document.querySelector('.prod__t')), price: text(document.querySelector('.prod .price__v')) };
    var lead = {
      id: uid(), at: Date.now(), kind: extra.kind, phone: extra.phone, tg: extra.tg,
      page: location.href.split('#')[0], house: c.house || undefined, price: c.price || undefined,
      utm: sget('mtd:utm') || undefined, land: sget('mtd:land') || undefined, ref: sget('mtd:ref') || undefined, t: Date.now() - T0, hp: ''
    };
    return post(lead).then(function (j) { unqueue(lead); return j; }, function (e) {
      if (!(e && (e.code === 'bad_phone' || e.code === 'bad_tg'))) queue(lead);
      throw e;
    });
  };
  window.addEventListener('online', flush);

  /* ── счётчик избранного ────────────────────────────── */
  var KEY = 'mtd:favs';
  function favs() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function paintCount() {
    var n = favs().length;
    document.querySelectorAll('.ic--heart .cnt').forEach(function (c) {
      c.textContent = n;
      c.hidden = n === 0;                 /* при нуле значка быть не должно */
    });
  }
  paintCount();
  window.addEventListener('storage', paintCount);
  window.mtdFavs = { list: favs, repaint: paintCount, key: KEY };
})();
