const $ = selector => document.querySelector(selector)
// Unsplash photographs by Jessica Weiller (So4eFi-d1nc), Karly Jones (4i9ef6xU738),
// Majed Swan (SYB0KQmt2aY) and Alina Rubo (HjO5vw_PP5c). Volumes are demo options.
const products = [
  { name: 'Miss Dior', brand: 'Dior', image: 'miss-dior', notes: 'Мандарин, роза, пачули', sizes: [30, 50, 100] },
  { name: 'Sun di Gioia', brand: 'Giorgio Armani', image: 'sun', notes: 'Фрезия, иланг-иланг, ваниль', sizes: [30, 50] },
  { name: 'Daisy', brand: 'Marc Jacobs', image: 'daisy', notes: 'Земляника, фиалка, жасмин', sizes: [50, 100] },
  { name: 'Gentleman', brand: 'Givenchy', image: 'gentleman', notes: 'Груша, ирис, кожа', sizes: [50, 100] },
]
const photo = item => '../art/' + item.image + '.webp'
const dialog = $('dialog')
const body = $('#body')
const filter = $('select')
const cart = new Map()
const cartKey = 'sillage-demo-v1'
try {
  const lines = JSON.parse(sessionStorage.getItem(cartKey) || '[]')
  for (const line of lines) {
    const item = products.find(product => product.name === line.name)
    if (item?.sizes.includes(line.size) && Number.isSafeInteger(line.count) && line.count > 0) {
      cart.set(item.name + line.size, { item, size: line.size, count: line.count })
    }
  }
} catch {
  // Storage may be disabled in a private tab.
}
function syncCart() {
  const lines = Array.from(cart.values(), ({ item, size, count }) => ({ name: item.name, size, count }))
  $('#bag span').textContent = lines.reduce((sum, line) => sum + line.count, 0)
  try {
    sessionStorage.setItem(cartKey, JSON.stringify(lines))
  } catch {
    // Keep the cart in memory.
  }
}
syncCart()

let index = 0
function slide(step) {
  index = (index + step + products.length) % products.length
  const item = products[index]
  $('.photo img').src = photo(item)
  $('.photo img').alt = 'Открыть ' + item.name
  $('#model').innerHTML = '<p>' + item.brand + '</p><h2>' + item.name + '</h2>'
  $('.slider span').textContent = '0' + (index + 1) + ' / 0' + products.length
  if (step && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    $('.photo img').animate([
      { opacity: .35, transform: 'scale(1.14) translateX(' + step * 4 + '%)' },
      { opacity: 1, transform: 'scale(1)' },
    ], { duration: 640, easing: 'cubic-bezier(.16,.8,.25,1)' })
    $('#model').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 400)
  }
}
$('.slider button').onclick = () => slide(-1)
$('.slider button:last-child').onclick = () => slide(1)
$('#pick').onclick = $('.photo').onclick = () => pick(products[index])
let start
$('.photo').ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null }
$('.photo').ontouchend = e => {
  if (!start) return
  const end = e.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) slide(-Math.sign(dx))
  start = null
}
slide(0)

function showCatalog(open) {
  $('#drop').hidden = open
  $('#catalog').hidden = !open
  $('#browse').setAttribute('aria-expanded', open)
  $('#browse').textContent = open ? 'Витрина' : 'Каталог'
  window.scrollTo({ top: 0, behavior: 'instant' })
}
$('#browse').onclick = () => showCatalog($('#catalog').hidden)
$('.logo').onclick = () => showCatalog(false)
const volumes = new Set(products.flatMap(item => item.sizes))
for (const size of volumes) filter.add(new Option(size + ' мл', size))
function catalog() {
  $('.products').replaceChildren()
  for (const item of products) {
    if (filter.value && !item.sizes.includes(Number(filter.value))) continue
    const card = document.createElement('button')
    card.innerHTML = '<span><img loading="lazy" src="' + photo(item) + '" alt=""></span><small>' +
      item.brand + '</small><b>' + item.name + '</b>'
    card.onclick = () => pick(item, Number(filter.value))
    $('.products').append(card)
  }
}
filter.onchange = catalog
catalog()

function openPanel(title, html) {
  $('#panel-title').textContent = title
  body.innerHTML = html
  if (!dialog.open) dialog.showModal()
  else $('#close').focus({ preventScroll: true })
  dialog.scrollTop = 0
}
$('#close').onclick = () => dialog.close()
function pick(item, size) {
  openPanel(item.name, `
    <div class="detail">
      <div><img src="${photo(item)}" alt="${item.name}" /></div>
      <div class="options">
        <small>${item.brand} · Ноты аромата</small>
        <p>${item.notes}</p>
        <div class="sizes" role="group" aria-label="Объём"></div>
        <button class="primary" disabled>В корзину</button>
      </div>
    </div>`)
  const add = $('#body .primary')
  for (const value of item.sizes) {
    const button = document.createElement('button')
    button.textContent = value + ' мл'
    button.setAttribute('aria-pressed', 'false')
    button.onclick = () => {
      size = value
      for (const option of $('.sizes').children) option.setAttribute('aria-pressed', option === button)
      add.disabled = false
    }
    $('.sizes').append(button)
    if (size === value) button.click()
  }
  add.onclick = () => {
    const id = item.name + size
    if (!cart.has(id)) cart.set(id, { item, size, count: 0 })
    cart.get(id).count++
    syncCart()
    bag()
  }
}
function bag() {
  let volume = 0
  let count = 0
  openPanel('Корзина', '')
  for (const [id, line] of cart) {
    const { item, size } = line
    count += line.count
    volume += size * line.count
    const row = document.createElement('div')
    row.className = 'row'
    row.innerHTML = `<img alt="" src="${photo(item)}">
      <div>${item.name}<p>${size} мл</p></div>
      <div class="amount">
        <button aria-label="Убрать флакон ${item.name} ${size} мл">−</button>
        ${line.count}
        <button aria-label="Добавить флакон ${item.name} ${size} мл">+</button>
      </div>`
    row.querySelectorAll('button').forEach((button, i) => {
      button.onclick = () => {
        line.count += i ? 1 : -1
        if (!line.count) cart.delete(id)
        syncCart()
        const top = dialog.scrollTop
        bag()
        dialog.scrollTop = top
      }
    })
    body.append(row)
  }
  if (count) {
    const total = 'Флаконов — ' + count + ' · Всего ' + volume + ' мл'
    body.insertAdjacentHTML('beforeend',
      '<p class="total">' + total + '</p><button id="order" class="primary">Оформить демо-заказ</button>')
    $('#order').onclick = () => {
      cart.clear()
      syncCart()
      openPanel('Демо-заказ оформлен', '<p>' + total + '</p><p>Без оплаты и отправки данных.</p>')
      again()
    }
  } else body.textContent = 'В корзине пока нет ароматов.'
  again()
}
function again() {
  body.insertAdjacentHTML('beforeend', '<button id="again">В каталог</button>')
  $('#again').onclick = () => {
    dialog.close()
    filter.value = ''
    catalog()
    showCatalog(true)
    $('#browse').focus({ preventScroll: true })
  }
}
$('#bag').onclick = bag
