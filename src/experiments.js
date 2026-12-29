const expKinds = [
  '历史版本回归',
  '多 Agent 横向对比',
  '模型对比',
  '提示词优化',
  '工具与业务逻辑',
  '裁判版本对比',
]
function runTable(rs) {
  return adaptive4(
    ['批次', '评测范围', '版本与规模', '时间', '状态', ''],
    rs.map((r) => [
      btn('batch:' + r.id, '#' + r.id + '　' + e(r.plan?.title || r.label || r.kind), 'link'),
      e(r.kind) + (r.replay ? tag('回放', 'blue') : ''),
      ver(r.v) + ' · ' + r.ids.length + ' 题 × ' + r.k + ' 轮',
      e(r.date),
      pill(r.status),
      row(
        btn('snapshot3:' + r.id, '配置', 'plain'),
        r.status === '已完成' ? btn('toReport:' + r.id, '报告', 'link') : '',
      ),
    ]),
  )
}
function selectedMatrix4(r) {
  const pair = r.id === u.baseRun && u.base && base4(r, target(r)).choices.find((t) => t.id === u.base)
  if (pair && pair.r !== r) return expMatrix({ ...r, agents: [target(r)] }, { ...pair.r, agents: [pair.a] })
  return expMatrix(
    { ...r, agents: columns4(r, null).map((o) => o.a) },
    r.agents.length === 1 ? baseline(r) : null,
  )
}
function experiments() {
  const r = getRun()
  return (
    head(
      '配置对照',
      row(btn('go:agents', 'Agent 与版本', '', 'agents'), newExpBtn()),
      '锁定同一版评测集，核对变化的变量，再解释结果。',
    ) +
    (r ? box('实验配置对照', selectedMatrix4(r), runSelect(p.runs, r)) : '') +
    (r
      ? spread(
          row(
            btn('batch:' + r.id, '查看答卷', 'soft', 'run'),
            r.status === '已完成' ? btn('toReport:' + r.id, '查看报告', '', 'report') : '',
          ),
          '',
        )
      : '') +
    (p.runs.length ? btn('go:archive', '查看全部批次', 'link', 'history') : batchEmptyRun())
  )
}
function expMatrix(r, b) {
  const columns = [...(b ? [{ a: target(b), r: b }] : []), ...r.agents.map((a) => ({ a, r }))]
  const fields = [
    ['模型', (o) => o.a.model],
    ['提示词', (o) => (o.a.type === 5 ? '未记录' : o.a.prompt)],
    ['工具', (o) => o.a.tools],
    ['知识库', (o) => o.a.knowledge],
    ['实际环境', (o) => (o.a.type === 5 ? '未记录' : o.r.plan?.env || '未记录')],
    ['评测集', (o) => ver(o.r.v) + ' · ' + o.r.ids.length + ' 题'],
    ['实际裁判', (o) => judgeSource4(o.r, o.a)],
    ['每题轮数', (o) => o.r.k],
  ]
  const changed = [],
    unknown = []
  const rows = fields.map(([label, get]) => {
    const values = columns.map((c) => get(c) || '未记录'),
      diff = uniq(values).length > 1,
      miss = values.some((v) => String(v).includes('未记录'))
    if (diff) changed.push(label)
    if (miss) unknown.push(label)
    return [
      label,
      ...values.map((v) =>
        label === '提示词' && v.length > 36
          ? '<details><summary>展开提示词</summary>' + e(v) + '</details>'
          : e(v),
      ),
      diff
        ? tag('有变化', 'orange')
        : miss
          ? tag('缺记录')
          : tag(columns.length > 1 ? '相同' : '单列', 'green'),
    ]
  })
  return (
    table(
      [
        '对照变量',
        ...columns.map((o, i) =>
          e((columns.length > 1 ? (i === 0 ? '基线 · ' : '对照 · ') : '') + '#' + o.r.id + ' ' + o.a.name),
        ),
        '核对',
      ],
      rows,
    ) +
    padbox(
      text('实验目的　' + (r.plan?.goal || r.kind)),
      note(
        (changed.length ? '变化项　' + changed.join('、') + '。' : '') +
          (unknown.length ? '未验证　' + unknown.join('、') + '。' : '') +
          (r.replay ? '本次仅回放旧答卷，配置不会改变原始输出。' : '') +
          (columns.length < 2
            ? '仅有一个结果列。'
            : unknown.length || changed.length > 1
              ? '仅陈述差异，不做单因素归因。'
              : '还需核对运行环境与随机波动。'),
        unknown.length || changed.length > 1 ? 'warn' : '',
      ),
      text(r.change),
      r.plan?.judge ? text('计划裁判 · ' + r.plan.judge) : '',
    )
  )
}
Object.assign(v3Actions, {
  viewConfig4: (x) => modal('实验配置 · #' + x, selectedMatrix4(getRun(x)), null, '', true),
  snapshot3: (x) => {
    const r = getRun(x)
    modal('配置快照 · #' + x, expMatrix(r, r.agents.length > 1 ? null : baseline(r)), null, '', true)
  },
  monitor3: () => go('online'),
})

