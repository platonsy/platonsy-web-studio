const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const narrow = matchMedia('(max-width:760px)')
const title = $('h1')
const emblem = $('.emblem')
const knot = $('.emblem img')
const hero = $('.hero')
const word = title.textContent
title.replaceChildren()
title.setAttribute('aria-label', word)
for (const letter of word) {
  const span = document.createElement('span')
  span.textContent = letter
  span.style.animationDelay = title.childElementCount * 0.045 + 's'
  title.append(span)
}

let rise = 0
let mouseX = 0
let mouseY = 0
let pending = false

function paint() {
  pending = false
  const tiltX = reduced.matches ? 0 : -mouseY * 12
  const tiltY = reduced.matches ? 0 : mouseX * 16
  emblem.style.transform = `translateY(${-rise}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`
}
function schedule() {
  if (!pending) requestAnimationFrame(paint)
  pending = true
}
function scrollHero() {
  const next = reduced.matches ? 0 : Math.min(hero.clientHeight, Math.max(0, scrollY)) * 0.94
  if (rise === next) return
  rise = next
  schedule()
}
function measure() {
  const w = hero.clientWidth
  const h = hero.clientHeight
  title.style.setProperty('--fit', (w * 0.915) / title.offsetWidth)
  const letterHeight = narrow.matches ? Math.min(w * 0.31, h * 0.19) : Math.min(w * 0.285, h * 0.46)
  title.style.setProperty('--tall', letterHeight / (0.174 * w))
  scrollHero()
  schedule()
}
window.addEventListener('resize', measure)
window.addEventListener('scroll', scrollHero, { passive: true })
reduced.addEventListener('change', measure)
hero.addEventListener('pointermove', (event) => {
  if (reduced.matches || event.pointerType !== 'mouse') return
  mouseX = (2 * event.clientX) / innerWidth - 1
  mouseY = (2 * event.clientY) / innerHeight - 1
  schedule()
})
measure()
document.fonts.ready.then(measure)
if (!reduced.matches && scrollY === 0) {
  knot.animate(
    [{ transform: 'scale(.62) rotate(-65deg)' }, { transform: 'none' }],
    { duration: 1200, easing: 'cubic-bezier(.18,.84,.2,1)' },
  )
}
hero.addEventListener('pointerleave', () => {
  mouseX = mouseY = 0
  schedule()
})
const toggle = $('.toggle')
const closeMenu = () => toggle.setAttribute('aria-expanded', 'false')
toggle.onclick = () => toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', (e) => {
  if (e.target !== toggle) closeMenu()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu()
})
function group(selector, handler) {
  const buttons = all(selector + ' button')
  buttons.forEach((button, index) => {
    button.setAttribute('aria-pressed', index === 0)
    button.onclick = () => {
      buttons.forEach((other) => other.setAttribute('aria-pressed', other === button))
      handler(index)
    }
  })
}
function reveal(node) {
  node.classList.remove('in')
  void node.offsetWidth
  node.classList.add('in')
}
const services = [
  [
    'Сайт для бизнеса',
    'Покажем ваши услуги и примеры работ. Клиент сможет выбрать подходящий вариант и оставить заявку с телефона.',
    '#previews',
  ],
  [
    'Интернет-магазин',
    'Настроим каталог и корзину. Попробуйте сами — выберите размер, добавьте кроссовки в корзину и оформите пробный заказ.',
    '#example',
  ],
  [
    'Редизайн и доработка',
    'Сравните две версии страницы прогулки. Раньше за расписанием приходилось звонить. Теперь можно выбрать дату и время прямо на сайте.',
    '#compare',
  ],
  [
    'Карточки и графика',
    'Оформим карточки для Ozon и Wildberries. Покажем товар крупно и вынесем размеры на обложку. Листайте, чтобы сравнить три варианта оформления.',
    '#graphic',
  ],
  [
    'Telegram-боты и скрипты',
    'Бот уточнит услугу и удобное время, затем передаст заявку администратору. Попробуйте записаться в демо.',
    '#chat',
  ],
]
const shop = $('#example iframe')
function showCatalog() {
  const doc = shop.contentDocument
  const catalog = doc?.getElementById('catalog')
  if (!catalog || $('#example').hidden) return
  // Scroll only the embedded page so the portfolio stays in place.
  shop.contentWindow.scrollTo({
    top: catalog.offsetTop - doc.querySelector('header').offsetHeight,
    behavior: 'instant',
  })
}
shop.addEventListener('load', showCatalog, { once: true })
function service(index) {
  const [name, info, example] = services[index]
  $('#service-title').textContent = name
  $('#description').textContent = info
  reveal($('#service-title'))
  reveal($('#description'))
  $('.showcase .choices').hidden = index === 4
  $('.showcase').classList.toggle('dark', index === 4)
  for (const item of all('.showcase > div:not(:first-child)')) item.hidden = item !== $(example)
  if (index !== 0) reveal($(example))
  if (index === 1) showCatalog()
}
const previews = $('#previews')
const viewer = $('#viewer')
const screen = $('.screen')
let inView = false
let paused = false
let viewerPaused = false

