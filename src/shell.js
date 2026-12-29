// Project navigation. Pages under a section share the selected project, run and agent.
Object.assign(menu, {
  cases: '问题与改进',
  indexRules: '检查项库',
  flask: '配置对照',
  archive: '批次记录',
  design: '评测设计',
  graph: '业务流程图',
  calibrate: '裁判校准',
})
const areas4 = {
  design: { graph: '业务流程图', cover: '覆盖分析', design: '设计草稿' },
  rules: { rules: '检查项库', perCase: '逐题标准', calibrate: '裁判校准' },
  run: { run: '答卷对照', flask: '配置对照', review: '人工抽查', archive: '批次记录' },
  cases: { cases: '问题台账', change: '变更与复测' },
  report: { report: '评测报告', gate: '上线门禁', online: '在线观测' },
}
const parent4 = (k) => Object.keys(areas4).find((x) => areas4[x][k]) || k
const sections4 = [
  ['项目', ['home', 'agents']],
  ['准备评测', ['design', 'db', 'rules']],
  ['执行与分析', ['run', 'cases', 'report']],
]
const brand4 =
  '<svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="var(--plot)"/><path d="M8 11h20M8 18h13M8 25h8" stroke="#fff" stroke-width="3.1" stroke-linecap="round"/><path d="m21 24 3 3 5-7" stroke="#fff" fill="none" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
function sidebar4(k) {
  const active = parent4(u.page) === k
  const route = k === 'design' && latest() && (!d || [0, 4].includes(d.step)) ? 'graph' : k
  const n =
    k === 'cases' && completed()
      ? caseGroups(completed(), target(completed())).filter((t) => !resolved(t)).length
      : 0
  return (
    '<button type="button" class="nav ' +
    (active ? 'on' : '') +
    '" ' +
    (active ? 'aria-current="page"' : '') +
    ' title="' +
    menu[k] +
    '" data-a="go:' +
    route +
    '">' +
    ic(k, 18) +
    '<span>' +
    menu[k] +
    '</span>' +
    (n ? tag(n, 'orange') : '') +
    '</button>'
  )
}
function shell() {
  const views = {
    home: home4,
    agents,
    design,
    graph: graph4,
    db: library,
    rules: rules4,
    perCase: library,
    run,
    review,
    report: report4,
    change: changes,
    book: assets3,
    gate,
    online: online4,
    calibrate,
    flask: experiments,
    cases: ledger,
    cover: coverage,
    archive: archive4,
  }
  const group = parent4(u.page),
    tabs = areas4[group]
  const routes = tabs
    ? '<div class="subnav4">' +
      Object.entries(tabs)
        .map(([k, name]) =>
          btn(
            'go:' + k,
            name +
              (k === 'change' && p.queue.some(needsRun)
                ? ' ' + tag(p.queue.filter(needsRun).length, 'orange')
                : ''),
            u.page === k ? 'tabOn4' : '',
          ),
        )
        .join('') +
      '</div>'
    : ''
  const brand = '<div class="logo">' + brand4 + '<span>Eval Studio</span><small>V4</small></div>'
  const pick =
    '<button class="project" data-a="projects" title="选择或创建项目"><b>' +
    ic('bag', 16) +
    '</b><span>' +
    e(p.name) +
    '</span>' +
    ic('down', 15) +
    '</button>'
  const side =
    '<aside>' +
    brand +
    pick +
    btn('menu4', '菜单', 'mobile4 plain', 'list') +
    '<nav>' +
    sections4
      .map(([s, items]) => '<small class="nav-head">' + s + '</small>' + items.map(sidebar4).join(''))
      .join('') +
    '<div class="global4">' +
    sidebar4('book') +
    '</div></nav><div class="aside-end">' +
    btn('guide3', '<span>使用指南</span>', 'plain', 'help') +
    '<small>4.0</small></div></aside>'
  const top =
    '<div class="top">' +
    row(
      ib('collapse', 'foldnav', '收起或展开导航'),
      btn('projects', e(p.name), 'plain'),
      ic('right', 14),
      strong(menu[group]),
    ) +
    row(
      job ? btn('follow', '查看进度', 'soft', 'run') : '',
      btn('guide3', '<i class="dot3"></i>' + (persist ? '仅本地保存' : '临时会话'), 'local3'),
    ) +
    '</div>'
  return (
    '<div class="shell ' +
    (db.slim ? 'slim' : '') +
    '">' +
    side +
    '<main>' +
    top +
    '<div class="content page-' +
    u.page +
    '">' +
    routes +
    views[u.page]() +
    '</div></main></div>'
  )
}
function archive4() {
  return (
    head('批次记录', row(newExpBtn())) +
    (p.runs.length ? box('全部批次 · ' + p.runs.length, runTable([...p.runs].reverse())) : batchEmptyRun())
  )
}
const originLabel4 = (r, a) =>
  r.source
    ? '历史存档'
    : a.type === 5
      ? '离线回放'
      : a.type === 4
        ? '导入答卷'
        : a.type === 0
          ? '本地演示'
          : '接口未连接'
