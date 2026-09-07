(function () {
  'use strict';
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-item]'));
  var dialog = document.getElementById('lightbox');
  var image = document.getElementById('lightboxImage');
  var caption = document.getElementById('lightboxCaption');
  var closeButton = document.getElementById('lightboxClose');
  var index = 0;

  function openAt(nextIndex) {
    if (!dialog || !items.length) return;
    index = (nextIndex + items.length) % items.length;
    var item = items[index];
    image.src = item.getAttribute('href');
    image.alt = item.querySelector('img').alt;
    caption.textContent = item.getAttribute('data-caption') || '';
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }

  function close() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }

  items.forEach(function (item, itemIndex) {
    item.addEventListener('click', function (event) {
      event.preventDefault();
      openAt(itemIndex);
    });
  });

  if (closeButton) closeButton.addEventListener('click', close);
  if (dialog) {
    dialog.addEventListener('click', function (event) { if (event.target === dialog) close(); });
    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') openAt(index + 1);
      if (event.key === 'ArrowLeft') openAt(index - 1);
    });
  }
})();
