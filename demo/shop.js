const products = [
  { id:'arc', category:'furniture', name:'Кресло «Арка»', material:'Гостиная', price:27900, photo:'1661329816569-2a293c36abb7', copy:'Кресло для небольшой зоны отдыха. Его можно поставить рядом с окном, книжной полкой или торшером.' },
  { id:'halo', category:'light', name:'Лампа «Ореол»', material:'Настольный свет', price:8900, photo:'1590311823596-cc7698382492', copy:'Лампа для тумбы или рабочего стола. Рассеянный свет подойдёт для вечернего чтения.' },
  { id:'calm', category:'furniture', name:'Кресло «Тихое»', material:'Гостиная', price:32900, photo:'1655240633864-7a133ccbe232', copy:'Место для тихого уголка в доме. Добавьте низкий столик, чтобы книга и чашка были под рукой.' },
  { id:'ray', category:'light', name:'Лампа «Луч»', material:'Акцентный свет', price:11900, photo:'1735838997528-ede45869233a', copy:'Настольный светильник для консоли или комода. Направленный свет подчеркнёт детали рядом.' },
  { id:'edge', category:'furniture', name:'Диван «Грань»', material:'Гостиная', price:74900, photo:'1705591937098-dfd5b4ef1dbc', copy:'Диван для общей комнаты. Вокруг него удобно собрать основную зону отдыха.' },
  { id:'orbit', category:'light', name:'Лампа «Орбита»', material:'Вечерний свет', price:10600, photo:'1738253729030-36051a328db9', copy:'Небольшой светильник для локального света у кровати или в гостиной.' }
];
const items = new Map(products.map(product => [product.id, product]));
const amount = new Intl.NumberFormat('ru-RU');
const money = value => amount.format(value) + ' ₽';
const photo = (item, width) => 'https://images.unsplash.com/photo-' + item.photo + '?auto=format&fit=crop&w=' + width + '&q=83';
const itemDialog = document.querySelector('#item-dialog');
const cartDialog = document.querySelector('#cart-dialog');
const itemContent = document.querySelector('#item-content');
const cartContent = document.querySelector('#cart-content');
const grid = document.querySelector('#products');
const productTemplate = document.querySelector('#product-template');
const cartButton = document.querySelector('[data-bag]');
const toast = document.querySelector('#toast');
const storageKey = 'platonsy-sloy-demo-cart';
let timer;
let cart = new Map();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  cart = new Map(saved.filter(([id, count]) => items.has(id) && Number.isInteger(count) && count > 0 && count <= 99));
} catch { /* Storage may be unavailable in a private or embedded browser. */ }

function renderProducts(category = 'all') {
  const selection = products.filter(item => category === 'all' || item.category === category);
  grid.replaceChildren(...selection.map((item, index) => {
    const card = productTemplate.content.cloneNode(true);
    const button = card.querySelector('button');
    const image = card.querySelector('img');
    card.firstElementChild.style.animationDelay = index * 38 + 'ms';
    image.src = photo(item, 800);
    image.alt = item.name;
    button.dataset.product = item.id;
    card.querySelector('h3').textContent = item.name;
    card.querySelector('p').textContent = item.material;
    card.querySelector('strong').textContent = money(item.price);
    return card;
  }));
  document.querySelector('#catalog-count').textContent = selection.length + (selection.length === 3 ? ' предмета' : ' предметов');
}

function renderCount() {
  const count = [...cart.values()].reduce((total, quantity) => total + quantity, 0);
  cartButton.querySelector('[data-count]').textContent = count;
  cartButton.setAttribute('aria-label', 'Корзина, товаров: ' + count);
}

function updateCart(id, adjustment) {
  const quantity = Math.min(99, (cart.get(id) || 0) + adjustment);
  if (quantity > 0) cart.set(id, quantity);
  else cart.delete(id);
  try { localStorage.setItem(storageKey, JSON.stringify([...cart])); } catch { /* The cart still works in this tab. */ }
  renderCount();
}

