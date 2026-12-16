'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const motionButton = $('.motion');
let paused = false;
try { paused = localStorage.getItem('platonsy-motion') === 'off'; } catch { /* session only */ }
const still = () => paused || reduceMotion.matches;

function syncMotion() {
  root.classList.toggle('paused', still());
  motionButton.hidden = reduceMotion.matches;
  motionButton.title = paused ? 'Включить анимации' : 'Приостановить анимации';
  motionButton.setAttribute('aria-label', motionButton.title);
  if (still()) all('.appear').forEach(el => el.classList.add('visible'));
  drawKnot();
  updatePosition();
}
motionButton.addEventListener('click', () => {
  paused = !paused;
  try { localStorage.setItem('platonsy-motion', paused ? 'off' : 'on'); } catch { /* session only */ }
  syncMotion();
});
reduceMotion.addEventListener('change', syncMotion);

const menu = $('.menu-toggle');
const links = $('.navlinks');
function showMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => showMenu(!links.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.topbar')) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width:950px)').addEventListener('change', () => showMenu(false));

// The first sculpture stays in view until the visitor chooses the next one.
const gallery = $('.gallery');
const art = $('.hero-art');
const forms = all('.form');
let current = 0;
function selectForm(delta) {
  current = (current + delta + forms.length) % forms.length;
  forms.forEach((form,i) => {
    form.classList.toggle('active', i === current);
    form.setAttribute('aria-hidden', String(i !== current));
  });
  $('.counter').firstChild.textContent = '0' + (current + 1) + ' ';
  $('.art-name').textContent = forms[current].dataset.caption;
}
$('.back').addEventListener('click', () => selectForm(-1));
$('.next').addEventListener('click', () => selectForm(1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    selectForm(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
let swipe;
art.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  swipe = {x:event.clientX, y:event.clientY, id:event.pointerId};
  art.setPointerCapture(event.pointerId);
});
art.addEventListener('pointercancel', () => {swipe = null;});
art.addEventListener('pointerup', event => {
  if (swipe?.id !== event.pointerId) return;
  const dx = event.clientX - swipe.x, dy = event.clientY - swipe.y;
  if (Math.abs(dx) > 40 && Math.abs(dx) > 1.4 * Math.abs(dy)) selectForm(dx < 0 ? 1 : -1);
  swipe = null;
});

const pointer = matchMedia('(hover:hover) and (pointer:fine)');
all('[data-tilt]').forEach(piece => {
  let frame = 0;
  piece.addEventListener('pointermove', event => {
    if (still() || !pointer.matches || frame) return;
    frame = requestAnimationFrame(() => {
      const rect = piece.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      piece.style.setProperty('--rx', -12 * y + 'deg');
      piece.style.setProperty('--ry', 15 * x + 'deg');
      frame = 0;
    });
  });
  piece.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    piece.style.removeProperty('--rx');
    piece.style.removeProperty('--ry');
  });
});

