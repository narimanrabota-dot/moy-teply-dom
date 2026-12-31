/* Обложки на главной открывают тот же плеер, что и карточки отзывов. */
(function () {
  document.querySelectorAll('[data-hv],[data-hvm]').forEach(function (tile) {
    var button = tile.querySelector('.hv-play'), video = tile.querySelector('video');
    if (!button) return;
    var src = video ? video.getAttribute('src') : tile.getAttribute('data-src');
    button.addEventListener('click', function () {
      if (window.hvOpen) window.hvOpen(src, button, !!video || tile.hasAttribute('data-horiz'));
      else location.assign(src);
    });
  });
}());
