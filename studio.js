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
    'Покупатель сможет выбрать товар и оформить заказ с телефона. Попробуйте сами — выберите аромат и объём флакона, затем оформите пробный заказ.',
    '#example',
  ],
  [
    'Редизайн и доработка',
    'Сравните две версии страницы прогулки. Раньше за расписанием приходилось звонить. Теперь можно выбрать дату и время прямо на сайте.',
    '#compare',
  ],
  [
    'Карточки и графика',
    'Создадим серию карточек для маркетплейсов. Листайте постеры, чтобы рассмотреть наушники с разных сторон.',
    '#graphic',
  ],
  [
    'Telegram-боты и скрипты',
    'Бот уточнит услугу и удобное время, затем передаст заявку администратору. Попробуйте записаться в демо.',
    '#chat',
  ],
]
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
  if (example === '#graphic' && currentPoster === 0 && !reduced.matches) {
    frame = posterAngles[2]
    rotateHeadphones(posterAngles[0])
  }
}
const previews = $('#previews')
const viewer = $('#viewer')
const screen = $('.screen')
let inView = false
let paused = false
let viewerPaused = false

// Keep each scene on one timeline, including when it opens in the dialog.
function animateScene(scene) {
  const lodge = scene.matches('.lodge')
  const models = scene.querySelectorAll('.model')
  const count = lodge ? 2 : models.length
  const step = lodge ? 6000 : 7200
  const tracks = []
  function track(node, frames) {
    const animation = node.animate(frames, { duration: step * count, iterations: Infinity })
    animation.pause()
    tracks.push(animation)
  }
  const ease = 'cubic-bezier(.38,0,.18,1)'
  if (lodge) {
    const [house, fire] = scene.querySelectorAll('img')
    const [outside, inside] = scene.querySelectorAll('.lodge-title')
    track(house, [
      { transform: 'scale(1)', easing: 'ease-in' },
      { offset: .33, transform: 'scale(1.12)', easing: ease },
      { offset: .55, transform: 'scale(1.85)' },
      { offset: .75, transform: 'scale(1)' },
      { transform: 'scale(1)' },
    ])
    track(fire, [
      { opacity: 0, transform: 'scale(1)' },
      { offset: .4, opacity: 0, transform: 'scale(1)', easing: 'ease-in-out' },
      { offset: .52, opacity: 1, transform: 'scale(1.09)' },
      { offset: .89, opacity: 1, transform: 'scale(1.19)', easing: 'ease-in-out' },
      { opacity: 0, transform: 'scale(1.22)' },
    ])
    const caption = (offset, opacity, y) => ({ offset, opacity, transform: 'translateY(' + y + '%)', easing: ease })
    track(outside, [caption(0, 1, 0), caption(.35, 1, 0), caption(.43, 0, -30), caption(.91, 0, 30), caption(1, 1, 0)])
    track(inside, [caption(0, 0, 30), caption(.46, 0, 30), caption(.54, 1, 0), caption(.87, 1, 0), caption(.95, 0, -30), caption(1, 0, 30)])
  } else {
    models.forEach((model, index) => {
      const images = []
      const specs = []
      for (let i = 0; i < count; i++) {
        const selected = i === index
        const pose = (time, x, angle, scale, opacity) => ({
          offset: (i + time) / count, opacity, easing: ease,
          transform: `translate(-50%,-50%) translateX(${x}cqw) rotate(${angle}deg) scale(${scale})`,
        })
        const row = time => pose(time, (index - 1) * 28, [-10, 6, 12][index], 1, 1)
        const focus = time => selected
          ? pose(time, 22, -12, 1.64, 1)
          : pose(time, index < i ? -60 : 60, 22, .75, 0)
        images.push(row(0), row(.26), focus(selected ? .46 : .38), focus(selected ? .82 : .88), row(1))
        const info = (time, opacity) => ({
          offset: (i + time) / count, opacity, easing: ease,
          transform: opacity ? 'translateX(0)' : 'translateX(-15%)',
        })
        specs.push(info(0, 0), info(.39, 0), info(.51, Number(selected)), info(.79, Number(selected)), info(.9, 0))
      }
      track(model.firstElementChild, images)
      track(model.querySelector('.specs'), specs)
    })
  }
  return {
    tracks, step, count,
    time: () => tracks[0].currentTime,
    seek: time => tracks.forEach(animation => { animation.currentTime = time }),
  }
}