const tasks = {
  landing: ['#task-title','#task-price','#task-copy','#task-scope'].map(s => $(s).textContent),
  shop: [
    'Каталог или интернет-магазин', 'от 6 000 ₽',
    'Соберём каталог с фотографиями, характеристиками и карточками товаров. Для магазина добавим корзину и оформление заказа.',
    'От 6 000 ₽ за небольшой каталог, от 8 000 ₽ за интернет-магазин. Наполнение и интеграции обсудим отдельно.'
  ],
  redesign: [
    'Редизайн и доработка', 'от 1 000 ₽',
    'Обновим оформление, упростим навигацию или добавим нужные блоки. Проверим, как сайт работает на телефоне.',
    'От 1 000 ₽ за небольшую правку, от 3 000 ₽ за редизайн. Для оценки пришлите ссылку на сайт и список изменений.'
  ],
  visuals: [
    'Карточки и графика', 'По запросу',
    'Оформим карточки для Ozon и Wildberries. Покажем характеристики товара на слайдах в едином стиле. Также создаём баннеры и концепции логотипов.',
    'Для расчёта стоимости обсудим формат, количество слайдов, исходные материалы и объём правок.'
  ],
  bots: [
    'Telegram-боты и скрипты', 'По запросу',
    'Настроим бота с меню, сбором заявок или простым сценарием заказа. Для повторяющихся действий предложим скрипт.',
    'Стоимость зависит от сценария, интеграций и размещения. Сначала оценим, как реализовать вашу задачу.'
  ]
};
const tabs = all('[data-task]');
const panel = $('#task-panel');
const serviceExamples = all('[data-example]');
function selectTask(key) {
  tabs.forEach(tab => {
    const active = tab.dataset.task === key;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  panel.setAttribute('aria-labelledby','task-' + key);
  ['#task-title','#task-price','#task-copy','#task-scope'].forEach((selector,i) => {
    $(selector).textContent = tasks[key][i];
  });
  $('.service-art .sprite').className = 'sprite ' + key;
  serviceExamples.forEach(example => { example.hidden = example.dataset.example !== key; });
  panel.classList.remove('enter');
  void panel.offsetWidth;
  panel.classList.add('enter');
  schedulePosition();
}
tabs.forEach((tab,i) => {
  tab.addEventListener('click', () => selectTask(tab.dataset.task));
  tab.addEventListener('keydown', event => {
    const moves = {ArrowDown:i+1,ArrowRight:i+1,ArrowUp:i-1,ArrowLeft:i-1,Home:0,End:tabs.length-1};
    if (!Object.hasOwn(moves,event.key)) return;
    event.preventDefault();
    const next = tabs[(moves[event.key] + tabs.length) % tabs.length];
    selectTask(next.dataset.task);
    next.focus();
  });
});
all('[data-go]').forEach(shortcut => shortcut.addEventListener('click', () => selectTask(shortcut.dataset.go)));

const landingStage = $('.landing-stage');
const landingDevices = all('[data-landing-device]');
landingDevices.forEach(button => button.addEventListener('click', () => {
  landingStage.dataset.device = button.dataset.landingDevice;
  landingDevices.forEach(device => device.setAttribute('aria-pressed', String(device === button)));
  schedulePosition();
}));

const landingOptions = {
  'Свет':'Светильники для обеденной зоны, спальни и рабочего пространства.',
  'Мебель':'Столы, консоли и стеллажи по размерам комнаты.',
  'Декор':'Вазы, скульптуры и арт-объекты для интерьерных композиций.'
};
const landingChoices = all('[data-landing-service]');
const landingForm = $('#landing-form');
const landingSubmit = $('.landing-copy .landing-cta');
const landingReceipt = $('.landing-receipt');

function chooseLandingService(service) {
  landingChoices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.landingService === service)));
  $('#landing-detail').textContent = landingOptions[service];
  landingForm.elements.service.value = service;
}
landingChoices.forEach(button => button.addEventListener('click', () => chooseLandingService(button.dataset.landingService)));
landingForm.elements.service.addEventListener('change', event => chooseLandingService(event.target.value));
$('.landing-nav').addEventListener('click', () => {
  landingChoices.find(button => button.getAttribute('aria-pressed') === 'true').focus();
});
function showLandingForm() {
  landingReceipt.hidden = true;
  landingForm.hidden = false;
  landingSubmit.setAttribute('aria-expanded', 'true');
  landingForm.elements.service.focus();
  schedulePosition();
}
landingSubmit.addEventListener('click', showLandingForm);
$('.landing-reset').addEventListener('click', showLandingForm);
landingForm.addEventListener('submit', event => {
  event.preventDefault();
  landingReceipt.querySelector('p').textContent = 'Что получит студия: запрос на проект в категории «' + landingForm.elements.service.value + '».';
  landingForm.hidden = true;
  landingSubmit.setAttribute('aria-expanded', 'false');
  landingReceipt.hidden = false;
  $('.landing-reset').focus();
  schedulePosition();
});

