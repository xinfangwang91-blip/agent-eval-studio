function sameInput4(a, b) {
  return !!a && !!b && a.input === b.input && (a.pre ?? '') === (b.pre ?? '')
}
function judgeSource4(r, a) {
  if (!r.source && ![4, 5].includes(a.type)) return a.type === 0 ? '本地演示' : '未记录'
  const rows = forAgent(r, a).filter((q) => q.raw),
    values = rows.map((q) => q.raw.judge).filter(Boolean)
  return (
    (uniq(values).join('、') || '未记录') +
    (values.length && rows.length > values.length ? ' · ' + (rows.length - values.length) + ' 份未记录' : '')
  )
}
function brief4(t) {
  return t.desc.length > 68 ? t.desc.slice(0, 68) + '…' : t.desc
}
function findings4(t) {
  const wrong = t.qs.filter(bad)
  const required = uniq(
    wrong.flatMap((q) => q.checks.filter((k) => k.pass === false && k.mode !== 2).map((k) => k.name)),
  )
  const diag = uniq(
    t.qs.flatMap((q) => q.checks.filter((k) => k.pass === false && k.mode === 2).map((k) => k.name)),
  )
  const origin = t.a.sourceId && getRun(t.a.sourceId)
  const memo = (origin || t.r).notes?.find(
    (n) => n.id === t.c.id && t.qs.some((q) => q.raw && noteRounds(n).includes(q.j + 1)),
  )
  return (
    '<div class="facts4">' +
    (wrong.length
      ? '<div>' +
        tag('影响原判', 'red') +
        strong(
          '第 ' + wrong.map((s) => s.j + 1).join('、') + ' 轮 · ' + (required.join('、') || '执行失败'),
        ) +
        text(wrong[0].reason || '查看执行轨迹') +
        '</div>'
      : '') +
    (diag.length || memo
      ? '<div>' +
        tag(memo ? '历史复盘' : '质量诊断', 'orange') +
        strong((origin ? '来源 #' + origin.id + ' · ' : '') + (diag.join('、') || '原判保留')) +
        text(memo?.note || '仅用于改进，不影响整题成绩。') +
        '</div>'
      : '') +
    (!wrong.length && !diag.length && !memo ? note(e(t.desc), 'warn') : '') +
    '</div>'
  )
}
function canClose4(r, a, c, proof, index) {
  if (
    !proof ||
    proof.replay ||
    (!proof.source && proof.agents.some((t) => t.type !== 4)) ||
    (r.source && !proof.source) ||
    proof.k < r.k ||
    index.some((i) => i.v > proof.v)
  )
    return false
  const expected = lookup(latest(), c.id),
    actual = lookup(versionOf(proof), c.id)
  return (
    sameInput4(actual, expected) &&
    eq(actual.rules, expected.rules) &&
    proof.agents.some((t) => t.id === a.id) &&
    proof.agents.every((t) => allPassed(proof, t, c.id))
  )
}
function matchReport4(r, a, base) {
  const v = versionOf(r),
    b = base?.r,
    excluded = {},
    ids = []
  for (const id of r.ids) {
    const c = lookup(v, id),
      old = b && lookup(versionOf(b), id)
    const reason = !b
      ? '无基线'
      : !old || !b.ids.includes(id)
        ? '基线未收录'
        : !sameInput4(c, old)
          ? '输入或前置条件变更'
          : r.k !== b.k
            ? '轮次不同'
            : !eq(c.rules, old.rules) || expected3(c, v) !== expected3(old, versionOf(b))
              ? '判据变更'
              : Array.from({ length: r.k }, (_, j) => [record(r, c, j, a), record(b, old, j, base.a)])
                    .flat()
                    .some((q) => !q || q.state === '待核')
                ? '缺少答卷或待核'
                : ''
    if (reason) (excluded[reason] ??= []).push(id)
    else ids.push(id)
  }
  return { ids, excluded }
}
function comparison4(r, a, b, ids, excluded) {
  const v = versionOf(r)
  if (!b) return note('尚无同类基线，本次结果可用于后续比较。')
  if (!ids.length)
    return box(
      '同题成绩变化',
      padbox(
        note('当前没有可比题，无法计算分差。切换基线或回看执行，仍可逐份核对原答卷。', 'warn', 'warning'),
        ...Object.entries(excluded).map(([why, cs]) =>
          row(tag(why + ' · ' + cs.length + ' 题', 'orange'), text(cs.join('、'))),
        ),
      ),
      tag('已排除 ' + r.ids.length + ' 题'),
    )
  const counts = (m) => (m.k ? strong(m.n + ' / ' + m.k) + text(m.rate) : '—')
  const line = (name, list) => {
    const x = metrics(r, a, list),
      y = metrics(b.r, b.a, list)
    const links = (cond) =>
      row(...list.filter(cond).map((id) => btn('rounds4:' + r.id + ':' + id, id, 'link'))) || '—'
    const renderIds = (cond) => (list.some(cond) ? links(cond) : '—')
    return [
      e(name),
      list.length,
      counts(y),
      counts(x),
      delta(x, y),
      renderIds((id) => allPassed(b.r, b.a, id) && !allPassed(r, a, id)),
      renderIds((id) => !allPassed(b.r, b.a, id) && allPassed(r, a, id)),
      renderIds((id) => !allPassed(b.r, b.a, id) && !allPassed(r, a, id)),
    ]
  }
  const groups = enabled(v).filter((s) => idsOf(r).some((c) => c.sid === s.id))
  const dropped = ids.filter((id) => allPassed(b.r, b.a, id) && !allPassed(r, a, id))
  const clean = strict4(r, a, b)
  const wins = (rr, aa) => ids.filter((id) => allPassed(rr, aa, id)).length
  const outline = padbox(
    row(
      tag(clean.length ? '观察对照 · 不能归因' : '可比对照'),
      strong(
        '全轮通过　基线 ' +
          wins(b.r, b.a) +
          ' / ' +
          ids.length +
          ' → 本次 ' +
          wins(r, a) +
          ' / ' +
          ids.length,
      ),
      btn('matrix4', '核对变量', 'link', 'flask'),
      btn('rerunSame4:' + r.id, '同尺复测两版', 'soft', 'run', !!job),
    ),
    text(compareSummary4(r, a, b)),
    row(
      strong('退步清单 · ' + dropped.length + ' 题'),
      ...dropped.map((id) =>
        btn('rounds4:' + r.id + ':' + id, id + ' · ' + e(lookup(v, id).title), 'soft', 'right'),
      ),
    ),
  )
  return box(
    '同题成绩变化',
    outline +
      adaptive4(
        ['业务任务', '可比题', '基线', '本次', '变化', '新增失败', '恢复全过', '仍未全过'],
        [
          line('总体', ids),
          ...groups.map((s, i) =>
            line(
              i + 1 + ' · ' + s.name,
              ids.filter((id) => lookup(v, id).sid === s.id),
            ),
          ),
        ],
      ) +
      padbox(
        text('按各轮都有明确判分的同题计算。新增失败指上次全过、本次至少一轮失败。点击题号核对分轮证据。'),
        ...Object.entries(excluded).map(([why, cs]) =>
          row(tag(why + ' · ' + cs.length + ' 题', 'orange'), text(cs.join('、'))),
        ),
      ),
    tag('已排除 ' + (r.ids.length - ids.length) + ' 题'),
  )
}
function base4(r, a) {
  const choices = [
    r,
    ...done()
      .filter(
        (x) =>
          x !== r &&
          ((x.kind === r.kind && x.id < r.id) || (u.baseRun === r.id && u.base?.startsWith(x.id + '_'))),
      )
      .reverse(),
  ].flatMap((x) =>
    x.agents.filter((t) => x !== r || t !== a).map((t) => ({ id: x.id + '_' + t.id, r: x, a: t })),
  )
  return { choices, b: (u.baseRun === r.id && by(choices, u.base)) || choices[0] }
}
function comparisonNote4(r, a, b) {
  if (!b) return ''
  const diff = []
  if (a.model !== b.a.model) diff.push('模型')
  if (judgeSource4(r, a) !== judgeSource4(b.r, b.a)) diff.push('实际裁判')
  if (r.v !== b.r.v) diff.push('评测集版本')
  if (r.k !== b.r.k) diff.push('轮次')
  const limited = r.source || r.replay || b.r.source || b.r.replay
  return row(
    tag(
      '基线 #' +
        b.r.id +
        (b.r === r ? ' ' + e(b.a.name) : '') +
        ' → 本次 #' +
        r.id +
        (b.r === r ? ' ' + e(a.name) : ''),
      'blue',
    ),
    text(
      (diff.length ? diff.join('、') + ' 有变化。' : '') +
        (limited ? '历史环境或裁判记录不完整，分差不可单独归因。' : '同题对照需结合配置变化解读。'),
    ),
    btn('matrix4', '查看配置', 'link', 'flask'),
  )
}
function report4() {
  const r = completed()
  if (!r) return head('评测报告', newExpBtn()) + batchEmptyRun()
  const a = target(r),
    v = versionOf(r),
    { choices, b } = base4(r, a),
    { ids, excluded } = matchReport4(r, a, b),
    m = metrics(r, a),
    g = judgeGate(r, a)
  const raw = forAgent(r, a),
    reviewed = raw.filter((q) => r.reviews[q.key])
  const links = p.queue.filter(
    (x) => x.from === r.id || followup(x)?.id === r.id || (r.ids.includes(x.id) && r.v < x.v),
  )
  const list = caseGroups(r, a),
    open = list.filter((t) => !resolved(t)),
    lost = ids.filter((id) => allPassed(b.r, b.a, id) && !allPassed(r, a, id)),
    fixed = ids.filter((id) => !allPassed(b.r, b.a, id) && allPassed(r, a, id))
  const top =
    '<div class="reportHead4">' +
    spread(
      row(
        '<h1>评测报告</h1>',
        runSelect(done(), r),
        r.agents.length > 1 ? agentSel(r) : '',
        tag(originLabel4(r, a)),
      ),
      row(btn('batch:' + r.id, '回看执行', '', 'run'), btn('print', '导出报告', 'primary', 'print')),
    ) +
    '</div>'
  const excludes = Object.entries(excluded)
    .map(([why, cs]) => why + ' · ' + cs.length + ' 题')
    .join('，')
  const basePicker = b
    ? row(
        text('对比基线'),
        sel(
          'base',
          choices.map((x) => [x.id, '#' + x.r.id + ' ' + x.a.name]),
          b.id,
          '切换报告基线',
        ),
      )
    : ''
  const contrast = ids.length
    ? row(
        btn(
          'reportTab4:comparison',
          ids.length + ' 题可比 · 已排除 ' + (r.ids.length - ids.length) + ' 题',
          'link',
        ),
        delta(metrics(r, a, ids), metrics(b.r, b.a, ids)),
        text('退步 · 新增失败 ' + lost.length + ' 题'),
        ...lost.slice(0, 3).map((id) => btn('rounds4:' + r.id + ':' + id, id, 'fail')),
        lost.length > 3 ? btn('reportTab4:comparison', '+' + (lost.length - 3), 'link') : '',
        btn('reportTab4:comparison', '恢复全过 ' + fixed.length + ' 题', 'plain', 'right'),
      )
    : text(b ? '没有可比题，暂不计算分差。' + excludes : '还没有可用的对比基线。')
  const compare =
    '<section class="panel reportCompare4">' +
    spread(basePicker, contrast) +
    (b ? spread(text(compareSummary4(r, a, b)), btn('matrix4', '配置对照', 'link', 'flask')) : '') +
    '</section>'
  const tabs = [
    ['issues', '待处理问题', open.length],
    ['comparison', '同题成绩变化', ids.length],
    ['answers', '逐题答卷', r.ids.length],
    ['suites', '四集验收', null],
    ['notes', '改动与复核', null],
  ]
  const panel = u.reportPane || 'issues'
  const controls =
    '<div class="reportControls4">' +
    tabs
      .map(([k, name, n]) =>
        btn('reportTab4:' + k, name + (n == null ? '' : tag(n)), panel === k ? 'currentDesk4' : ''),
      )
      .join('') +
    '</div>'
  const issueItems = open.length
    ? open
        .map((t) => {
          const q = t.qs.find(bad) || t.q
          return (
            '<div class="taskLine4">' +
            tag(t.c.id, 'code4') +
            '<div class="issueName4">' +
            btn(bad(q) ? traceLink(r, q) : ticketLink(t), e(t.c.title), 'link') +
            text(brief4(t)) +
            '</div>' +
            tag(t.type, bad(q) ? 'red' : 'orange') +
            '<div class="answersLine4">' +
            btn(traceLink(r, q), '第 ' + (q.j + 1) + ' 轮轨迹', 'plain', 'signal') +
            btn('revise4:' + t.c.id + ':' + r.id, '修订标准', 'plain', 'rules') +
            btn(ticketLink(t), '处理', 'soft', 'arrow') +
            '</div></div>'
          )
        })
        .join('')
    : padbox(text('本批没有待处理的问题。已处理的记录可以在问题台账中查看。'))
  const summary =
    '<section class="panel issueList4">' +
    issueItems +
    spread(
      text('按用例归并。历史复盘和诊断项不计入新增失败。'),
      btn('go:cases', '全部问题台账', 'link', 'arrow'),
    ) +
    '</section>'
  const kind = u.printAll4 ? 'all' : u.reportFilter || 'all'
  const cases = idsOf(r).filter(
    (c) =>
      kind === 'all' ||
      (kind === 'passed' ? allPassed(r, a, c.id) : raw.some((q) => q.id === c.id && q.state === kind)),
  )
  const rows = cases.map((c) => [
    btn('rules:' + c.id + ':' + r.v, e(c.id + ' ' + c.title), 'link'),
    ...Array.from({ length: r.k }, (_, j) => {
      const q = record(r, c, j, a)
      return q
        ? btn(
            bad(q) ? traceLink(r, q) : linkRecord(r, q),
            q.state,
            q.state === '通过' ? 'pass' : bad(q) ? 'fail' : 'soft',
          )
        : '未记录'
    }),
    btn('revise4:' + c.id + ':' + r.id, '修订标准', 'plain', 'edit'),
  ])
  const byCase = box(
    '逐题答卷 · ' + cases.length + ' 题',
    adaptive4(['用例', ...Array.from({ length: r.k }, (_, j) => '第 ' + (j + 1) + ' 轮'), '操作'], rows),
    sel(
      'reportFilter',
      [
        ['all', '全部用例'],
        ['失败', '至少一轮失败'],
        ['待核', '有待核轮次'],
        ['passed', '全部轮次通过'],
      ],
      kind,
      '筛选逐题表现',
    ),
  )
  const meta = box(
    '执行信息',
    padbox(
      spread(
        row(strong(r.kind + ' · ' + ver(v.n)), text(r.ids.length + ' 题 × ' + r.k + ' 轮　' + r.date)),
        text('作答待核 ' + m.pending + ' 次'),
      ),
      comparisonNote4(r, a, b),
      text(
        '平均耗时 ' +
          (mean3(raw, 'ms') == null ? '未完整记录' : (mean3(raw, 'ms') / 1000).toFixed(1) + ' 秒') +
          ' · 成本 ' +
          (mean3(raw, 'cost') ?? '未完整记录'),
      ),
    ),
    text(a.name),
  )
  const history = box(
    '复核与历史复盘',
    padbox(
      text(
        '抽查 ' +
          r.sample.length +
          ' 题 · 人工复核 ' +
          reviewed.length +
          ' 次 · 裁判异议 ' +
          raw.filter(disputed).length +
          ' 次',
      ),
      ...reviewed.map((q) =>
        text(q.id + ' 第 ' + (q.j + 1) + ' 轮 · ' + r.reviews[q.key].label + '　' + r.reviews[q.key].note),
      ),
    ),
    row(btn('go:calibrate', '裁判校准', 'link', 'calibrate'), btn('go:review', '人工抽查', 'link', 'review')),
  )
  const panes = {
    issues: summary,
    comparison: comparison4(r, a, b, ids, excluded),
    answers: byCase,
    suites: suitePanel4(r, a, b),
    notes:
      changesSheet4(r, a, b) +
      meta +
      history +
      (links.length ? box('规则变更与回归证据', queueTable(links)) : ''),
  }
  const printTitle =
    '<div class="printHeading4">' +
    strong(p.name + ' · #' + r.id + ' · ' + a.name) +
    text(r.date + ' · ' + ver(v.n) + (b ? ' · 对比 #' + b.r.id + ' ' + b.a.name : '')) +
    '</div>'
  return (
    top +
    printTitle +
    decision4(r, a, 'report') +
    metricStrip4(r, a, null) +
    compare +
    (u.pub4 ? published4() : '') +
    controls +
    tabs
      .map(
        ([k, name]) =>
          '<div class="reportBody4 ' +
          (k === panel ? 'isShown4' : '') +
          '"><h3 class="printHeading4">' +
          name +
          '</h3>' +
          panes[k] +
          '</div>',
      )
      .join('')
  )
}
Object.assign(v3Actions, {
  reportTab4: (k) => {
    u.reportPane = k
    render()
    $('.reportControls4 .currentDesk4')?.focus({ preventScroll: true })
  },
})
function columns4(r, ref) {
  if (ref)
    return [
      { run: ref, a: by(ref.agents, u.compareA) || ref.agents[0] },
      { run: r, a: target(r) },
    ]
  const left = u.baseRun === r.id && r.agents.find((t) => r.id + '_' + t.id === u.base)
  const pair = left && left !== target(r) ? [left, target(r)] : []
  return [...pair, ...r.agents.filter((t) => !pair.includes(t))].map((a) => ({ run: r, a }))
}
function runCompare4(r) {
  const ref = done().find((x) => x.id === u.compareId && x.id !== r.id)
  const cols = columns4(r, ref)
  if (cols.length < 2) return ''
  const b = { r: cols[0].run, a: cols[0].a },
    a = cols[1].a
  const m = matchReport4(r, a, b)
  return (
    '<div class="pairInfo4">' +
    spread(
      row(
        tag(ref ? '跨批次对照' : r.agents.length > 2 ? '同批对照 · 前两列' : '同批对照', 'blue'),
        strong('#' + b.r.id + ' ' + b.a.name + '  →  #' + r.id + ' ' + a.name),
      ),
      text(
        ver(r.v) +
          ' · ' +
          r.ids.length +
          ' 题 × ' +
          r.k +
          ' 轮' +
          (r.status === '已完成' ? ' · 两侧判分齐全且同标准 ' + m.ids.length + ' 题' : ''),
      ),
    ) +
    text(
      [b, { r, a }].map((o) => '#' + o.r.id + ' 实际裁判 ' + judgeSource4(o.r, o.a)).join('　/　') +
        (a.model !== b.a.model || judgeSource4(r, a) !== judgeSource4(b.r, b.a)
          ? '。配置有变化，分差不可单独归因。'
          : ''),
    ) +
    '</div>'
  )
}
Object.assign(v3Actions, {
  matrix4: () => {
    const r = completed(),
      a = target(r),
      { b } = base4(r, a)
    modal('报告配置对照', expMatrix({ ...r, agents: [a] }, b && { ...b.r, agents: [b.a] }), null, '', true)
  },
  rounds4: (x, id) => {
    const r = getRun(x),
      a = target(r),
      { b } = base4(r, a),
      c = lookup(versionOf(r), id)
    const cell = (t, j) => {
      const q = record(t.r, c, j, t.a)
      return q ? row(btn(linkRecord(t.r, q), q.state, bad(q) ? 'fail' : 'pass'), text(q.reason)) : '缺少记录'
    }
    modal(
      id + ' · ' + e(c.title),
      adaptive4(
        ['轮次', '基线 #' + b.r.id + ' · ' + e(b.a.name), '本次 #' + r.id + ' · ' + e(a.name), ''],
        Array.from({ length: r.k }, (_, j) => [
          '第 ' + (j + 1) + ' 轮',
          cell(b, j),
          cell({ r, a }, j),
          btn('trace4:' + r.id + ':' + record(r, c, j, a).key + ':' + b.id, '对照轨迹', 'link', 'signal'),
        ]),
      ) +
        row(
          btn('revise4:' + id + ':' + x, '修订标准', 'soft', 'rules'),
          btn('target:' + id, '专项复测', '', 'run'),
        ),
      null,
      '',
      true,
    )
    retainDialog()
  },
  trace4: (x, key, peer) => timeline(x, key, peer),
})

// Keep the on-screen filter after printing a report with all rounds.
window.addEventListener('beforeprint', () => {
  if (u.page === 'report' && !dialog.open) {
    u.printAll4 = true
    render()
  }
})
window.addEventListener('afterprint', () => {
  if (u.printAll4) {
    u.printAll4 = false
    render()
  }
})
