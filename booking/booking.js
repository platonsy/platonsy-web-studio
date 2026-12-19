const trips = [
  {
    name: 'Озеро Брайес',
    location: 'Италия',
    hours: 4,
    image: 8,
    rate: 6900,
    info: 'Выйдем к воде до открытия лодочной станции. Пройдём по лесной тропе вокруг озера и остановимся на южном берегу с видом на Доломиты.',
  },
  {
    name: 'Долина Куиранг',
    location: 'Шотландия',
    hours: 6,
    image: 9,
    rate: 8500,
    info: 'Пройдём среди скал острова Скай. Поднимемся на плато, откуда видны зелёные холмы и побережье, и устроим привал на обратном пути.',
  },
  {
    name: 'Звёзды над горами',
    location: 'Италия',
    hours: 3,
    image: 12,
    rate: 5200,
    info: 'Встретим закат на горной тропе. После наступления темноты научимся снимать звёзды со штатива и вернёмся с налобными фонарями.',
  },
]
const $ = (selector) => document.querySelector(selector)
const dialog = $('dialog')
const trip = $('#trip')
const people = $('#people')
const date = $('input')
const money = (value) => value.toLocaleString('ru-RU') + ' ₽'
const photo = (item) => '../art/photo' + item.image + '.webp'
const meta = (item) => item.location + ' · ' + item.hours + ' ч'
let current = 0
function change(index) {
  current = (index + trips.length) % trips.length
  const item = trips[current]
  $('.place span').textContent = meta(item)
  $('.place h2').textContent = item.name
  $('#landscape').src = photo(item)
  $('#landscape').alt = item.name
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    $('#landscape').animate([{ opacity: 0.35 }, { opacity: 1 }], 650)
    $('.place').animate(
      [
        { opacity: 0.1, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      450,
    )
  }
}
trips.forEach((item, i) => {
  const article = document.createElement('article')
  article.innerHTML =
    '<img loading="lazy" src="' +
    photo(item) +
    '" alt="' +
    item.name +
    '"><div><span>' +
    meta(item) +
    ' · ' +
    money(item.rate) +
    ' с человека</span><h3>' +
    item.name +
    '</h3><p>' +
    item.info +
    '</p><button class="book">Выбрать дату</button></div>'
  article.querySelector('button').onclick = () => reserve(i)
  $('.list').append(article)
  trip.add(new Option(item.name, i))
})
for (let n = 1; n <= 6; n++) people.add(new Option(n, n))
$('.controls button').onclick = () => change(current - 1)
$('.controls button:last-child').onclick = () => change(current + 1)
$('.bar .book').onclick = () => reserve(current)
change(0)
function cost() {
  $('#total').textContent = 'Итого ' + money(people.value * trips[trip.value].rate)
}
people.onchange = trip.onchange = cost
function reserve(index) {
  const now = new Date()
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
  date.min = now.toISOString().slice(0, 10)
  date.value = ''
  trip.value = index
  people.value = '1'
  cost()
  $('dialog h2').textContent = 'Ваша прогулка'
  $('form').hidden = false
  $('#result').hidden = true
  if (!dialog.open) dialog.showModal()
}
$('form').onsubmit = (event) => {
  event.preventDefault()
  $('form').hidden = true
  $('#result').hidden = false
  $('dialog h2').textContent = trips[trip.value].name
  $('#result p').textContent =
    date.value.split('-').reverse().join('.') +
    ' · Участников: ' +
    people.value +
    '. ' +
    $('#total').textContent
}
$('#close').onclick = () => dialog.close()
$('#result button').onclick = () => reserve(current)
if (location.hash === '#reserve') reserve(current)
