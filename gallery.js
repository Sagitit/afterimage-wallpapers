const filters = document.querySelector('.filters');
const filterButtons = [...filters.querySelectorAll('[data-filter]')];
const cards = [...document.querySelectorAll('.wallpaper')];
const resultCount = document.querySelector('#result-count');
const lightbox = document.querySelector('.lightbox');
const previewTitle = document.querySelector('#preview-title');
const previewImage = document.querySelector('.lightbox-image');
const previewDownload = document.querySelector('.lightbox-download');

let activeCards = cards;
let activeIndex = 0;
let opener = null;

filters.hidden = false;
for (const button of filterButtons) {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    for (const item of filterButtons) item.setAttribute('aria-pressed', String(item === button));
    activeCards = cards.filter(card => filter === 'all' || card.dataset.tone === filter);
    for (const card of cards) card.hidden = !activeCards.includes(card);
    resultCount.textContent = `${activeCards.length} wallpapers shown.`;
  });
}

if (typeof lightbox.showModal === 'function') {
  for (const card of cards) {
    const link = card.querySelector('.art-link');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      activeIndex = activeCards.indexOf(card);
      showPreview();
      lightbox.showModal();
    });
  }

  lightbox.querySelector('.close-preview').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('close', () => opener?.focus());
  lightbox.addEventListener('click', event => {
    if (event.target !== lightbox) return;
    const box = lightbox.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) {
      lightbox.close();
    }
  });
  for (const button of lightbox.querySelectorAll('[data-step]')) {
    button.addEventListener('click', () => stepPreview(Number(button.dataset.step)));
  }
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepPreview(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
}

function showPreview() {
  const card = activeCards[activeIndex];
  const image = card.querySelector('img');
  const download = card.querySelector('.card-download');
  previewTitle.textContent = card.querySelector('h3').textContent;
  previewImage.src = image.getAttribute('src');
  previewImage.alt = image.alt;
  previewDownload.href = download.href;
  previewDownload.download = download.download;
}

function stepPreview(step) {
  activeIndex = (activeIndex + step + activeCards.length) % activeCards.length;
  showPreview();
}
