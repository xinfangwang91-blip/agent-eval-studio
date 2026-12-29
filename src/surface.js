// Keyboard lookup is independent of navigation.
function find4() {
  const v = latest(),
    options = [
      ...sections4.flatMap((t) => t[1]),
      'book',
      'archive',
      'gate',
      'change',
      'calibrate',
      'review',
      'cover',
    ].map((k) => ['go:' + (k === 'design' && v ? 'graph' : k), menu[k], '页面'])
  if (v)
    for (const c of v.cases)
      options.push(['rules:' + c.id + ':' + v.n, c.id + '　' + c.title, '用例', c.input])
  for (const r of [...p.runs].reverse()) options.push(['batch:' + r.id, runLabel(r), '批次'])
  modal(
    '快速查找',
    '<input id="findDesk4" autocomplete="off" aria-label="快速查找" placeholder="输入题号、用例、批次或页面名称"><div id="findList4"></div>',
  )
  const input = $('#findDesk4'),
    draw = () => {
      const l = options.filter(([, t, k, extra]) =>
        (t + ' ' + k + ' ' + (extra || '')).toLowerCase().includes(input.value.trim().toLowerCase()),
      )
      $('#findList4').innerHTML =
        l
          .slice(0, 15)
          .map(([cmd, t, k]) => btn(cmd, e(t) + tag(k), 'item'))
          .join('') || text('未找到匹配项')
    }
  input.oninput = draw
  input.onkeydown = (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault()
      $('#findList4 button')?.click()
    }
  }
  draw()
  input.focus()
  retainDialog()
}
document.addEventListener('keydown', (ev) => {
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k' && !dialog.open) {
    ev.preventDefault()
    find4()
  }
})