const botThread = $('.bot-thread');
const botActions = $('.bot-actions');
const botAdmin = $('.demo-admin');
const botReset = $('.bot-reset');
const botStart = 'Здравствуйте! Чем помочь?';
const botStartButtons = [['booking', 'Записаться'], ['menu', 'Посмотреть услуги']];
const botScenarios = {
  menu: {reply: 'У нас есть консультация и вводное занятие. Хотите выбрать время?', buttons: [['booking', 'Выбрать время']]},
  booking: {reply: 'Выберите удобное время для пробной записи.', buttons: [['first', 'Сегодня, 15:00'], ['second', 'Завтра, 12:00']]},
  first: {reply: 'Заявка на сегодня, 15:00, принята. Администратор подтвердит запись.', notice: 'Пробная запись · сегодня, 15:00'},
  second: {reply: 'Заявка на завтра, 12:00, принята. Администратор подтвердит запись.', notice: 'Пробная запись · завтра, 12:00'}
};
function botMessage(text, visitor = false) {
  const message = document.createElement('p');
  message.className = 'bot-bubble' + (visitor ? ' bot-user' : '');
  message.textContent = text;
  botThread.append(message);
}
function botButtons(choices) {
  botActions.replaceChildren(...choices.map(([choice, label]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.botChoice = choice;
    button.textContent = label;
    return button;
  }));
}
botActions.addEventListener('click', event => {
  const button = event.target.closest('[data-bot-choice]');
  if (!button) return;
  const step = botScenarios[button.dataset.botChoice];
  if (!step) return;
  botMessage(button.textContent, true);
  botMessage(step.reply);
  botButtons(step.buttons ?? []);
  botActions.hidden = !step.buttons;
  if (step.notice) {
    botAdmin.querySelector('p').textContent = step.notice;
    botAdmin.hidden = false;
  }
  botThread.scrollTop = botThread.scrollHeight;
  (botActions.querySelector('button') ?? botReset).focus({preventScroll:true});
  schedulePosition();
});
botReset.addEventListener('click', () => {
  botThread.replaceChildren();
  botMessage(botStart);
  botButtons(botStartButtons);
  botActions.hidden = false;
  botAdmin.hidden = true;
  botActions.querySelector('button').focus({preventScroll:true});
  schedulePosition();
});

const projects = $('.projects');
const filters = all('[data-filter]');
filters.forEach(button => button.addEventListener('click', () => {
  const kind = button.dataset.filter;
  filters.forEach(entry => entry.setAttribute('aria-pressed',String(entry === button)));
  all('.project').forEach(card => {
    card.hidden = kind !== 'all' && card.dataset.kind !== kind;
    if (!card.hidden) card.classList.add('visible');
  });
  const messages = {all:'Показаны все 3 проекта',real:'Показан 1 клиентский проект',demo:'Показаны 2 концепции'};
  $('#result-count').textContent = messages[kind];
  projects.classList.remove('fresh');
  void projects.offsetWidth;
  projects.classList.add('fresh');
  schedulePosition();
}));

$('#copy-brief').addEventListener('click', async () => {
  const brief = $('#brief'), status = $('#copy-status');
  try {
    await navigator.clipboard.writeText(brief.value);
    status.textContent = 'Шаблон скопирован. Вставьте его в сообщение и заполните.';
    brief.hidden = true;
  } catch {
    status.textContent = 'Скопируйте текст из поля ниже.';
    brief.hidden = false;
    brief.focus();
    brief.select();
  }
});

const steps = all('.timeline li');
const timeline = $('.timeline');
const sections = all('.navlinks a').map(link => ({link,section:$(link.hash)}));
const progress = $('.scroll-progress');
let positionFrame = 0;
function updatePosition() {
  positionFrame = 0;
  const height = innerHeight;
  const total = root.scrollHeight - height;
  const percent = total > 0 ? Math.max(0, Math.min(scrollY / total,1)) : 0;
  const visible = sections.filter(item => item.section.getBoundingClientRect().top <= Math.max(100, height*.32));
  const active = percent === 1 ? sections.at(-1) : visible.at(-1);
  const box = timeline.getBoundingClientRect();
  const level = height * .63;
  const distance = still() ? 1 : Math.max(0,Math.min((level - box.top)/box.height,1));
  const passed = steps.map(item => still() || item.getBoundingClientRect().top + 24 < level);
  progress.style.transform = 'scaleX(' + percent + ')';
  timeline.style.setProperty('--progress',distance);
  steps.forEach((item,i) => item.classList.toggle('passed',passed[i]));
  sections.forEach(item => {
    if (item === active) item.link.setAttribute('aria-current','location');
    else item.link.removeAttribute('aria-current');
  });
}
function schedulePosition() {
  if (!positionFrame) positionFrame = requestAnimationFrame(updatePosition);
}
window.addEventListener('scroll', schedulePosition, {passive:true});
window.addEventListener('resize', schedulePosition, {passive:true});
if ('ResizeObserver' in window) new ResizeObserver(schedulePosition).observe(document.body);

