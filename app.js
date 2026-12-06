const root = document.documentElement;
const journey = document.querySelector('.journey');
const stage = journey.querySelector('.stage');
const scenes = [...journey.querySelectorAll('.scene')];
const captions = ['Вечер в лесу', 'У террасы', 'Свет внутри'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const counter = document.querySelector('#counter');
const caption = document.querySelector('#caption');
let current = 0;
let scheduled = false;
let pinned = false;

function select(index) {
  scenes.forEach((scene, i) => scene.classList.toggle('active', i === index));
  counter.textContent = String(index + 1).padStart(2, '0');
  caption.textContent = captions[index];
  stage.style.setProperty('--meter', ((index + 1) / scenes.length) * 100 + '%');
  current = index;
}

function trackScroll() {
  scheduled = false;
  if (!pinned) return;
  const bounds = journey.getBoundingClientRect();
  const travel = Math.max(1, bounds.height - stage.offsetHeight);
  const position = Math.max(0, Math.min(1, -bounds.top / travel));
  const index = Math.min(scenes.length - 1, Math.floor(position * scenes.length));
  if (index !== current) select(index);
  stage.style.setProperty('--zoom', position.toFixed(3));
}

function requestFrame() {
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(trackScroll);
  }
}

function updateMode() {
  pinned = !reduceMotion.matches && innerHeight >= 560;
  root.classList.toggle('motion', pinned);
  requestFrame();
}

function step(direction) {
  const index = (current + direction + scenes.length) % scenes.length;
  if (pinned) {
    const travel = journey.offsetHeight - stage.offsetHeight;
    const dest = index === 0 ? 0 : travel * (index + 0.25) / scenes.length;
    window.scrollTo({top: window.scrollY + journey.getBoundingClientRect().top + dest, behavior: 'instant'});
  }
  select(index);
}

document.querySelector('#prev').addEventListener('click', () => step(-1));
document.querySelector('#next').addEventListener('click', () => step(1));
window.addEventListener('scroll', requestFrame, {passive: true});
window.addEventListener('resize', updateMode);
reduceMotion.addEventListener('change', updateMode);
root.classList.add('js');
updateMode();

if (window.Splide) {
  const slideSpeed = () => reduceMotion.matches ? 0 : 400;
  const language = {
    prev: 'Предыдущая фотография',
    next: 'Следующая фотография',
    first: 'Первая фотография',
    last: 'Последняя фотография',
    slideX: 'Перейти к фотографии %s',
    carousel: 'Галерея',
    slide: 'Фотография',
    slideLabel: '%s из %s',
  };
  const photos = new Splide('#gallery-carousel', {
    rewind: true,
    flickMaxPages: 0.5,
    speed: slideSpeed(),
    pagination: false,
    keyboard: 'focused',
    i18n: language,
  });
  const thumbnails = new Splide('#gallery-thumbs', {
    isNavigation: true,
    speed: slideSpeed(),
    fixedWidth: 88,
    fixedHeight: 56,
    gap: 8,
    focus: 'center',
    pagination: false,
    arrows: false,
    keyboard: 'focused',
    i18n: language,
    breakpoints: { 720: { fixedWidth: 64, fixedHeight: 44, gap: 5 } },
  });
  photos.sync(thumbnails);
  photos.mount();
  thumbnails.mount();
  reduceMotion.addEventListener('change', () => {
    photos.options = { speed: slideSpeed() };
    thumbnails.options = { speed: slideSpeed() };
  });
}

const viewer = document.querySelector('#viewer');
const enlarged = viewer.querySelector('img');
document.querySelectorAll('#gallery figure a').forEach(link => {
  link.addEventListener('click', event => {
    if (!viewer.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    enlarged.src = link.href;
    enlarged.alt = link.querySelector('img').alt;
    viewer.querySelector('figcaption').textContent = link.nextElementSibling.textContent;
    viewer.showModal();
  });
});
viewer.querySelector('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