function gateExplain4(r, a, g) {
  if (g.reviewOnly) return g.summary
  const missed = versionOf(r).cases.filter((c) => c.sets.includes(1) && !allPassed(r, a, c.id))
  const reason = missed.map((c) => {
    const f = forAgent(r, a).filter((q) => q.id === c.id && bad(q)).length
    return c.id + (f ? ' 失败 ' + f + ' 轮' : ' 缺少判分')
  })
  const veto = g.tests[0].status === 2 ? '否决项 ' + g.tests[0].desc : ''
  const other = g.tests
    .slice(2)
    .filter((t) => t.status === 2)
    .map((t) => t.desc.split('。')[0] + '。')
    .join('')
  const why =
    veto +
    (reason.length ? '必过集 ' + g.tests[1].msg + ' 全轮通过，' + reason.join('，') + '。' : '') +
    other
  return why || g.summary
}
function decision4(r, a, mode = 'home') {
  const g = judgeGate(r, a),
    wait = g.tests.filter((t) => t.status === 0).length
  const status = gateStatus4(g)
  const open = caseGroups(r, a).filter((t) => !resolved(t)).length
  return (
    '<section class="decision4 state' +
    (g.reviewOnly ? 'Review' : g.result) +
    '"><div class="seal4">' +
    ic('gate', 25) +
    '</div><div class="grow"><div class="row"><strong>' +
    status +
    '</strong>' +
    text(
      '按当前门禁预设 v' +
        p.controls.rev +
        (wait && !g.reviewOnly ? '  ·  ' + wait + ' 项门禁待核' : '') +
        (!g.cal.ok && !g.reviewOnly ? ' · 裁判待校准' : ''),
    ) +
    '</div><div>' +
    e(gateExplain4(r, a, g)) +
    '</div></div>' +
    row(
      jump('gate', r, '门禁明细'),
      mode === 'home'
        ? open
          ? btn('go:cases', '处理 ' + open + ' 个问题', 'primary', 'arrow')
          : btn('toReport:' + r.id, '查看报告', '', 'report')
        : '',
    ) +
    '</section>'
  )
}
function metricStrip4(r, a, prev) {
  const m = metrics(r, a),
    g = judgeGate(r, a),
    ids = r.ids.filter((id) => {
      const qs = forAgent(r, a).filter((q) => q.id === id)
      return qs.length === r.k && qs.every((q) => q.state !== '待核')
    })
  const once = ids.filter((id) => forAgent(r, a).some((q) => q.id === id && q.state === '通过')).length
  const always = ids.filter((id) => allPassed(r, a, id)).length
  const paired = prev && eligible(r) && matchReport4(r, a, { r: prev, a: target(prev) }).ids
  const comparable =
    paired && paired.length > 0 && paired.length === r.ids.length && paired.length === prev.ids.length
  const hint = paired ? (comparable ? ' · 较 #' + prev.id : ' · 与 #' + prev.id + ' 范围或标准不同') : ''
  const cards = [
    [
      '作答通过率',
      m.rate,
      m.n + ' / ' + m.k + ' 次通过' + (m.pending ? ' · ' + m.pending + ' 待核' : '') + hint,
      'goal',
    ],
    ['至少一轮通过', m.once, once + ' / ' + m.total + ' 题 · Pass@' + r.k, 'signal'],
    ['全部轮次通过', m.every, always + ' / ' + m.total + ' 题 · Pass^' + r.k, 'trend'],
    ['门禁通过率', g.rate.rate, g.rate.n + '/' + g.rate.k + ' 次 · 排除纯挑战题', 'gate'],
  ]
  return (
    '<div class="metrics4">' +
    cards
      .map(([name, value, desc, icon], i) =>
        btn(
          i === 3 ? 'openPage:gate:' + r.id : 'score4:' + r.id + ':' + i,
          spread('<span>' + name + '</span>', ic(icon, 17)) +
            row(
              '<strong>' + value + '</strong>',
              i === 0 && comparable ? delta(m, metrics(prev, target(prev))) : '',
            ) +
            text(desc),
          'stat4',
        ),
      )
      .join('') +
    '</div>'
  )
}
function home4() {
  const r = completed(),
    v = latest()
  const hasIssues = r && u.scope === 'project' && caseGroups(r, target(r)).some((t) => !resolved(t))
  const h = head(
    '项目概览',
    row(
      seg3(
        'scope',
        [
          ['project', '当前项目'],
          ['all', '全部项目'],
        ],
        u.scope,
      ),
      v
        ? hasIssues
          ? btn('newExperiment', '新建评测', '', 'plus', !!job)
          : newExpBtn()
        : btn('go:design', '开始设计', 'primary', 'plus'),
    ),
  )
  if (u.scope === 'all') return h + allProjects()
  if (!r)
    return (
      h +
      nothing(
        '开始第一次评测',
        '先从需求确认业务流程，再准备判分规则和对照对象。',
        row(btn('go:design', '评测设计', '', 'design'), btn('go:agents', '配置 Agent', '', 'agents')),
      )
    )
  const a = target(r),
    prev = baseline(r),
    items = caseGroups(r, a).filter((t) => !resolved(t)),
    pending = p.queue.filter(needsRun)
  const meta = spread(
    row(
      sel(
        'homeRun',
        done()
          .slice()
          .reverse()
          .map((t) => [t.id, runLabel(t)]),
        r.id,
        '切换概览批次',
      ),
      r.agents.length > 1 ? agentSel(r) : '',
      tag(originLabel4(r, a), 'blue'),
      text(r.ids.length + ' 题 × ' + r.k + ' 轮　' + r.date),
    ),
    row(
      btn('go:archive', '批次记录', 'plain', 'history'),
      btn('toReport:' + r.id, '查看报告', 'plain', 'report'),
    ),
  )
  const focus = box(
    '待处理问题 ' + tag(items.length),
    items.length
      ? '<div class="focus4">' +
          items
            .slice(0, 3)
            .map((t) =>
              btn(
                bad(t.q) ? traceLink(t.r, t.q) : ticketLink(t),
                '<div>' +
                  row(
                    '<b>' + e(t.c.id) + '</b>',
                    strong(t.c.title),
                    tag(t.type, bad(t.q) ? 'red' : 'orange'),
                    bad(t.q) ? text('查看轨迹') : '',
                  ) +
                  text(brief4(t)) +
                  '</div>' +
                  ic('right', 17),
                'focusItem4',
              ),
            )
            .join('') +
          '</div>'
      : padbox(text('当前没有待处理的问题。')),
    jump('cases', r, '查看全部'),
  )
  const paths = v ? enabled(v).flatMap((s) => flowRows(s, v)) : []
  const next = box(
    '当前评测库　' + tag(ver(v.n), 'blue'),
    '<div class="actions4">' +
      [
        ['graph', '查看业务流程', paths.filter((t) => !t.cs.length).length + ' 条路径待补题', 'graph'],
        [
          'rules',
          '核对评测规则',
          v.cases.length + ' 题 · ' + sum(v.cases.map((c) => c.rules.length)) + ' 项检查',
          'rules',
        ],
        ['change', '跟进复测', pending.length + ' 项变更待复测', 'change'],
      ]
        .map(([url, title, desc, icon]) =>
          btn(
            'go:' + url,
            ic(icon, 19) + '<div>' + strong(title) + text(desc) + '</div>' + ic('right', 16),
            'action4',
          ),
        )
        .join('') +
      '</div>',
    row(
      btn('openSuites4:' + r.id, '#' + r.id + ' 四集验收', 'plain'),
      btn('go:db', '评测集库', 'link', 'db'),
    ),
  )
  return (
    h +
    meta +
    decision4(r, a) +
    metricStrip4(r, a, prev) +
    '<div class="homePair4">' +
    chart3(r) +
    focus +
    '</div>' +
    next
  )
}
function backDialog() {
  const h = dialogHistory.pop()
  if (!h) return close()
  dialog.className = h.cls
  dialog.replaceChildren(h.node)
  dialog.scrollTop = h.scroll
}
function retainDialog() {
  if (dialog.firstElementChild) dialog.firstElementChild.dataset.remember = '1'
}
dialog.addEventListener('cancel', (ev) => {
  ev.preventDefault()
  backDialog()
})
const choice4 = (op, val, el) => {
  if (op === 'patrol4') {
    u.patrol4 = +val
    render()
    return true
  }
  if (['reportFilter', 'ruleFilter', 'judgeFilter', 'laneDraft', 'ruleOrder'].includes(op)) {
    u[op] = val
    render()
    return true
  }
  return false
}
Object.assign(v3Actions, {
  backDialog,
  guide3: () =>
    modal(
      'Eval Studio · V4 使用指南',
      note(
        '离线原型。内置电商售后数据为虚构示例，可自行导入脱敏答卷。未连接模型、后端或线上业务。操作只保存在当前浏览器。',
      ) +
        [
          ['design', '导入需求并确认场景'],
          ['graph', '核对分支与覆盖缺口'],
          ['rules', '检查规则与判分证据'],
          ['run', '对照 Agent 并检查答卷'],
          ['cases', '归因、修订与复测'],
          ['report', '查看报告与门禁'],
        ]
          .map(([k, x]) => btn('go:' + k, x, 'item', k))
          .join('') +
        row(
          btn('projects', '项目空间', 'soft', 'bag'),
          btn('reset', '重置 V4 本地操作', 'dangerlink', 'history'),
        ),
    ),
})
Object.assign(v3Actions, {
  menu4: () =>
    modal(
      '切换页面',
      sections4.map(([s, items]) => h4(s) + row(...items.map(sidebar4))).join('') +
        row(sidebar4('book'), btn('guide3', '使用指南', 'plain', 'help')),
    ),
})
function pinNav4() {
  const nav = $('aside nav'),
    item = $('aside .nav.on')
  if (!nav || !item || innerWidth > 960) return
  nav.scrollLeft = Math.max(0, item.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + item.offsetWidth / 2)
}
function chooseBase4(form, ids) {
  const picker = form.elements.baseAgent,
    opts = Array.from(picker.options)
  picker.closest('label').hidden = ids.length < 2
  for (const option of opts) {
    option.hidden = option.disabled = !ids.includes(option.value)
  }
  if (!ids.includes(picker.value)) picker.value = ids[0] || ''
}

