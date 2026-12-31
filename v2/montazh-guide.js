/* Панель ошибки занимает место материала. Кнопка не вложена в ссылку чертежа. */
function guideFailure(container, message, retry) {
  const panel = document.createElement('div');
  panel.className = 'guide-failure';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Повторить';
  button.addEventListener('click', retry);
  panel.append(status, button);
  return {
    show(moveFocus) {
      if (!panel.isConnected) container.prepend(panel);
      status.textContent = message;
      if (moveFocus) button.focus({preventScroll:true});
    },
    hide() {
      const focused = document.activeElement === button;
      panel.remove();
      status.textContent = '';
      return focused;
    }
  };
}

document.querySelectorAll('.montazh .player').forEach(player => {
  const film = player.querySelector('video');
  const start = player.querySelector('.play');
  if (!film || !start) return;
  const failure = guideFailure(player, 'Не удалось загрузить видео', () => play(true));
  film.controls = false;
  start.hidden = false;
  function failed() {
    if (film.hidden || !start.hidden) return;
    const focused = document.activeElement === film;
    film.controls = false;
    film.hidden = true;
    failure.show(focused);
  }
  function play(reload) {
    failure.hide();
    start.hidden = true;
    film.hidden = false;
    film.controls = true;
    if (reload) film.load();
    film.focus({preventScroll:true});
    film.play().catch(error => {
      if (error.name !== 'AbortError') failed();
    });
  }
  film.addEventListener('error', () => { if (film.error) failed(); });
  start.addEventListener('click', () => play(false));
});

document.querySelectorAll('.guide-sheets').forEach(group => {
  const nav = group.querySelector('.sheet-nav');
  const sheets = Array.from(group.querySelectorAll('.detail-view'));
  if (!sheets.length) return;
  const counter = nav && nav.querySelector('span');
  const failed = new Set();
  let active = 0;
  const failure = guideFailure(group, 'Не удалось загрузить чертёж', retry);
  function retry() {
    const sheet = sheets[active];
    const image = sheet.querySelector('img');
    // Скрытую иллюстрацию с loading="lazy" браузер может не запрашивать.
    image.loading = 'eager';
    image.src = image.src;
  }
  function show(index) {
    active = (index + sheets.length) % sheets.length;
    const sheet = sheets[active];
    const error = failed.has(sheet);
    sheets.forEach(item => { item.hidden = item !== sheet || error; });
    if (counter) counter.textContent = (active + 1) + ' из ' + sheets.length;
    if (error) {
      failure.show(false);
      retry();
    } else {
      failure.hide();
    }
  }
  sheets.forEach(sheet => {
    const image = sheet.querySelector('img');
    if (!image) return;
    function failedImage() {
      failed.add(sheet);
      if (sheets[active] !== sheet) return;
      const focused = document.activeElement === sheet;
      sheet.hidden = true;
      failure.show(focused);
    }
    image.addEventListener('error', failedImage);
    image.addEventListener('load', () => {
      if (!failed.delete(sheet) || sheets[active] !== sheet) return;
      sheet.hidden = false;
      if (failure.hide()) sheet.focus({preventScroll:true});
    });
    if (image.complete && !image.naturalWidth) failed.add(sheet);
  });
  show(0);
  if (!nav) return;
  const [previous, next] = nav.querySelectorAll('button');
  nav.hidden = false;
  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
});
