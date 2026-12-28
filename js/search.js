(() => {
  const pane = document.querySelector('#search')
  if (!pane) return
  const input = pane.querySelector('#find')
  const info = pane.querySelector('.results-info')
  const list = pane.querySelector('.results')
  const clean = text => text.normalize().replace(/\s+/g, ' ').trim()
  const rows = []
  for (const link of list.querySelectorAll('a')) {
    const slug = link.dataset.slug
    if (!slug || link.querySelector('.sample') || /\/sample-[^/]+\.html$/.test(link.pathname)) {
      link.remove()
      continue
    }
    const box = link.querySelector('span')
    const tag = box.querySelector('small')
    const title = clean(box.textContent.slice(tag.textContent.length))
    const topic = clean(tag.textContent)
    const heading = document.createElement('span')
    const excerpt = document.createElement('span')
    excerpt.className = 'excerpt'
    box.replaceChildren(tag, heading, excerpt)
    link.id = 'hit-' + slug
    link.setAttribute('role', 'option')
    link.tabIndex = -1
    rows.push({slug, link, tag, heading, excerpt, title, topic, blocks: []})
  }
  list.id = 'search-hits'
  list.setAttribute('role', 'listbox')
  list.setAttribute('aria-label', '搜索结果')
  input.setAttribute('role', 'combobox')
  input.setAttribute('aria-autocomplete', 'list')
  input.setAttribute('aria-controls', list.id)
  let loading = false, visible = [], selected = -1

  // A classic script also works when opening the static pages from disk.
  window.loadSearch = () => {
    if (loading || window.SUANCHENG_SEARCH) return
    loading = true
    const script = document.createElement('script')
    script.src = './js/search-data.js'
    script.onload = script.onerror = () => {
      loading = false
      script.remove()
      if (pane.open) window.filter()
    }
    document.head.append(script)
  }

  function highlight(node, text, pattern) {
    node.replaceChildren()
    let start = 0
    if (pattern) for (const match of text.matchAll(pattern)) {
      const mark = document.createElement('mark')
      mark.textContent = match[0]
      node.append(text.slice(start, match.index), mark)
      start = match.index + match[0].length
    }
    node.append(text.slice(start))
  }

  // Terms can span sections. Prefer distinct matches together, then a real heading over the lead.
  function match(row, words, pattern) {
    const data = window.SUANCHENG_SEARCH?.[row.slug]
    if (words.length && data !== row.source) {
      row.source = data
      row.blocks = (Array.isArray(data) ? data : [data]).map(raw => {
        const text = typeof raw === 'string' ? clean(raw) : ''
        return {text, lower: text.toLowerCase()}
      })
    }
    const meta = (row.title + ' ' + row.topic).toLowerCase()
    const found = new Set(words.filter(word => meta.includes(word)))
    const score = found.size * 4
    let best = 0, section = 0, snippet = ''
    if (found.size < words.length) row.blocks.forEach(({text, lower}, i) => {
      const hits = words.filter(word => lower.includes(word))
      hits.forEach(word => found.add(word))
      const weight = hits.length * 2 + (i ? 1 : 0)
      if (!hits.length || weight <= best) return
      best = weight
      section = i
      const at = text.search(pattern)
      const start = at < 36 ? 0 : at - 24
      const end = Math.max(start + 84, at + hits[0].length)
      const slice = text.slice(start, end).replace(/^[\uDC00-\uDFFF]|[\uD800-\uDBFF]$/g, '')
      snippet = (start ? '…' : '') + slice + (end < text.length ? '…' : '')
    })
    if (found.size !== words.length) return null
    // site.js updates the source query after this module initializes.
    row.link.hash = section ? 's' + section : ''
    highlight(row.tag, row.topic, pattern)
    if (section) row.tag.append('　·　第 ' + section + ' 节')
    highlight(row.heading, row.title, pattern)
    highlight(row.excerpt, snippet, pattern)
    row.excerpt.hidden = !snippet
    return {link: row.link, score: score + best}
  }

  window.filter = () => {
    const words = [...new Set(clean(input.value).toLowerCase().split(' ').filter(Boolean))]
    words.sort((a, b) => b.length - a.length)
    const escaped = words.map(word => word.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&'))
    const pattern = words.length ? new RegExp(escaped.join('|'), 'giu') : null
    visible = rows.map(row => match(row, words, pattern)).filter(Boolean)
      .sort((a, b) => b.score - a.score).map(result => result.link)
    selected = -1
    for (const link of visible) link.setAttribute('aria-selected', 'false')
    input.removeAttribute('aria-activedescendant')
    input.setAttribute('aria-expanded', String(visible.length > 0))
    list.replaceChildren(...visible)
    list.scrollTop = 0
    const status = visible.length ? '共 ' + visible.length + ' 项' : '没有找到匹配的内容。'
    const empty = pane.querySelector('.search-empty')
    if (empty) empty.hidden = !!visible.length || loading
    info.textContent = loading ? '正在读入正文…' : window.SUANCHENG_SEARCH
      ? status : '仅搜索标题和分类。' + status
  }
  input.addEventListener('input', window.filter)
  input.addEventListener('keydown', event => {
    if (!visible.length || event.isComposing || event.keyCode === 229) return
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    visible[selected]?.setAttribute('aria-selected', 'false')
    const n = visible.length
    selected = selected < 0 ? (step > 0 ? 0 : n - 1) : (selected + step + n) % n
    const link = visible[selected]
    link.setAttribute('aria-selected', 'true')
    input.setAttribute('aria-activedescendant', link.id)
    link.scrollIntoView({block: 'nearest'})
  })
  input.form.addEventListener('submit', event => {
    event.preventDefault()
    visible[Math.max(0, selected)]?.click()
  })
  // A link can target a section on the current page without reloading it.
  list.addEventListener('click', event => {
    if (event.target.closest('a') && !event.ctrlKey && !event.metaKey) pane.close()
  })
})()