function showProduct(item) {
  itemContent.innerHTML = `<div class="item-layout">
    <img src="${photo(item, 1000)}" alt="${item.name}">
    <div class="item-info">
      <p class="caption">${item.material}</p>
      <h2 id="item-title">${item.name}</h2>
      <p class="item-price">${money(item.price)}</p>
      <p>${item.copy}</p>
      <button type="button" class="action" data-add="${item.id}">Добавить в корзину <span aria-hidden="true">+</span></button>
    </div>
  </div>`;
  itemDialog.showModal();
}

function renderCart(checkedOut = false) {
  const title = '<h2 id="cart-title">' + (checkedOut ? 'Заказ собран' : 'Корзина') + '</h2>';
  if (checkedOut) {
    cartContent.innerHTML = title + '<p class="empty" role="status">Вы прошли весь путь покупателя. Это демо, оплата не списана и заказ не отправлен.</p><button type="button" class="action" data-close>Вернуться к витрине</button>';
    return;
  }
  if (cart.size === 0) {
    cartContent.innerHTML = title + '<p class="empty">Здесь появятся выбранные предметы.</p><button type="button" class="action" data-close>Продолжить выбор</button>';
    return;
  }
  let total = 0;
  const rows = [...cart].map(([id, count]) => {
    const item = items.get(id);
    total += item.price * count;
    return `<li class="cart-row">
      <img src="${photo(item, 112)}" width="56" height="60" alt="">
      <div><strong>${item.name}</strong><p>${money(item.price * count)}</p></div>
      <div class="quantity">
        <button type="button" data-id="${id}" data-quantity="-1" aria-label="Убрать один товар: ${item.name}">−</button>
        <span>${count}</span>
        <button type="button" data-id="${id}" data-quantity="1" aria-label="Добавить один товар: ${item.name}">+</button>
      </div>
    </li>`;
  });
  cartContent.innerHTML = title + '<ul class="cart-rows">' + rows.join('') + '</ul>' +
    '<p class="total"><span>Итого</span><strong>' + money(total) + '</strong></p>' +
    '<button type="button" class="action" data-checkout>Оформить демо-заказ <span aria-hidden="true">↗</span></button>';
}

document.querySelector('.categories').addEventListener('click', event => {
  const selected = event.target.closest('[data-category]');
  if (!selected) return;
  document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
  renderProducts(selected.dataset.category);
});

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-product]');
  if (button) showProduct(items.get(button.dataset.product));
});

for (const dialog of [itemDialog, cartDialog]) {
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-close]') || event.target === dialog && (
      event.clientX < dialog.getBoundingClientRect().left || event.clientX > dialog.getBoundingClientRect().right ||
      event.clientY < dialog.getBoundingClientRect().top || event.clientY > dialog.getBoundingClientRect().bottom
    )) dialog.close();
  });
}

itemDialog.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  updateCart(button.dataset.add, 1);
  itemDialog.close();
  toast.textContent = 'Добавлено в корзину';
  toast.classList.add('visible');
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove('visible'), 2500);
});

cartButton.addEventListener('click', () => {
  renderCart();
  cartDialog.showModal();
});

cartContent.addEventListener('click', event => {
  const quantityButton = event.target.closest('[data-quantity]');
  if (quantityButton) {
    const { id, quantity } = quantityButton.dataset;
    updateCart(id, Number(quantity));
    renderCart();
    (cartContent.querySelector('[data-id="' + id + '"][data-quantity="' + quantity + '"]') ||
      cartContent.querySelector('button')).focus();
  }
  if (event.target.closest('[data-checkout]')) {
    for (const [id, count] of cart) updateCart(id, -count);
    renderCart(true);
    cartContent.querySelector('button').focus();
  }
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('waiting');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin:'0px 0px -4% 0px' });
  document.querySelectorAll('.reveal').forEach(section => {
    if (section.getBoundingClientRect().top >= innerHeight) section.classList.add('waiting');
    observer.observe(section);
  });
}
renderProducts();
renderCount();