document.addEventListener('timeupdate', (event) => {
  const video = event.target
  if (video.matches('.sky video')) {
    video.parentElement.classList.toggle('close-up', video.currentTime > 2.7 && video.currentTime < 6.7)
  }
}, true)
function playback(root, running) {
  root.classList.toggle('paused', !running)
  const video = root.querySelector('video')
  if (!video) return
  if (!running) video.pause()
  else video.play().catch(() => { /* Keep the poster if autoplay is unavailable. */ })
}
function syncMotion() {
  const visible = !document.hidden && !reduced.matches
  playback(previews, visible && inView && !paused && !viewer.open)
  playback(screen, visible && viewer.open && !viewerPaused)
}
const observer = new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= 0.18
  previews.classList.toggle('playing', inView)
  syncMotion()
}, { threshold: 0.18 })
observer.observe(previews)
document.addEventListener('visibilitychange', syncMotion)
reduced.addEventListener('change', syncMotion)
$('.motion-control').onclick = (event) => {
  paused = !paused
  event.currentTarget.setAttribute('aria-label', paused ? 'Включить анимацию' : 'Остановить анимацию')
  syncMotion()
}
all('.window').forEach((card) => {
  card.onclick = () => {
    const scene = card.querySelector('.view').cloneNode(true)
    scene.classList.remove('close-up')
    $('#viewer-title').textContent = card.querySelector('.window-bar').textContent + ' · Демо'
    $('#viewer a').hidden = !scene.querySelector('video')
    screen.replaceChildren(scene)
    viewerPaused = false
    $('.playback').textContent = 'Пауза'
    viewer.showModal()
    syncMotion()
  }
})
$('.playback').onclick = (event) => {
  viewerPaused = !viewerPaused
  event.currentTarget.textContent = viewerPaused ? 'Продолжить' : 'Пауза'
  syncMotion()
}
$('.dismiss').onclick = () => viewer.close()
viewer.onclose = () => {
  syncMotion()
  screen.replaceChildren()
}
group('.showcase > div:first-child .choices', service)
group('.tabs', (index) => (index ? service(4) : $('.showcase .choices button[aria-pressed=true]').click()))
service(0)
const oldTour = $('.old-tour')
const newTour = $('.new-tour')
const versions = all('.version button')
const datePicker = $('.tour-picker')
const tourStart = $('.tour-start')
const tourResult = $('.tour-result')

function setTourVersion(after) {
  versions[0].setAttribute('aria-pressed', !after)
  versions[1].setAttribute('aria-pressed', after)
  oldTour.inert = after
  newTour.inert = !after
  if (!after) closeDates()
}
versions[0].onclick = () => setTourVersion(false)
versions[1].onclick = () => setTourVersion(true)

function selectOption(row, choice) {
  for (const option of row.children) option.setAttribute('aria-pressed', option === choice)
}
for (const row of all('.tour-options [role=group]')) {
  row.onclick = (event) => {
    if (event.target.matches('button')) selectOption(row, event.target)
  }
}
function openDates() {
  const days = $('#days')
  days.replaceChildren()
  const date = new Date()
  for (let i = 0; i < 3; i++) {
    date.setDate(date.getDate() + 1)
    const button = document.createElement('button')
    button.textContent = date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    days.append(button)
  }
  selectOption(days, days.firstElementChild)
  selectOption($('#times'), $('#times button'))
  $('.tour-intro').hidden = tourResult.hidden = true
  datePicker.hidden = $('.tour-options').hidden = false
  reveal(datePicker)
  days.firstElementChild.focus({ preventScroll: true })
}
function closeDates() {
  datePicker.hidden = true
  $('.tour-intro').hidden = false
  if (!newTour.inert) tourStart.focus({ preventScroll: true })
}
tourStart.onclick = openDates
$('.tour-back').onclick = closeDates
datePicker.onkeydown = (event) => {
  if (event.key === 'Escape') closeDates()
}
$('.tour-confirm').onclick = () => {
  const day = $('#days [aria-pressed=true]').textContent
  const time = $('#times [aria-pressed=true]').textContent
  $('.tour-options').hidden = true
  tourResult.hidden = false
  $('.tour-result b').textContent = day + ' в ' + time
  reveal(tourResult)
  $('.tour-result button').focus({ preventScroll: true })
}
$('.tour-result button').onclick = openDates