const cards = all('.window').map(card => animateScene(card.querySelector('.view')))
let activeScene
function playback(scene, running) {
  for (const track of scene.tracks) running ? track.play() : track.pause()
}
function syncMotion() {
  const visible = !document.hidden && !reduced.matches
  previews.classList.toggle('paused', paused)
  cards.forEach(scene => playback(scene, visible && inView && !paused && !viewer.open))
  if (activeScene) playback(activeScene, visible && viewer.open && !viewerPaused)
  $('.playback').textContent = viewerPaused ? 'Продолжить' : 'Пауза'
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
const stay = $('.stay')
const [arrival, departure] = all('.stay input')
function updateStay() {
  const first = arrival.valueAsNumber
  const day = 86400000
  departure.min = arrival.validity.valid ? new Date(first + day).toISOString().slice(0, 10) : arrival.min
  const nights = (departure.valueAsNumber - first) / day
  let result = 'Выберите даты заезда и выезда'
  if (arrival.validity.rangeUnderflow) result = 'Выберите заезд сегодня или позже'
  else if (nights <= 0) result = 'Выезд должен быть позже заезда'
  else if (nights > 0) result = 'Количество ночей — ' + nights
  $('.stay output').textContent = result
}
stay.oninput = updateStay
function addDatePicker(scene) {
  const link = scene.querySelector('.pick-dates')
  const button = document.createElement('button')
  button.textContent = link.textContent
  button.className = link.className
  link.replaceWith(button)
  button.setAttribute('aria-expanded', 'false')
  button.onclick = () => {
    stay.hidden = !stay.hidden
    button.setAttribute('aria-expanded', !stay.hidden)
    button.textContent = stay.hidden ? 'Выбрать даты' : 'Скрыть даты'
    if (stay.hidden) return
    const today = new Date()
    arrival.min = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
    updateStay()
    arrival.focus()
  }
}

function addWatchControls(scene) {
  scene.querySelectorAll('.model').forEach((model, index) => {
    const button = document.createElement('button')
    const image = model.querySelector('img')
    button.setAttribute('aria-label', 'Изменить масштаб часов ' + model.querySelector('b').textContent)
    image.replaceWith(button)
    button.append(image)
    button.onfocus = () => {
      if (button.matches(':focus-visible')) showFrame(index + .1)
    }
    button.onclick = () => {
      const zoomed = Number(getComputedStyle(model.querySelector('.specs')).opacity) > .5
      showFrame(index + (zoomed ? .1 : .6))
    }
  })
}

all('.window').forEach((card, index) => {
  card.onclick = () => {
    const scene = card.querySelector('.view').cloneNode(true)
    scene.removeAttribute('aria-hidden')
    $('#viewer-title').textContent = card.querySelector('.window-bar').textContent + ' · Демо'
    if (scene.matches('.lodge')) addDatePicker(scene)
    else addWatchControls(scene)
    screen.replaceChildren(scene)
    activeScene = animateScene(scene)
    activeScene.seek(cards[index].time())
    viewerPaused = paused
    viewer.showModal()
    syncMotion()
  }
})
function showFrame(position) {
  viewerPaused = true
  syncMotion()
  const { tracks, seek, step } = activeScene
  const previous = tracks.map(track => {
    const { opacity, transform } = getComputedStyle(track.effect.target)
    return { opacity, transform }
  })
  seek(position * step)
  if (reduced.matches) return
  // Blend the current pose into the chosen frame, even halfway through autoplay.
  tracks.forEach((track, i) => {
    track.effect.target.animate([previous[i], {}], { duration: 550, easing: 'cubic-bezier(.22,.7,.25,1)' })
  })
}
function changeScene(direction) {
  const { count, step, time } = activeScene
  const index = (Math.floor(time() / step) + direction + count) % count
  showFrame(index + .6)
}
$('.step-back').onclick = () => changeScene(-1)
$('.step-next').onclick = () => changeScene(1)
onSwipe(screen, changeScene)
viewer.onkeydown = event => {
  if (event.target.matches('input')) return
  if (event.key === 'ArrowLeft') changeScene(-1)
  if (event.key === 'ArrowRight') changeScene(1)
}
$('.playback').onclick = () => {
  viewerPaused = !viewerPaused
  syncMotion()
}
$('.dismiss').onclick = () => viewer.close()
viewer.onclose = () => {
  activeScene.tracks.forEach(track => track.cancel())
  activeScene = null
  stay.hidden = true
  screen.replaceChildren()
  syncMotion()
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

const posterAngles = [12, 0, 24]
const captions = all('.sound-copy p')
const headphones = $('.headphones')
let currentPoster = 0
let frame = posterAngles[0]
let turn
function rotateHeadphones(target) {
  cancelAnimationFrame(turn)
  const from = frame
  const start = performance.now()
  function draw(now) {
    const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / 600))
    frame = Math.round(from + (target - from) * (1 - Math.cos(Math.PI * progress)) / 2)
    // The sprite holds five rows of five sequential views.
    headphones.style.backgroundPosition = (frame % 5) * 25 + '% ' + Math.floor(frame / 5) * 25 + '%'
    if (progress < 1) turn = requestAnimationFrame(draw)
  }
  draw(start)
}
function movePoster(direction) {
  currentPoster = (currentPoster + direction + captions.length) % captions.length
  $('.posters').dataset.angle = currentPoster
  captions.forEach((caption, index) => { caption.hidden = index !== currentPoster })
  reveal(captions[currentPoster])
  rotateHeadphones(posterAngles[currentPoster])
  $('.poster-nav span').textContent = '0' + (currentPoster + 1) + ' / 0' + captions.length
}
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
  'Как выбрать аромат?',
  'Аромат → Объём → Корзина',
  'В корзине · Daisy / 50 мл',
  'Заказ оформлен',
]
all('#steps details').forEach((step, index) => {
  const show = () => {
    const paper = $('#paper')
    paper.innerHTML =
      '<span>Парфюмерия / ' +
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
