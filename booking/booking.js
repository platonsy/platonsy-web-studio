const services = [
  { id: 'cut', name: 'Стрижка', duration: '45 мин', price: '1 800 ₽' },
  { id: 'beard', name: 'Борода', duration: '30 мин', price: '1 200 ₽' },
  { id: 'full', name: 'Стрижка + борода', duration: '75 мин', price: '2 600 ₽' }
];
const barbers = [
  { name: 'Артём', specialty: 'Классические формы', slots: [['11:00','13:30','16:00'], ['12:00','14:30'], ['11:30','15:00','17:00']] },
  { name: 'Марк', specialty: 'Короткие стрижки', slots: [['12:00','15:30'], ['11:30','16:00','18:00'], ['13:00','15:30']] },
  { name: 'Данил', specialty: 'Стрижка и борода', slots: [['10:30','14:00','17:30'], ['12:30','14:00'], ['10:30','16:30','18:00']] }
];
const formatDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
const dialog = document.querySelector('#booking');
const content = document.querySelector('#booking-content');
const actions = document.querySelector('#booking-actions');
const progress = [...document.querySelectorAll('.progress i')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let step = 0;
let booking;
let days;
let trigger;

function resetBooking(service = null) {
  booking = { service, barber: null, day: 0, time: null };
  days = Array.from({ length: 3 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + 1 + index);
    return formatDate.format(date);
  });
  step = service ? 1 : 0;
}

const selected = (value, current) => String(value === current);
const summary = () => {
  const service = services.find(item => item.id === booking.service);
  const rows = [
    ['Услуга', service.name], ['Мастер', barbers[booking.barber].name],
    ['Когда', days[booking.day] + ', ' + booking.time], ['Стоимость', service.price]
  ];
  return '<ul class="summary">' + rows.map(([label, value]) => `<li><span>${label}</span><strong>${value}</strong></li>`).join('') + '</ul>';
};
const steps = [
  () => ['Выберите услугу', '<div class="options">' + services.map(item =>
    `<button class="option" type="button" data-service="${item.id}" aria-pressed="${selected(item.id, booking.service)}">${item.name}<small>${item.duration} · ${item.price}</small></button>`
  ).join('') + '</div>'],
  () => ['К какому мастеру?', '<div class="options">' + barbers.map((barber, index) =>
    `<button class="option" type="button" data-barber="${index}" aria-pressed="${selected(index, booking.barber)}">${barber.name}<small>${barber.specialty}</small></button>`
  ).join('') + '</div>'],
  () => ['Когда удобно?', '<div class="days" role="group" aria-label="Дни">' + days.map((day, index) =>
    `<button class="day" type="button" data-day="${index}" aria-pressed="${selected(index, booking.day)}">${day}</button>`
  ).join('') + '</div><div class="times" role="group" aria-label="Время">' + barbers[booking.barber].slots[booking.day].map(time =>
    `<button class="time" type="button" data-time="${time}" aria-pressed="${selected(time, booking.time)}">${time}</button>`
  ).join('') + '</div>'],
  () => ['Проверьте запись', summary() + '<p class="step-description">Это демонстрация. Персональные данные для записи не нужны.</p>'],
  () => ['Демо-запись готова', summary() + '<div class="notice" role="status"><strong>Пример уведомления администратору</strong><p>Новая запись: ' +
    services.find(item => item.id === booking.service).name + ' · ' + barbers[booking.barber].name + ' · ' + days[booking.day] + ', ' + booking.time +
    '. Это предпросмотр сообщения для Telegram. Заявка не отправлена.</p></div>']
];

function updateActions() {
  const valid = [booking.service !== null, booking.barber !== null, booking.time !== null, true][step];
  const back = step > 0 && step < 4 ? '<button type="button" data-back>← Назад</button>' : '';
  const next = step === 4 ? '<button type="button" class="action" data-reset>Попробовать снова</button>' :
    `<button type="button" class="action" data-next ${valid ? '' : 'disabled'}>${step === 3 ? 'Подтвердить демо-запись' : 'Далее'} <span aria-hidden="true">→</span></button>`;
  actions.innerHTML = back + next;
}

function render(focusSelector = '#booking-title') {
  const [title, body] = steps[step]();
  progress.forEach((element, index) => element.classList.toggle('current', index <= step));
  content.innerHTML = `<div class="step"><h2 id="booking-title" tabindex="-1">${title}</h2>${body}</div>`;
  updateActions();
  if (dialog.open) content.querySelector(focusSelector)?.focus({ preventScroll: true });
}

document.querySelectorAll('[data-book]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  trigger = link;
  resetBooking(link.dataset.book || null);
  render();
  dialog.showModal();
  content.querySelector('#booking-title').focus();
}));
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => trigger?.focus({ preventScroll: true }));
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
content.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { service, barber, day, time } = button.dataset;
  if (service) {
    booking.service = service;
    step++;
    render();
  } else if (barber !== undefined) {
    if (booking.barber !== Number(barber)) booking.time = null;
    booking.barber = Number(barber);
    step++;
    render();
  } else if (day !== undefined) {
    if (booking.day !== Number(day)) booking.time = null;
    booking.day = Number(day);
    render('[data-day="' + day + '"]');
  } else if (time) {
    booking.time = time;
    render('[data-time="' + time + '"]');
  }
});
actions.addEventListener('click', event => {
  if (event.target.closest('[data-next]')) step++;
  else if (event.target.closest('[data-back]')) step--;
  else if (event.target.closest('[data-reset]')) resetBooking();
  else return;
  render();
});

const gallery = document.querySelector('.gallery');
const slides = [...gallery.querySelectorAll('figure')];
const galleryCount = document.querySelector('#gallery-count');
const galleryButtons = [...document.querySelectorAll('[data-slide]')];
let slide = 0;
function trackSlide() {
  const maxScroll = gallery.scrollWidth - gallery.clientWidth;
  const closest = slides.reduce((best, item, index) => {
    const target = Math.min(maxScroll, item.offsetLeft - slides[0].offsetLeft);
    return Math.abs(target - gallery.scrollLeft) <= best.distance ?
      { index, distance: Math.abs(target - gallery.scrollLeft) } : best;
  }, { index: 0, distance: Infinity });
  slide = closest.index;
  galleryCount.textContent = (slide + 1) + ' / ' + slides.length;
  galleryButtons[0].disabled = slide === 0;
  galleryButtons[1].disabled = slide === slides.length - 1;
}
galleryButtons.forEach(button => button.addEventListener('click', () => {
  const next = slides[slide + Number(button.dataset.slide)];
  if (next) gallery.scrollTo({
    left: next.offsetLeft - slides[0].offsetLeft,
    behavior: motion.matches ? 'instant' : 'smooth'
  });
}));
gallery.addEventListener('scroll', trackSlide, { passive: true });
window.addEventListener('resize', trackSlide, { passive: true });
trackSlide();

if ('IntersectionObserver' in window && !motion.matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('waiting');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -3% 0px' });
  document.querySelectorAll('.reveal').forEach(element => {
    if (element.getBoundingClientRect().top >= innerHeight) element.classList.add('waiting');
    observer.observe(element);
  });
}