// FAQ art. Sample a toroidal curve and project the circular sections of
// the tube in its local normal plane. Opening a question shifts the twist.
const canvas = $('.faq-heading canvas');
const ctx = canvas.getContext('2d');
const tau = 2 * Math.PI;
let knotFrame = 0, lastDraw = 0, angle = 0, impulse = 0;
let nearby = !('IntersectionObserver' in window);
const cos = Math.cos, sin = Math.sin;
function drawKnot(time = 0) {
  cancelAnimationFrame(knotFrame);
  if (!ctx || !nearby || document.hidden) {lastDraw = 0; return;}
  const elapsed = Math.min(60, Math.max(time - lastDraw,0));
  if (still() || !time || elapsed >= 32) {
    lastDraw = time;
    if (!still()) {
      angle += elapsed * (.00021 + impulse * .00068);
      impulse *= .941;
    }
    ctx.clearRect(0,0,640,420);
    ctx.lineWidth = 1.65;
    const rings = 94;
    const tilt = .75 + .11 * sin(angle * 1.5);
    for (let i=0; i<rings; i++) {
      const t = i * tau / rings;
      const theta = 3*t + angle;
      const major = 164 + 25*cos(theta);
      const minor = 58 + 12*sin(2*t-angle);
      const wave = 48*sin(theta);
      const a = -75*sin(theta);
      const b = 144*cos(theta);
      const norm = Math.hypot(major,b);
      const scaler = Math.hypot(norm,a);
      ctx.beginPath();
      for (let j=0; j<=36; j++) {
        const u = minor*cos(tau*j/36), v = minor*sin(tau*j/36);
        const radial = major + u*norm/scaler;
        const tangent = -u*a*major/(norm*scaler) - v*b/norm;
        const z = wave - u*a*b/(norm*scaler) + v*major/norm;
        const x = radial*cos(t) - tangent*sin(t);
        const y = radial*sin(t) + tangent*cos(t);
        const depth = y*sin(tilt) + z*cos(tilt);
        const scale = 1.03 + depth*.00026;
        const py = y*cos(tilt)-z*sin(tilt);
        ctx.lineTo(320 + x*scale,210 + py*scale*.825);
      }
      ctx.strokeStyle = 'rgba(17,17,17,' + (.69 + .25*sin(t)) + ')';
      ctx.stroke();
    }
  }
  if (!still()) knotFrame = requestAnimationFrame(drawKnot);
}
all('.questions details').forEach(item => item.addEventListener('toggle', () => {
  if (!still()) impulse = 1;
}));
document.addEventListener('visibilitychange', () => drawKnot());

if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(records => records.forEach(({target,isIntersecting}) => {
    if (isIntersecting) {
      target.classList.add('visible');
      reveals.unobserve(target);
    }
  }), {rootMargin:'60px 0px'});
  all('.appear').forEach(el => reveals.observe(el));
  const visibility = new IntersectionObserver(records => records.forEach(({target,isIntersecting}) => {
    if (target === canvas) {
      nearby = isIntersecting;
      drawKnot();
    } else {
      target.classList.toggle('offscreen', !isIntersecting);
    }
  }), {rootMargin:'100px'});
  all('main>section, .faq-heading canvas').forEach(el => visibility.observe(el));
  document.body.classList.add('motion-ready');
} else {
  all('.appear').forEach(el => el.classList.add('visible'));
}
syncMotion();
