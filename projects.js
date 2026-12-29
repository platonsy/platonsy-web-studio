// The original gallery and case list share the same viewer and chat.
;(() => {
  const modal = $('#viewer')
  const shop = $('#watch-stock')
  const bag = $('#watch-bag')
  const confirmation = $('#stay-summary')
  function focusPanel(el) {
    modal.scrollTop = 0
    el.focus({ preventScroll: true })
  }
  function details(panel) {
    modal.classList.toggle('checkout', !!panel)
    shop.hidden = panel !== shop
    confirmation.hidden = panel !== confirmation
    syncMotion()
    if (panel) reveal(panel)
  }

  $('#reserve').onclick = () => {
    updateStay()
    if ($('#reserve').disabled) return
    const date = (input) =>
      input.valueAsDate.toLocaleDateString('ru-RU', {
        timeZone: 'UTC',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    confirmation.querySelector('p').textContent =
      'Дом «Сосны». Заезд ' +
      date(arrival) +
      ', выезд ' +
      date(departure) +
      '. ' +
      $('.stay output').textContent +
      '.'
    details(confirmation)
    focusPanel($('#stay-summary button'))
  }
  $('#stay-summary button').onclick = () => {
    arrival.value = departure.value = ''
    details(null)
    updateStay()
    arrival.focus()
  }

  const inventory = all('.watches .model').map((node) => ({
    name: node.querySelector('b').textContent,
    image: node.querySelector('img').getAttribute('src'),
    description: Array.from(node.querySelector('.specs').childNodes)
      .filter((part) => part.nodeType === Node.TEXT_NODE)
      .map((part) => part.textContent)
      .join(' · '),
  }))
  let selected = 0,
    wrist = '',
    basket = []
  function choices(parent, options, chosen, choose) {
    parent.replaceChildren(
      ...options.map((label, i) => {
        const button = document.createElement('button')
        button.textContent = label
        button.setAttribute('aria-pressed', label === chosen)
        button.onclick = () => {
          for (const b of parent.children) b.setAttribute('aria-pressed', b === button)
          choose(label, i)
        }
        return button
      }),
    )
  }
  function displayWatch() {
    const model = inventory[selected]
    const image = $('.stock-body img')
    image.src = model.image
    image.alt = 'ARCO ' + model.name
    reveal(image)
    $('.stock-body h3').textContent = model.name
    $('.stock-body p').textContent = model.description
    wrist = ''
    $('#add-watch').disabled = true
    choices($('#wrist'), ['16 см', '17 см', '18 см', '19 см'], '', (size) => {
      wrist = size
      $('#add-watch').disabled = false
    })
  }
  function showStock(index) {
    details(shop)
    bag.hidden = true
    $('.stock-body').hidden = false
    selected = index
    choices(
      $('#models'),
      inventory.map((m) => m.name),
      inventory[index].name,
      (_, i) => {
        selected = i
        displayWatch()
      },
    )
    displayWatch()
    focusPanel($('#models [aria-pressed=true]'))
  }
  $('#open-stock').onclick = () =>
    showStock(Math.floor(activeScene.time() / activeScene.step) % inventory.length)
  $('#back-collection').onclick = () => {
    details(null)
    showFrame(selected + 0.6)
    focusPanel(all('.screen .model button')[selected])
  }
  function showBag(done = false) {
    $('.stock-body').hidden = true
    bag.hidden = false
    $('#watch-bag h3').textContent = done ? 'Пробный заказ готов' : 'Корзина'
    const list = $('#watch-bag .items')
    list.replaceChildren()
    let total = 0
    basket.forEach((row, i) => {
      const model = inventory[row.index]
      total += row.count
      const item = document.createElement('div')
      const image = new Image()
      image.alt = ''
      image.src = model.image
      const label = document.createElement('span')
      label.textContent = 'ARCO ' + model.name + ' · ' + row.wrist + ' × ' + row.count
      item.append(image, label)
      if (!done) {
        const remove = document.createElement('button')
        remove.textContent = 'Убрать'
        remove.setAttribute('aria-label', 'Убрать ' + label.textContent)
        remove.onclick = () => {
          if (--row.count === 0) basket.splice(i, 1)
          showBag()
        }
        item.append(remove)
      }
      list.append(item)
    })
    $('#watch-bag p').textContent = total
      ? 'Всего часов — ' + total + '. ' + (done ? 'Это демо. Заказ не отправлен.' : '')
      : 'Здесь пока нет часов.'
    $('#more-watches').textContent = done ? 'Начать заново' : 'К моделям'
    $('#check-watches').hidden = done || !total
    if (done) basket = []
    $('#show-bag').textContent = 'Корзина (' + (done ? 0 : total) + ')'
    focusPanel($('#more-watches'))
  }
  $('#more-watches').onclick = () => showStock(selected)
  $('#check-watches').onclick = () => showBag(true)
  $('#show-bag').onclick = () => showBag()
  $('#add-watch').onclick = () => {
    if (!wrist) return
    const row = basket.find((el) => el.index === selected && el.wrist === wrist)
    if (row) row.count++
    else basket.push({ index: selected, wrist, count: 1 })
    showBag()
  }
  all('[data-trial]').forEach(
    (button) =>
      (button.onclick = () => {
        switch (button.dataset.trial) {
          case 'arco':
            $('.watches').click()
            showStock(0)
            break
          case 'house':
            $('.cabin').click()
            $('.screen .pick-dates').click()
            break
          case 'appointment':
            $('#bots').click()
            openTopic(1)
            $('#reset').focus({ preventScroll: true })
            $('#chat').scrollIntoView({ block: 'center' })
            break
        }
      }),
  )

  // A local questionnaire. Only the explicit link opens the prepared message.
  const builder = $('#builder')
  const form = $('#brief')
  const fields = $('.brief-fields')
  const next = $('#brief [type=submit]')
  const send = $('#send-brief')
  const titles = [
    'Что вы хотите создать?',
    'Что нужно клиенту?',
    'Когда планируете запуск?',
    'Проверьте сообщение',
  ]
  const formats = ['Сайт для бизнеса', 'Интернет-магазин', 'Редизайн сайта', 'Telegram-бот', 'Нужен совет']
  const features = {
    'Интернет-магазин': ['Каталог и фильтры', 'Корзина', 'Онлайн-оплата', 'Выбор доставки', 'Личный кабинет'],
    'Telegram-бот': ['Заявки', 'Онлайн-запись', 'Напоминания', 'Продажи', 'Ответы на вопросы'],
  }
  const baseFeatures = ['Заявки', 'Онлайн-запись', 'Каталог', 'Онлайн-оплата', 'Примеры работ']
  const connections = ['Telegram', 'Почта', 'CRM', 'Календарь', 'Склад', 'СДЭК', 'ЮKassa']
  const resources = ['Фотографии', 'Тексты', 'Логотип', 'Каталог товаров', 'Действующий сайт']
  const blank = () => ({
    kind: '',
    business: '',
    tasks: [],
    services: [],
    deadline: '',
    materials: [],
    notes: '',
  })
  let state = blank(),
    step = 0,
    draft = '',
    original = ''
  function groupOptions(legend, key, values, multi = true) {
    const group = document.createElement('fieldset')
    const head = document.createElement('legend')
    head.textContent = legend
    group.append(head)
    for (const value of values) {
      const label = document.createElement('label')
      const input = document.createElement('input')
      input.type = multi ? 'checkbox' : 'radio'
      input.name = key
      input.value = value
      input.checked = multi ? state[key].includes(value) : state[key] === value
      const display = document.createElement('span')
      display.textContent = value
      input.onchange = () => {
        if (multi)
          state[key] = values.filter((v) =>
            [...group.querySelectorAll('input:checked')].some((item) => item.value === v),
          )
        else {
          if (state.kind !== value) state.tasks = []
          state[key] = value
          next.disabled = false
        }
      }
      label.append(input, display)
      group.append(label)
    }
    fields.append(group)
  }
  function textInput(label, key, example, max) {
    const title = document.createElement('label')
    title.className = 'line-input'
    title.textContent = label
    const input = document.createElement('input')
    input.type = 'text'
    input.name = key
    input.maxLength = max
    input.placeholder = example
    input.value = state[key]
    input.oninput = () => (state[key] = input.value)
    title.append(input)
    fields.append(title)
  }
  function message() {
    return [
      'Здравствуйте, Платон! Хочу обсудить проект.',
      state.business.trim() && 'Бизнес — ' + state.business.trim(),
      'Формат — ' + state.kind,
      'Функции — ' + (state.tasks.join(', ') || 'нужна рекомендация'),
      'Интеграции — ' + (state.services.join(', ') || 'уточним при обсуждении'),
      'Желаемый запуск — ' + (state.deadline.trim() || 'сроки гибкие'),
      'Материалы — ' + (state.materials.join(', ') || 'пока не указаны'),
      state.notes.trim(),
    ]
      .filter(Boolean)
      .join('\n')
  }
  function review() {
    const generated = message()
    if (generated !== original) {
      draft = original = generated
    }
    const input = document.createElement('textarea')
    input.setAttribute('aria-label', 'Черновик для Telegram')
    input.rows = 9
    input.maxLength = 1000
    input.value = draft
    const actions = document.createElement('div')
    actions.className = 'draft-controls'
    const copy = document.createElement('button')
    const reset = document.createElement('button')
    copy.type = reset.type = 'button'
    reset.textContent = 'Начать заново'
    reset.onclick = () => {
      state = blank()
      step = 0
      draft = original = ''
      render()
    }
    const update = () => {
      draft = input.value
      send.removeAttribute('href')
      send.setAttribute('aria-disabled', !draft.trim())
      if (draft.trim()) send.href = 'https://t.me/vmziks?text=' + encodeURIComponent(draft.trim())
      copy.disabled = !draft.trim()
      copy.textContent = 'Скопировать текст'
    }
    input.oninput = update
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(input.value)
        copy.textContent = 'Скопировано'
      } catch {
        input.focus()
        input.select()
        copy.textContent = 'Текст выделен для копирования'
      }
    }
    actions.append(copy, reset)
    const note = document.createElement('p')
    note.textContent = 'Текст можно изменить. В Telegram откроется черновик, который вы отправите сами.'
    fields.append(note, input, actions)
    update()
  }
  function render() {
    const last = step === 3
    $('#step-label').textContent = 'Шаг ' + (step + 1) + ' из 4'
    $('#question').textContent = titles[step]
    $('.progress span').style.width = (step + 1) * 25 + '%'
    fields.replaceChildren()
    next.hidden = last
    next.disabled = step === 0 && !state.kind
    $('#brief .back').hidden = step === 0
    send.hidden = !last
    send.removeAttribute('href')
    if (step === 0) {
      groupOptions('Выберите формат', 'kind', formats, false)
      textInput('Чем вы занимаетесь?', 'business', 'Например, сдаю дома в аренду', 90)
    } else if (step === 1) {
      groupOptions('Выберите функции', 'tasks', features[state.kind] || baseFeatures)
      groupOptions('Какие сервисы подключить?', 'services', connections)
      const p = document.createElement('p')
      p.textContent = 'Можно выбрать несколько вариантов или пропустить этот шаг.'
      fields.append(p)
    } else if (step === 2) {
      textInput('Желаемый срок', 'deadline', 'Например, к открытию в сентябре', 65)
      groupOptions('Что уже есть?', 'materials', resources)
      textInput('Что ещё важно учесть?', 'notes', 'Например, нужен сайт на двух языках', 180)
    } else review()
    reveal(fields)
    builder.scrollTop = 0
    $('#question').focus({ preventScroll: true })
  }
  $('#brief .back').onclick = () => {
    step--
    render()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    if (step < 3 && !next.disabled) {
      step++
      render()
    }
  }
  $('.dismiss-brief').onclick = () => builder.close()
  builder.onclose = () => {
    scheduleProject()
    syncMotion()
  }
  all('[data-build]').forEach(
    (button) =>
      (button.onclick = () => {
        builder.showModal()
        scheduleProject()
        syncMotion()
        render()
      }),
  )
})()
if (!reduced.matches) {
  const unmask = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          unmask.unobserve(entry.target)
          entry.target.classList.add('unfold')
        }
    },
    { threshold: 0.15 },
  )
  all('.case-gallery,.cover').forEach((node) => unmask.observe(node))
}
