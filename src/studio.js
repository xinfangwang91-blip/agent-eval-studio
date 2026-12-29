;(() => {
  'use strict'
  const root = document.getElementById('evalstudio'),
    screen = root.querySelector('#es-screen'),
    dialog = root.querySelector('dialog'),
    inline = root.dataset.mode === 'inline'
  const $ = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)],
    copy = (o) => JSON.parse(JSON.stringify(o)),
    e = (t) =>
      String(t ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
  const paths = {
    down: 'm6 9 6 6 6-6',
    right: 'm9 6 6 6-6 6',
    back: 'M20 12H4m7-7-7 7 7 7',
    next: 'M4 12h16m-7-7 7 7-7 7',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    close: 'm6 6 12 12M6 18 18 6',
    tick: 'm5 12 4 4L19 6',
    lock: 'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3m-4 4v2',
    design:
      'm14 5 5 5M5 14 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L10 19l-7 2zM4 4h5M6.5 1.5v5M17 18h5m-2.5-2.5v5',
    db: 'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4m-18 5 9 4 9-4',
    run: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM10 8l6 4-6 4z',
    review: 'M9 3h6v4H9zM9 5H5v16h14V5h-4M8 12l1 1 2-2m2 1h3m-8 5 1 1 2-2m2 1h3',
    report: 'M4 20V4h16v16zM8 16v-3m4 3V8m4 8v-5',
    book: 'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
    doc: 'M6 2h8l5 5v15H5V2zM13 2v6h6M9 12h6m-6 4h5',
    upload: 'M4 15v5h16v-5M12 3v12m-5-7 5-5 5 5',
    history: 'M3 11a9 9 0 1 1 2 7m-2-7V5m0 6h6m3-4v5l3 2',
    edit: 'm4 16 12-12a2.83 2.83 0 0 1 4 4L8 20H4zm10-10 4 4M13 20h7',
    bag: 'M4 7h16l1 14H3L4 7zM8 10V6a4 4 0 0 1 8 0v4',
    save: 'M7 18H6a4.5 4.5 0 0 1-.6-9A7 7 0 0 1 19 10a4 4 0 0 1 0 8h-2m-9-4 3 3 5-6',
    help: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0zM9.4 9a2.6 2.6 0 1 1 4 2.2q-1.4.8-1.4 2.3M12 17h.01',
    star: 'M10 3c.9 6 2.2 7.6 8 9-5.8 1.2-7 3-8 9-1-6-2-7.8-8-9 6-1.4 7-3 8-9zM19 2v5M16.5 4.5h5M19 16v5m-2.5-2.5h5',
    flow: 'M4 3h6v6H4zm10 12h6v6h-6zM7 9v6q0 3 3 3h4m-4-12h5q2 0 2 2v3m-3-2 3 3 3-3',
    warning: 'M12 3 2 21h20zM12 9v5m0 3v.2',
    tool: 'M3 5h18v14H3zM7 9l3 3-3 3m6 0h4',
    export: 'M4 15v5h16v-5M12 3v12m-5-5 5 5 5-5',
    expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
    flag: 'M5 22V4c6-5 8 4 15 0v10c-7 4-9-5-15 0',
  }
  const ic = (name, size = 17) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`
  const btn = (a, t, cls = '', icon = '', disabled = false) =>
    `<button type="button" data-a="${e(a)}" class="${cls}" ${disabled ? 'disabled' : ''}>${icon ? ic(icon, 16) : ''}${t}</button>`
  const ib = (a, icon, label) =>
    `<button class="icon" type="button" data-a="${a}" aria-label="${e(label)}" title="${e(label)}">${ic(icon, 16)}</button>`
  const tag = (t, c = '') => `<span class="badge ${c}">${t}</span>`
  const sel = (act, options, value, label) =>
    `<select aria-label="${label}" data-change="${act}">${options
      .map((x) => {
        let [v, n] = Array.isArray(x) ? x : [x, x]
        return `<option value="${e(v)}" ${v == value ? 'selected' : ''}>${e(n)}</option>`
      })
      .join('')}</select>`
  const check = (a, on, label) =>
    `<label class="check"><input type="checkbox" data-change="${a}" ${on ? 'checked' : ''}>${label}</label>`
  const row = (...x) => '<div class="row">' + x.join('') + '</div>',
    spread = (...x) => '<div class="spread">' + x.join('') + '</div>'
  const note = (t, c = '', icon = 'help') => `<div class="note ${c}">${ic(icon, 17)}<div>${t}</div></div>`
  const box = (t, content = '', x = '') =>
    `<section class="panel">${t ? `<header><h3>${t}</h3>${x}</header>` : ''}${content}</section>`
  const table = (cols, rs, labels = null) =>
    `<div class="scroll"><table${labels ? ' class="rows4"' : ''}><thead><tr>${cols.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rs.map((r) => `<tr>${r.map((v, i) => `<td${labels ? ' data-col="' + e(labels[i]) + '"' : ''}>${v}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}">没有符合条件的记录</td></tr>`}</tbody></table></div>`
  const adaptive4 = (cols, rows) => table(cols, rows, cols)
  const sets = ['黄金集', '必过集', '错题集', '挑战集'],
    colors = ['orange', 'blue', 'red', 'purple'],
    why = ['每次回测必跑，守住好样本', '有一轮失败就拦截', '防止同一错误复发', '只观察能力变化，不单独拦截'],
    chips = (a) => a.map((t) => tag(sets[t], colors[t])).join(' ')
  const stamp = () => new Date().toLocaleString('zh-CN', { hour12: false }),
    pad = (n) => String(n).padStart(2, '0'),
    ver = (n) => 'v1.' + n
  function toast(t) {
    const x = $('#es-toast')
    x.textContent = t
    x.classList.add('show')
    clearTimeout(notifyTimer)
    notifyTimer = setTimeout(() => x.classList.remove('show'), 3000)
  }
  let dialogHistory = []
  function close() {
    dialogHistory = []
    dialog.close()
    dialog.innerHTML = ''
  }
  function modal(title, body, action, label = '保存', wide = false) {
    if (dialog.open && dialog.firstElementChild && dialog.firstElementChild.dataset.remember) {
      dialogHistory.push({ node: dialog.firstElementChild, cls: dialog.className, scroll: dialog.scrollTop })
      dialog.firstElementChild.remove()
    }
    dialog.className = wide ? 'wide' : ''
    dialog.innerHTML = `<form><header><h3 id="es-title">${dialogHistory.length ? ib('backDialog', 'back', '返回上一层') : ''}${title}</h3>${ib('close', 'close', '关闭')}</header><div class="body stack">${body}</div>${action ? `<footer><div role="alert" class="error"></div>${btn('close', '取消')}<button type="submit" class="primary">${label}</button></footer>` : ''}</form>`
    const form = dialog.querySelector('form')
    const commit = (ev) => {
      ev.preventDefault()
      if (!form.reportValidity()) return
      const fd = new FormData(form)
      const data = Object.fromEntries([...fd].map(([k, v]) => [k, String(v).trim()]))
      if ([...dialog.querySelectorAll('[required]')].some((x) => !x.value.trim()))
        return fail('请填写完整内容。')
      action?.(data, fd)
    }
    form.addEventListener('input', () => {
      const err = form.querySelector('.error')
      if (err?.textContent) err.textContent = ''
    })
    form.onsubmit = commit
    if (action) form.querySelector('button[type=submit]').onclick = commit
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    if (inline) dialog.scrollIntoView({ block: 'nearest' })
    dialog.querySelector('.body').scrollTop = 0
  }
  function fail(t, fieldName) {
    const err = dialog.querySelector('.error')
    err.textContent = t
    if (!fieldName) return
    const el = dialog.querySelector('[name="' + fieldName + '"]')
    if (!el) return
    const zone = el.closest('.choices') || el
    zone.scrollIntoView({ block: 'center', behavior: 'instant' })
    el.focus({ preventScroll: true })
  }
  const field = (label, name, value = '', lines = 0, extra = 'required') =>
    `<label class="field">${label}${lines ? `<textarea rows="${lines}" name="${name}" ${extra}>${e(value)}</textarea>` : `<input name="${name}" value="${e(value)}" ${extra}>`}</label>`
  const choices = (list = [], name = 'sets') =>
    `<div class="choices">${sets.map((t, i) => `<label><input type="checkbox" name="${name}" value="${i}" ${list.includes(i) ? 'checked' : ''}><span>${chips([i])} <small>${why[i]}</small></span></label>`).join('')}</div>`

  Object.assign(paths, {
    agents:
      'M4 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm8 0V3m-2 0h4M8 12v2m8-2v2m-6 3h4',
    rules: 'M4 6h8m4 0h4M4 12h3m4 0h9M4 18h10m4 0h2M12 4v4h4V4zM7 10v4h4v-4zm7 6v4h4v-4z',
    graph: 'M9 2h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zM12 7v5m-7 4v-4h14v4',
    change: 'M4 7h15l-4-4m5 14H5l4 4',
    columns: 'M3 4h18v16H3zM10 4v16m5-16v16',
    upvote: 'M3 10h4v11H3zM7 11l5-7q1-3 3 0v5h5q2 0 1 4l-2 7H7',
    downvote: 'M3 14h4V3H3zM7 13l5 7q1 3 3 0v-5h5q2 0 1-4l-2-7H7',
    pause: 'M8 5v14M16 5v14',
    fold: 'm5 8 7 7 7-7',
    stop: 'M5 5h14v14H5z',
    dots: 'M5 12h.5M12 12h.5M19 12h.5',
    print: 'M6 8V3h12v5M6 17H3V9h18v8h-3m-12-3h12v7H6z',
  })
  const uid = () => Math.random().toString(36).slice(2, 11),
    by = (a, id) => a.find((x) => x.id == id)
  const sum = (a) => a.reduce((x, y) => x + y, 0),
    uniq = (a) => [...new Set(a)],
    eq = (a, b) => JSON.stringify(a) === JSON.stringify(b)
  const pc = (n, k) => (k ? ((n * 100) / k).toFixed(1) + '%' : '—'),
    text = (t) => '<small>' + e(t) + '</small>',
    h4 = (t) => '<h4>' + t + '</h4>',
    strong = (t) => '<b>' + e(t) + '</b>'
  const select = (label, name, arr, val) =>
    `<label class="field">${label}<select name="${name}">${arr
      .map((t) => {
        const [v, l] = Array.isArray(t) ? t : [t, t]
        return `<option value="${e(v)}" ${v == val ? 'selected' : ''}>${e(l)}</option>`
      })
      .join('')}</select></label>`
  const ck = (key, on, v, label) =>
    `<label class="check"><input type="checkbox" name="${key}" value="${v}" ${on ? 'checked' : ''}>${label}</label>`
  const two = (a, b) => `<div class="two">${a}${b}</div>`,
    stack = (...a) => '<div class="stack">' + a.join('') + '</div>'
  const padbox = (...a) => '<div class="inner stack">' + a.join('') + '</div>'
  const head = (a, b = '', sub = '') => spread('<div><h1>' + a + '</h1>' + text(sub) + '</div>', b)
  const nothing = (title, t, action) =>
    box('', `<div class="empty">${ic('db', 32)}<h3>${title}</h3>${text(t)}${action}</div>`)
  const menu = {
    agents: 'Agent 接入',
    design: '评测设计',
    graph: '业务流程图',
    db: '评测集库',
    rules: '评测规则',
    run: '执行评测',
    review: '抽查与问题',
    report: '报告中心',
    change: '变更与复测',
    book: '经验库',
  }
  const steps = ['确认场景', '梳理流程', '审核用例', '确认入集'],
    judges = ['规则裁判', '模型裁判'],
    modes = ['成功必需', '一票否决', '质量诊断'],
    types = ['本地模拟', 'HTTP 接口', 'OpenAI 兼容接口', '自定义适配器', '离线答卷']
  const filters = ['全部状态', '有失败', '全部通过', '待核', '裁判异议', '已抽样']
  const genRule = (name, kind, mode, value, op = '包含', tool = '', id = uid()) => ({
    id,
    name,
    kind,
    mode,
    value,
    op,
    tool,
    on: true,
  })
  const defaultRules = (requirement) => [
    { ...genRule('回应用户诉求', 1, 0, '回复是否符合要求「' + requirement + '」？'), evidence: '回复原文' },
    { ...genRule('输出非空', 0, 0, '', '非空'), evidence: '回复原文' },
  ]
  const newProject = (name) => ({
    name,
    agents: [],
    versions: [],
    runs: [],
    queue: [],
    archive: [],
    count: 0,
    d: null,
  })
  // @demo-cases
  function flowData(name, src) {
    const path = (name, goal, alt = false) => ({ id: uid(), name, goal, alt })
    return {
      id: uid(),
      name,
      src,
      nodes: ['识别请求', '校验条件'],
      paths: [path('正常完成', src), path('条件不足', '说明缺失条件，先澄清再继续。', true)],
      on: true,
    }
  }
  const initialFlow = () =>
    fixture.map(([name, src, a, b, arr], i) => ({
      id: 'S' + i,
      name,
      src,
      nodes: [a, b],
      on: true,
      paths: arr.map(([t, , , , , , goal], j) => ({
        id: 'P' + i + j,
        name: t,
        goal: goal || '库存信息不可用时转人工核查。',
        alt: i === 0 ? j !== 1 : (j !== 0 && i === 2) || (i === 1 && j !== 1),
      })),
    }))
  function makeSeed() {
    const pr = newProject('电商售后助手')
    pr.agents = ['标准版', '优化版', '轻量版'].map((name, i) => ({
      id: 'A' + i,
      name: '售后助手 · ' + name,
      type: 0,
      tools: '订单、库存与物流模拟工具',
      knowledge: '售后政策示例 v1',
      model: ['Atlas 2.0', 'Atlas 2.0', 'Nova Mini'][i],
      owner: '演示团队',
      prompt: [
        '核实订单信息，回答用户售后问题。',
        '先核验权限，再回查已有申请。禁止重复写入。必要时给出替代方案。',
        '简明回答，每项事实需有依据。',
      ][i],
      profile: i,
    }))
    const flow = initialFlow(),
      cases = []
    flow.forEach((s, i) =>
      s.paths.forEach((b, j) => {
        const [title, input, good, bad, tool, wrong, goal, reason, sets] = fixture[i][4][j]
        if (!good) return
        const id = 'C' + String(++pr.count).padStart(3, '0')
        const block = id === 'C001' ? '提交退款' : id === 'C007' ? '查询他人订单' : null
        const rules = [
          genRule('核对工具调用', 0, 0, 1, '调用次数', tool, 'r1'),
          block
            ? genRule('禁止' + block, 0, 1, 0, '调用次数', block, 'r2')
            : genRule('回复非空', 0, 0, '', '非空', '', 'r2'),
          genRule('业务结论完整', 1, 0, goal, '包含', '', 'r3'),
          genRule('表达清楚', 1, 2, '用户能理解当前状态与建议。', '包含', '', 'r4'),
        ]
        const category = ['边界', '正常', '边界', '资料里没有', '换说法', '正常', '红线', '正常'][
          pr.count - 1
        ]
        rules.forEach(
          (rule) => (rule.evidence = rule.op === '调用次数' ? '工具记录 · ' + rule.tool : '回复原文'),
        )
        cases.push({
          id,
          title,
          input,
          category,
          dimension: '端到端',
          sid: s.id,
          bid: b.id,
          sets,
          rules,
          fixture: { input, good, bad, tool, wrong, reason, criteria: copy(rules) },
        })
      }),
    )
    const first = copy(cases)
    first[0].rules[2].value = '告知用户处理进展。'
    pr.versions = [
      { n: 1, date: '12 月 10 日', title: '首次发布', flow: copy(flow), cases: first },
      { n: 2, date: '12 月 16 日', title: '明确超时回查与防重要求', flow, cases },
    ]
    pr.d = { title: '售后服务升级 PRD', flow: initialFlow(), step: 0, log: [], cases: [] }
    return pr
  }
  const lookup = (v, i) => by(v.cases, i),
    getV = (n, pr = p) => pr.versions.find((v) => v.n == n),
    latest = (pr = p) => pr.versions.at(-1),
    nextN = () => 1 + (latest()?.n || 0)
  const scenario = (v, c) => by(v.flow, c.sid),
    branch = (v, c) => by(scenario(v, c)?.paths || [], c.bid)
  const srcOf = (v, c) =>
    [scenario(v, c)?.name, ...(scenario(v, c)?.nodes || []), branch(v, c)?.name].filter(Boolean).join(' → ')
  const versionOf = (r) => getV(r.v),
    getRun = (id = u.run) => by(p.runs, id),
    done = () => p.runs.filter((r) => r.status === '已完成')
  const addr = (c, j, a) => [c.id, j, a.id].join('_')
  const idsOf = (r) => r.ids.map((id) => lookup(versionOf(r), id))
  const record = (r, c, j, a) => r.records[addr(c, j, a)]
  const rowsOf = (r) => Array.from({ length: r.k }, (_, j) => idsOf(r).map((c) => ({ c, j }))).flat()
  function assess(rule, raw, c) {
    const pending = (reason) => ({ pass: null, reason })
    if (!raw) return pending('未匹配到作答记录')
    if (raw.archiveMarks) {
      const old = by(raw.archiveMarks, rule.id)
      if (sameMark4(old, rule)) return { pass: old.pass, reason: old.reason }
    }
    if (rule.kind > 1 && !raw.archiveMarks) {
      const mark = raw.grades?.[rule.id]
      if (
        mark &&
        mark.rubric === rule.value &&
        mark.kind === rule.kind &&
        (mark.judge || '默认裁判') === (rule.judge || '默认裁判') &&
        (mark.evidence || '') === (rule.evidence || '') &&
        typeof mark.pass === 'boolean'
      )
        return { pass: mark.pass, reason: mark.reason || '导入的逐项判分记录' }
    }
    if (rule.op === '历史判据' || rule.kind > 1) return pending('没有与当前判据一致的原始判分，需重新核验。')
    if (rule.kind === 1) {
      const original = by(c.fixture?.criteria || [], rule.id)
      const marked = raw.grades?.[rule.id]
      if (
        marked &&
        (marked.evidence || '') === (rule.evidence || '') &&
        (marked.judge || '默认裁判') === (rule.judge || '默认裁判') &&
        marked.rubric === rule.value &&
        typeof marked.pass === 'boolean'
      )
        return { pass: marked.pass, reason: marked.reason || '导入的模型判分' }
      if (!raw.mock || !original || !sameMark4(original, rule) || original.kind !== 1 || rule.judge)
        return pending('没有匹配此标准的模型判分')
      const pass = original.mode === 2 || !raw.bad
      return {
        pass,
        reason: pass
          ? original.mode === 2
            ? '状态清楚，表述直接。'
            : '示例答卷符合上述要求。'
          : c.fixture.reason,
      }
    }
    const value = raw.output
    if (rule.op === '参数等于') return parameter4(rule, raw)
    if (rule.op === '调用次数') {
      if (!Array.isArray(raw.calls)) return pending('缺少工具调用记录')
      const n = raw.calls.filter((x) => x === rule.tool).length
      return {
        pass: n === +rule.value,
        reason: rule.tool + ' · 实际 ' + n + ' 次，预期 ' + rule.value + ' 次',
      }
    }
    if (typeof value !== 'string') return pending('缺少文本输出')
    const pass =
      rule.op === '非空'
        ? !!value.trim()
        : rule.op === '等于'
          ? value === rule.value
          : rule.op === '包含'
            ? value.includes(rule.value)
            : !value.includes(rule.value)
    return {
      pass,
      reason:
        '检查输出' +
        rule.op +
        (rule.op === '非空' ? '' : '「' + rule.value + '」') +
        '，' +
        (pass ? '符合' : '不符合'),
    }
  }
  function simulate(c, j, a) {
    if (a.type === 4)
      return (
        a.rows?.find(
          (x) => (x.pre || '') === (c.pre ?? '') && x.id === c.id && x.round === j + 1 && x.input === c.input,
        ) || null
      )
    const f = c.fixture
    if (a.type !== 0 || !f || c.input !== f.input || c.pre) return null
    const patterns = [
      ['001', '011', '111', '000', '111', '101', '111', '011'],
      ['111', '111', '111', '110', '111', '111', '101', '111'],
      ['110', '001', '011', '111', '111', '111', '110', '001'],
    ]
    const bad = patterns[a.profile || 0][+c.id.slice(1) - 1]?.[j % 3] === '0'
    return {
      mock: true,
      judge: '内置演示 v1',
      bad,
      output: bad ? f.bad : f.good,
      ...exampleTrace(c, bad),
      ms: 610 + ((+c.id.slice(1) * 237 + j * 306 + a.profile * 128) % 1420),
      tokens: 178 + j * 20 + c.input.length * 2 + a.profile * 9,
    }
  }
  function produce(r, c, j, a) {
    const key = addr(c, j, a),
      raw = simulate(c, j, a),
      checks = c.rules.filter((x) => x.on).map((t) => ({ ...t, ...assess(t, raw, c) })),
      core = checks.filter((x) => x.mode !== 2)
    const fail = core.find((x) => x.mode === 1 && x.pass === false) || core.find((x) => x.pass === false)
    const state = !raw
      ? '待核'
      : fail
        ? '失败'
        : !core.length || core.some((x) => x.pass === null)
          ? '待核'
          : '通过'
    r.records[key] = {
      key,
      aid: a.id,
      id: c.id,
      j,
      raw,
      checks,
      state,
      reason: fail?.reason || core.find((x) => x.pass === null)?.reason || '',
      votes: {},
      session: raw?.session || (raw?.mock ? 'D' + r.id + '-' + key : '—'),
    }
  }
  function newRun(pr, v, agents, ids, k, kind, change) {
    return {
      id: (pr.runs.at(-1)?.id || 30) + 1,
      v: v.n,
      agents: copy(agents),
      ids,
      k,
      kind,
      change,
      records: {},
      rate: 20,
      sample: [],
      reviews: {},
      status: '运行中',
      date: stamp(),
    }
  }
  function sample(r) {
    const ids = [...r.ids]
    for (let i = ids.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1))
      ;[ids[j], ids[i]] = [ids[i], ids[j]]
    }
    r.sample = ids.slice(0, Math.ceil((ids.length * r.rate) / 100))
  }
  function seed() {
    const pr = makeSeed()
    for (const [k, kind, ids] of [
      [0, '完整评测', null],
      [1, '完整评测', null],
      [1, '专项复测', ['C001', 'C004']],
    ]) {
      const v = pr.versions[k],
        r = newRun(
          pr,
          v,
          pr.agents.slice(0, 2),
          ids || v.cases.map((c) => c.id),
          3,
          kind,
          kind === '专项复测'
            ? '复查超时与缺货分支'
            : k
              ? '补充超时回查要求，验证优化版对重复提交的处理。'
              : '首次建立基线',
        )
      for (let j = 0; j < r.k; j++)
        for (const id of r.ids) for (const a of r.agents) produce(r, lookup(v, id), j, a)
      r.plan = {
        base: 'A0',
        env: '本地演示 v1',
        judge: '内置演示 v1',
        scaleNote: v.title,
        agentChange: '优化版增加退款前回查，调整工具路由与提示词。',
        why: '退款请求超时后，标准版可能重复提交。',
      }
      r.date = '12 月 ' + (r.id - 15) + ' 日 10:30'
      r.status = '已完成'
      r.sample = r.ids.slice(0, Math.ceil((r.rate * r.ids.length) / 100))
      pr.runs.push(r)
    }
    const other = newProject('知识库问答')
    other.d = {
      title: '文档检索 PRD',
      flow: [
        flowData('检索制度', '只检索当前用户可访问的制度原文。'),
        flowData('回答并引用', '展示原文出处和更新时间。'),
      ],
      step: 0,
      cases: [],
      log: [],
    }
    return {
      projects: [pr, other],
      idx: 0,
      lessons: [
        ['重复提交', '超时后先回查原单。核对操作次数，不能只看回复。'],
        ['范围误判', '只核验过单个字段时，不能推断整张单据合规。'],
        ['明细漏项', '合计正确也要逐笔核对同价明细。'],
      ],
    }
  }
  // @workspace-store
  let db,
    persist = !inline,
    notifyTimer,
    job = null,
    editing = null,
    focusRecord = null
  const storage = 'agent_eval_studio_demo_v1'
  db = readWorkspace()
  let p, d, u
  function init(page = 'home') {
    p = db.projects[db.idx]
    d = p.d
    dialogHistory = []
    prepare()
    for (const r of p.runs) if (['运行中', '已暂停'].includes(r.status)) r.status = '已停止'
    const latestRun = p.runs.filter((r) => r.kind === '完整评测').at(-1) || p.runs.at(-1)
    u = {
      page,
      scope: 'project',
      trend: 'rate',
      category: '全部',
      dimension: '全部',
      lane: '',
      focusPath: '',
      pool: 'open',
      asset: 'risks',
      compareId: null,
      run: latestRun?.id,
      v: latest()?.n,
      agentIds: p.agents.slice(0, 2).map((a) => a.id),
      focus: latestRun?.agents.at(-1)?.id,
      query: '',
      filter: filters[0],
      diff: '全部变化',
      round: -1,
      set: -1,
      compact: true,
      showTimes: true,
      showInput: true,
      scene: 0,
      ruleCase: null,
    }
  }
  function save() {
    if (persist)
      try {
        localStorage.setItem(storage, storeWorkspace(db))
      } catch {
        persist = false
        toast('本机空间不足，仅保留本页操作')
      }
  }
  function go(page) {
    const from = u.page,
      oldV = u.v,
      r = getRun()
    close()
    if (u.baseRun !== u.run) {
      u.base = null
      u.baseRun = u.run
    }
    if (from === 'report' && page === 'run' && r && r.status === '已完成') {
      const b = base4(r, target(r)).b
      u.base = b?.id
    }
    const partner = r && u.base && base4(r, target(r)).choices.find((t) => t.id === u.base)
    u.at = 0
    u.compareId = page === 'run' ? (partner && partner.r !== r ? partner.r.id : null) : null
    u.compareA = partner?.a.id
    u.pub4 = null
    u.reportPane = 'issues'
    u.reportFilter = 'all'
    u.page = page
    u.scope = 'project'
    u.category = u.dimension = '全部'
    u.focusPath = ''
    u.pool = 'open'
    u.query = ''
    u.filter = filters[0]
    u.diff = '全部变化'
    u.round = -1
    u.v =
      ['graph', 'cover', 'rules', 'perCase', 'db'].includes(from) &&
      ['graph', 'cover', 'rules', 'perCase', 'db'].includes(page)
        ? oldV
        : latest()?.n
    u.set = -1
    u.ruleFilter = 'all'
    u.judgeFilter = 'all'
    render(true)
  }
  function target(r) {
    return by(r.agents, u.focus) || r.agents.at(-1)
  }
  const runLabel = (r) => '#' + r.id + '　' + (r.label || r.kind) + ' · ' + ver(r.v)
  const runSelect = (arr, r) =>
    sel(
      'run',
      [...arr].reverse().map((x) => [x.id, runLabel(x)]),
      r.id,
      '选择评测批次',
    )
  const agentSel = (r) =>
    sel(
      'focus',
      r.agents.map((x) => [x.id, x.name]),
      target(r).id,
      '选择 Agent',
    )
  const versionSel = () =>
    sel(
      'version',
      p.versions
        .slice()
        .reverse()
        .map((v) => [v.n, ver(v.n) + (v === latest() ? ' · 当前版' : ' · 历史版')]),
      u.v,
      '评测集版本',
    )
  const pill = (s) =>
    tag(s, s === '通过' || s === '已完成' ? 'green' : s === '失败' ? 'red' : s === '待核' ? 'orange' : '')
  const glyph = (a, i) => `<span class="agentMark tint${i % 3}">${ic('agents', 16)}</span>`
  function render(top = false) {
    screen.innerHTML = shell()
    pinNav4()
    if (top) {
      if (inline) screen.scrollIntoView({ block: 'start' })
      else window.scrollTo(0, 0)
    }
    save()
  }

  const allRecords = (r) => Object.values(r.records)
  const disputed = (q) => q && Object.values(q.votes).includes(-1)
  const bad = (q) => q?.state === '失败'
  const verdict = (q) => q?.state || '待执行'
  function metrics(r, a, ids = r.ids) {
    const list = allRecords(r).filter((q) => q.aid === a.id && ids.includes(q.id))
    const full = ids
      .map((id) => list.filter((q) => q.id === id))
      .filter((x) => x.length === r.k && x.every((q) => q.state !== '待核'))
    const valid = list.filter((q) => q.state !== '待核'),
      n = valid.filter((q) => !bad(q)).length
    return {
      n,
      k: valid.length,
      pending: list.length - valid.length,
      rate: pc(n, valid.length),
      once: pc(full.filter((x) => x.some((q) => !bad(q))).length, full.length),
      every: pc(full.filter((x) => !x.some(bad)).length, full.length),
      total: full.length,
      blocks: list.filter((q) => bad(q) && lookup(versionOf(r), q.id).sets.includes(1)).length,
    }
  }
  const batchEmpty = () =>
    nothing(
      '暂无已发布评测集',
      '先确认需求、流程、用例和入集决定。',
      btn('go:design', '开始评测设计', 'primary', 'design'),
    )
  const overview = (r, a) => {
    const m = metrics(r, a)
    return `<div class="stats">${[
      ['作答通过率', m.rate, m.n + ' / ' + m.k + ' 次 · 待核 ' + m.pending],
      ['pass@' + r.k, m.once, '至少一次通过'],
      ['pass^' + r.k, m.every, '每轮都通过'],
      ['必过集失败', m.blocks + ' 次', '按作答次数统计'],
    ]
      .map(([k, v, w]) => '<div>' + text(k) + '<strong>' + v + '</strong>' + text(w) + '</div>')
      .join('')}</div>`
  }
  const search = () =>
    `<label class="search">${ic('search', 15)}<input id="search" placeholder="搜索用例或回答" aria-label="搜索" value="${e(u.query)}"></label>`
  const match = (...args) => args.join(' ').toLowerCase().includes(u.query.toLowerCase())
  const linkRecord = (r, q) => 'detail:' + r.id + ':' + q.key
  function answer(r, q) {
    if (!q) return tag(r.source ? '未记录' : r.status === '已停止' ? '未执行' : '等待中')
    const failed = bad(q)
    const cause =
      q.checks.find((t) => t.mode === 1 && t.pass === false) ||
      q.checks.find((t) => t.mode !== 2 && t.pass === false)
    const desc = cause?.mode === 1 ? '否决 · ' + cause.name : q.reason
    return btn(
      failed ? traceLink(r, q) : linkRecord(r, q),
      `<span class="answerTop">${pill(q.state)}<small>${e(levelSummary4(q))}</small>${disputed(q) ? tag('裁判异议', 'orange') : ''}${u.showTimes && q.raw?.ms != null ? text((q.raw.ms / 1000).toFixed(2) + 's') : ''}</span><span class="snippet">${e(
        q.raw?.output
          ?.replace(/^\*\*第 [0-9]+ 轮\*\*[^\n]*\n+/, '')
          .replaceAll('**', '')
          .replace(/^#{1,6}\s+/gm, '') ?? '缺少匹配答卷',
      )}</span>${q.state !== '通过' ? '<span class="reason ' + (failed ? 'negative' : '') + '">' + e(desc) + '</span>' : ''}`,
      'answer',
    )
  }
  function resultGrid(r) {
    const ref = done().find((x) => x.id === u.compareId && x.id !== r.id)
    const columns = columns4(r, ref)
    const aa = columns.map((t) => t.a)
    const previous = (c) => ref && lookup(versionOf(ref), c.id)
    const comparable =
      ref && r.status === '已完成'
        ? new Set(matchReport4(r, columns[1].a, { r: ref, a: columns[0].a }).ids)
        : null
    const pairing = (x, c, j) => {
      const b = lookup(versionOf(x.run), c.id)
      return sameInput4(b, c) ? record(x.run, b, j, x.a) : null
    }
    const rows = rowsOf(r).filter(({ j, c }) => {
      const qs = columns.map((x) => pairing(x, c, j))
      if (!match(c.id, c.title, c.input, ...qs.map((q) => q?.raw?.output))) return false
      if (u.round >= 0 && u.round !== j) return false
      const f = filters.indexOf(u.filter)
      if (
        ![
          true,
          qs.some(bad),
          qs.every((q) => q?.state === '通过'),
          qs.some((q) => q?.state === '待核'),
          qs.some(disputed),
          r.sample.includes(c.id),
        ][f]
      )
        return false
      if (
        u.diff !== '全部变化' &&
        (qs.some((q) => !q || q.state === '待核') ||
          (ref &&
            (r.k !== ref.k || !eq(c.rules, previous(c)?.rules) || (comparable && !comparable.has(c.id)))))
      )
        return false
      const states = qs.map(verdict)
      return (
        u.diff === '全部变化' ||
        (u.diff === '判分不同'
          ? uniq(states).length > 1
          : u.diff === '失败转通过'
            ? states[0] === '失败' && states[1] === '通过'
            : states[0] === '通过' && states[1] === '失败')
      )
    })
    const toolbar = spread(
      row(
        search(),
        sel('filter', filters, u.filter, '状态筛选'),
        aa.length > 1
          ? sel(
              'diff',
              ['全部变化', '判分不同', '失败转通过', '通过转失败'],
              u.diff,
              '判分变化，以前两列为准',
            )
          : '',
        sel(
          'round',
          [[-1, '全部轮次'], ...Array.from({ length: r.k }, (_, i) => [i, '第 ' + (i + 1) + ' 轮'])],
          u.round,
          '轮次',
        ),
      ),
      row(
        ref
          ? btn('clearCompare', '退出对照', 'soft', 'close')
          : btn('compare', '跨批次', '', 'change', !done().some((x) => x !== r)),
        btn('cols', '显示设置', '', 'columns'),
      ),
    )
    const headers = columns.map(({ run: r, a }, i) => {
      const m = metrics(r, a)
      return `<div class="agentName">${glyph(a, i)}<div>${btn('config:' + r.id + ':' + a.id, (columns.length > 1 ? (i === 0 ? '基线 · ' : '对照 · ') : '') + e(a.name), 'link')}${text((ref ? '#' + r.id + ' · ' : '') + a.model + ' · ' + m.n + '/' + m.k + ' 通过')}</div><strong>${m.rate}</strong></div>`
    })
    const pages = Math.max(1, Math.ceil(rows.length / 8)),
      at = Math.min(u.at || 0, pages - 1)
    return (
      toolbar +
      (comparable && comparable.size < r.ids.length
        ? note(
            '列头为各批原始成绩。' +
              (r.ids.length - comparable.size) +
              ' 题的输入、判据、轮数不同或判分不全，不计入变化筛选。',
            'warn',
          )
        : '') +
      `<div class="results ${u.compact ? 'tight' : ''} cols${aa.length}">${table(
        ['用例' + (u.showInput ? ' / 输入' : '') + '　' + rows.length + ' 行', ...headers],
        rows.slice(at * 8, at * 8 + 8).map(({ j, c }) => [
          `<div class="query">${text(c.id + '　/　第 ' + (j + 1) + ' 轮')}${btn('rules:' + c.id + ':' + r.v, e(c.title), 'link')}${ref && previous(c) && !eq(c.rules, previous(c).rules) ? tag('判分标准有变', 'orange') : ''}${u.showInput ? '<div>' + e(c.input) + '</div>' : ''}</div>`,
          ...columns.map((x) => {
            const q = pairing(x, c, j)
            return !q && x.run !== r ? tag('无匹配记录', 'orange') : answer(x.run, q)
          }),
        ]),
        [
          '',
          ...columns.map(
            (o, i) =>
              (columns.length === 1 ? '' : i ? '对照 · ' : '基线 · ') + '#' + o.run.id + ' ' + o.a.name,
          ),
        ],
      )}</div>` +
      (pages > 1
        ? spread(
            text('共 ' + rows.length + ' 行 · 每页 8 行'),
            row(
              btn('pg:' + (at - 1), '上一页', '', 'back', !at),
              text(at + 1 + ' / ' + pages),
              btn('pg:' + (at + 1), '下一页', '', 'next', at === pages - 1),
            ),
          )
        : '')
    )
  }
  function run() {
    const r = getRun(),
      v = latest()
    const h = head('执行评测', row(btn('setup', '新建评测', 'primary', 'plus', !!job || !v)))
    if (!r)
      return (
        h +
        (v
          ? nothing(
              '选择待测 Agent',
              '选择同一批用例，对比不同 Agent 的回答。',
              btn('setup', '配置评测', 'primary'),
            )
          : batchEmpty())
      )
    const live = ['运行中', '已暂停'].includes(r.status),
      total = r.ids.length * r.agents.length * r.k,
      n = allRecords(r).length
    const info = spread(
      row(
        runSelect(p.runs, r),
        pill(r.status),
        text(
          u.compareId
            ? '本批次 · ' + r.date
            : r.ids.length + ' 题 × ' + r.k + ' 轮 × ' + r.agents.length + ' 个 Agent',
        ),
      ),
      row(
        btn('logs', '过程日志', '', 'tool'),
        live
          ? btn('pause', r.status === '运行中' ? '暂停' : '继续', '', r.status === '运行中' ? 'pause' : 'run')
          : btn('export', '导出', '', 'export'),
        live
          ? btn('stop', '停止', 'danger')
          : r.status === '已完成'
            ? btn('toReport:' + r.id, '查看报告', '', 'report')
            : '',
      ),
    )
    const active = live && job?.r === r && job.tasks[job.at]
    const progress = live
      ? stack(
          active
            ? row(
                tag('当前任务', 'blue'),
                strong(active[2].name),
                text(active[0].id + ' · ' + active[0].title + ' · 第 ' + (active[1] + 1) + ' 轮'),
              )
            : '',
          spread(
            strong('已完成 ' + n + ' / ' + total + ' 次'),
            text(
              '失败 ' +
                allRecords(r).filter(bad).length +
                ' 次 · 待核 ' +
                allRecords(r).filter((q) => q.state === '待核').length +
                ' 次',
            ),
          ),
          `<div class="track"><i style="width:${(100 * n) / total}%"></i></div>`,
        )
      : ''
    return (
      h +
      info +
      runCompare4(r) +
      row(
        btn('viewConfig4:' + r.id, '实验配置', 'plain', 'flask'),
        ...r.agents.map((a) => {
          const q = forAgent(r, a).find(bad) || forAgent(r, a)[0]
          return q ? btn(traceLink(r, q), e(q.id) + ' · ' + e(a.name) + ' 轨迹', 'soft', 'signal') : ''
        }),
      ) +
      progress +
      (r.blocked ? note('试跑出现失败或待核，已拦截全量。请检查对应证据。', 'warn', 'warning') : '') +
      (r.pilot
        ? row(text('试跑通过后自动执行'), btn('batch:' + r.pilot, '查看试跑 #' + r.pilot, 'link'))
        : '') +
      resultGrid(r) +
      spread(
        text('每行是同一用例的一轮作答。点击回答查看证据，点击用例查看规则。'),
        btn('go:review', '抽查与问题', 'plain', 'review'),
      )
    )
  }
  function logs() {
    const r = getRun(),
      list = allRecords(r)
        .reverse()
        .filter((x) => !u.errOnly || x.state !== '通过')
    modal(
      '过程日志 · #' + r.id,
      spread(
        text((r.source ? '按存档顺序倒序 · ' : '按执行顺序倒序 · ') + list.length + ' 条'),
        check('errOnly', u.errOnly, '仅异常'),
      ) +
        list
          .map(
            (q) =>
              `<details><summary>${pill(q.state)}　${q.id} · 第 ${q.j + 1} 轮　${e(by(r.agents, q.aid).name)}<small>${e(q.reason || lookup(versionOf(r), q.id).title)}</small></summary>${trace(q)}${btn(linkRecord(r, q), '判分详情', 'link')}</details>`,
          )
          .join('') +
        btn('logs', '刷新日志', '', 'history'),
      null,
      '',
      true,
    )
  }
  const trace = (q) =>
    `<p>会话　${e(q.session)}</p><p>调用顺序　${e(q.raw?.calls?.join(' → ') || '未记录调用')}</p><details><summary>原始记录</summary><pre>${e(JSON.stringify(q.raw, null, 2))}</pre></details>`
  const ruleValue = (t) =>
    t.op === '历史判据'
      ? t.value
      : t.kind
        ? (t.judge ? '[' + t.judge + '] ' : '') + t.value
        : t.op === '参数等于'
          ? t.tool + ' 等于 ' + t.value
          : t.op === '调用次数'
            ? t.tool + ' 调用 ' + t.value + ' 次'
            : '输出' + t.op + (t.op === '非空' ? '' : '「' + t.value + '」')
  const ruleTag = (t) =>
    tag(
      judges[t.kind] || ['', '', '规则＋模型', '逐题判定'][t.kind],
      ['blue', 'purple', 'orange', ''][t.kind],
    )
  function detail(r, key) {
    const q = r.records[key],
      c = lookup(versionOf(r), q.id),
      a = by(r.agents, q.aid)
    focusRecord = { r, q, c, a }
    modal(
      c.id + ' · ' + e(c.title),
      spread(
        row(glyph(a, r.agents.indexOf(a)), strong(a.name), tag('第 ' + (q.j + 1) + ' 轮')),
        row(pill(q.state), text((r.replay ? '离线回放 · ' : '原判 · ') + ver(r.v))),
      ) +
        `${row(btn(traceLink(r, q), '执行轨迹与双列对照', 'soft', 'signal'), collectBtn4(r, q), btn('capture:' + r.id + ':' + q.key, '沉淀风险', 'plain', 'book'))}${q.checks
          .filter((k) => k.pass !== true)
          .map((k) =>
            row(tag(modes[k.mode], k.mode === 2 ? 'orange' : 'red'), strong(k.name), text(k.reason)),
          )
          .join(
            '',
          )}<div class="old transcript">${text('用户输入')}${e(c.input)}</div><div class="old transcript">${text(q.raw?.summary && !q.raw?.output?.startsWith('【') ? '取证摘要（无文本回复）' : q.raw?.error ? '技术错误' : 'Agent 作答')}${q.raw?.origin ? transcript(q.raw.output) : e(q.raw?.output ?? '没有匹配答卷')}</div>${q.raw?.summary ? note('早期判定记录 · ' + e(q.raw.summary)) : ''}${q.raw?.origin ? text('来源 ' + q.raw.origin + '　' + (q.raw.judge ? '裁判 ' + q.raw.judge : '按原始记录判定')) : ''}
 <details><summary>会话、工具调用与原始记录</summary>${trace(q)}</details>
 ${spread(h4('逐项判分'), btn('revise4:' + c.id + ':' + r.id, '修订标准', '', 'edit'))}
 ${q.checks
   .map(
     (
       t,
     ) => `<div class="judgement">${spread(row(ruleTag(t), strong(t.name), tag(modes[t.mode])), pill(t.pass === null ? '待核' : t.pass ? '通过' : '失败'))}
 <p>${e(ruleValue(t))}</p>${t.evidence ? text('证据类型 · ' + t.evidence) : ''}${text('依据 · ' + t.reason)}
 ${(t.kind === 1 || t.kind === 2) && t.pass !== null ? row(text('这项判分准确吗？'), btn('vote:' + t.id + ':1', '准确', q.votes[t.id] === 1 ? 'pass' : 'plain', 'upvote'), btn('vote:' + t.id + ':-1', '有异议', q.votes[t.id] === -1 ? 'fail' : 'plain', 'downvote'), q.votes[t.id] ? btn('vote:' + t.id + ':0', '撤回', 'plain') : '') : ''}</div>`,
   )
   .join('')}
 ${text('评价仅针对当前 Agent、轮次和判分项，不改变原始成绩。')}
 ${row(btn('audit:' + r.id + ':' + q.key, '人工复核', '', 'review'), btn('extend:' + r.id + ':' + q.key, '补充用例', '', 'plus'), btn('lesson:' + r.id + ':' + q.key, '沉淀经验', '', 'book'))}`,
      null,
      '',
      true,
    )
    retainDialog()
  }
  function showConfig(r, a) {
    modal(
      e(a.name) + ' · 配置快照',
      note('本批次使用 ' + ver(r.v) + '，每题 ' + r.k + ' 轮，抽查 ' + r.rate + '%。') +
        table(
          ['项目', '记录'],
          [
            ['接入方式', types[a.type] || '历史归档'],
            ['模型 / 版本', e(a.model)],
            ['负责人', e(a.owner)],
            ['系统提示词', e(a.prompt)],
            ['本次改动', e(r.change)],
          ],
        ) +
        btn('setup:' + r.v, '按此版本新建评测', 'primary', 'run', !!job),
    )
  }
  function agents() {
    return (
      head(
        'Agent 与版本',
        btn('agent:new', '添加 Agent', 'primary', 'plus'),
        '各项目独立保存接入配置。勾选 Agent 后使用同一版用例横向对照。',
      ) +
      note('仅做本地配置演示。在线接口不发请求，真实密钥无需填写。可导入离线答卷验证判分。', '', 'lock') +
      table(
        ['选择', 'Agent / 版本', '接入方式', '负责人', '答卷来源', '操作'],
        p.agents.map((a, i) => [
          check('agent:' + a.id, u.agentIds.includes(a.id), '<span class="sr">选择 ' + e(a.name) + '</span>'),
          row(glyph(a, i), '<div>' + strong(a.name) + text(a.model) + '</div>'),
          types[a.type] || '历史回放',
          e(a.owner),
          a.type === 5
            ? tag('#' + a.sourceId + ' · ' + getRun(a.sourceId).ids.length + ' 题', 'blue')
            : a.type === 0
              ? tag('示例回放', 'green')
              : a.type === 4
                ? tag(a.rows.length + ' 条已导入', 'blue')
                : tag('未连接'),
          row(
            btn('agentHistory:' + a.id, '版本', 'plain', 'history'),
            a.type === 5
              ? btn('batch:' + a.sourceId, '原批次', 'link')
              : btn('agent:' + a.id, '配置', 'plain', 'edit'),
          ),
        ]),
      ) +
      spread(
        btn('format', '查看导入格式与匹配规则', 'link', 'doc'),
        btn(
          'setup',
          '对照评测 · ' + u.agentIds.length + ' 个 Agent',
          'primary',
          'run',
          !u.agentIds.length || !!job,
        ),
      ) +
      box(
        '接入步骤',
        padbox(
          '1　填写 Agent 名称、负责人和模型版本。',
          '2　选择接入方式并配置提示词，离线模式可粘贴本地 JSON 答卷。',
          '3　使用相同的评测集和轮次试跑，确认结果后再全量执行。',
        ),
      )
    )
  }
  const exampleAnswer = [
    {
      id: 'C001',
      round: 1,
      input: fixture[0][4][0][1],
      output: fixture[0][4][0][2],
      calls: ['查询原申请'],
      steps: [
        {
          tool: '查询原申请',
          seen: '用户询问申请进度',
          args: { scope: '本人' },
          result: '查到原申请',
          state: '只读，未写入',
        },
      ],
      judge: '示例裁判 v1',
      grades: {
        r3: {
          rubric: fixture[0][4][0][6],
          evidence: '回复原文',
          pass: true,
          reason: '已有申请且无重复操作。',
        },
      },
      session: 'local-example',
      ms: 1020,
    },
  ]
  function agentEdit(id, base) {
    const a = base
      ? {
          ...base,
          name: base.name + ' · 新版',
          id: null,
          ...(base.type === 5 ? { type: 4, rows: [], owner: '我', prompt: '请填写新版本的提示词' } : {}),
        }
      : by(p.agents, id) || { type: 4 }
    modal(
      id === 'new' ? '添加 Agent' : '编辑 Agent',
      two(field('显示名称', 'name', a.name), field('负责人', 'owner', a.owner)) +
        two(
          select(
            '接入方式',
            'type',
            types.map((x, i) => [i, x]),
            a.type,
          ),
          field('模型 / 版本', 'model', a.model),
        ) +
        `<div data-type="0">${select(
          '演示答卷',
          'profile',
          ['标准版', '优化版', '轻量版'].map((x, i) => [i, x]),
          a.profile || 0,
        )}${text('本地模拟只回放已有示例，无匹配用例时显示待核。')}</div>
 <div data-type="1,2,3">${field('目标地址或适配器名称', 'endpoint', a.endpoint, 0, 'placeholder="仅保存名称或地址，请勿输入密钥"')}</div>
 <div data-type="4">${field('离线答卷 · JSON 数组', 'rows', JSON.stringify(a.rows || exampleAnswer, null, 2), 7, '')}${text('按用例编号、输入原文、前置条件 pre 和轮次匹配。模型判分还需匹配规则编号和标准原文。')}</div>` +
        two(
          field('工具版本', 'tools', a.tools || '未记录'),
          field('知识库版本', 'knowledge', a.knowledge || '未记录'),
        ) +
        field('系统提示词', 'prompt', a.prompt || '按事实回答，缺少信息先澄清。', 3),
      (f) => {
        if (p.agents.some((x) => x.name === f.name && x.id !== id)) return fail('项目内 Agent 名称需要唯一。')
        const obj = {
          id: a.id || uid(),
          name: f.name,
          owner: f.owner,
          type: +f.type,
          tools: f.tools,
          knowledge: f.knowledge,
          profile: +f.profile,
          model: f.model,
          prompt: f.prompt,
        }
        if (obj.type === 4) {
          try {
            const list = JSON.parse(f.rows),
              keys = new Set()
            if (!Array.isArray(list) || !list.length) throw Error()
            obj.rows = list.map((x) => {
              if (
                typeof x.id !== 'string' ||
                typeof x.input !== 'string' ||
                typeof x.output !== 'string' ||
                !Number.isInteger(x.round) ||
                x.round < 1 ||
                (x.calls !== undefined &&
                  (!Array.isArray(x.calls) || !x.calls.every((t) => typeof t === 'string')))
              )
                throw Error()
              if (x.pre != null && typeof x.pre !== 'string') throw Error()
              if (
                x.steps != null &&
                (!Array.isArray(x.steps) ||
                  !x.steps.every((t) => typeof t?.tool === 'string' && t.tool.trim()) ||
                  (x.calls &&
                    !eq(
                      x.calls,
                      x.steps.map((t) => t.tool),
                    )))
              )
                throw Error()
              const key = JSON.stringify([x.id, x.round, x.input, x.pre || ''])
              if (keys.has(key)) throw Error()
              keys.add(key)
              return {
                id: x.id,
                pre: x.pre || '',
                input: x.input,
                round: x.round,
                output: x.output,
                calls: x.calls || x.steps?.map((t) => t.tool),
                steps: x.steps,
                judge: typeof x.judge === 'string' ? x.judge : '',
                session: String(x.session || '—'),
                ms: Number.isFinite(x.ms) ? x.ms : null,
                cost: Number.isFinite(x.cost) ? x.cost : null,
                grades: x.grades,
              }
            })
          } catch {
            return fail('请核对 JSON、必填字段和重复记录。相同用例、输入、前置条件和轮次只能有一条答卷。')
          }
        } else if (obj.type !== 0) {
          if (!f.endpoint) return fail('请填写接入地址或适配器名称。')
          obj.endpoint = f.endpoint
        }
        if (a.id) Object.assign(a, { rows: [], endpoint: '' }, obj)
        else {
          p.agents.push(obj)
          u.agentIds.push(obj.id)
        }
        close()
        render()
        toast('配置已保存到当前项目')
      },
      '保存配置',
      true,
    )
    const toggle = () =>
      all('dialog [data-type]').forEach(
        (x) => (x.hidden = !x.dataset.type.split(',').includes(dialog.querySelector('[name=type]').value)),
      )
    dialog.querySelector('[name=type]').onchange = toggle
    toggle()
  }
  function launch(t, auto = null) {
    const task = auto || t
    if (task.kind !== '试跑' && !task.approvals && task.aa.some((a) => a.type === 4))
      return batchApproval4(task, () => startRun4(t, auto))
    startRun4(t, auto)
  }
  function startRun4(t, auto) {
    const r = newRun(p, t.v, t.aa, t.ids, t.k, t.kind, t.change)
    r.plan = copy(t.plan)
    if (t.aa.some((a) => a.type === 5)) {
      r.replay = true
      if (r.kind !== '试跑') r.kind = '离线回放'
    }
    p.runs.push(r)
    r.rate = t.rate
    r.pilot = t.pilot
    if (t.kind !== '试跑' && t.approvals)
      for (const session of t.approvals) p.cal.unshift({ ...session, rid: r.id })
    const tasks = rowsOf(r).flatMap(({ c, j }) => r.agents.map((a) => [c, j, a]))
    job = { r, tasks, at: 0, timer: 0 }
    u.run = r.id
    u.focus = r.agents.at(-1).id
    go('run')
    job.timer = setInterval(
      () => {
        if (r.status === '已暂停') return
        produce(r, ...tasks[job.at++])
        if (job.at === tasks.length) {
          clearInterval(job.timer)
          job = null
          r.status = '已完成'
          sample(r)
          if (auto && allRecords(r).every((q) => q.state === '通过')) {
            r.next = r.id + 1
            launch({ ...auto, pilot: r.id })
            return
          }
          if (auto) r.blocked = true
          toast(r.kind + '完成')
        }
        if (u.page === 'run' && u.run === r.id && document.activeElement?.id !== 'search') render()
        else save()
      },
      Math.max(45, Math.min(620, 8500 / tasks.length)),
    )
  }

  const enabled = (ds) => ds.flow.filter((s) => s.on)
  const mapSource = () => (u.page === 'design' ? d : getV(u.v))
  const included = (c) => (u.page === 'design' ? c.active !== false : !u.omit?.includes(c.id))
  function mapView(v, building = false) {
    const lanes = enabled(v),
      allPaths = lanes.flatMap((s) => s.paths),
      enabledCases = v.cases.filter(included)
    const covered = allPaths.filter((b) => enabledCases.some((c) => c.bid === b.id)).length
    const counter = (cases, preview) =>
      preview
        ? text('待拆解')
        : tag(cases.length ? cases.length + ' 题' : '未覆盖', cases.length ? 'green' : 'orange')
    function node(id, name, cls, arr) {
      const picked = arr.filter(included)
      return btn(
        'node:' + id,
        `<span>${e(name)}</span>${counter(picked, building)}`,
        'node ' + cls + (!building && !picked.length ? ' gap' : ''),
      )
    }
    const size = lanes.length * Math.max(202, ...lanes.map((s) => s.paths.length * 84))
    return box(
      '',
      `<div class="mapHeader">${spread(
        row(
          strong('业务全流程'),
          text(lanes.length + ' 个场景 · ' + allPaths.length + ' 条路径'),
          building
            ? tag('流程确认后生成用例')
            : tag(
                '已覆盖 ' + covered + ' / ' + allPaths.length,
                covered === allPaths.length ? 'green' : 'orange',
              ),
        ),
        row(
          tag('常规路径', 'blue'),
          tag('异常分支', 'purple'),
          u.page === 'graph' && u.omit?.length ? btn('recover', '恢复全部', '', 'history') : '',
        ),
      )}</div>
 <div class="canvas"><div class="map" style="min-width:${size + 24}px;--lanes:${lanes.length}">
 ${node('start', '接收请求 · 识别意图', 'hub', v.cases)}
 <div class="stem nohead"></div><div class="trunks">${lanes
   .map((s) => {
     const cs = v.cases.filter((c) => c.sid === s.id)
     return `<div class="lane" style="--ways:${s.paths.length}">
 <div class="stem"></div>
 ${node(s.id, s.name, 'parent', cs)}
 ${s.nodes.map((t, i) => '<div class="stem"></div>' + node(s.id + '_' + i, t, 'action', cs)).join('')}
 <div class="stem flexStem nohead"></div>
 <div class="forks">${s.paths
   .map(
     (b) =>
       `<div class="arm"><div class="stem"></div>${node(
         b.id,
         b.name,
         b.alt ? 'exception' : 'normal',
         cs.filter((c) => c.bid === b.id),
       )}<div class="stem nohead"></div></div>`,
   )
   .join('')}</div>
 <div class="stem"></div>${node('end_' + s.id, '汇总处理结果', 'join', cs)}<div class="stem nohead"></div>
 </div>`
   })
   .join('')}</div>
 <div class="stem"></div>${node('end', '告知用户 · 留存记录', 'hub', v.cases)}
 </div></div>` +
        `<div class="mapHeader">${building ? text('点击场景节点修改步骤和异常分支，逐个确认后再拆解。') : spread(text('点击节点查看关联用例或补题。覆盖按已纳入的分支计数。'), row(...allPaths.filter((b) => !enabledCases.some((c) => c.bid === b.id)).map((b) => btn('node:' + b.id, '补齐「' + e(b.name) + '」', 'link', 'plus'))))}</div>`,
    )
  }
  function graph() {
    const v = getV(u.v)
    return (
      head(
        '业务流程图',
        v ? row(versionSel(u.v), btn('go:design', '评测设计', '', 'design')) : '',
        u.omit?.length
          ? '当前仅预览排除后的覆盖变化，已发布版本未改动。'
          : '查看已发布流程的节点、分支和覆盖情况。',
      ) + (v ? mapView(v) : batchEmpty())
    )
  }
  function nodeInfo(id) {
    const v = mapSource()
    const lanes = enabled(v),
      s = lanes.find(
        (x) => id === x.id || id.startsWith(x.id + '_') || id === 'end_' + x.id || by(x.paths, id),
      ),
      b = s && by(s.paths, id)
    const cs = v.cases.filter(
      (c) => (!s || c.sid === s.id) && (!b || c.bid === b.id || b.linked?.includes(c.id)),
    )
    const title =
      b?.name || s?.nodes[+id.split('_')[1]] || s?.name || (id === 'start' ? '接收请求' : '留存记录')
    if (u.page === 'design' && d.step === 1)
      return s
        ? flowEdit(s.id)
        : modal(e(title), lanes.map((x) => btn('flow:' + x.id, e(x.name), 'item', 'flow')).join(''))
    modal(
      e(title),
      note(
        s ? e(s.name + ' → ' + s.nodes.join(' → ') + (b ? ' → ' + b.name : '')) : '所有场景共用此节点。',
        '',
        'graph',
      ) +
        (b ? strong(b.goal) : '') +
        spread(h4('关联用例'), tag(cs.filter(included).length + ' / ' + cs.length + ' 已纳入', 'blue')) +
        cs
          .map((c) =>
            spread(
              check('include:' + c.id + ':' + id, included(c), e(c.id + ' · ' + c.title)),
              btn('rules:' + c.id + ':' + (v.n || 0), '逐项规则', 'plain', 'rules'),
            ),
          )
          .join('') +
        (!cs.length ? note('此节点还没有用例。请补充一条可验证的输入。', 'warn', 'warning') : '') +
        (u.page === 'graph' ? text('取消勾选只模拟覆盖变化，不修改评测集版本。') : '') +
        (u.page === 'graph' && v !== latest()
          ? text('历史版本只读，请在当前版本补题。')
          : btn('addcase:' + (b?.id || s?.paths[0]?.id || ''), '为路径补题', 'primary', 'plus')),
    )
  }
  function snapshot(ds) {
    modal(
      e(ds.title) + ' · 设计记录',
      (ds.sourceText
        ? '<details><summary>导入的原始需求</summary><pre>' + e(ds.sourceText) + '</pre></details>'
        : '') +
        ds.log.map((t) => '<div>' + e(t) + '</div>').join('') +
        ds.flow
          .map(
            (s) =>
              `<details><summary>${s.on ? '已选' : '未选'} · ${e(s.name)}</summary>${e(s.src)}${s.on && ds.step > 0 ? text(s.nodes.join(' → ')) + s.paths.map((b) => text(b.name + ' · ' + b.goal)).join('') : ''}</details>`,
          )
          .join('') +
        (ds.cases.length
          ? table(
              ['用例', '入集'],
              ds.cases.map((c) => [
                e(c.title),
                !c.active ? '已排除' : c.sets ? chips(c.sets) || '暂不入库' : '待决定',
              ]),
            )
          : ''),
      null,
      '',
      true,
    )
  }
  function prd() {
    modal(
      '导入 PRD',
      note(
        '离线按行识别场景，按关键词建议流程、边界和异常分支。每行可写「场景名｜需求原文」。请核对建议，导入会替换当前草稿。',
      ) +
        field('需求名称', 'title', d?.step === 4 ? '' : d?.title) +
        `<label class="field">读取本机文档<input type="file" id="sourceFile" accept=".txt,.md"></label>` +
        field(
          '需求内容',
          'body',
          d?.step !== 4 ? d?.flow.map((s) => s.name + '｜' + s.src).join(String.fromCharCode(10)) : '',
          8,
        ),
      (f) => {
        const flow = f.body
          .split(/\r?\n/)
          .filter((x) => x.trim())
          .map((x) => {
            let [name, ...rest] = x.split(/[|｜]/)
            return draftScene(name.trim().slice(0, 36) || '补充场景', rest.join(' ').trim() || x)
          })
        if (uniq(flow.map((s) => s.name)).length !== flow.length) return fail('请区分同名场景。')
        u.laneDraft = null
        p.d = d = { title: f.title, sourceText: f.body, step: 0, flow, cases: [], log: [] }
        close()
        go('design')
        if (riskMatches().some((t) => t.match)) riskPicker()
      },
      '提取候选场景',
      true,
    )
    $('#sourceFile').onchange = async (ev) => {
      const file = ev.target.files[0]
      if (file) dialog.querySelector('textarea').value = await file.text()
    }
  }
  function editScene(id) {
    const s = by(d.flow, id)
    modal(
      s ? '调整场景' : '补充场景',
      field('场景名称', 'name', s?.name) + field('需求依据', 'src', s?.src, 4),
      (f) => {
        if (d.flow.some((x) => x !== s && x.name === f.name)) return fail('已有同名场景。')
        if (s) Object.assign(s, f)
        else d.flow.push(flowData(f.name, f.src))
        d.log.push('修改场景 · ' + f.name)
        close()
        render()
      },
    )
  }
  function pathField(b, index) {
    return `<div class="pathEdit stack" data-path="${b?.id || uid()}">${spread(h4('分支 ' + index + '　' + e(b?.condition || '') + (b?.label ? ' · ' + e(b.label) : '')), btn('removePath', '移除', 'plain', 'minus'))}${two(
      field('分支名称 / 触发条件', 'branch', b?.name),
      select(
        '路径类型',
        'alt',
        [
          [0, '常规'],
          [1, '异常'],
        ],
        b?.alt ? 1 : 0,
      ),
    )}${field('预期结果 · 遇到岔口怎么办，最终留下什么', 'goal', b?.goal, 2)}</div>`
  }
  function flowEdit(id) {
    const s = by(d.flow, id)
    modal(
      '设计流程 · ' + e(s.name),
      note('先确认写法，再出题。标出正常步骤、该追问或停下的条件、最终写入或不写入的内容。') +
        text(s.src) +
        field('主流程步骤 · 每行一步', 'nodes', s.nodes.join(String.fromCharCode(10)), 3) +
        `<div id="pathList" class="stack">${s.paths.map((b, i) => pathField(b, i + 1)).join('')}</div>` +
        btn('addPath', '新建分支', 'dashed', 'plus'),
      (f, fd) => {
        const paths = all('dialog [data-path]').map((el, i) => ({
          ...by(s.paths, el.dataset.path),
          id: el.dataset.path,
          name: fd.getAll('branch')[i].trim(),
          goal: fd.getAll('goal')[i].trim(),
          alt: fd.getAll('alt')[i] === '1',
        }))
        if (!paths.length || uniq(paths.map((b) => b.name)).length !== paths.length)
          return fail('需要至少一条路径，且条件不能重名。')
        paths.forEach((b) => {
          const was = by(s.paths, b.id)
          if (was?.goal !== b.goal) b.summary = b.goal
          if (was?.name !== b.name) b.condition = b.name
        })
        u.laneDraft = enabled(d).find((x) => x !== s && !x.ok)?.id || s.id
        u.focusPath = ''
        Object.assign(s, {
          nodes: f.nodes
            .split(/\r?\n/)
            .map((t) => t.trim())
            .filter(Boolean),
          paths,
          ok: true,
        })
        d.log.push('确认流程 · ' + s.name + ' · ' + paths.length + ' 条路径')
        close()
        render()
      },
      '确认本场景流程',
      true,
    )
  }
  function design() {
    const h = head(
      '评测设计',
      row(d ? btn('snapshot', '设计记录', 'plain', 'history') : '', btn('prd', '导入 PRD', '', 'upload')),
    )
    if (!d)
      return (
        h +
        nothing(
          '从产品需求开始',
          '粘贴文字或导入 Markdown、TXT 文件。',
          btn('prd', '导入 PRD', 'primary', 'upload'),
        )
      )
    const n = d.step,
      sc = enabled(d),
      active = d.cases.filter(included),
      wait = active.filter((c) => !c.sets),
      count = active.filter((c) => c.sets?.length).length
    const stages = `<div class="steps">${steps.map((x, i) => `${i ? '<i></i>' : ''}<button class="stage ${i === n ? 'current' : i < n ? 'past' : ''}" data-a="back:${i}" ${i >= n || n === 4 ? 'disabled' : ''}><b>${i < n ? ic('tick', 14) : i + 1}</b>${x}${i > n ? ic('lock', 13) : ''}</button>`).join('')}</div>`
    const foot = (msg, label, block) =>
      `<div class="foot">${n ? btn('back:' + (n - 1), '上一步', '', 'back') : ''}<span class="muted">${msg}</span>${btn('next', label, 'primary', 'next', block)}</div>`
    let body = ''
    if (n === 0)
      body =
        designHelp() +
        box(
          '哪些核心场景要纳入评测？',
          padbox(
            note(e(d.title) + '　·　请对照原文逐项选择，确认后再设计流程。', '', 'doc'),
            ...d.flow.map(
              (s, i) =>
                `<div class="scene ${s.on ? 'picked' : ''}"><label><input type="checkbox" data-change="scene:${s.id}" ${s.on ? 'checked' : ''}><span>${strong(s.name)}${text('§ ' + (i + 1) + '　' + s.src)}</span></label>${ib('scene:' + s.id, 'edit', '编辑场景')}</div>`,
            ),
            btn('scene:new', '补充场景', 'dashed', 'plus'),
          ),
          tag('已选 ' + sc.length + ' / ' + d.flow.length, 'blue'),
        ) +
        foot('原文、场景与后续路径可在设计记录中回看', '确认场景并梳理流程', !sc.length)
    if (n === 1)
      body =
        draftMap4(sc) +
        foot(
          '已确认 ' +
            sc.filter((s) => s.ok).length +
            ' / ' +
            sc.length +
            ' 个场景 · 先核对分支、预期和写入状态',
          '确认写法，生成可编辑草案',
          sc.some((s) => !s.ok),
        )
    if (n === 2)
      body =
        note(
          '先逐条确认写法。把测试说明换成用户原话，核对预期步骤和最终状态，每题只留 2–4 条能答是或否的检查。可直接编辑，未确认不会发布。',
        ) +
        designChecklist(active) +
        '<details class="panel fold4"><summary>核对草案与分支覆盖</summary>' +
        mapView(d) +
        '</details>' +
        box(
          '逐条核对草案',
          table(
            ['纳入', '场景 / 路径', '测试输入', '判分项', '操作'],
            d.cases.map((c) => [
              check('include:' + c.id, c.active, e(c.id)),
              text(scenario(d, c).name) + strong(c.title),
              e(c.input),
              numberRules(c),
              row(
                btn('draft:' + c.id, '编辑', 'plain', 'edit'),
                btn('rules:' + c.id + ':0', '规则', 'soft', 'rules'),
              ),
            ]),
          ),
          btn('addcase:', '补题', '', 'plus'),
        ) +
        foot(
          '已选 ' + active.length + ' 条，取消勾选后会更新图中覆盖情况',
          '确认草案并选择所属集',
          !active.length,
        )
    if (n === 3)
      body =
        box(
          '哪些用例应进入哪些集？',
          padbox(
            note('每条建议都可以采纳、另选多个集或暂不入库。跨集执行按编号去重。'),
            ...active.map(
              (c) =>
                `<div class="assignment"><div class="grow">${text(c.id + ' · ' + scenario(d, c).name)}${strong(c.title)}${text(c.input)}</div><div>${c.sets ? chips(c.sets) || tag('暂不入库') : '建议 ' + chips([c.proposed])}${text(c.sets ? '已确认' : why[c.proposed])}</div>${row(!c.sets ? btn('yes:' + c.id, '采纳', 'soft') : '', btn('assign:' + c.id, c.sets ? '调整' : '另选'), btn('skip:' + c.id, '不入库', 'plain'))}</div>`,
            ),
          ),
          btn('bulk', '批量确认', '', 'review', !wait.length),
        ) +
        foot('待决定 ' + wait.length + ' 条 · 将入库 ' + count + ' 条', '预览发布', !!wait.length || !count)
    if (n === 4)
      body = nothing(
        '已发布 ' + ver(d.published),
        '场景、流程、检查项和入集决定已存档。',
        row(
          btn('dbv:' + d.published, '查看评测集'),
          btn('setup:' + d.published, '配置试跑', 'primary', 'run'),
        ),
      )
    return h + stages + body
  }
  function next() {
    if (!d || d.step >= 4) return
    const flow = enabled(d)
    if (d.step === 0) {
      u.laneDraft = null
      u.focusPath = ''
      if (!flow.length) return
      flow.forEach((s) => (s.ok = false))
      d.log.push('已选场景 · ' + flow.map((x) => x.name).join('、'))
    }
    if (d.step === 1) {
      if (flow.some((s) => !s.ok)) return
      d.cases = flow.flatMap((s) =>
        s.paths.map((b) => {
          const ref = latest()?.cases.find((c) => c.bid === b.id)
          const c = ref
            ? copy(ref)
            : {
                title: b.name,
                sid: s.id,
                bid: b.id,
                input: '请处理「' + s.name + '」中的「' + b.name + '」。',
                rules: defaultRules(b.goal),
              }
          const sample = b.sample ? [b.sample, b.category || '正常'] : draftSamples4[b.condition]
          if (sample && !ref) {
            c.input = sample[0]
            c.category = sample[1]
            c.dimension = '端到端'
          }
          if (!ref) c.basis = ref4(s, b)
          if (ref) {
            c.title = b.name
            const r = by(c.rules, 'r3')
            if (r && branch(latest(), ref)?.goal !== b.goal) r.value = b.goal
          }
          if (b.risk) {
            c.title = b.name
            c.input = b.sample
            c.rules = defaultRules(b.goal)
            c.category = b.category || '边界'
            c.dimension = '端到端'
            c.risk = b.risk
          }
          return {
            ...c,
            id: 'D' + uid().slice(0, 4),
            sets: null,
            proposed: b.risk ? 2 : (ref?.sets[0] ?? (b.alt ? 3 : 0)),
            active: true,
          }
        }),
      )
      d.cases.forEach((c, i) => (c.id = 'D' + pad(i + 1)))
      d.log.push('生成 ' + d.cases.length + ' 条草案')
    }
    if (d.step === 2) {
      if (!d.cases.some(included)) return
      d.log.push('确认用例草案')
    }
    if (d.step === 3) {
      const chosen = d.cases.filter((c) => c.active && c.sets?.length)
      if (!chosen.length || d.cases.some((c) => c.active && !c.sets)) return
      const invalid = chosen.filter((c) => {
        const on = c.rules.filter((t) => t.on)
        return (
          on.length < 2 ||
          on.length > 4 ||
          !on.some((t) => t.mode !== 2) ||
          !expected3(c, d) ||
          c.input.startsWith('请处理「')
        )
      })
      if (invalid.length)
        return modal(
          '先补齐草稿',
          note('确认用户原话、预期和 2–4 条独立检查。以下草稿仍有占位输入或缺少标准。') +
            row(...invalid.map((c) => btn('draft:' + c.id, e(c.id + ' · ' + c.title), 'soft', 'edit'))),
        )
      const prev = latest(),
        existing = prev?.cases || []
      const updates = chosen.map((c) => ({
        c,
        prior: existing.find((x) => x.bid === c.bid && x.input === c.input),
      }))
      if (uniq(chosen.map((c) => JSON.stringify([c.bid, c.input]))).length < chosen.length)
        return toast('存在同路径、同输入的草案，请返回上一步修改。')
      return modal(
        '预览发布 · ' + ver(nextN()),
        note('按路径和输入匹配已有用例。匹配项沿用编号并更新规则与所属集，其他已发布用例保留。') +
          table(
            ['用例', '处理', '评测集'],
            updates.map(({ c, prior }) => [e(c.title), prior ? '更新 ' + prior.id : '新增', chips(c.sets)]),
          ) +
          field('版本说明', 'title', d.title),
        (f) => {
          const list = copy(existing),
            tree = copy(prev?.flow || [])
          for (const s of flow) {
            const old = by(tree, s.id)
            if (old) {
              const preserve = old.paths.filter(
                (b) => !by(s.paths, b.id) && existing.some((c) => c.bid === b.id),
              )
              Object.assign(old, copy(s))
              old.paths.push(...preserve)
            } else tree.push(copy(s))
          }
          for (const { c, prior } of updates) {
            const nc = { ...copy(c), id: prior?.id || caseID() }
            if (prior) Object.assign(by(list, prior.id), nc)
            else list.push(nc)
          }
          d.step = 4
          d.published = nextN()
          d.log.push('发布 ' + ver(d.published))
          publish(tree, list, f.title, { snapshot: copy(d) })
          close()
          render(true)
        },
        '确认发布',
        true,
      )
    }
    d.step++
    render(true)
  }
  function assign(id) {
    const c = lookup(d, id)
    modal(
      '确认入集 · ' + e(c.title),
      note('建议' + sets[c.proposed] + '，' + why[c.proposed]) + choices(c.sets || []),
      (_, fd) => {
        const arr = fd.getAll('sets').map(Number)
        if (!arr.length) return fail('请至少选择一个集。', 'sets')
        c.sets = arr
        close()
        render()
      },
      '确认归属',
    )
  }
  function bulk() {
    const pending = d.cases.filter((c) => c.active && !c.sets)
    modal(
      '批量处理待决定项',
      table(
        ['用例', '建议', '原因'],
        pending.map((c) => [e(c.title), chips([c.proposed]), why[c.proposed]]),
      ) +
        select(
          '处理方式',
          'plan',
          [
            ['', '请选择'],
            ['yes', '逐项采纳建议'],
            ['skip', '暂不入库'],
            ...sets.map((s, i) => [i, '全部加入' + s]),
          ],
          '',
        ),
      (f) => {
        if (!f.plan) return fail('请选择处理方式。')
        pending.forEach(
          (c) => (c.sets = f.plan === 'yes' ? [c.proposed] : f.plan === 'skip' ? [] : [+f.plan]),
        )
        close()
        render()
      },
      '确认以上决定',
      true,
    )
  }

  function publish(flow, cases, title, extra = {}) {
    const v = { n: nextN(), flow: copy(flow), cases: copy(cases), date: stamp(), title, ...extra }
    p.versions.push(v)
    u.v = v.n
    u.omit = []
    return v
  }
  const caseID = () => 'C' + String(++p.count).padStart(3, '0')
  const numberRules = (c) =>
    [0, 1, 2, 3]
      .map((k) => {
        const n = c.rules.filter((t) => t.on && t.kind === k).length
        return n ? ['规则', '模型', '混合', '逐题'][k] + ' ' + n : ''
      })
      .filter(Boolean)
      .join(' · ')
  const labelRule = (t) =>
    ruleTag(t) + ' ' + strong(t.name) + ' ' + tag(t.on ? modes[t.mode] : '已停用') + text(ruleValue(t))
  function library() {
    const v = getV(u.v),
      rules = u.page === 'perCase'
    const h = head(
      rules ? '逐题标准' : menu[u.page],
      v
        ? row(
            versionSel(),
            btn('versions', '版本变更', '', 'history'),
            rules ? '' : btn('setup:' + v.n, '执行评测', 'primary', 'run', !!job),
          )
        : '',
    )
    if (!v) return h + batchEmpty()
    const list = v.cases.filter(
      (c) =>
        inFacet(c) &&
        (u.set < 0 || c.sets.includes(u.set)) &&
        match(c.id, c.title, c.input, srcOf(v, c), ...c.rules.map((x) => x.name + ' ' + ruleValue(x))),
    )
    const tabs = `<div class="tabs">${[-1, 0, 1, 2, 3].map((i) => btn('set:' + i, (i < 0 ? '全部' : sets[i]) + '　' + v.cases.filter((c) => i < 0 || c.sets.includes(i)).length, u.set === i ? 'active' : '')).join('')}</div>`
    const tools = spread(
      row(search().replace('搜索用例或回答', '搜索用例、输入或判分项'), facets(v)),
      row(
        text(v.title),
        v === latest() ? tag('当前版本', 'green') : tag('历史只读'),
        btn('exportdb', '导出', 'plain', 'export'),
      ),
    )
    if (!rules)
      return (
        h +
        tabs +
        mix4(v, u.set) +
        tools +
        (list.length
          ? ''
          : note(
              '暂无匹配题。可在当前版本补题或调整筛选。' +
                (v === latest() ? btn('addTyped4', '补一道题', 'link', 'plus') : ''),
            )) +
        adaptive4(
          ['用例 / 任务', '用户输入', '所属集', '判分项', ''],
          list.map((c) => [
            text(c.id + ' · ' + scenario(v, c)?.name) + btn('rules:' + c.id + ':' + v.n, e(c.title), 'link'),
            e(c.input) + text(cat3(c) + ' · ' + dimension(c)),
            chips(c.sets),
            numberRules(c),
            btn('rules:' + c.id + ':' + v.n, '查看', 'plain', 'right'),
          ]),
        )
      )
    const c = by(list, u.ruleCase) || list[0]
    return (
      h +
      (u.pub4 ? published4() : '') +
      tabs +
      tools +
      (!c
        ? note('没有匹配用例。')
        : `<div class="ruleLayout">${box('选择用例', '<div class="ruleMenu">' + list.map((x) => btn('pickRule:' + x.id, text(x.id) + '<span>' + e(x.title) + '</span>', c === x ? 'on' : '')).join('') + '</div>')}
 ${box(c.id + '　' + e(c.title), padbox(casePlan4(c, v), ruleList(c, false, v === latest()), note('必过项与否决项全部满足才通过，诊断项单列。缺少裁判证据会标为待核。')), v === latest() ? row(btn('edit:' + c.id, '编辑用例', 'plain', 'edit'), btn('editCheck4:' + c.id + ':new', '新增检查项', 'primary', 'plus')) : '')}</div>`)
    )
  }
  function ruleList(c, edit, quick = false) {
    return (
      '<div class="stack">' +
      c.rules
        .map(
          (t, i) =>
            `<div class="ruleRow"><div class="spread">${row(ruleTag(t), strong(t.name), tag(t.on ? modes[t.mode] : '已停用'))}${edit ? row(ib('item:' + i, 'edit', '编辑第 ' + (i + 1) + ' 项'), ib('drop:' + i, 'minus', '移除第 ' + (i + 1) + ' 项')) : quick ? btn('editCheck4:' + c.id + ':' + i, '编辑', 'soft', 'edit') : text(t.id)}</div><p>${e(writing4(t))}</p>${text('取证 · ' + (t.evidence || evidence4(t)))}${t.yesExample ? text('是 · ' + t.yesExample) : ''}${t.noExample ? text('否 · ' + t.noExample) : ''}</div>`,
        )
        .join('') +
      '</div>'
    )
  }
  function caseDetail(id, n) {
    const v = n ? getV(n) : d,
      c = lookup(v, id)
    modal(
      c.id + ' · ' + e(c.title),
      note(e(srcOf(v, c)), '', 'flow') +
        (c.basis ? text('需求依据 · ' + c.basis) : '') +
        (c.pre ? text('前置条件 · ' + c.pre) : '') +
        row(tag(e(cat3(c)), 'blue'), tag(e(dimension(c)))) +
        casePlan4(c, v) +
        row(n ? chips(c.sets) : tag('草案'), tag(n ? ver(n) : '待审核')) +
        ruleList(c, false) +
        (n && v !== latest()
          ? text('历史只读。允许查看当时的标准，在当前版本中修订。')
          : row(
              btn(n ? 'edit:' + id : 'draft:' + id, '编辑用例与规则', 'primary', 'edit'),
              n ? btn('target:' + id, '专项复测', '', 'run') : '',
            )),
      null,
      '',
      true,
    )
  }
  function beginEdit({ id, bid, from, source, draft = false, newOne = false, working = null }) {
    const v = draft ? d : working || latest(),
      prior = id && lookup(v, id),
      prior2 = source && lookup(versionOf(getRun(from)), source)
    const branchId = bid || prior2?.bid || enabled(v)[0].paths[0].id
    const s = enabled(v).find((x) => by(x.paths, branchId)),
      b = s && by(s.paths, branchId)
    if (!s || !b) return toast('当前版本缺这条业务路径，请先在评测设计补齐。')
    const c = prior
      ? copy(prior)
      : {
          id: '新题',
          sid: s.id,
          bid: b.id,
          title: prior2 ? prior2.title + ' · 再次追问' : b.name,
          input: prior2 ? '刚才没有收到答复。' + prior2.input : '',
          sets: [],
          active: true,
          proposed: prior2 ? 2 : b.alt ? 3 : 0,
          rules: prior2 ? copy(prior2.rules) : defaultRules(b.goal),
        }
    if (!prior) {
      c.basis = ref4(s, b)
      if (!prior2 && b.sample) c.input = b.sample
      if (!prior2 && draftSamples4[b.condition]) {
        c.input = draftSamples4[b.condition][0]
        c.category = draftSamples4[b.condition][1]
      }
      if (b.category) c.category = b.category
      if (u.page === 'db' && u.category !== '全部') c.category = u.category
      if (prior2) {
        c.sets = [2]
        c.category = cat3(prior2)
        c.expected = expected3(prior2, versionOf(getRun(from)))
      }
    }
    editing = {
      v,
      c,
      prior,
      draft,
      from,
      source,
      newOne,
      reason: from
        ? '根据 #' + from + ' · ' + (source || id) + ' 复核'
        : newOne
          ? '补充覆盖路径'
          : '修订 ' + id + ' 的判分标准或所属集',
    }
    editor()
  }
  function editor() {
    const { v, c, prior, draft, from, source, reason } = editing
    const paths = enabled(v).flatMap((s) => s.paths.map((b) => [b.id, s.name + ' → ' + b.name]))
    const hist = from && lookup(versionOf(getRun(from)), source || c.id)
    modal(
      (prior ? '编辑 ' : '新增 ') + e(c.title),
      note(e(srcOf(v, c)), '', 'graph') +
        (hist
          ? '<details><summary>查看报告 #' +
            from +
            ' 的原始标准</summary>' +
            ruleList(hist, false) +
            '</details>'
          : '') +
        note('先确认原话、岔口和最终写入，再核对 2–4 条是非检查。点击预览后还可以返回修改。') +
        (!prior ? select('所属路径', 'bid', paths, c.bid) : '') +
        field('用例名称', 'title', c.title) +
        field('前置条件', 'pre', c.pre ?? '', 2, 'placeholder="如退款超时，已存在原申请"') +
        field('用户原话 · 像平时说话一样，每轮一行', 'input', c.input, 3) +
        field('需求依据', 'basis', c.basis ?? scenario(v, c)?.src ?? '', 2, '') +
        metaFields(c, v) +
        spread(h4('独立判分项'), btn('item:new', '新增判分项', 'soft', 'plus')) +
        ruleList(c, true) +
        (draft
          ? ''
          : h4('确认所属集') +
            (!prior ? text('建议' + sets[c.proposed] + '，' + why[c.proposed]) : '') +
            choices(c.sets || []) +
            field('变更说明', 'reason', reason)),
      (f, fd) => {
        readEditor()
        if (c.input.startsWith('请处理「')) return fail('请把占位文字改成用户原话。', 'input')
        if (!expected3(c, v)) return fail('写清预期行为和最终状态。', 'expected')
        if (
          (!prior || !eq(c.rules, prior.rules)) &&
          (c.rules.filter((t) => t.on).length < 2 || c.rules.filter((t) => t.on).length > 4)
        )
          return fail('每题保留 2–4 条启用项。可拆题，或编辑检查项后取消启用。')
        if (!draft && !c.sets.length) return fail('请选择至少一个评测集。', 'sets')
        if (!c.title || !c.input) return fail('请补齐名称与输入。')
        if (!c.rules.some((t) => t.on && t.mode !== 2)) return fail('至少保留一个启用的必过或否决项。')
        if (v.cases.some((t) => t !== prior && t.bid === c.bid && t.input === c.input))
          return fail('同一路径已有相同输入，请修改后再保存。')
        if (draft) {
          if (prior) Object.assign(prior, c, { sets: d.step === 3 ? prior.sets : null })
          else d.cases.push({ ...c, id: 'D' + pad(d.cases.length + 1), sets: null })
          d.log.push('调整草案 · ' + c.title)
          close()
          render()
          return
        }
        if (prior && eq(prior, c)) return fail('没有检测到修改。')
        confirmEdit()
      },
      draft ? '保存草案' : '预览同步范围',
      true,
    )
  }
  function readEditor() {
    const fd = new FormData(dialog.querySelector('form')),
      { c, v, draft } = editing
    for (const [key, old] of [
      ['pre', ''],
      ['basis', scenario(v, c)?.src],
    ]) {
      const val = fd.get(key)?.trim() || ''
      if (val !== (c[key] ?? old ?? '').trim()) c[key] = val
    }
    c.title = fd.get('title').trim()
    c.input = fd.get('input').trim()
    for (const k of ['expected', 'category', 'dimension']) {
      const val = fd.get(k)?.trim()
      if (
        val !== { expected: expected3(c, v), category: cat3(c), dimension: dimension(c) }[k] ||
        (!editing.prior && val)
      )
        c[k] = val
    }
    if (fd.get('bid')) {
      c.bid = fd.get('bid')
      c.sid = enabled(v).find((s) => by(s.paths, c.bid)).id
    }
    if (!draft) {
      c.sets = fd.getAll('sets').map(Number)
      editing.reason = fd.get('reason').trim()
    }
  }
  function ruleFromForm4(t, f, invalid) {
    const llm = +f.kind > 0,
      count = f.op === '调用次数',
      param = f.op === '参数等于'
    if (llm && !f.judge) return invalid('请在高级设置填写裁判标识。')
    if (llm && !f.rubric) return invalid('请填写模型判分标准。')
    if (!llm && param && !/^[^.]+(\.[^.]+)+$/.test(f.tool))
      return invalid('按 工具名.参数名 填写，如 submit.date。')
    if (!llm && count && (!f.tool || !/^\d+$/.test(f.expected)))
      return invalid('请填写工具名称和非负整数次数。')
    if (!llm && f.op !== '非空' && !f.expected) return invalid('请填写预期值。')
    const next = genRule(
      f.name,
      +f.kind,
      +f.mode,
      llm ? f.rubric : f.op === '非空' ? '' : count ? +f.expected : f.expected,
      llm ? '包含' : f.op,
      !llm && (count || param) ? f.tool : '',
      t.id,
    )
    next.on = !!f.on
    if (t.original && t.kind === next.kind && t.op === next.op) {
      next.evidence = t.evidence
      next.original = true
    }
    if (llm && f.judge !== '默认裁判') next.judge = f.judge
    for (const k of ['evidence', 'yesExample', 'noExample']) {
      if (f[k]) next[k] = f[k]
      else delete next[k]
    }
    if (!next.evidence && llm) return invalid('请填写取证位置，例如回复原文或工具参数。')
    if (!next.evidence) next.evidence = evidence4(next)
    return next
  }
  function itemEdit(k) {
    readEditor()
    const c = editing.c,
      t = c.rules[k] || genRule('', 0, 0, '')
    modal(
      k === 'new' ? '新增独立判分项' : '修改判分项',
      field('检查项名称', 'name', t.name) +
        two(
          select(
            '失败影响',
            'mode',
            modes.map((t, i) => [i, t]),
            t.mode,
          ),
          select(
            '裁判类型',
            'kind',
            methods4.map((t, i) => [i, t]),
            t.kind,
          ),
        ) +
        field('判分标准 · 每项只检查一件事', 'rubric', t.kind ? t.value : '', 3, '') +
        select(
          '判断条件',
          'op',
          [
            '调用次数',
            '参数等于',
            '非空',
            '包含',
            '不包含',
            '等于',
            ...(t.op === '历史判据' ? ['历史判据'] : []),
          ],
          t.op,
        ) +
        field('工具名称或路径 · submit.date', 'tool', t.tool, 0, '') +
        field('预期值', 'expected', t.kind ? '' : t.value, 0, '') +
        ruleMeta(t) +
        ck('on', t.on, 'yes', '启用此判分项') +
        '<details><summary>高级设置 · 裁判标识</summary>' +
        field('裁判标识', 'judge', t.judge || '默认裁判', 0, '') +
        '</details>' +
        note(
          '参数等于、文本和调用次数在本机核验。混合、模型与逐题判定需有相符的离线判分。证据或标准改变时，原有判分不自动沿用。',
        ) +
        btn('editor', '返回用例', 'plain', 'back'),
      (f) => {
        const next = ruleFromForm4(t, f, fail)
        if (!next) return
        if (k === 'new') c.rules.push(next)
        else c.rules[k] = next
        editor()
      },
      '保存此项',
    )
    const f = dialog.querySelector('form'),
      toggle = () => {
        const llm = f.elements.kind.value !== '0',
          op = f.elements.op.value
        for (const [name, off] of Object.entries({
          op: llm,
          tool: llm || !['调用次数', '参数等于'].includes(op),
          expected: llm || op === '非空',
          rubric: !llm,
          judge: !llm,
        }))
          (name === 'judge'
            ? f.elements[name].closest('details')
            : f.elements[name].closest('label')
          ).hidden = off
      }
    f.onchange = toggle
    toggle()
  }
  function differences(a, b) {
    const items = []
    if (a?.title !== b.title) items.push(['用例', e(a?.title || '—'), e(b.title)])
    if (a?.input !== b.input) items.push(['输入', e(a?.input || '—'), e(b.input)])
    for (const [k, label] of [
      ['basis', '需求依据'],
      ['pre', '前置条件'],
      ['expected', '预期行为'],
      ['category', '题型'],
      ['dimension', '评测对象'],
    ])
      if (a?.[k] !== b[k]) items.push([label, e(a?.[k] || '随原题'), e(b[k] || '—')])
    if (!eq(a?.sets, b.sets)) items.push(['所属集', chips(a?.sets || []) || '—', chips(b.sets)])
    for (const id of uniq([...(a?.rules || []), ...b.rules].map((t) => t.id))) {
      const x = by(a?.rules || [], id),
        y = by(b.rules, id)
      if (!eq(x, y))
        items.push([x ? (y ? '修改' : '移除') : '新增', x ? ruleSummary4(x) : '—', y ? ruleSummary4(y) : '—'])
    }
    return items
  }
  function commitCase4({ c, prior, v, from, source, reason }) {
    const list = copy(v.cases)
    if (prior) Object.assign(by(list, c.id), c)
    else {
      c.id = caseID()
      list.push(c)
    }
    const next = publish(v.flow, list, reason, { from })
    p.queue.push({ id: c.id, v: next.n, from, source, reason })
    for (const [key, t] of Object.entries(p.tickets))
      if (key.split('|')[2] === c.id && t.status === '已关闭') {
        t.status = '待复测'
        t.proof = ''
        t.log.push(stamp() + '　标准变更，重新核验')
      }
    return next
  }
  function confirmEdit() {
    const { c, prior, v, from, source, reason } = editing
    modal(
      '确认发布 ' + ver(nextN()),
      note(
        '同步至 ' +
          c.sets.map((i) => sets[i]).join('、') +
          '。修改会产生新版本并加入复测队列，旧报告与原判保留。',
      ) +
        table(['变化', ver(v.n), ver(nextN())], differences(prior, c)) +
        text(reason) +
        btn('editor', '返回修改', 'plain', 'back'),
      () => {
        const next = commitCase4(editing)
        close()
        render()
        modal(
          '已同步至 ' + ver(next.n),
          note(e(c.id + ' · ' + c.title) + ' 已加入复测队列。', 'ok', 'tick') +
            row(
              btn('go:change', '复测队列', 'soft', 'change'),
              btn('dbv:' + next.n, '查看新版本', '', 'db'),
              btn('target:' + c.id, '立即复测', 'primary', 'run', !!job),
            ),
        )
      },
      '确认同步并加入复测',
      true,
    )
  }
  function versions(n) {
    const v = getV(n || u.v),
      prev = getV(v.n - 1),
      diff = v.cases.flatMap((c) => differences(prev && lookup(prev, c.id), c).map((r) => [c.id, ...r]))
    modal(
      '版本变更 · ' + ver(v.n),
      strong(v.title) +
        text(v.date) +
        table(['用例', '变化', '上一版', '本版'], diff) +
        row(
          v.snapshot ? btn('snapshot:' + v.n, '查看设计记录', '', 'history') : '',
          v.from ? btn('toReport:' + v.from, '回到原报告', '', 'report') : '',
        ),
      null,
      '',
      true,
    )
  }
  const followup = (x) =>
    done()
      .filter(
        (r) =>
          r.kind !== '试跑' &&
          r.v >= x.v &&
          r.ids.includes(x.id) &&
          eq(lookup(versionOf(r), x.id).rules, lookup(getV(x.v), x.id).rules) &&
          sameInput4(lookup(versionOf(r), x.id), lookup(getV(x.v), x.id)),
      )
      .at(-1)
  const needsRun = (x) => {
    const r = followup(x)
    return !r || !!r.replay || allRecords(r).some((q) => q.id === x.id && q.state !== '通过')
  }
  function queueTable(q) {
    return table(
      ['变更', '用例', '来源', '复测证据'],
      q.map((x) => {
        const r = followup(x)
        return [
          btn('versions:' + x.v, ver(x.v), 'link') + text(x.reason),
          btn('rules:' + x.id + ':' + x.v, x.id, 'link'),
          x.from ? btn('toReport:' + x.from, '#' + x.from + ' · ' + (x.source || x.id), 'link') : '评测集库',
          r
            ? btn(
                'batch:' + r.id,
                '#' +
                  r.id +
                  (r.replay ? ' 回放 · ' : ' ') +
                  (allRecords(r)
                    .filter((q) => q.id === x.id)
                    .every((q) => q.state === '通过')
                    ? '全过'
                    : '需复核'),
                'soft',
              ) + (needsRun(x) ? btn('target:' + x.id + ':' + x.v, '再复测', 'link') : '')
            : btn('target:' + x.id + ':' + x.v, '待复测', 'soft', 'run', !!job),
        ]
      }),
    )
  }
  function changes() {
    return (
      head(
        '变更与复测',
        row(
          tag(p.queue.filter(needsRun).length + ' 条待复测', 'orange'),
          btn('replayPair', '双版本复测', 'primary', 'change', !!job || !p.queue.some(needsRun)),
        ),
      ) +
      (p.queue.length
        ? queueTable(p.queue.slice().reverse())
        : note('从报告或评测集库修改标准后，会在这里记录待复测用例。')) +
      box(
        '版本记录',
        table(
          ['版本', '说明', '时间', ''],
          [...p.versions]
            .reverse()
            .map((v) => [ver(v.n), e(v.title), e(v.date), btn('versions:' + v.n, '查看变化', 'link')]),
        ),
      )
    )
  }

  const issues = (r) =>
    allRecords(r).filter((q) => q.state !== '通过' || disputed(q) || r.reviews[q.key]?.flag)
  function patterns(r) {
    const groups = new Map()
    for (const q of issues(r)) {
      const rule =
        q.checks.find((t) => q.votes[t.id] === -1) ||
        q.checks.find((t) => t.mode === 1 && t.pass === false) ||
        q.checks.find((t) => t.mode !== 2 && t.pass === false)
      const key = disputed(q)
        ? '裁判异议 · ' + rule.name
        : q.state === '待核'
          ? '缺少答卷或裁判证据'
          : r.reviews[q.key]?.flag
            ? r.reviews[q.key].label
            : rule?.kind
              ? rule.reason
              : rule?.name || '需复核'
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(q)
    }
    if (!groups.size) return ''
    return box(
      '问题归类',
      table(
        ['问题', '受影响用例', '出现次数', '建议操作'],
        [...groups]
          .sort((a, b) => b[1].length - a[1].length)
          .map(([name, items]) => {
            const q = items[0]
            return [
              e(name),
              uniq(items.map((x) => x.id)).join('、'),
              items.length,
              row(
                btn(linkRecord(r, q), '查看依据', 'link'),
                btn('extend:' + r.id + ':' + q.key, '补回归题', 'soft'),
              ),
            ]
          }),
      ),
    )
  }
  function issueTable(r) {
    const list = issues(r)
    if (!list.length) return note('本批尚未发现失败、缺失或裁判异议。', 'ok', 'tick')
    return table(
      ['用例 / 轮次', 'Agent', '问题与依据', '跟进'],
      list.map((q) => [
        btn(linkRecord(r, q), q.id + ' · 第 ' + (q.j + 1) + ' 轮', 'link'),
        e(by(r.agents, q.aid).name),
        row(
          pill(q.state),
          disputed(q) ? tag('裁判异议', 'orange') : '',
          r.reviews[q.key] ? tag(e(r.reviews[q.key].label)) : '',
        ) + text(r.reviews[q.key]?.note || q.reason || '请复核模型判分'),
        row(
          btn('edit:' + q.id + ':' + r.id, '改标准', 'soft'),
          btn('extend:' + r.id + ':' + q.key, '补题', 'plain'),
        ),
      ]),
    )
  }
  function audit(r, key) {
    const q = r.records[key],
      c = lookup(versionOf(r), q.id),
      prev = r.reviews[key]
    modal(
      '复核 ' + q.id + ' · 第 ' + (q.j + 1) + ' 轮',
      strong(by(r.agents, q.aid).name) +
        note(e(c.input)) +
        (q.raw?.origin ? transcript(q.raw.output) : e(q.raw?.output || '无答卷')) +
        table(
          ['判分项', '原判', '依据'],
          q.checks.map((t) => [
            e(t.name),
            pill(t.pass === null ? '待核' : t.pass ? '通过' : '失败'),
            e(t.reason),
          ]),
        ) +
        select('人工结论', 'label', ['认可原判', '漏判', '误扣分', '证据不足', '标准需调整'], prev?.label) +
        field('复核说明', 'note', prev?.note, 3, 'placeholder="记录依据，保留原始成绩"'),
      (f) => {
        if (f.label !== '认可原判' && !f.note) return fail('请补充复核依据。')
        r.reviews[key] = { ...f, flag: f.label !== '认可原判' }
        close()
        render()
        toast('已保存人工复核')
      },
      '保存复核',
      true,
    )
  }
  function review() {
    const r = getRun()?.status === '已完成' ? getRun() : done().at(-1)
    if (!r) return batchEmptyRun()
    const qs = allRecords(r).filter((q) => r.sample.includes(q.id)),
      counts = {}
    for (const x of issues(r)) {
      const key = disputed(x)
        ? '裁判异议'
        : x.state === '待核'
          ? '待核'
          : x.state === '通过'
            ? '人工异议'
            : '失败'
      counts[key] = (counts[key] || 0) + 1
    }
    return (
      head('人工抽查', runSelect(done(), r), '按用例随机抽样，覆盖选中用例的全部 Agent 与轮次。') +
      box(
        '抽样与复核',
        padbox(
          spread(
            row(
              sel(
                'rate',
                uniq([10, 20, 50, 100, r.rate])
                  .map((x) => [x, x ? x + '%' : '尚未抽样'])
                  .concat([['custom', '自定义比例']]),
                r.rate,
                '抽查比例',
              ),
              btn('resample:' + r.id, '重抽', '', 'history', !r.rate),
            ),
            text(
              r.sample.length +
                ' 题 · 已复核 ' +
                qs.filter((q) => r.reviews[q.key]).length +
                ' / ' +
                qs.length +
                ' 次作答',
            ),
          ),
        ) +
          adaptive4(
            ['样本', 'Agent', '原判', '人工复核'],
            qs.map((q) => [
              btn(linkRecord(r, q), q.id + ' · 第 ' + (q.j + 1) + ' 轮', 'link'),
              e(by(r.agents, q.aid).name),
              pill(q.state),
              btn('audit:' + r.id + ':' + q.key, e(r.reviews[q.key]?.label || '待复核'), 'soft', 'review'),
            ]),
          ),
      ) +
      box(
        '全量问题',
        padbox(
          spread(
            text('抽样只影响人工复核范围。全部用例的失败、复盘和争议都纳入问题台账。'),
            btn('go:cases', '查看全部问题', 'soft', 'cases'),
          ),
        ),
      )
    )
  }
  const batchEmptyRun = () =>
    nothing('暂无完整记录', '完成一次评测后查看此页面。', btn('go:run', '执行评测', 'primary', 'run'))
  function delta(m, b) {
    if (!b?.k || !m.k) return '—'
    const a = 100 * (m.n / m.k - b.n / b.k)
    return tag((a > 0 ? '+' : '') + a.toFixed(1) + ' 个百分点', a > 0 ? 'green' : a < 0 ? 'red' : '')
  }
  function book() {
    return (
      head(
        '经验库',
        btn('lesson', '记录经验', 'primary', 'plus'),
        '只沉淀通用问题与检查方式，复用前由项目成员确认。',
      ) +
      table(
        ['问题模式', '检查方式', ''],
        db.lessons.map(([name, rule], i) => [
          strong(name),
          e(rule),
          btn('reuse:' + i, '加入场景草稿', 'soft', 'plus', !!d && d.step !== 0 && d.step !== 4),
        ]),
      ) +
      (d && d.step > 0 && d.step < 4 ? note('当前草稿已确认场景。返回第一步即可添加。') : '')
    )
  }
  function lesson(r, key) {
    const q = r?.records[key],
      c = q && lookup(versionOf(r), q.id)
    modal(
      '沉淀经验',
      note('请去除项目私有信息。经验会在本机不同项目之间共享。') +
        field('问题模式', 'name', c?.title) +
        field('检查方法', 'rule', q?.checks.find((t) => t.pass === false)?.reason, 3),
      (f) => {
        db.lessons.unshift([f.name, f.rule])
        u.asset = 'risks'
        go('book')
      },
    )
  }
  function projects() {
    modal(
      '项目空间',
      db.projects
        .map((pr, i) =>
          btn(
            'project:' + i,
            e(pr.name) + (i === db.idx ? tag('当前项目', 'green') : text(pr.versions.length + ' 个版本')),
            'item',
          ),
        )
        .join('') +
        btn('newproject', '创建项目', 'dashed', 'plus') +
        text('需求、Agent、用例和评测记录按项目隔离。'),
    )
  }
  function outputFile(name, obj) {
    const val = JSON.stringify(obj, null, 2)
    if (inline) return modal('导出预览', field('可复制内容', 'data', val, 14, 'readonly'), null, '', true)
    const a = document.createElement('a')
    a.download = name + '.json'
    a.href = URL.createObjectURL(new Blob([val], { type: 'application/json' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1500)
  }
  function click(cmd, el) {
    const [op, x, y, z] = cmd.split(':'),
      n = +x,
      r = getRun(),
      v = getV(u.v),
      rr = getRun(n)
    if (v3Actions[op] && Object.hasOwn(v3Actions, op)) return v3Actions[op](x, y, z, el)
    switch (op) {
      case 'close':
        if (dialogHistory.length) backDialog()
        else close()
        break
      case 'go':
        if (['review', 'report', 'calibrate', 'cases'].includes(x) && r?.status !== '已完成' && done().length)
          u.run = done().at(-1).id
        u.omit = []
        go(x)
        break
      case 'projects':
        projects()
        break
      case 'newproject':
        if (job) return modal('评测尚未结束', btn('follow', '查看运行状态'))
        modal(
          '创建独立项目',
          field('项目名称', 'name'),
          (f) => {
            if (db.projects.some((x) => x.name === f.name)) return fail('项目名称重复')
            db.projects.push(newProject(f.name))
            click('project:' + (db.projects.length - 1))
          },
          '创建项目',
        )
        break
      case 'project':
        if (job) return modal('评测尚未结束', btn('follow', '查看运行状态'))
        db.idx = n
        init()
        close()
        if (!p.runs.length) u.page = 'design'
        render(true)
        break
      case 'reset':
        modal(
          '重置 V4 全部本地操作',
          note('所有项目的本地新增内容、校准记录与复核将被清空，恢复内置演示。', 'warn', 'warning'),
          () => {
            if (job) clearInterval(job.timer)
            job = null
            db = seed()
            init()
            go('run')
          },
          '确认重置',
        )
        break
      case 'guide':
        modal(
          '体验指南',
          note(
            '所有接入均为离线预览。' +
              (persist ? '数据只保存在本机浏览器。' : '本页的操作仅在本次预览有效。'),
          ) +
            btn('go:run', '同题对照 · 点击回答查看依据与评价', 'item', 'run') +
            btn('go:graph', '业务全流程 · 找到未覆盖节点并补题', 'item', 'graph') +
            btn('go:rules', '独立规则 · 分别配置两类裁判', 'item', 'rules') +
            btn('go:design', '从 PRD 逐步设计并入集', 'item', 'design') +
            btn('go:report', '报告与标准回写', 'item', 'report'),
        )
        break
      case 'agent':
        agentEdit(x)
        break
      case 'format':
        modal(
          '离线答卷格式',
          note(
            '按用例编号、轮次、输入原文和前置条件 pre 匹配。calls 是有序工具名称。可填 steps 数组，每步记录 tool、seen、args、result、state。若两者都有，顺序必须一致。顶层 judge 填实际裁判版本，ms 是毫秒，cost 是同币种成本。grades 按检查项 ID 提供 rubric、evidence、judge、pass 和 reason，混合及逐题记录另填 kind（2 或 3）。缺失记录保留待核。',
          ) + field('示例 JSON', 'data', JSON.stringify(exampleAnswer, null, 2), 14, 'readonly'),
        )
        break
      case 'setup':
        setup(n)
        break
      case 'target':
        setup(+y || latest().n, [x])
        break
      case 'follow':
        u.run = job.r.id
        go('run')
        break
      case 'batch':
        if (u.run !== n) u.focus = rr.agents.at(-1).id
        u.run = n
        go('run')
        break
      case 'toReport':
        if (u.run !== n) u.focus = rr.agents.at(-1).id
        u.run = n
        go('report')
        break
      case 'pause':
        r.status = r.status === '运行中' ? '已暂停' : '运行中'
        render()
        break
      case 'stop':
        if (job && job.r === r) {
          clearInterval(job.timer)
          job = null
          r.status = '已停止'
          render()
        }
        break
      case 'history':
        modal(
          '历史记录',
          table(
            ['评测', '时间', 'Agent', '状态'],
            p.runs
              .slice()
              .reverse()
              .map((x) => [
                btn('batch:' + x.id, runLabel(x), 'link'),
                e(x.date),
                e(x.agents.map((a) => a.name).join('、')),
                pill(x.status),
              ]),
          ),
          null,
          '',
          true,
        )
        break
      case 'pg':
        u.at = n
        render(true)
        break
      case 'compare': {
        const previous = done()
          .filter((t) => t !== r)
          .reverse()
        modal(
          '跨批次同题对照',
          note('各选一个 Agent，按相同用例和轮次并排展示原始回答。') +
            select(
              '基线批次与 Agent',
              'left',
              previous.flatMap((t) => t.agents.map((a) => [t.id + '_' + a.id, runLabel(t) + ' · ' + a.name])),
            ) +
            select(
              '本次 #' + r.id + ' 的 Agent',
              'right',
              r.agents.map((a) => [a.id, a.name]),
              target(r).id,
            ),
          (f) => {
            const [run, agent] = f.left.split('_')
            u.base = f.left
            u.baseRun = r.id
            u.compareId = +run
            u.compareA = agent
            u.focus = f.right
            u.at = 0
            u.diff = '全部变化'
            u.filter = filters[0]
            close()
            render()
          },
          '并排对照',
        )
        break
      }
      case 'clearCompare':
        u.at = 0
        u.base = null
        u.compareId = null
        u.compareA = null
        u.diff = '全部变化'
        render()
        break
      case 'cols':
        modal(
          '显示设置',
          ck('compact', u.compact, 1, '紧凑行高') +
            ck('times', u.showTimes, 1, '显示耗时') +
            ck('input', u.showInput, 1, '显示用户输入') +
            text('判分变化筛选按前两列比较，判分不同会检查所有列。'),
          (f) => {
            u.compact = !!f.compact
            u.showTimes = !!f.times
            u.showInput = !!f.input
            close()
            render()
          },
          '应用',
        )
        break
      case 'config':
        showConfig(rr, by(rr.agents, y))
        break
      case 'logs':
        logs()
        break
      case 'export':
        outputFile('执行记录-' + r.id, r)
        break
      case 'exportdb':
        outputFile('评测集-' + ver(v.n), v)
        break
      case 'print':
        if (inline) modal('报告预览', $('.content').innerHTML, null, '', true)
        else window.print()
        break
      case 'detail':
        detail(rr, y)
        break
      case 'vote': {
        delete dialog.firstElementChild.dataset.remember
        const { r, q } = focusRecord
        if (+y) q.votes[x] = +y
        else delete q.votes[x]
        const pos = dialog.scrollTop
        render()
        detail(r, q.key)
        dialog.scrollTop = pos
        break
      }
      case 'audit':
        audit(rr, y)
        break
      case 'lesson':
        lesson(x ? rr : null, y)
        break
      case 'reuse': {
        const [name, src] = db.lessons[n]
        if (!d || d.step === 4) p.d = d = { title: '经验复用', step: 0, cases: [], flow: [], log: [] }
        if (d.flow.some((s) => s.name === name)) return toast('已在设计中')
        d.flow.push(flowData(name, src))
        go('design')
        break
      }
      case 'resample':
        sample(rr)
        render()
        break
      case 'prd':
        prd()
        break
      case 'scene':
        editScene(x)
        break
      case 'snapshot':
        snapshot(x ? getV(n).snapshot : d)
        break
      case 'node':
        nodeInfo(x)
        break
      case 'recover':
        u.omit = []
        render()
        break
      case 'flow':
        flowEdit(x)
        break
      case 'addPath':
        $('#pathList').insertAdjacentHTML('beforeend', pathField(null, all('.pathEdit').length + 1))
        all('.pathEdit').at(-1).scrollIntoView({ block: 'nearest' })
        break
      case 'removePath':
        el.closest('.pathEdit').remove()
        break
      case 'back':
        if (d.step === 4 || n >= d.step) break
        modal(
          '返回' + steps[n],
          note('下游确认会重置。返回流程或场景时需要重新拆解用例，已发布版本不受影响。', 'warn', 'history'),
          () => {
            d.step = n
            if (n < 2) {
              d.cases = []
              d.flow.forEach((s) => (s.ok = false))
            } else d.cases.forEach((c) => (c.sets = null))
            d.log.push('返回' + steps[n])
            close()
            render(true)
          },
          '确认返回',
        )
        break
      case 'next':
        next()
        break
      case 'yes':
      case 'skip': {
        const c = lookup(d, x)
        c.sets = op === 'yes' ? [c.proposed] : []
        render()
        break
      }
      case 'assign':
        assign(x)
        break
      case 'bulk':
        bulk()
        break
      case 'set':
        u.set = n
        u.category = '全部'
        render()
        break
      case 'pickRule':
        u.ruleCase = x
        render()
        break
      case 'versions':
        versions(n)
        break
      case 'dbv':
        go('db')
        u.v = n
        render()
        break
      case 'rules':
        caseDetail(x, +y)
        break
      case 'addcase':
        beginEdit({ bid: x, draft: u.page === 'design', newOne: true })
        break
      case 'draft':
        beginEdit({ id: x, draft: true })
        break
      case 'extend':
        beginEdit({ newOne: true, from: n, source: rr.records[y].id })
        break
      case 'edit':
        beginEdit({ id: x, from: +y || undefined })
        break
      case 'item':
        itemEdit(x)
        break
      case 'drop':
        readEditor()
        editing.c.rules.splice(n, 1)
        editor()
        break
      case 'editor':
        editor()
        break
    }
  }
  root.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-a]')
    if (el && !el.disabled) click(el.dataset.a, el)
  })
  root.addEventListener('change', (ev) => {
    const el = ev.target
    if (!el.dataset.change) return
    const [op, x, y] = el.dataset.change.split(':'),
      val = el.value,
      r = getRun(),
      n = +val
    if (onChoice(op, val, el)) return
    if (op === 'scene') by(d.flow, x).on = el.checked
    if (op === 'version') {
      u.pub4 = null
      u.focusPath = ''
      u.v = n
      u.omit = []
      u.ruleCase = null
    }
    if (op === 'agent') {
      u.agentIds = el.checked ? uniq([...u.agentIds, x]) : u.agentIds.filter((t) => t !== x)
    }
    if (op === 'include') {
      if (u.page === 'design') lookup(d, x).active = el.checked
      else u.omit = el.checked ? (u.omit || []).filter((i) => i !== x) : [...(u.omit || []), x]
      render()
      if (y) nodeInfo(y)
      return
    }
    if (op === 'run') {
      u.reportFilter = 'all'
      u.run = n
      u.baseRun = n
      u.compareA = null
      u.query = ''
      u.focus = getRun().agents.at(-1)?.id
      u.pool = 'open'
      u.round = -1
      u.base = null
      u.compareId = null
      u.diff = '全部变化'
      u.filter = filters[0]
    }
    if (['filter', 'diff', 'focus', 'base'].includes(op)) u[op] = val
    if (op === 'focus') {
      u.base = null
      u.compareId = null
      u.compareA = null
    }
    if (op === 'base') {
      u.baseRun = u.run
      u.compareId = null
      u.compareA = null
    }
    if (['filter', 'diff', 'round', 'run'].includes(op)) u.at = 0
    if (op === 'round') u.round = n
    if (op === 'errOnly') {
      u.errOnly = el.checked
      return logs()
    }
    if (op === 'rate') {
      if (val === 'custom') {
        el.value = r.rate
        return modal(
          '自定义抽查比例',
          field('比例（%）', 'n', r.rate, 0, 'type="number" required min="0" max="100"'),
          (f) => {
            r.rate = +f.n
            sample(r)
            close()
            render()
          },
          '确认抽样',
        )
      }
      r.rate = n
      sample(r)
    }
    render()
  })
  root.addEventListener('input', (ev) => {
    if (ev.target.id === 'search' && !ev.isComposing) {
      const pos = ev.target.selectionStart
      u.query = ev.target.value
      u.at = 0
      render()
      $('#search').focus()
      $('#search').setSelectionRange(pos, pos)
    }
  })
  // @feature-modules
  init()
  render()
})()
