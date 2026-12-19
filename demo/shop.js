const $ = (selector) => document.querySelector(selector)
const products = [
  { name: 'Red Run', price: 12900, image: 0, sizes: [38, 39, 40, 41, 42, 43, 44] },
  { name: 'Air Clay', price: 14900, image: 2, sizes: [39, 40, 41, 43] },
  { name: 'Pure White', price: 10800, image: 3, sizes: [37, 38, 39, 41, 42] },
  { name: 'Volt', price: 16500, image: 4, sizes: [38, 39, 40, 41, 42, 43, 44] },
  { name: 'Field', price: 11900, image: 6, sizes: [41, 42, 43, 44, 45] },
  { name: 'Sand', price: 9900, image: 1, sizes: [38, 39, 40, 41, 42] },
]
const money = (n) => n.toLocaleString('ru-RU') + ' ₽'
const photo = (item) => '../art/photo' + item.image + '.webp'
const dialog = $('dialog')
const body = $('#body')
const filter = $('select')
const cart = new Map()
const cartKey = 'form-demo-v1'
try {
  const lines = JSON.parse(sessionStorage.getItem(cartKey) || '[]')
  for (const line of lines) {
    const item = products.find((product) => product.name === line.name)
    if (item?.sizes.includes(line.size) && Number.isSafeInteger(line.count) && line.count > 0) {
      cart.set(item.name + line.size, { item, size: line.size, count: line.count })
    }
  }
} catch {
  /* The demo also works without browser storage. */
}
function syncCart() {
  const lines = Array.from(cart.values(), ({ item, size, count }) => ({ name: item.name, size, count }))
  $('#bag span').textContent = lines.reduce((sum, line) => sum + line.count, 0)
  try {
    sessionStorage.setItem(cartKey, JSON.stringify(lines))
  } catch {
    /* Keep the cart in memory. */
  }
}
syncCart()
let index = 0
if (window !== window.parent) {
  document.body.classList.add('embed')
  $('.logo').href = '?embed'
}
function slide(step) {
  index = (index + step + products.length) % products.length
  const item = products[index]
  $('.photo img').src = photo(item)
  $('.photo img').alt = item.name
  $('#model').innerHTML = '<h2>' + item.name + '</h2><p>' + money(item.price) + '</p>'
  $('.slider span').textContent = index + 1 + ' / ' + products.length
  if (step && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    $('.photo img').animate(
      [
        { opacity: 0.3, transform: 'scale(1.08)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      400,
    )
  }
}
$('.slider button').onclick = () => slide(-1)
$('.slider button:last-child').onclick = () => slide(1)
$('#pick').onclick = $('.photo').onclick = () => pick(products[index])
slide(0)
for (let size = 37; size <= 45; size++) filter.add(new Option('EU ' + size, size))
function catalog() {
  $('.products').replaceChildren()
  for (const item of products) {
    if (filter.value && !item.sizes.includes(Number(filter.value))) continue
    const card = document.createElement('button')
    card.innerHTML =
      '<div><img loading="lazy" src="' +
      photo(item) +
      '" alt=""></div><b>' +
      item.name +
      '</b>' +
      money(item.price)
    card.onclick = () => pick(item, Number(filter.value))
    $('.products').append(card)
  }
}
filter.onchange = catalog
catalog()
function openPanel(title, html) {
  $('dialog h2').textContent = title
  body.innerHTML = html
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
$('#close').onclick = () => dialog.close()
function pick(item, size) {
  openPanel(
    item.name,
    '<img src="' +
      photo(item) +
      '" alt="' +
      item.name +
      '"><p>Размер EU</p><div class="sizes"></div><button class="primary" disabled>В корзину <span></span></button>',
  )
  const add = $('#body .primary')
  add.lastChild.textContent = money(item.price)
  add.lastChild.style.fontSize = '1em'
  for (const value of item.sizes) {
    const button = document.createElement('button')
    button.textContent = value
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
    bag()
  }
}
function bag() {
  let total = 0
  let count = 0
  openPanel('Корзина', '')
  for (const [id, line] of cart) {
    const { item, size } = line
    count += line.count
    total += item.price * line.count
    const row = document.createElement('div')
    row.className = 'row'
    row.innerHTML =
      '<img alt="" src="' +
      photo(item) +
      '"><div>' +
      item.name +
      ' · ' +
      size +
      '<div class="amount"><button aria-label="Убрать одну пару">−</button>' +
      line.count +
      '<button aria-label="Добавить пару">+</button></div></div>' +
      money(item.price * line.count)
    row.querySelectorAll('button').forEach((button, i) => {
      button.onclick = () => {
        line.count += i ? 1 : -1
        if (!line.count) cart.delete(id)
        bag()
      }
    })
    body.append(row)
  }
  syncCart()
  if (count) {
    body.insertAdjacentHTML(
      'beforeend',
      '<h3>Итого ' +
        money(total) +
        '</h3><p>Демо без оплаты и доставки.</p><button id="order" class="primary">Оформить демо-заказ</button>',
    )
    $('#order').onclick = () => {
      cart.clear()
      syncCart()
      openPanel(
        'Демо-заказ оформлен',
        '<p>Всего пар: ' +
          count +
          '. Сумма: ' +
          money(total) +
          '.</p><p>Это пример заказа. Данные никуда не отправлялись.</p>',
      )
      again()
    }
  } else body.textContent = 'В корзине пока нет товаров.'
  again()
}
function again() {
  body.insertAdjacentHTML('beforeend', '<button id="again">В каталог</button>')
  $('#again').onclick = () => {
    dialog.close()
    filter.value = ''
    catalog()
    $('#catalog').scrollIntoView()
  }
}
$('#bag').onclick = bag
