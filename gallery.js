const filterControls = document.querySelector('.filter-controls');
const filterGroups = [...filterControls.querySelectorAll('.filters')];
const search = document.querySelector('#wallpaper-search');
const cards = [...document.querySelectorAll('.wallpaper')];
const resultCount = document.querySelector('#result-count');
const emptyGallery = document.querySelector('.empty-gallery');
const lightbox = document.querySelector('.lightbox');
const previewTitle = document.querySelector('#preview-title');
const previewImage = document.querySelector('.lightbox-image');
const previewDownload = document.querySelector('.lightbox-download');
const previewResolution = document.querySelector('.preview-resolution');

let activeCards = cards;
let activeIndex = 0;
let opener = null;

document.querySelector('.filter-bar').hidden = false;
search.closest('.search-control').hidden = false;
search.addEventListener('input', filterGallery);
filterGallery();
for (const group of filterGroups) {
  const buttons = [...group.querySelectorAll('[data-filter]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      filterGallery();
    });
  }
}

function filterGallery() {
  const filters = filterGroups.map(group => [group.dataset.field, group.querySelector('[aria-pressed="true"]').dataset.filter]);
  const query = search.value.trim().toLocaleLowerCase();
  activeCards = cards.filter(card => {
    const matchesName = card.querySelector('h3').textContent.toLocaleLowerCase().includes(query);
    return matchesName && filters.every(([field, value]) => value === 'all' || card.dataset[field] === value);
  });
  for (const card of cards) card.hidden = !activeCards.includes(card);
  emptyGallery.hidden = activeCards.length > 0;
  resultCount.textContent = activeCards.length === 1 ? '1 wallpaper' : `${activeCards.length} wallpapers`;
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
  previewResolution.textContent = card.dataset.collection === 'botanical' ? 'Upscaled 4K' : 'Native 4K';
  previewImage.src = image.getAttribute('src');
  previewImage.alt = image.alt;
  previewDownload.href = download.href;
  previewDownload.download = download.download;
}

function stepPreview(step) {
  activeIndex = (activeIndex + step + activeCards.length) % activeCards.length;
  showPreview();
}
