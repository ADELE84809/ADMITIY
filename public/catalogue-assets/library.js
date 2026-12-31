// Search fetches the compact index only when a visitor focuses the field.
const photo = document.querySelector('figure img')
if (photo) {
  const failed = () => {
    photo.closest('figure').hidden = true
    document.querySelector('.hero').style.display = 'block'
  }
  if (photo.complete && !photo.naturalWidth) failed()
  else photo.addEventListener('error', failed)
}

const box = document.querySelector('.search')
if (box) {
  const input = box.querySelector('input')
  const message = box.querySelector('p')
  const list = box.querySelector('ul')
  const normalize = (value) =>
    value
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  let cached, timer
  const load = () =>
    (cached ??= fetch(box.dataset.index)
      .then((response) => {
        if (!response.ok) throw Error()
        return response.json()
      })
      .then((rows) =>
        rows.map(([url, label, info, extra]) => ({
          url,
          label,
          info,
          search: normalize([label, info, extra].join(' ')),
        })),
      )
      .catch(() => {
        cached = undefined
        return null
      }))
  async function find() {
    const value = input.value.trim()
    list.replaceChildren()
    message.textContent = value ? 'Searching…' : ''
    if (!value) return
    const items = await load()
    if (input.value.trim() !== value) return
    if (!items) {
      message.textContent = 'Search unavailable. Browse the links below or try again.'
      return
    }
    const terms = normalize(value).split(/\s+/)
    const hits = items.filter((item) => terms.every((t) => item.search.includes(t)))
    message.textContent = !hits.length
      ? 'No matches. Try a shorter search.'
      : hits.length > 18
        ? 'Showing the first 18 of ' + hits.length + ' matches. Add a word to narrow the list.'
        : hits.length + (hits.length === 1 ? ' result' : ' results')
    for (const { url, label, info } of hits.slice(0, 18)) {
      const row = document.createElement('li')
      const link = document.createElement('a')
      const meta = document.createElement('small')
      meta.textContent = info
      link.setAttribute('href', url)
      link.append(label, meta)
      row.append(link)
      list.append(row)
    }
  }
  input.addEventListener('focus', load)
  input.addEventListener('input', () => {
    clearTimeout(timer)
    timer = setTimeout(find, 100)
  })
  box.hidden = false
  if (input.value) find()
}