const posters = all('.poster')
let currentPoster = 0
function movePoster(direction) {
  currentPoster = (currentPoster + direction + posters.length) % posters.length
  posters.forEach((poster, index) => {
    const offset = (index - currentPoster + posters.length) % posters.length
    poster.disabled = offset === 0
    poster.dataset.slot = ['center', 'right', 'left'][offset]
  })
  const number = String(currentPoster + 1).padStart(2, '0')
  $('.poster-nav span').textContent = 'Демо · ' + number + ' / ' + String(posters.length).padStart(2, '0')
}
posters.forEach((poster, index) => {
  poster.onclick = () => movePoster(index - currentPoster)
})
$('.poster-nav button:first-child').onclick = () => movePoster(-1)
$('.poster-nav button:last-child').onclick = () => movePoster(1)
$('#graphic').onkeydown = (event) => {
  if (event.key === 'ArrowLeft') movePoster(-1)
  if (event.key === 'ArrowRight') movePoster(1)
}

function openServiceLink() {
  const button = all('.showcase .choices button[id]').find(el => '#' + el.id === location.hash)
  if (!button) return
  $('.tabs button').click()
  button.click()
  $('.tabs').scrollIntoView({ behavior: 'instant' })
}
window.addEventListener('hashchange', openServiceLink)
openServiceLink()

group('.views', (index) => {
  all('.case-images > *').forEach((panel, i) => {
    panel.hidden = index !== i
    if (!panel.hidden) reveal(panel)
  })
})
function onSwipe(node, change) {
  let start
  node.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null
  }, { passive: true })
  node.addEventListener('touchend', (event) => {
    if (!start) return
    const end = event.changedTouches[0]
    const dx = end.clientX - start.clientX
    if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) {
      change(-Math.sign(dx))
    }
    start = null
  })
}
onSwipe($('.posters'), movePoster)
onSwipe($('.case-images'), (step) => {
  const views = all('.views button')
  const current = views.indexOf($('.views [aria-pressed=true]'))
  views[(current + step + views.length) % views.length].click()
})
const handover = all('.deliver p').map((p) => p.textContent)
const botHandover = [
  'Передаём управление ботом и проверяем, кто может получать заявки.',
  'Показываем, как менять список услуг и расписание. Вместе проходим пробную запись.',
  'Объясняем, где работает бот и как обратиться за помощью, если изменится сценарий записи.',
]
group('#handover', (index) => {
  $('.deliver h3:last-of-type').textContent = index ? 'Хостинг и поддержка' : 'Домен и поддержка'
  all('.deliver p').forEach((p, i) => { p.textContent = index ? botHandover[i] : handover[i] })
  reveal($('.deliver'))
})
function message(text, choices = [], next) {
  const bubble = document.createElement('div')
  bubble.className = 'in'
  bubble.textContent = text
  $('#messages').append(bubble)
  $('#answers').replaceChildren()
  choices.forEach((choice) => {
    const button = document.createElement('button')
    button.textContent = choice
    button.onclick = () => {
      message(choice)
      next(choice)
    }
    $('#answers').append(button)
  })
}
function chat() {
  $('#messages').replaceChildren()
  message('Здравствуйте! На какую услугу вас записать?', ['Стрижка', 'Укладка'], (choice) => {
    message('Выберите время на завтра', ['11:00', '14:30', '18:00'], (time) => {
      message(
        'Заявка для администратора · ' + choice + ', завтра в ' + time + '. Это демо, заявка не отправлена.',
      )
    })
  })
}
$('#reset').onclick = chat
chat()
const papers = [
  'Как найти пару своего размера?',
  'Каталог → Размер → Корзина',
  'В корзине · Кроссовки / 42',
  'Заказ оформлен',
]
all('#steps details').forEach((step, index) => {
  const show = () => {
    const paper = $('#paper')
    paper.innerHTML =
      '<span>Магазин обуви / ' +
      (index + 1) +
      ' из 4</span><b>' +
      papers[index] +
      '</b><span>' +
      step.querySelector('summary').textContent +
      '</span>'
    if (!reduced.matches)
      paper.animate(
        [
          { transform: 'translateY(-22px) rotate(6deg)', opacity: 0.35 },
          { transform: 'rotate(-6deg)', opacity: 1 },
        ],
        { duration: 440 },
      )
  }
  if (step.open) show()
  step.ontoggle = () => {
    if (step.open) show()
  }
})
$('#copy').onclick = async (e) => {
  const button = e.currentTarget
  const brief = $('textarea')
  try {
    await navigator.clipboard.writeText(brief.value)
    button.textContent = 'Шаблон скопирован'
  } catch {
    brief.hidden = false
    brief.select()
    button.textContent = 'Выделите и скопируйте текст'
  }
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        if (!reduced.matches)
          entry.target.animate(
            [
              { opacity: 0.15, transform: 'translateY(35px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 680, easing: 'cubic-bezier(.18,.75,.2,1)' },
          )
      }
    },
    { threshold: 0.07 },
  )
  all('.wrap h2,.lead,.atelier,.deliver,#steps').forEach((node) => observer.observe(node))
}