function replayPair() {
  const v = latest(),
    ids = uniq(p.queue.filter(needsRun).map((x) => x.id)).filter((id) => lookup(v, id))
  if (!ids.length) return toast('当前没有待复测的改动')
  if (p.agents.length < 2) return modal('需先添加两个对照对象', btn('go:agents', 'Agent 与版本', 'primary'))
  const rerun = uniq([...ids, ...v.cases.filter((c) => c.sets.includes(0)).map((c) => c.id)])
  const opts = p.agents.map((t) => [t.id, t.name])
  modal(
    '双版本复测 · ' + ver(v.n),
    note('两列共享当前版本的题目、规则和轮数。变更过的模型判据需要新证据，旧分不会自动写回。') +
      two(select('基线 Agent', 'left', opts, opts[0][0]), select('候选 Agent', 'right', opts, opts[1][0])) +
      select(
        '重测范围',
        'scope',
        [
          ['changed', '变更用例 + 黄金集 · ' + rerun.length + ' 题'],
          ['all', '当前版本全量 · ' + v.cases.length + ' 题'],
        ],
        'changed',
      ) +
      num3('每题轮数', 'k', 3, 1, 20) +
      text('变更项　' + ids.join('、')),
    (f) => {
      if (f.left === f.right) return fail('请选择两个不同的对照对象。')
      const aa = [by(p.agents, f.left), by(p.agents, f.right)]
      close()
      launch({
        v,
        aa,
        plan: {
          base: aa[0].id,
          title: '双版本复测',
          goal: '历史版本回归',
          judge: '按当前判据匹配',
          env: '本地回放',
        },
        ids: f.scope === 'all' ? v.cases.map((c) => c.id) : rerun,
        k: +f.k,
        rate: 20,
        kind: '专项复测',
        change: '复测 ' + ver(v.n) + ' · ' + ids.join('、'),
      })
    },
    '开始离线复测',
  )
}
function agentHistory(id) {
  const a = by(p.agents, id)
  const list = p.runs.filter((r) =>
    r.agents.some((t) => t.id === id || (a.type === 5 && r.id === a.sourceId)),
  )
  modal(
    'Agent 快照 · ' + e(a.name),
    text(
      '当前模型 ' +
        a.model +
        ' · ' +
        (a.tools || '工具版本未记录') +
        ' · ' +
        (a.knowledge || '知识库版本未记录'),
    ) +
      note('每次运行保留当时的配置。另存新版本不会改变过去的答卷。') +
      table(
        ['批次', '模型', '时间', ''],
        list
          .slice()
          .reverse()
          .map((r) => [
            e(runLabel(r)),
            e((by(r.agents, id) || r.agents[0]).model),
            e(r.date),
            btn('snapshot3:' + r.id, '查看快照', 'link'),
          ]),
      ) +
      btn('clone3:' + id, '另存为新版本', 'primary', 'plus'),
    null,
    '',
    true,
  )
}
Object.assign(v3Actions, { replayPair, agentHistory, clone3: (id) => agentEdit('new', by(p.agents, id)) })
