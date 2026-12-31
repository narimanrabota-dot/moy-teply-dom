/* Кнопки связи — стеклянная колонка над «Калькулятором» (вариант G, выбор владельца 02.10.2026).
   WhatsApp, MAX, Telegram, звонок. В карточке дома через 8 с — пузырь с фото и названием дома;
   закрыли — до конца визита не показываем (sessionStorage mtd_svz_off).
   Telegram по номеру телефона. MAX показываем только с адресом профиля. */
(function () {
  // контакты меняет админка (tools/admin_apply.py) — строки ниже держать в этом виде
  var PHONE = '79782516469';
  var WA = '79782516469';
  var MAX = 'https://max.ru/';            // админка требует значение, общий адрес не показываем
  var TG = 'https://t.me/+79782516469';  // временно — по номеру; заменить на https://t.me/<ник>
  var KEY = 'mtd_svz_off';

  function off() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function setOff() { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} }

  var css =
    '.svz{position:fixed;right:28px;bottom:96px;z-index:54;display:flex;flex-direction:column;align-items:flex-end;gap:12px;pointer-events:none}' +
    '.svz>*{pointer-events:auto}' +
    '.svz__col{display:flex;flex-direction:column;gap:8px;padding:8px;border-radius:999px;background:rgb(255 255 255/.4);' +
      '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgb(255 255 255/.75);box-shadow:var(--sh-1,0 2px 6px -2px rgb(34 48 76/.12))}' +
    '.svz__b{display:grid;place-items:center;width:48px;height:48px;border-radius:50%;color:#fff;' +
      'box-shadow:var(--sh-2,0 12px 28px -10px rgb(34 48 76/.28));transition:transform .2s var(--e,ease)}' +
    '.svz__b:hover{transform:scale(1.08)}.svz__b:focus-visible{outline:2px solid var(--clay-btn,#C24A28);outline-offset:3px}' +
    '.svz__b svg{width:26px;height:26px}' +
    '.svz__b--wa{background:#25D366}.svz__b--mx{background:linear-gradient(135deg,#2F6BFF,#8B3DFF)}.svz__b--tg{background:#2AABEE}.svz__b--ph{background:var(--clay-btn,#C24A28)}' +
    '.svz__q{position:relative;width:280px;padding:12px 32px 12px 12px;background:#fff;color:var(--ink,#22304C);border-radius:12px 12px 4px 12px;' +
      'box-shadow:var(--sh-2,0 12px 28px -10px rgb(34 48 76/.28));font-size:14px;line-height:1.4;opacity:0;transform:translateY(8px);transition:opacity .25s,transform .25s}' +
    '.svz__q.on{opacity:1;transform:none}' +
    '.svz__h{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:15px;font-weight:600}' +
    '.svz__h img{flex:none;width:56px;height:40px;object-fit:cover;border-radius:4px}' +
    '.svz__x{position:absolute;right:4px;top:4px;width:28px;height:28px;border:0;background:none;color:var(--dim,#616D85);font-size:20px;line-height:1;cursor:pointer;border-radius:50%}' +
    '.svz__x:hover{background:var(--n-2,#f3f1ee)}' +
    'body:has(.knp:not([hidden])) .svz,body:has(#callback:not([hidden])) .svz,body:has(.plx:not([hidden])) .svz,body:has(.rvw.on) .svz{display:none}' +
    '@media(max-width:620px){.svz{right:16px;bottom:80px;gap:8px}.svz__col{gap:6px;padding:6px}.svz__b{width:42px;height:42px}.svz__b svg{width:22px;height:22px}.svz__q{width:240px;font-size:13px}}' +
    '@media(prefers-reduced-motion:reduce){.svz__q,.svz__b{transition:none}}' +
    '@media print{.svz{display:none}}' +
    /* ярлык слева «Ответим без звонка» (вариант 2: тёмный с кирпичной кромкой, текст снизу вверх) */
    '.nzv{position:fixed;left:0;top:0;bottom:0;z-index:54;display:flex;align-items:center;pointer-events:none}.nzv>*{pointer-events:auto}' +
    '.nzv__tab{display:block;writing-mode:vertical-rl;rotate:180deg;margin:0;padding:24px 12px;border:0;border-left:4px solid var(--clay-btn,#C24A28);' +
      'border-radius:12px 0 0 12px;background:var(--ink,#22304C);color:#fff;font:inherit;font-size:17px;font-weight:600;line-height:1.2;white-space:nowrap;cursor:pointer;' +
      'box-shadow:var(--sh-2,0 12px 28px -10px rgb(34 48 76/.28));transition:padding .2s}' +
    '.nzv__tab:hover{padding-bottom:28px}.nzv__tab:focus-visible{outline:2px solid var(--clay-btn,#C24A28);outline-offset:3px}' +
    '.nzv__p{position:fixed;left:0;top:calc(var(--svz-top,0px) + var(--svz-height,100dvh)/2);transform:translateY(-50%);width:340px;z-index:54;background:#fff;color:var(--ink,#22304C);' +
      'border-radius:0 20px 20px 0;box-shadow:var(--sh-2,0 12px 28px -10px rgb(34 48 76/.28))}' +
    '.nzv__p[hidden],.nzv__tab[hidden]{display:none}' +
    '.nzv__t{margin:0 0 4px;font-size:24px;font-weight:600;line-height:1.2}' +
    '.nzv__s{margin:0 0 16px;color:var(--dim,#616D85);font-size:15px}' +
    '.nzv__in{display:block;width:100%;min-width:0;height:48px;margin:0 0 8px;padding:0 12px;border:1px solid var(--n-4,#d9d4ce);border-radius:8px;font:inherit;font-size:17px;color:inherit;background:#fff}' +
    '.nzv__in.is-bad{border-color:var(--clay-btn,#C24A28)}' +
    '.nzv__go{display:block;width:100%;min-height:48px;border:0;border-radius:8px;background:var(--ink,#22304C);color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer;overflow-wrap:anywhere}' +
    '.nzv__go:hover{background:#2E3E60}.nzv__go:disabled{opacity:.6;cursor:progress}' +
    '.nzv__m{margin:8px 0 0;font-size:14px;color:var(--dim,#616D85)}.nzv__m a{color:var(--clay-txt,#B84625)}' +
    '.nzv__x{position:absolute;right:8px;top:8px;width:32px;height:32px;border:0;border-radius:50%;background:none;color:var(--dim,#616D85);font-size:22px;line-height:1;cursor:pointer}' +
    '.nzv__x:hover{background:var(--n-2,#f3f1ee)}' +
    'body:has(.knp:not([hidden])) .nzv,body:has(#callback:not([hidden])) .nzv,body:has(.plx:not([hidden])) .nzv,body:has(.rvw.on) .nzv{display:none}' +
    '@media(max-width:620px){.nzv__tab{padding:16px 8px;font-size:14px;border-left-width:3px}' +
      '.nzv__p{left:8px;right:8px;top:auto;bottom:calc(var(--svz-bottom,0px) + max(8px,env(safe-area-inset-bottom,0px)));width:auto;transform:none;border-radius:20px}}' +
    'body:has(.nzv__p:not([hidden])) .knb,body:has(.nzv__p:not([hidden])) .svz{display:none}' +
    '@media print{.nzv{display:none}}' +
    /* «Наверх» слева снизу (вариант 5 витрины v2/strelka-naverh-5.html): видна, когда пролистали больше экрана */
    '.up5{position:fixed;left:24px;bottom:24px;z-index:53;display:flex;align-items:center;gap:6px;height:44px;margin:0;padding:0 16px 0 12px;border:0;border-radius:999px;' +
      'background:#fff;color:var(--ink,#22304C);font:inherit;font-size:15px;font-weight:600;cursor:pointer;' +
      'box-shadow:var(--sh-2,0 12px 28px -10px rgb(34 48 76/.28)),inset 0 0 0 1px var(--n-3,#e7e3de);' +
      'opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .2s,transform .2s,visibility .2s}' +
    '.up5.on{opacity:1;visibility:visible;transform:none}.up5:hover{transform:translateY(-2px)}' +
    '.up5 svg{width:18px;height:18px}.up5:focus-visible{outline:2px solid var(--clay-btn,#C24A28);outline-offset:3px}' +
    'body:has(.knp:not([hidden])) .up5,body:has(#callback:not([hidden])) .up5,body:has(.plx:not([hidden])) .up5,body:has(.rvw.on) .up5,body:has(.nzv__p:not([hidden])) .up5{display:none}' +
    '@media(max-width:620px){.up5{left:12px;bottom:16px;height:38px;padding:0 12px 0 8px;font-size:13px}}' +
    '@media(prefers-reduced-motion:reduce){.up5{transition:none}}@media print{.up5{display:none}}' +
    /* пузырь «С возвращением» — те же .svz__q; кнопки внутри */
    '.svz__acts{display:flex;gap:8px;margin-top:10px}.svz__acts a,.svz__acts button{flex:1;display:grid;place-items:center;height:36px;padding:0 8px;border-radius:8px;font:inherit;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer;text-decoration:none}' +
    '.svz__acts .a1{border:0;background:var(--ink,#22304C);color:#fff}.svz__acts .a2{border:1px solid var(--n-4,#d9d4ce);background:#fff;color:var(--ink,#22304C)}' +
    /* окно при уходе с сайта (компьютер) */
    'html:has(.xit[open]){overflow:hidden}' +
    '.xit{position:fixed;inset:var(--svz-top,0px) 0 auto;margin:0;border:0;width:100%;height:var(--svz-height,100%);max-width:none;max-height:none;overflow:hidden;padding:16px;background:transparent}' +
    '.xit[open]{display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);place-items:center}' +
    '.xit::backdrop{background:rgb(34 48 76/.45)}' +
    '.xit__b{position:relative;width:min(420px,100%);min-width:0;background:#fff;color:var(--ink,#22304C);border-radius:20px;box-shadow:var(--sh-2,0 12px 28px -10px rgb(34 48 76/.28))}' +
    '.xit__t{margin:0 0 8px;font-size:29px;font-weight:600;line-height:1.15}.xit__s{margin:0 0 16px;color:var(--dim,#616D85);font-size:17px}' +
    '.xit__m{margin:8px 0 0;font-size:14px;color:var(--dim,#616D85)}' +
    /* «Показать ещё» в отзывах на главной (вариант 2 витрины v2/pokazat-eshe-5.html): по 8, в конце «Свернуть» */
    '.rev[data-more-hide]{display:none}' +
    '.more8{display:flex;justify-content:center;margin-top:32px}' +
    '.more8 button{display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 32px;border:0;border-radius:12px;background:var(--ink,#22304C);color:#fff;font:inherit;font-size:17px;font-weight:600;cursor:pointer;transition:background .2s}' +
    '.more8 button:hover{background:#2E3E60}.more8 button:focus-visible{outline:2px solid var(--clay-btn,#C24A28);outline-offset:3px}' +
    '.more8 span{color:#c9d0de;font-weight:500}' +
    `
    /* Телефоны и небольшие окна. У монтажных страниц уже есть свой ряд внизу. */
    .svz__toggle{display:none}
    /* Низкий экран: панель ждёт, пока под текстом обложки появится место. */
    .svz-compact.svz-wait :is(.knb,.svz):not(:focus-within){visibility:hidden}
    html:has(.svz-compact){scroll-padding-bottom:calc(80px + env(safe-area-inset-bottom,0px))}
    .svz__q{padding-right:12px;max-width:calc(100vw - 32px);max-height:max(128px,calc(100dvh - 356px));overflow:auto}
    .svz__h{padding-right:24px;overflow-wrap:anywhere}
    .svz__acts{flex-wrap:wrap}
    .svz__acts :is(a,button){min-height:44px;height:auto;padding:6px;line-height:1.2;text-align:center;white-space:normal}
    .svz__q.is-blocked{visibility:hidden;pointer-events:none}
    /* Закрытие всегда доступно, прокручивается только содержимое формы. */
    .nzv__p,.xit__b{display:flex;flex-direction:column;overflow:hidden;
      max-height:calc(var(--svz-height,100dvh) - max(16px,env(safe-area-inset-top,0px)) - max(16px,env(safe-area-inset-bottom,0px)))}
    .nzv__content{padding:24px;min-height:0;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere}
    .xit__b .nzv__content{padding:clamp(16px,calc(10vw - 16px),32px)}
    .nzv__x{z-index:1}
    .nzv__t,.xit__t{padding-right:24px}
    @media(max-width:400px){.xit__b .nzv__in{padding-inline:8px;font-size:16px}}
    .svz-short .nzv__content{padding:8px 44px 12px 14px}
    .svz-short :is(.nzv__t,.xit__t){padding-right:0;font-size:20px;margin-bottom:4px}
    .svz-short :is(.nzv__s,.xit__s){font-size:14px;line-height:1.25;margin-bottom:4px}
    .svz-short .nzv__in{height:44px;font-size:16px}
    .svz-short .nzv__go{min-height:44px;font-size:16px}
    body:has(.mnav.on,.hvm.on,.xit) :is(.svz,.knb,.nzv,.up5),
    body:has(.plx:not([hidden])) .knb,
    body:has(#callback:not([hidden])) .knb{display:none}
    body:has(.knp:not([hidden])) .knb{visibility:hidden}

    body.svz-compact{
      --dock-edge:max(16px,env(safe-area-inset-right,0px));
      --dock-bottom:calc(16px + env(safe-area-inset-bottom,0px));
      --dock-width:180px;
      --dock-height:52px;
      --dock-action:max(var(--dock-width),var(--calc-label,0px))
    }
    .svz-compact .knb{right:var(--dock-edge);bottom:var(--dock-bottom);width:var(--dock-action);
      min-height:var(--dock-height);padding-inline:8px;justify-content:center}
    .svz-compact .svz{right:calc(var(--dock-edge) + var(--dock-action) + 8px);bottom:var(--dock-bottom)}
    .svz-compact .svz__toggle{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:var(--dock-height);
      padding:0 16px;border:0;border-radius:999px;color:var(--ink);background:var(--card);cursor:pointer;
      font:inherit;font-weight:600;box-shadow:var(--edge),var(--sh-2)}
    .svz__toggle[aria-expanded=true]{background:var(--ink);color:#fff}
    .svz__toggle svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8}
    .svz__toggle span,.knb span{white-space:nowrap;flex:none}
    .svz-compact.svz-slim .svz__toggle{width:var(--dock-height);padding:0}
    .svz-slim .svz__toggle span,.svz-tiny .knb span{position:absolute;transform:scale(0);clip-path:inset(50%)}
    .svz-compact.svz-plain .knb svg{display:none}
    .svz-compact.svz-tiny{--dock-action:var(--dock-height)}
    .svz-compact .svz__col,.svz-compact .svz__q{
      position:fixed;right:var(--dock-edge);bottom:calc(var(--dock-bottom) + var(--dock-height) + 12px);
      max-height:calc(100dvh - var(--dock-bottom) - var(--dock-height) - 32px);overflow:auto;
      width:268px;box-shadow:var(--edge),var(--sh-2);background:var(--card)
    }
    .svz-compact .svz__col{display:none;grid-template-columns:repeat(var(--channels),1fr);justify-items:center;
      padding:12px;gap:12px 8px;overscroll-behavior:contain;border-radius:var(--r-shell)}
    .svz-compact .svz__b{width:44px;height:44px}
    .svz__toggle[aria-expanded=true] ~ .svz__col{display:grid}
    .svz__toggle[aria-expanded=true] ~ .svz__q{display:none}
    .svz__col .nzv__tab{grid-column:1/-1;width:100%;min-height:44px;writing-mode:horizontal-tb;
      rotate:none;padding:8px;border:0;border-radius:var(--r-inner);font-size:15px;white-space:normal;overflow-wrap:anywhere}
    .svz-compact .up5{bottom:var(--dock-bottom);height:var(--dock-height);left:max(16px,env(safe-area-inset-left,0px))}
    @media(max-width:620px){
      /* Отделяем закреплённые действия от читаемого текста за ними. */
      .svz-compact:not(.svz-cover) .svz::before{
        content:"";position:fixed;inset:auto 0 0;height:calc(var(--dock-height) + var(--dock-bottom) + 10px);
        z-index:-1;pointer-events:none;background:rgb(255 255 255/.96);box-shadow:var(--edge);
        -webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)
      }
      .svz-compact .up5{z-index:55}
    }
    @media(max-width:540px){
      body.svz-compact{--dock-width:156px;--dock-height:48px;--dock-edge:12px;--dock-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
      .svz-compact .up5{width:var(--dock-height);font-size:0;gap:0;justify-content:center;padding:0;left:12px}
      .svz-compact .svz__toggle,.svz-compact .knb{font-size:15px;gap:6px}
      .svz-compact .svz__toggle{padding-inline:12px}
    }
    @media(max-width:540px) and (orientation:portrait){
      body.svz-compact.svz-cover{
        --dock-edge:max(16px,calc((100vw - var(--dock-action) - var(--talk-width,100px) - 8px)/2));
        --dock-bottom:calc(26px + env(safe-area-inset-bottom,0px))
      }
      .svz-compact .svz__col,.svz-compact .svz__q{right:calc(50vw - 134px)}
    }
    @media(max-width:349px){
      body.svz-compact{--dock-width:148px;--dock-height:44px}
      .svz-compact .svz__toggle{padding-inline:8px;font-size:14px;gap:4px}
    }
    @media(max-height:500px){
      body.svz-compact{--dock-height:44px;--dock-bottom:calc(8px + env(safe-area-inset-bottom,0px))}
    }
    @media(max-width:540px){
      .svz-compact .up5 span,body:has(.montazh) .up5 span{display:none}
      body:has(.montazh) .up5{width:44px;height:44px;padding:0;gap:0;justify-content:center}
      body:has(.montazh) .nzv__tab{max-width:calc(100% - 128px);white-space:normal;overflow-wrap:anywhere}
      body:has(.montazh) .knb{max-width:calc(100% - 32px);padding-inline:12px}
    }
    `;

  var IC = {
    wa: '<path fill="currentColor" d="M12 2.6a9.3 9.3 0 0 0-8 14.05L2.7 21.4l4.9-1.27A9.3 9.3 0 1 0 12 2.6Zm0 1.9a7.4 7.4 0 1 1-3.9 13.7l-.3-.18-2.9.76.77-2.83-.2-.31A7.4 7.4 0 0 1 12 4.5Zm-3.2 3.6c-.16 0-.42.06-.64.3-.22.24-.85.83-.85 2.02 0 1.2.87 2.35.99 2.51.12.16 1.7 2.7 4.2 3.68 2.08.82 2.5.66 2.95.62.45-.04 1.45-.59 1.66-1.17.2-.57.2-1.06.14-1.17-.06-.1-.22-.16-.46-.28-.24-.12-1.45-.72-1.67-.8-.22-.08-.39-.12-.55.12s-.63.8-.77.96c-.14.16-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.45-1.35-1.69-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.33-.76-1.82-.2-.47-.4-.4-.55-.41h-.47Z"/>',
    mx: '<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M20.5 12.2c0 4.05-3.8 7.35-8.5 7.35-.95 0-1.86-.14-2.7-.39L4.2 20.8l1.35-3.6A7.06 7.06 0 0 1 3.5 12.2c0-4.06 3.8-7.35 8.5-7.35s8.5 3.29 8.5 7.35Z"/><path d="M8.6 14.3V10l2.4 2.6 2.4-2.6v4.3"/></g>',
    tg: '<path fill="currentColor" d="M21.2 4.3 2.9 11.4c-.9.35-.87 1.65.05 1.95l4.55 1.45 1.75 5.3c.25.75 1.2.93 1.72.33l2.4-2.75 4.6 3.38c.63.46 1.53.12 1.7-.65l3.2-14.6c.2-.9-.7-1.66-1.67-1.28ZM9.1 14.2l8.5-5.3-6.9 6.3-.35 3.1-1.25-4.1Z"/>',
    ph: '<path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8Z"/>'
  };
  function btn(kind, href, label) {
    var a = document.createElement('a');
    a.className = 'svz__b svz__b--' + kind;
    a.href = href;
    a.setAttribute('aria-label', label);
    if (kind !== 'ph') { a.target = '_blank'; a.rel = 'noopener'; }
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[kind] + '</svg>';
    return a;
  }

  function init() {
    if (document.querySelector('.svz')) return;
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var titleEl = document.querySelector('.prod__t');
    var house = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : '';
    var text = house ? 'Здравствуйте! Вопрос по дому «' + house + '»: ' : 'Здравствуйте! Вопрос по каркасному дому: ';

    var box = document.createElement('div');
    box.className = 'svz';
    var col = document.createElement('div');
    col.className = 'svz__col';
    col.appendChild(btn('wa', 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text), 'Написать в WhatsApp'));
    if (/^https:\/\/(?:web\.)?max\.ru\/[^/?#\s]/i.test(MAX)) col.appendChild(btn('mx', MAX, 'Написать в MAX'));
    if (TG) col.appendChild(btn('tg', TG, 'Написать в Telegram'));
    col.appendChild(btn('ph', 'tel:+' + PHONE, 'Позвонить'));
    col.style.setProperty('--channels', col.children.length);
    box.appendChild(col);
    document.body.appendChild(box);

    noCall();
    contactMenu(box, col);
    upBtn();
    exitOffer();
    moreReviews();

    var img = document.querySelector('.sld__main img');
    var src = img ? (img.getAttribute('src') || '').replace(/\.webp(\?|$)/, '-th.webp$1') : '';
    var back = welcomeBack(box, col, house);
    if (house) remember(house, src);
    if (back || !house || off()) return;
    var q = document.createElement('div');
    q.className = 'svz__q';
    q.setAttribute('role', 'status');
    q.innerHTML = '<button class="svz__x" type="button" aria-label="Закрыть">×</button>' +
      '<div class="svz__h">' + (src ? '<img src="' + src + '" alt="" width="56" height="40">' : '') + '<span></span></div>' +
      'Задайте вопрос по этому дому — ответим в мессенджере';
    q.querySelector('.svz__h span').textContent = house;
    setTimeout(function () {
      if (!off()) showPrompt(box, col, q);
    }, 8000);
  }

  /* Подсказка ждёт свободного места. Не закрываем цену, выбор комплектации,
     навигацию и действие, к которому человек перешёл с клавиатуры. */
  function showPrompt(box, col, q) {
    var actions = document.querySelectorAll('.shell--hdr,.prod__buy,.inc-sw,.sld__a,.sld__th,[data-callback],.live__b,.chips>a');
    var frame = 0;
    function check() {
      frame = 0;
      var r = q.getBoundingClientRect();
      if (!r.width) return;
      function overlaps(el) {
        var a = el.getBoundingClientRect();
        return a.width && a.height && a.bottom > r.top - 8 && a.top < r.bottom + 8 &&
          a.right > r.left - 8 && a.left < r.right + 8;
      }
      var focus = document.activeElement;
      var hover = document.querySelector(':is(a[href],button,input,label,select):hover');
      var blocked = r.top < 8 || [].some.call(actions, overlaps) ||
        (hover && !box.contains(hover) && overlaps(hover)) ||
        (focus && focus !== document.body && !box.contains(focus) && overlaps(focus));
      q.classList.toggle('is-blocked', !!blocked);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(check);
    }
    function dismiss() {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('focusin', schedule);
      document.removeEventListener('pointerover', schedule);
      cancelAnimationFrame(frame);
      if (observer) observer.disconnect();
      q.remove();
    }
    q.querySelector('.svz__x').addEventListener('click', function () { setOff(); dismiss(); });
    var callback = q.querySelector('.a1');
    if (callback) callback.addEventListener('click', dismiss);
    q.classList.add('is-blocked');
    box.insertBefore(q, col);
    if ('ResizeObserver' in window) {
      var observer = new ResizeObserver(schedule);
      observer.observe(q);
      var header = document.querySelector('.shell--hdr');
      if (header) observer.observe(header);
    }
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    document.addEventListener('focusin', schedule);
    document.addEventListener('pointerover', schedule);
    check();
    requestAnimationFrame(function () { q.classList.add('on'); });
  }

  /* Одна группа ссылок для обоих режимов, включая адрес конкретного дома. */
  function contactMenu(box, col) {
    var compact = matchMedia('(max-width:1399px), (max-height:540px)');
    var inline = matchMedia('(max-width:1360px)');
    var guide = document.querySelector('.montazh');
    var panel = document.querySelector('.nzv');
    var tab = panel.querySelector('.nzv__tab');
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'svz__toggle';
    col.id = 'svz-links';
    toggle.setAttribute('aria-controls', col.id);
    toggle.setAttribute('aria-expanded', 'false');
    toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke-linejoin="round"><path d="M5 17a9 9 0 1 1 4 3l-6 1z"/><path d="M8 10h8M8 14h5"/></svg><span>Связь</span>';
    box.insertBefore(toggle, col);

    /* Измеряем сами подписи при изменении шрифта. Сворачиваем в значок
       только то, что не умещается рядом с «Наверх». */
    var calcText = document.querySelector('.knb span'), talkText = toggle.querySelector('span');
    function fitDock() {
      var body = document.body;
      if (!calcText || !body.classList.contains('svz-compact') || !calcText.offsetWidth || !talkText.offsetWidth) return;
      var styles = getComputedStyle(body), w = document.documentElement.clientWidth;
      var size = parseFloat(styles.getPropertyValue('--dock-height'));
      var min = parseFloat(styles.getPropertyValue('--dock-width'));
      var calc = calcText.offsetWidth + 16;
      var full = Math.max(min, calc + 22 + parseFloat(getComputedStyle(calcText.parentNode).columnGap));
      var talk = talkText.offsetWidth + (w < 350 ? 40 : w <= 540 ? 50 : 58);
      var space = w - (w <= 540 ? size + 38 : 160);
      var slim = full + talk > space;
      var plain = slim && full + size > space;
      var tiny = plain && Math.max(min, calc) + size > space;
      body.classList.toggle('svz-slim', slim);
      body.classList.toggle('svz-plain', plain && !tiny);
      body.classList.toggle('svz-tiny', tiny);
      body.style.setProperty('--calc-label', (plain ? calc : full) + 'px');
      body.style.setProperty('--talk-width', (slim ? size : talk) + 'px');
    }

    function show(on) {
      toggle.setAttribute('aria-expanded', String(on));
    }
    function arrange() {
      var narrow = compact.matches && !(guide && inline.matches);
      var focused = document.activeElement;
      var inLinks = col.contains(focused) || focused === tab;
      show(false);
      document.body.classList.toggle('svz-compact', narrow);
      if (narrow) {
        col.appendChild(tab);
        fitDock();
        if (inLinks) toggle.focus({preventScroll:true});
      } else {
        document.body.classList.remove('svz-slim','svz-plain','svz-tiny');
        panel.insertBefore(tab, panel.firstChild);
        if (focused === toggle) col.querySelector('a').focus({preventScroll:true});
        if (focused === tab) tab.focus({preventScroll:true});
      }
    }
    arrange();
    window.addEventListener('resize', fitDock, {passive:true});
    if (calcText && 'ResizeObserver' in window) {
      var dockObserver = new ResizeObserver(fitDock);
      dockObserver.observe(calcText);
      dockObserver.observe(talkText);
    }
    compact.addEventListener('change', arrange);
    if (guide) inline.addEventListener('change', arrange);
    toggle.addEventListener('click', function () {
      show(toggle.getAttribute('aria-expanded') !== 'true');
    });
    function outside(e) {
      if (!box.contains(e.target)) show(false);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || toggle.getAttribute('aria-expanded') !== 'true') return;
      e.preventDefault();
      show(false);
      toggle.focus({preventScroll:true});
    });
  }

  /* На телефоне клавиатура может уменьшить только видимую часть страницы.
     Увеличение масштаба оставляем под управлением браузера. */
  function watchViewport(panel) {
    var viewport = window.visualViewport;
    function fit() {
      var reduced = viewport && viewport.scale === 1 && viewport.height < innerHeight;
      panel.style.setProperty('--svz-height', reduced ? viewport.height + 'px' : '');
      panel.style.setProperty('--svz-top', reduced ? viewport.offsetTop + 'px' : '');
      panel.style.setProperty('--svz-bottom', reduced ? Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px' : '');
      panel.classList.toggle('svz-short', (reduced ? viewport.height : innerHeight) <= 360);
      if (panel.contains(document.activeElement)) {
        document.activeElement.scrollIntoView({block:'nearest',behavior:'instant'});
      }
    }
    fit();
    var target = viewport || window;
    target.addEventListener('resize', fit);
    if (viewport) viewport.addEventListener('scroll', fit);
    return function () {
      target.removeEventListener('resize', fit);
      if (viewport) viewport.removeEventListener('scroll', fit);
    };
  }

  /* ярлык «Ответим без звонка»: только ник Telegram, заявка уходит через form.js (window.mtdLeadSend) */
  function noCall() {
    var w = document.createElement('div');
    w.className = 'nzv';
    w.innerHTML =
      '<button class="nzv__tab" type="button" aria-expanded="false" aria-controls="nzv-p">Ответим без звонка</button>' +
      '<form class="nzv__p" id="nzv-p" hidden novalidate>' +
        '<button class="nzv__x" type="button" aria-label="Закрыть">×</button>' +
        '<div class="nzv__content">' +
        '<p class="nzv__t">Не любите звонки?</p>' +
        '<p class="nzv__s">Ответим только в мессенджер</p>' +
        '<input class="nzv__in" name="tg" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
          'placeholder="@ник в Telegram" aria-label="Ваш ник в Telegram" aria-describedby="nzv-note">' +
        '<button class="nzv__go" type="submit">Жду сообщения</button>' +
        '<p class="nzv__m" id="nzv-note" role="status">Напишем в Telegram, звонить не будем</p>' +
        '</div><div class="nzv__content nzv__done" hidden>' +
        '<p class="nzv__t">Готово</p><p class="nzv__s" role="status"></p>' +
        '<button type="button" class="nzv__go">Указать другой ник</button>' +
        '</div></form>';
    document.body.appendChild(w);
    var tab = w.querySelector('.nzv__tab'), p = w.querySelector('.nzv__p'), inp = w.querySelector('.nzv__in'),
        go = w.querySelector('.nzv__go'), msg = w.querySelector('.nzv__m');
    var entry = p.querySelector('.nzv__content'), done = p.querySelector('.nzv__done');
    var hint = msg.textContent, unwatch;
    function open(on) {
      if (unwatch) unwatch();
      p.hidden = !on;
      tab.hidden = on;
      tab.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (on) {
        unwatch = watchViewport(p);
        var target = done.hidden ? inp : p.querySelector('.nzv__x');
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'nearest',behavior:'instant'});
      }
      else if (document.body.classList.contains('svz-compact')) document.querySelector('.svz__toggle').focus({preventScroll:true});
      else tab.focus({preventScroll:true});
    }
    tab.addEventListener('click', function () { open(true); });
    w.querySelector('.nzv__x').addEventListener('click', function () { open(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || p.hidden || !p.getClientRects().length) return;
      e.preventDefault();
      open(false);
    });
    function clearError() {
      inp.classList.remove('is-bad');
      inp.removeAttribute('aria-invalid');
      msg.textContent = hint;
    }
    function busy(on) {
      inp.readOnly = go.disabled = on;
      go.textContent = on ? 'Отправляем…' : 'Жду сообщения';
      p.setAttribute('aria-busy', String(on));
    }
    done.querySelector('button').addEventListener('click', function () {
      done.hidden = true;
      entry.hidden = false;
      clearError();
      inp.focus();
      inp.select();
    });
    inp.addEventListener('input', clearError);
    p.addEventListener('submit', function (e) {
      e.preventDefault();
      if (go.disabled || entry.hidden) return;
      var contact = window.mtdParseContact && window.mtdParseContact(inp.value);
      if (!contact || !contact.tg) { fail({code:'bad_tg'}); return; }
      clearError();
      if (!window.mtdLeadSend) { fail(); return; }
      inp.focus({preventScroll:true});
      busy(true);
      window.mtdLeadSend({ kind: 'Ответим без звонка', tg: contact.tg }).then(function () {
        var active = p.contains(document.activeElement);
        busy(false);
        entry.hidden = true;
        done.hidden = false;
        done.querySelector('.nzv__s').textContent = 'Напишем вам в Telegram: ' + contact.tg + '. Звонить не будем.';
        if (active) p.querySelector('.nzv__x').focus({preventScroll:true});
      }, fail);
    });
    function fail(error) {
      busy(false);
      if (error && error.code === 'bad_tg') {
        inp.classList.add('is-bad');
        inp.setAttribute('aria-invalid', 'true');
        msg.textContent = 'Проверьте ник. Нужны от 5 до 32 знаков, например @ivan_petrov';
        if (p.contains(document.activeElement)) inp.focus();
        return;
      }
      msg.innerHTML = 'Не получилось отправить. Напишите нам сами: <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> · ' +
        '<a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
    }
  }

  /* «С возвращением»: человек уже смотрел дом в прошлый визит — напоминаем и предлагаем расчёт */
  var LAST = 'mtd_last_house';
  function remember(house, src) {
    try { localStorage.setItem(LAST, JSON.stringify({ h: house, u: location.pathname, i: src, t: Date.now() })); } catch (e) {}
  }
  function welcomeBack(box, col, house) {
    var l = null, seen = false;
    try { l = JSON.parse(localStorage.getItem(LAST)); seen = sessionStorage.getItem('mtd_back_seen') === '1'; } catch (e) { return false; }
    try { sessionStorage.setItem('mtd_back_seen', '1'); } catch (e) {}
    if (seen || !l || !l.h || l.h === house || Date.now() - l.t < 30 * 60e3 || Date.now() - l.t > 30 * 864e5) return false;
    var u = String(l.u || '').split('/').pop() || './';
    var q = document.createElement('div');
    q.className = 'svz__q';
    q.setAttribute('role', 'status');
    q.innerHTML = '<button class="svz__x" type="button" aria-label="Закрыть">×</button>' +
      '<div class="svz__h">' + (l.i ? '<img src="" alt="" width="56" height="40">' : '') + '<span></span></div>' +
      'С возвращением! Прислать расчёт этого дома?' +
      '<div class="svz__acts"><button class="a1" type="button" data-callback>Прислать расчёт</button><a class="a2" href="">Открыть дом</a></div>';
    if (l.i) q.querySelector('img').src = l.i;
    q.querySelector('.svz__h span').textContent = 'Вы смотрели: ' + l.h;
    q.querySelector('.a1').setAttribute('data-cb-title', 'Прислать расчёт: ' + l.h);
    q.querySelector('.a2').href = u;
    setTimeout(function () {
      showPrompt(box, col, q);
    }, 4000);
    return true;
  }

  /* окно при уходе: только компьютер, не раньше 15 с на странице, один раз за визит */
  function exitOffer() {
    if (!window.matchMedia || !window.HTMLDialogElement) return;
    var desktop = matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)');
    if (!desktop.matches) return;
    try { if (sessionStorage.getItem('mtd_exit') === '1') return; } catch (e) { return; }
    var t0 = Date.now();
    function busy() { return document.querySelector('.knp:not([hidden]),#callback:not([hidden]),.plx:not([hidden]),.rvw.on,.hvm.on,.mnav.on,.svz__toggle[aria-expanded=true],.nzv__p:not([hidden])'); }
    function onOut(e) {
      if (e.relatedTarget || e.clientY > 0 || Date.now() - t0 < 15000 || !desktop.matches || busy()) return;
      document.removeEventListener('mouseout', onOut);
      try { sessionStorage.setItem('mtd_exit', '1'); } catch (er) {}
      show();
    }
    document.addEventListener('mouseout', onOut);
    function show() {
      var previous = document.activeElement;
      var w = document.createElement('dialog');
      w.className = 'xit';
      w.setAttribute('aria-labelledby', 'xit-t');
      w.innerHTML = '<form class="xit__b" novalidate>' +
        '<button class="nzv__x" type="button" aria-label="Закрыть">×</button>' +
        '<div class="nzv__content">' +
        '<p class="xit__t" id="xit-t">Уже уходите?</p>' +
        '<p class="xit__s">Пришлём 3 похожих дома с ценами в мессенджер</p>' +
        '<input class="nzv__in" type="text" autocomplete="tel" autofocus placeholder="Телефон или @ник" aria-label="Телефон или ник в Telegram" aria-describedby="xit-note">' +
        '<button class="nzv__go" type="submit">Прислать подборку</button>' +
        '<p class="xit__m" id="xit-note" role="status">Звонить не будем, если не попросите</p></div></form>';
      document.body.appendChild(w);
      var f = w.querySelector('form'), inp = w.querySelector('input'), go = w.querySelector('.nzv__go'), m = w.querySelector('.xit__m');
      var unwatch = watchViewport(w);
      function close() {
        unwatch();
        w.close();
        w.remove();
        var target = previous;
        if (!target || target === document.body || !target.getClientRects().length || target.disabled) {
          target = document.querySelector('.hdr .logo');
        }
        if (target) target.focus({preventScroll:true});
      }
      w.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
      w.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { e.stopPropagation(); return; }
        if (e.key !== 'Tab') return;
        var items = w.querySelectorAll('button:enabled,input:enabled,a[href]');
        var first = items[0], last = items[items.length - 1];
        var edge = e.shiftKey ? first : last;
        if (document.activeElement === edge || !w.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      });
      w.addEventListener('click', function (e) { if (e.target === w) close(); });
      w.querySelector('.nzv__x').addEventListener('click', close);
      w.showModal();
      var hint = m.textContent, caption = go.textContent;
      function clearError() {
        inp.classList.remove('is-bad');
        inp.removeAttribute('aria-invalid');
        m.textContent = hint;
      }
      function invalid() {
        inp.classList.add('is-bad');
        inp.setAttribute('aria-invalid', 'true');
        m.textContent = 'Введите полный номер или ник Telegram от 5 до 32 знаков, например @ivan_petrov';
        inp.focus();
      }
      inp.addEventListener('input', clearError);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (go.disabled) return;
        var lead = window.mtdParseContact && window.mtdParseContact(inp.value.trim());
        if (!lead || !window.mtdLeadSend) { invalid(); return; }
        lead.kind = 'Подборка похожих домов';
        clearError();
        inp.focus({preventScroll:true});
        inp.readOnly = go.disabled = true;
        go.textContent = 'Отправляем…';
        window.mtdLeadSend(lead).then(function () {
          if (!w.open) return;
          f.querySelector('.nzv__content').innerHTML = '<p class="xit__t" id="xit-t">Готово</p><p class="xit__s">Пришлём подборку в ближайшее рабочее время.</p>';
          w.querySelector('.nzv__x').focus();
        }, function (er) {
          if (!w.open) return;
          inp.readOnly = go.disabled = false;
          go.textContent = caption;
          if (er && (er.code === 'bad_phone' || er.code === 'bad_tg')) { invalid(); return; }
          m.innerHTML = 'Не получилось отправить. Напишите нам сами: <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> · <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">WhatsApp</a>';
        });
      });
    }
  }

  /* «Показать ещё»: только главная (там есть каталог), в каждом ряду отзывов больше 8 — по 8 за нажатие */
  function moreReviews() {
    if (!document.getElementById('catalog')) return;
    var STEP = 8;
    [].forEach.call(document.querySelectorAll('#reviews-top .revs__row, #reviews .revs__row'), function (row) {
      var items = [].slice.call(row.children);
      if (items.length <= STEP) return;
      var shown = STEP;
      var box = document.createElement('div');
      box.className = 'more8';
      box.innerHTML = '<button type="button"></button>';
      var b = box.firstChild;
      row.parentNode.insertBefore(box, row.nextSibling);
      function paint() {
        items.forEach(function (el, i) { if (i < shown) el.removeAttribute('data-more-hide'); else el.setAttribute('data-more-hide', ''); });
        var all = shown >= items.length;
        b.innerHTML = all ? 'Свернуть' : 'Показать ещё <span>' + shown + ' из ' + items.length + '</span>';
        b.setAttribute('aria-expanded', all ? 'true' : 'false');
      }
      b.addEventListener('click', function () {
        if (shown >= items.length) {
          shown = STEP;
          paint();
          var top = row.closest('.revs') || row;
          top.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
          return;
        }
        var first = items[shown];
        shown = Math.min(shown + STEP, items.length);
        paint();
        if (first) { var f = first.querySelector('button, a, [tabindex]') || first; if (first.focus) first.focus({ preventScroll: true }); }
      });
      paint();
    });
  }

  /* «Наверх»: появляется после прокрутки больше чем на экран, ведёт в начало страницы */
  function upBtn() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'up5';
    b.setAttribute('aria-label', 'Наверх');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg><span>Наверх</span>';
    document.body.appendChild(b);
    var ticking = false;
    var hero = document.querySelector('[data-hero]');
    function check() {
      ticking = false;
      if (hero) {
        var gap = window.innerHeight - hero.getBoundingClientRect().bottom;
        document.body.classList.toggle('svz-cover', gap <= 60);
        document.body.classList.toggle('svz-wait', window.innerWidth <= 900 && gap < -8);
      }
      b.classList.toggle('on', window.scrollY > window.innerHeight);
    }
    window.addEventListener('resize', check, { passive: true });
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    if (hero && 'ResizeObserver' in window) new ResizeObserver(check).observe(hero);
    check();
    b.addEventListener('click', function () {
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