// Count complete cases separately from individual answers, and link each round.
function score4(runId, index) {
  const r = getRun(runId),
    a = target(r),
    m = metrics(r, a),
    kind = Number(index)
  const title = ['作答通过率', '至少一轮通过', '全部轮次通过'][kind]
  const list = idsOf(r)
    .map((c) => {
      const answers = Array.from({ length: r.k }, (_, j) => record(r, c, j, a))
      const valid = answers.filter((q) => q && q.state !== '待核')
      const n = valid.filter((q) => q.state === '通过').length
      const complete = valid.length === r.k
      const passed = kind === 1 ? n > 0 : n === r.k
      const status =
        kind === 0
          ? tag(
              n + ' / ' + valid.length + ' 次通过',
              n < valid.length ? 'red' : complete ? 'green' : 'orange',
            )
          : !complete
            ? tag('排除 · 待核', 'orange')
            : tag(passed ? '达到' : '未达到', passed ? 'green' : 'red')
      return {
        rank: !complete ? 1 : n < r.k ? 0 : 2,
        passed,
        complete,
        row: [
          strong(c.id + ' · ' + c.title),
          status,
          row(
            ...answers.map((q, j) =>
              q
                ? btn(
                    linkRecord(r, q),
                    '第 ' + (j + 1) + ' 轮 · ' + q.state,
                    bad(q) ? 'fail' : q.state === '待核' ? 'soft' : 'pass',
                  )
                : tag('未记录'),
            ),
          ),
        ],
      }
    })
    .sort((x, y) => x.rank - y.rank)
  const summary = kind
    ? list.filter((t) => t.complete && t.passed).length +
      ' / ' +
      m.total +
      ' 题 · 排除 ' +
      (list.length - m.total) +
      ' 道判分不全的用例'
    : m.n + ' / ' + m.k + ' 次通过 · 排除 ' + m.pending + ' 次待核'
  modal(
    title + ' · ' + [m.rate, m.once, m.every][kind],
    row(tag('#' + r.id, 'blue'), strong(a.name), text(summary)) +
      note(
        [
          '每次作答单独统计，只计算已有明确判分的轮次。',
          '每道题只需通过一轮。缺少任一轮判分时，整题暂不计入。',
          '同一道题每轮都通过才算达标。缺少任一轮判分时，整题暂不计入。',
        ][kind] + ' 点击轮次查看原始答卷。',
      ) +
      adaptive4(
        ['用例', kind ? '计入结果' : '通过次数', '各轮答卷'],
        list.map((t) => t.row),
      ),
    null,
    '',
    true,
  )
  retainDialog()
}
Object.assign(v3Actions, { score4 })
