const player = document.querySelector('.montazh .player');
if (player) {
  const film = player.querySelector('video');
  const start = player.querySelector('.play');
  film.controls = false;
  start.hidden = false;
  start.addEventListener('click', () => {
    start.hidden = true;
    film.controls = true;
    film.focus();
    film.play().catch(() => { film.focus(); });
  });
}
document.querySelectorAll('.guide-sheets').forEach(group => {
  const nav = group.querySelector('.sheet-nav');
  if (!nav) return;
  const sheets = Array.from(group.querySelectorAll('.detail-view'));
  const [previous, next] = nav.querySelectorAll('button');
  const counter = nav.querySelector('span');
  let active = 0;
  function show(index) {
    active = (index + sheets.length) % sheets.length;
    sheets.forEach((sheet, i) => { sheet.hidden = i !== active; });
    counter.textContent = (active + 1) + ' из ' + sheets.length;
  }
  show(0);
  nav.hidden = false;
  previous.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
});
