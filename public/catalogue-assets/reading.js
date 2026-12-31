;(() => {
  const field = document.querySelector('.lookup input')
  const status = document.querySelector('.lookup [role=status]')
  const clean = (s) =>
    s
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
  const list = Array.from(document.querySelectorAll('.library li'), (li) => [
    li,
    clean(li.textContent + ' ' + li.dataset.find),
  ])
  function filter() {
    const terms = clean(field.value).split(' ').filter(Boolean)
    let count = 0
    for (const [li, text] of list) {
      li.hidden = !terms.every((t) => text.includes(t))
      if (!li.hidden) count++
    }
    status.textContent = terms.length
      ? count
        ? count + ' match' + (count === 1 ? '' : 'es')
        : 'No results. Try a shorter phrase.'
      : ''
  }
  field.addEventListener('input', filter)
  document.querySelector('.lookup').hidden = false
  window.addEventListener('pageshow', filter)
  filter()
})()
