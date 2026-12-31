(() => {
  'use strict'
  // The magnified drawing can be wider than the phone. Keep the selected dot in view.
  function revealSelection() {
    const pan = document.querySelector('#alps-viewer[open] .pan')
    const dot = pan?.querySelector('.chosen')
    if (!dot) return
    const bounds = pan.getBoundingClientRect()
    const point = dot.getBoundingClientRect()
    if (point.left < bounds.left || point.right > bounds.right)
      pan.scrollLeft += point.left + point.width / 2 - bounds.left - pan.clientWidth / 2
    if (point.top < bounds.top || point.bottom > bounds.bottom)
      pan.scrollTop += point.top + point.height / 2 - bounds.top - pan.clientHeight / 2
  }

  function enableDirections(plate) {
    const pan = plate.querySelector('.pan')
    const svg = pan.querySelector('template').content.querySelector('svg')
    const dots = [...svg.querySelectorAll('g[data-direction]')]
    const slider = plate.querySelector('input')
    const selected = plate.querySelector('output')
    const label = svg.querySelector('#hold')
    if (!label || dots.length !== 32 || dots.some((dot, i) => +dot.dataset.direction !== i + 1)) return

    function choose(value) {
      const n = (value + 31) % 32 + 1
      const id = 'D' + String(n).padStart(2, '0')
      slider.value = n
      slider.setAttribute('aria-valuetext', id)
      selected.textContent = label.textContent = id
      const description = `留出 ${id}，用其余 31 个扩散方向和 b0 拟合张量。预测与实测的高度仅作流程示意。`
      svg.setAttribute('aria-label', description)
      svg.querySelector('title').textContent = description
      dots.forEach((dot, i) => {
        const active = i + 1 === n
        dot.classList.toggle('chosen', active)
        const circle = dot.querySelector('circle')
        circle.setAttribute('fill', active ? '#c34e18' : '#e6f2f3')
        circle.setAttribute('stroke', active ? '#c34e18' : '#a4c7d1')
        dot.querySelector('text').setAttribute('fill', active ? 'white' : '#1b6485')
      })
      revealSelection()
    }

    // Keep the original drawing intact below the targets. Only the touch layout needs extra rows.
    const lower = document.createElementNS(svg.namespaceURI, 'g')
    const last = dots.at(-1)
    while (last.nextSibling) lower.append(last.nextSibling)
    svg.append(lower)
    const original = dots.map(dot => dot.getAttribute('transform'))
    let compact
    function layout() {
      const small = svg.clientWidth < 620
      if (compact === small) return
      compact = small
      const extra = small ? 258 : 0
      svg.setAttribute('viewBox', `0 0 720 ${520 + extra}`)
      svg.setAttribute('height', 520 + extra)
      svg.querySelector('rect').setAttribute('height', 518.6 + extra)
      lower.setAttribute('transform', `translate(0 ${extra})`)
      dots.forEach((dot, i) => {
        dot.setAttribute('transform', small
          ? `translate(${73 + (i % 8) * 82} ${187 + Math.floor(i / 8) * 82})` : original[i])
        dot.querySelector('circle').setAttribute('r', small ? 36 : 16)
        const text = dot.querySelector('text')
        text.setAttribute('font-size', small ? 29 : 15.5)
        text.setAttribute('y', small ? 10 : 5.7)
      })
      revealSelection()
    }

    svg.addEventListener('click', event => {
      const target = event.target.closest('[data-direction]')
      if (target) {
        event.stopPropagation()
        choose(Number(target.dataset.direction))
      }
    })
    slider.addEventListener('input', () => choose(slider.valueAsNumber))
    for (const button of plate.querySelectorAll('[data-shift]'))
      button.addEventListener('click', () => choose(slider.valueAsNumber + Number(button.dataset.shift)))
    choose(15)
    pan.append(svg)
    pan.querySelector('img').hidden = true
    plate.querySelector('.switch').hidden = false
    layout()
    if ('ResizeObserver' in window) new ResizeObserver(layout).observe(svg)
  }

  // Move the drawing and its controls together so zooming never resets the selected direction.
  const viewer = document.querySelector('#alps-viewer')
  const host = viewer.querySelector('.host')
  const fit = viewer.querySelector('[data-fit]')
  let origin
  function fitImage(whole) {
    viewer.classList.toggle('whole', whole)
    fit.textContent = whole ? '放大细看' : '查看整图'
    const pan = host.querySelector('.pan')
    pan.scrollTop = pan.scrollLeft = 0
    requestAnimationFrame(revealSelection)
  }
  function openFigure(figure) {
    if (origin) return
    origin = figure
    const home = figure.querySelector('.home')
    home.style.height = home.offsetHeight + 'px'
    host.append(home.querySelector('.plate'))
    viewer.querySelector('#alps-heading').textContent = figure.dataset.title
    fitImage(false)
    viewer.showModal()
  }
  viewer.addEventListener('close', () => {
    const home = origin.querySelector('.home')
    home.append(host.querySelector('.plate'))
    home.style.height = ''
    origin.querySelector('.enlarge').focus({preventScroll:true})
    origin = null
  })
  viewer.querySelector('[data-dismiss]').addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close()
  })
  fit.addEventListener('click', () => fitImage(!viewer.classList.contains('whole')))

  for (const figure of document.querySelectorAll('figure.alps')) {
    if (typeof viewer.showModal === 'function') {
      const button = figure.querySelector('.enlarge')
      button.hidden = false
      button.addEventListener('click', () => openFigure(figure))
      figure.querySelector('.pan').addEventListener('click', () => openFigure(figure))
    }
    if (figure.querySelector('template')) enableDirections(figure.querySelector('.plate'))
  }
})()
