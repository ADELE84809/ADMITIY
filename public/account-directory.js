;(() => {
  const el = (id) => document.getElementById(id)
  let key = '',
    cursor,
    records = [],
    timer,
    request
  function lock() {
    request?.abort()
    request = null
    clearTimeout(timer)
    key = el('key').value = el('filter').value = ''
    cursor = undefined
    records = []
    el('rows').replaceChildren()
    el('total').textContent = el('status').textContent = ''
    el('directory').hidden = true
    el('unlock').hidden = false
    el('open').disabled = false
  }
  function reset() {
    clearTimeout(timer)
    if (key) timer = setTimeout(lock, 300000)
  }
  function render() {
    const q = el('filter').value.trim().toLowerCase()
    const visible = records.filter((r) => r.email.toLowerCase().includes(q))
    el('total').textContent = records.length
      ? visible.length + ' shown · ' + records.length + ' loaded'
      : 'No sign-ins recorded yet.'
    el('rows').replaceChildren(
      ...visible.map((r) => {
        const tr = document.createElement('tr')
        tr.insertCell().textContent = r.email
        tr.insertCell().textContent = r.firstSeen.slice(0, 10)
        return tr
      }),
    )
    el('more').hidden = !cursor
  }
  async function load(next) {
    if (request) return
    const pending = (request = new AbortController())
    const timeout = setTimeout(() => pending.abort(), 18000)
    el('open').disabled = el('more').disabled = el('refresh').disabled = true
    el('status').textContent = 'Loading…'
    try {
      const r = await fetch('https://admitiy-events.vercel.app/api/events', {
        method: 'POST',
        cache: 'no-store',
        credentials: 'omit',
        redirect: 'error',
        signal: pending.signal,
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'directory_list', args: next ? { cursor } : {} }),
      })
      if (pending !== request) return
      if (r.status === 403) {
        lock()
        el('status').textContent = 'Access denied. Check your admin key.'
        return
      }
      if (!r.ok) throw Error()
      const { data } = await r.json()
      if (pending !== request) return
      records = (next ? records : []).concat(data.rows).sort((a, b) => b.firstSeen.localeCompare(a.firstSeen))
      cursor = data.cursor
      el('unlock').hidden = true
      el('directory').hidden = false
      el('status').textContent = ''
      render()
      reset()
    } catch {
      if (pending !== request) return
      if (!el('unlock').hidden) lock()
      el('status').textContent = 'Directory unavailable. Please try again.'
    } finally {
      clearTimeout(timeout)
      if (request === pending) request = null
      if (!request) el('open').disabled = el('more').disabled = el('refresh').disabled = false
    }
  }
  el('unlock').onsubmit = (e) => {
    e.preventDefault()
    key = el('key').value.trim()
    el('key').value = ''
    if (!/^[A-Za-z0-9_-]{43}$/.test(key)) {
      key = ''
      el('status').textContent = 'Enter your full admin key.'
      return
    }
    load(false)
  }
  el('filter').oninput = render
  el('more').onclick = () => load(true)
  el('refresh').onclick = () => load(false)
  el('lock').onclick = lock
  window.addEventListener('pagehide', lock)
  window.addEventListener('keydown', reset)
  window.addEventListener('pointerdown', reset)
})()
