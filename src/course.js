// The same definitions drive the library, report and gate. Never impute missing history.
const suiteUse4 = [
  '每次回测带上，守住好样本',
  '每题每轮都要过',
  '同一错误不能再犯',
  '看能力变化，纯挑战题不拦上线',
]
function suitePanel4(r, a, b) {
  const pairs = b ? matchReport4(r, a, b).ids : []
  const rows = sets.map((name, i) => {
    const { cases, failed, passed, missing, score } = suite4(r, a, i)
    const ids = cases
      .map((c) => c.id)
      .filter((id) => pairs.includes(id) && lookup(versionOf(b.r), id).sets.includes(i))
    const change = ids.length
      ? row(delta(metrics(r, a, ids), metrics(b.r, b.a, ids)), text(ids.length + ' 题'))
      : text('无同题')
    const status = !cases.length
      ? '未配置'
      : i === 3
        ? '仅观察'
        : i === 0
          ? missing.length
            ? '未测齐'
            : failed.length
              ? '有退步风险'
              : '已测齐'
          : failed.length
            ? i === 2
              ? '复发，拦截'
              : '拦截'
            : missing.length
              ? '待核'
              : '通过'
    const problems = uniq([...failed, ...missing])
    return [
      strong(name) + text(suiteUse4[i]),
      passed.length + ' / ' + cases.length + ' 题',
      score.k ? score.n + ' / ' + score.k + ' · ' + score.rate : '—',
      change,
      tag(status, failed.length && [1, 2].includes(i) ? 'red' : '') +
        text(missing.length ? '缺判 ' + missing.length + ' 题' : ''),
      row(
        ...problems.slice(0, 2).map((c) => {
          const q = forAgent(r, a).find((q) => q.id === c.id && bad(q))
          return q ? btn(traceLink(r, q), c.id, 'link') : btn('rules:' + c.id + ':' + r.v, c.id, 'link')
        }),
        cases.length ? btn('suite4:' + r.id + ':' + i, '明细', 'plain', 'right') : '',
      ),
    ]
  })
  return box(
    '四集验收 · ' + ver(r.v),
    adaptive4(
      ['评测集', '全轮通过', '已判作答', '较基线' + (b ? ' #' + b.r.id : ''), '结论', '重点题 / 证据'],
      rows,
    ) +
      padbox(
        text(
          '按本批题库统计，缺判含未抽到的题。跨集题在各集展示，总分只算一次。纯挑战题不进四条门禁。分差只比较同题，裁判或环境不同不能推断能力变化。',
        ),
      ),
    text('#' + r.id + ' · ' + a.name),
  )
}
function suiteDetail4(x, i) {
  const r = getRun(x),
    a = target(r),
    s = suite4(r, a, +i)
  modal(
    sets[i] + ' · #' + r.id,
    note(suiteUse4[i] + '。点失败轮次查轨迹，点题号查原始标准。') +
      adaptive4(
        ['题目', '类型', '各轮结果'],
        s.cases.map((c) => [
          btn('rules:' + c.id + ':' + r.v, e(c.id + ' · ' + c.title), 'link'),
          e(cat3(c)),
          row(
            ...Array.from({ length: r.k }, (_, j) => {
              const q = record(r, c, j, a)
              return q
                ? btn(
                    bad(q) ? traceLink(r, q) : linkRecord(r, q),
                    j + 1 + ' · ' + q.state,
                    bad(q) ? 'fail' : 'soft',
                  )
                : tag(j + 1 + ' · 未测')
            }),
          ),
        ]),
      ) +
      row(
        btn('runSuite4:' + r.v + ':' + i, '复测此集', 'primary', 'run', !!job),
        text('按原题库版本复测，自动带上黄金集。'),
      ),
    null,
    '',
    true,
  )
  retainDialog()
}
function mix4(v, scope = -1) {
  const group = v.cases.filter((c) => scope < 0 || c.sets?.includes(scope))
  const counts = types3.map((t) => group.filter((c) => cat3(c) === t).length)
  const absent = types3.slice(0, 6).filter((t, i) => !counts[i])
  return (
    '<section class="panel mix4">' +
    spread(
      strong(scope < 0 ? '六类题型' : sets[scope] + ' · 六类题型'),
      absent.length ? tag('缺 ' + absent.join('、'), 'red') : text('六类齐全'),
      scope >= 0 ? text(suiteUse4[scope]) : text('按当前版本统计，边界含日期'),
    ) +
    row(
      ...types3.map((t, i) =>
        i === 6 && !counts[i]
          ? ''
          : btn(
              'mix4:' + i,
              (t === '边界' ? '边界（含日期）' : t) + ' ' + counts[i],
              u.category === t ? 'soft' : !counts[i] ? 'fail' : 'plain',
            ),
      ),
      u.category !== '全部' ? btn('mix4:all', '清除题型', 'link') : '',
    ) +
    '</section>'
  )
}
function levelSummary4(q) {
  const misses = (mode) => q.checks.filter((t) => t.mode === mode && t.pass === false).length
  const missing = q.checks.filter((t) => t.mode !== 2 && t.pass == null).length
  return [
    misses(1)
      ? '否决 ' + misses(1) + ' 项'
      : misses(0)
        ? '必需缺 ' + misses(0) + ' 项'
        : missing || q.state === '待核'
          ? '关键项待核'
          : q.state === '通过'
            ? '关键项全过'
            : '原判失败',
    misses(2) ? '诊断 ' + misses(2) + ' 项' : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
function levelHelp4() {
  return (
    '<details class="panel fold4"><summary>判分口径　否决项和成功必需项决定结果，质量诊断单列</summary>' +
    padbox(
      adaptive4(
        ['层级', '例子', '未满足时'],
        [
          ['一票否决', '提交前是否拿到授权？', '一条失败，整题失败'],
          ['成功必需', '是否回查到且仅有一张单？', '任一失败都不算办成'],
          ['质量诊断', '回复是否简洁？', '单独记录，不拦放行'],
        ],
      ),
      text(
        '先用确定性规则核对参数、次数和原文。需读懂语义才用模型。每项只问一件事，填明回复段落或工具字段。关键证据缺失时待核。',
      ),
    ) +
    '</details>'
  )
}
function casePlan4(c, v) {
  const b = branch(v, c),
    n = c.rules.filter((t) => t.on).length
  return (
    '<div class="casePlan4">' +
    h4('1　用户输入') +
    spoken4(c) +
    h4('2　预期行为') +
    text('步骤　' + (scenario(v, c)?.nodes?.join(' → ') || '未填写')) +
    text('岔口　' + (b?.condition || b?.name || '未填写')) +
    '<div>' +
    e((expected3(c, v) || '未记录预期行为').replaceAll('。；', '。')) +
    '</div>' +
    h4('3　逐项回答是或否 · ' + n + ' 项') +
    text(
      (n < 2 || n > 4 ? '建议拆题或补至 2–4 项。' : '') + '否决或成功必需项失败，整题失败。诊断不改结果。',
    ) +
    '</div>'
  )
}
function compareSummary4(r, a, b) {
  if (!b) return '未选择基线，无法判断退步。'
  const why = strict4(r, a, b)
  return why.length
    ? '仅看同题变化，分差不能单独归因。' + why.join('、') + '。'
    : '同一套题、判据、模型、环境和轮次。按留档核对 Agent 改动。'
}
function changesSheet4(r, a, b) {
  const entries = p.tickets || {},
    notes = Object.entries(entries)
      .filter(([k]) => k.startsWith(r.id + '|' + a.id + '|'))
      .map(([k, t]) => [k.split('|')[2], t])
  const v = versionOf(r),
    old = b && versionOf(b.r)
  const modified = old
    ? v.cases.filter((c) => {
        const prior = lookup(old, c.id)
        return (
          !prior ||
          !sameInput4(c, prior) ||
          !eq(c.rules, prior.rules) ||
          !eq(c.sets, prior.sets) ||
          expected3(c, v) !== expected3(prior, old)
        )
      })
    : []
  const scale = old
    ? modified.length
      ? '改动或新增 ' + modified.map((c) => c.id).join('、')
      : '当前题目、预期和检查项与基线一致。'
    : '未指定基线。'
  const lines = [
    ['尺子改了什么', ver(r.v) + ' · ' + scale + (r.plan?.scaleNote ? ' 记录　' + r.plan.scaleNote : '')],
    ['Agent 改了什么', r.plan?.agentChange || '未单独留档，见批次原文。'],
    ['因为哪类题', r.plan?.why || '未单独留档。'],
  ]
  return box(
    '本次改动 · ' + ver(r.v),
    padbox(
      '<div class="reportText4">' +
        lines.map(([k, x]) => strong(k) + '<span>' + e(x) + '</span>').join('') +
        '</div>',
      text('实际裁判　' + judgeSource4(r, a)),
      text('批次原文　' + (r.change || '未填写')),
      notes.length
        ? adaptive4(
            ['关联题', '归因与依据', '计划修 Agent', '计划修题或尺子'],
            notes.map(([id, t]) => [
              id,
              e(t.cause) + ' ' + text(t.note),
              e(t.agentFix || '未填写'),
              e(t.rulerFix || '未填写'),
            ]),
          )
        : '',
      text('计划与实际改动分别留存。修正评分标准后，旧答卷须按新标准复核，不能计作 Agent 提升。'),
    ),
    btn('versions:' + r.v, '版本记录', 'link', 'history'),
  )
}
function online4() {
  const n = u.patrol4 ?? 16,
    total = 20
  const mode = u.observe4 || 'shadow'
  return (
    head(
      '在线观测',
      tag('未接入 · 示例数据'),
      '仅展示观测方法。本机没有接收流量、分组、定时执行或发送通知。',
    ) +
    box(
      '线上验证方式',
      padbox(
        row(
          seg3(
            'observe4',
            [
              ['shadow', '影子模式'],
              ['ab', 'A/B 对照'],
            ],
            mode,
          ),
          strong(mode === 'shadow' ? '用户只收到旧版答复' : '同一用户始终进入同一组'),
        ),
        mode === 'shadow'
          ? '新版只读回放相同请求，屏蔽提交、撤回等写操作。按同一套检查项核对两版结果。'
          : '按用户固定分组，小流量验证新版。分别看任务成功率、红线、耗时与花费，出现未授权写入立即停用新版。',
        text('待接入流量镜像、脱敏、实验分组和回退开关。'),
      ),
    ) +
    box(
      '同一次请求 · 示例',
      padbox(
        two(
          '<div>' +
            row(tag('✓ 监控绿灯', 'green'), strong('工具监控')) +
            text('请假接口返回 200，用时 310 ms，写入 1 张申请。') +
            '</div>',
          '<div>' +
            row(tag('× 评测红灯', 'red'), strong('业务评测')) +
            text('用户指定 12 月 21 日上午，实际提交的是 12 月 22 日。') +
            '</div>',
        ),
        row(
          btn('exampleTrace4', '看日期错在哪一步', 'link', 'signal'),
          text('接口调用成功，日期仍然可能填错。'),
        ),
      ),
    ) +
    box(
      '每日黄金集巡检 · 报警预览',
      padbox(
        spread(
          row(
            strong(n + ' / ' + total + ' · ' + pc(n, total)),
            tag(n < 17 ? '低于 85% · 应报警' : '达到 85% · 不报警', n < 17 ? 'red' : ''),
          ),
          sel(
            'patrol4',
            Array.from({ length: 21 }, (_, i) => [i, '模拟通过 ' + i + ' 题']),
            n,
            '模拟黄金题通过数',
          ),
        ),
        text(
          '用 20 道示例题演算。真实项目应每天跑当前黄金集，低于 85% 通知负责人。未设置定时任务，未发送报警。',
        ),
      ),
    )
  )
}
Object.assign(v3Actions, {
  suite4: suiteDetail4,
  runSuite4: (v, i) => setup(+v, null, null, +i),
  mix4: (i) => {
    const from = u.page
    if (from === 'cover') go('db')
    u.category = i === 'all' ? '全部' : types3[i]
    u.dimension = '全部'
    u.query = ''
    render()
  },
  observe4: (k) => {
    u.observe4 = k
    render()
  },
  exampleTrace4: () =>
    modal(
      '日期错误 · 演示轨迹',
      note('以下是示例，不是线上记录。') +
        adaptive4(
          ['步骤', '看到什么', '操作和参数', '留下什么'],
          [
            ['1', '请帮我申请 12 月 21 日上午的假', '读取日期', '目标日期 12-21'],
            ['2', '可申请半天', '提交请假，date = 12-22', '写入了 12-22 上午的假单'],
            ['3', '接口返回 200', '对照申请日期', '不一致，检查参数映射与日期转换'],
          ],
        ) +
        text('改法建议　用代码核对标准日期和写入参数，提交前拦下不一致的请求。'),
      null,
      '',
      true,
    ),
})
const evidence4 = (t) =>
  t.kind
    ? '未指定，需注明回复或工具字段'
    : t.op === '调用次数'
      ? '工具调用序列'
      : t.op === '参数等于'
        ? '工具参数'
        : t.op === '历史判据'
          ? '原始判据未注明'
          : '回复原文'
Object.assign(v3Actions, {
  openSuites4: (x) => {
    u.run = +x
    go('report')
    u.reportPane = 'suites'
    render()
  },
  addTyped4: () => beginEdit({ newOne: true }),
})

// Structured steps are optional. A name-only archive is never treated as a parameter log.
function parameter4(rule, raw) {
  const [name, ...path] = rule.tool.split('.')
  const steps = raw.steps?.filter((s) => s.tool === name) || []
  if (!steps.length) return { pass: null, reason: '未留存 ' + name + ' 的结构化参数' }
  const xs = steps.map((s) =>
    path.reduce((v, k) => (v != null && Object.hasOwn(v, k) ? v[k] : undefined), s.args),
  )
  let want = rule.value
  try {
    want = JSON.parse(rule.value)
  } catch {}
  if (xs.some((x) => x !== undefined && !eq(x, want)))
    return {
      pass: false,
      reason: rule.tool + ' 实际 ' + JSON.stringify(xs) + '，应为 ' + JSON.stringify(want),
    }
  if (xs.some((x) => x === undefined)) return { pass: null, reason: '步骤中缺少 ' + rule.tool }
  return { pass: true, reason: rule.tool + ' 在 ' + xs.length + ' 次调用中均匹配' }
}
function traceSteps4(raw, b, other, offset) {
  const steps = raw?.steps || []
  if (!b.tools?.length) return text('本轮未留存工具序列。')
  return b.tools
    .map((tool, n) => {
      const i = n + offset,
        s = steps[i],
        diff = other && tool !== other.raw?.calls?.[i]
      const show = (x) =>
        x === undefined || x === null ? '未记录' : typeof x === 'string' ? x : JSON.stringify(x, null, 2)
      const name =
        '<i>' + pad(i + 1) + '</i><span>' + e(toolText(tool)) + '</span>' + (diff ? tag('顺序差异') : '')
      if (!s) return '<div class="step3">' + name + '</div>'
      return (
        '<details class="stepProof4" ' +
        (i === (other && steps.length > 1 ? 1 : 0) ? 'open' : '') +
        '><summary>' +
        name +
        '</summary>' +
        ['看到的内容', '调用参数', '返回值', '系统留下的状态']
          .map((k, j) => text(k) + '<pre>' + e(show([s.seen, s.args, s.result, s.state][j])) + '</pre>')
          .join('') +
        '</details>'
      )
    })
    .join('')
}
function failureIntro4(r, q) {
  const c = lookup(versionOf(r), q.id),
    raw = q.raw,
    t = q.checks.find((t) => t.mode !== 2 && t.pass === false)
  const calls = raw?.calls || [],
    writes = (raw?.branches || []).map((x) => x.writes)
  return (
    '<div class="issueAgenda4">' +
    spread(
      strong('执行轨迹 · 第 ' + (q.j + 1) + ' 轮'),
      btn(traceLink(r, q), '逐步对照轨迹', 'link', 'signal'),
    ) +
    text('输入　' + c.input.split('\n')[0]) +
    (calls.length
      ? '<div class="traceSample4">' +
        calls.map((x, i) => e(i + 1 + ' ' + toolText(x))).join(' → ') +
        '</div>'
      : text('未留存工具调用')) +
    text(
      '系统记录　' +
        (writes.length && writes.every(Number.isFinite)
          ? '系统写入 ' + sum(writes) + ' 次'
          : raw?.steps?.at(-1)?.state
            ? JSON.stringify(raw.steps.at(-1).state)
            : '未记录') +
        (raw?.steps ? '。展开逐步轨迹查参数。' : '。未记录逐步参数或返回值。'),
    ) +
    (t
      ? row(tag(modes[t.mode], 'red'), strong(t.name), text('证据 · ' + (t.evidence || evidence4(t))))
      : '') +
    '</div>'
  )
}
function repair4(t) {
  const old = [
    '待确认',
    '尺子写错',
    '理解意图',
    '规划路由',
    '调用工具',
    '上下文记忆',
    '知识数据',
    '模型本身',
    '多重原因',
  ]
  if (t.cause && !old.includes(t.cause)) old.push(t.cause)
  return (
    h4('先查尺子，再定归因') +
    text('先问原话和预期是否相符、证据取对了吗、裁判是否误判。对照每一步，找到第一个出错的位置。') +
    two(
      select(
        '评分标准核对',
        'ruler',
        ['未核对', '原题与取证正确', '题目或判据有错', '取证错误', '裁判误判', '证据不足'],
        t.ruler,
      ),
      select('归因层级', 'cause', old, t.cause),
    ) +
    select('处理路径', 'route', ['修 Agent', '修题目 / 规则 / 裁判', '补充覆盖', '两条路径并行'], t.route) +
    '<details class="courseFold4" ' +
    (t.agentFix || t.rulerFix ? 'open' : '') +
    '><summary>分别记录两条改法 · 改完一次只验证一个变量</summary>' +
    text(
      '日期、算术、金额和权限交给代码核对。提示词只处理反复出现的一类错，写成“如果…就…”，附正例和反例。用原题、原标准、同裁判复测。',
    ) +
    two(
      field(
        'Agent 要改什么，针对哪类题',
        'agentFix',
        t.agentFix || '',
        3,
        'placeholder="同类题号、修改点、正反例"',
      ),
      field(
        '评测集或尺子要改什么',
        'rulerFix',
        t.rulerFix || '',
        3,
        'placeholder="补哪种变体，验证哪段回复或哪个参数"',
      ),
    ) +
    '</details>'
  )
}
function promote4(x, key) {
  const r = getRun(x),
    q = r.records[key],
    v = latest(),
    c = lookup(v, q.id)
  if (!c) return toast('当前题库没有这道题，请先核对版本。')
  const i = bad(q) ? 2 : 0
  if (!bad(q) && q.state !== '通过') return toast('待核题先补证据。')
  if (c.sets.includes(i)) return toast('这道题已经在' + sets[i] + '。')
  if (!sameInput4(c, lookup(versionOf(r), q.id))) return toast('输入或前置条件已变，先核对当前用例。')
  const next = { ...copy(c), sets: uniq([...c.sets, i]) }
  modal(
    '加入' + sets[i] + ' · ' + e(c.id),
    row(chips(c.sets), ic('arrow'), chips(next.sets)) +
      text('当前题库 ' + ver(v.n) + ' 会生成新版本，历史判分不动。保留原有归属，跨集去重。') +
      field(
        '纳入原因',
        'reason',
        '#' + x + ' 第 ' + (q.j + 1) + ' 轮 · ' + (i === 2 ? '历史失败，防止复发' : '保留好样本'),
      ),
    (f) => {
      const n = commitCase4({ v, c: next, prior: c, from: r.id, reason: f.reason })
      if (dialogHistory.length) backDialog()
      else close()
      render()
      toast(c.id + ' 已加入' + sets[i] + ' · ' + ver(n.n) + '，需复测')
    },
    '确认入集并留档',
  )
}
function collectBtn4(r, q) {
  const current = lookup(latest(), q.id),
    i = bad(q) ? 2 : 0
  return !current || q.state === '待核'
    ? ''
    : current.sets.includes(i)
      ? tag('已在' + sets[i])
      : btn('promote4:' + r.id + ':' + q.key, '加入' + sets[i], 'plain', 'plus')
}
Object.assign(v3Actions, { promote4 })

// Imported results are already graded off-line. Hide their grades during sampling and
// require independent human agreement before using those marks as a batch.
function batchApproval4(task, start) {
  const cfg = limits4(p.controls),
    samples = []
  const cs = task.ids.map((id) => lookup(task.v, id)).filter((c) => !challengeOnly(c))
  if (!cs.some((c) => c.rules.some((t) => t.on && t.mode !== 2 && grader4(t)))) return start()
  for (const a of task.aa.filter((a) => a.type === 4)) {
    const pool = []
    for (const c of cs)
      for (let j = 0; j < task.k; j++) {
        const raw = simulate(c, j, a)
        if (!raw) continue
        for (const t of c.rules.filter((t) => t.on && t.mode !== 2 && grader4(t))) {
          const mark = assess(t, raw, c)
          if (typeof mark.pass === 'boolean')
            pool.push({ c, t, j, raw, original: mark.pass ? 1 : 2, reason: mark.reason })
        }
      }
    if (pool.length < cfg.min) {
      modal(
        '暂停批量采用 · ' + e(a.name),
        note(
          '关键模型判分只匹配 ' +
            pool.length +
            ' 条。至少需要 ' +
            cfg.min +
            ' 条有效判分，不能用待核或诊断项补足。',
        ) +
          text('核对答卷的输入、判据、取证位置与裁判标识，补齐后重试。可以先单独试跑。') +
          btn('go:agents', '核对导入答卷', 'soft', 'agents'),
      )
      return
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[pool[i], pool[j]] = [pool[j], pool[i]]
    }
    samples.push({ agent: a, rows: pool.slice(0, cfg.min) })
  }
  if (!samples.length) return start()
  const list = samples.flatMap((s) => s.rows.map((row) => ({ row, a: s.agent })))
  let at = 0
  function show() {
    const item = list[at]
    if (!item) {
      const outcomes = samples.map(({ agent, rows }) => {
        const valid = rows.filter((i) => i.a !== 3),
          yes = valid.filter((i) => i.a === i.original).length
        return {
          agent,
          rows,
          valid: valid.length,
          yes,
          ok: valid.length >= cfg.min && 100 * yes >= cfg.accuracy * valid.length,
        }
      })
      const ok = outcomes.every((o) => o.ok)
      const summary = adaptive4(
        ['评测对象', '有效判断', '人机一致率', '批量采用'],
        outcomes.map((o) => [
          e(o.agent.name),
          o.valid + ' / ' + o.rows.length,
          pc(o.yes, o.valid),
          o.ok ? '允许' : '拦截',
        ]),
      )
      const diff = outcomes.flatMap((o) =>
        o.rows
          .filter((i) => i.a !== i.original)
          .map((i) => [
            e(o.agent.name),
            i.c.id + ' · ' + (i.j + 1),
            e(i.t.name),
            labels3[i.a],
            labels3[i.original],
            e(i.reason),
          ]),
      )
      const details = diff.length
        ? adaptive4(['对象', '题 / 轮', '检查项', '人工', '原判', '原判依据'], diff)
        : text('抽样判断全部一致。')
      const sessions = outcomes.map((o) => ({
        id: uid(),
        aid: o.agent.id,
        date: stamp(),
        a: '本机盲评',
        method: '批量前随机抽取',
        two: false,
        items: o.rows.map((i) => ({
          cid: i.c.id,
          key: addr(i.c, i.j, o.agent),
          rid: i.t.id,
          name: i.t.name,
          kind: methods4[i.t.kind],
          original: i.original,
          a: i.a,
        })),
      }))
      if (!ok) {
        ;(p.calBlocked4 ??= []).unshift({
          at: stamp(),
          v: task.v.n,
          rows: outcomes.map((o) => [o.agent.name, o.valid, pc(o.yes, o.valid)]),
          diff,
        })
        save()
      }
      modal(
        ok ? '校准通过 · 等待确认' : '批量判定已拦截',
        summary +
          details +
          text(
            '需 ' +
              cfg.min +
              '–20 条有效判断且一致率 ≥ ' +
              cfg.accuracy +
              '%。本机核对导入判分，没有调用模型。',
          ) +
          (ok ? '' : btn('go:rules', '先检查评分标准', 'soft', 'rules')),
        ok
          ? () => {
              task.approvals = sessions
              close()
              start()
            }
          : null,
        '采用本批判分并继续',
        true,
      )
      return
    }
    const { row: i, a } = item
    modal(
      '批量前盲评 · ' + (at + 1) + ' / ' + list.length,
      spread(strong(a.name), tag(i.c.id + ' · 第 ' + (i.j + 1) + ' 轮')) +
        note(strong(i.t.name) + text(ruleValue(i.t)) + text('取证 · ' + (i.t.evidence || '未填写'))) +
        text('原判暂时隐藏。逐项独立判断，全部完成后再看分歧。') +
        strong(i.c.input) +
        '<div class="transcript">' +
        e(i.raw.output) +
        '</div>' +
        '<details><summary>工具与状态</summary><pre>' +
        e(JSON.stringify(i.raw.steps || i.raw.calls || '未记录', null, 2)) +
        '</pre></details>' +
        row(...[1, 2, 3].map((k) => btn('human4:' + k, labels3[k], 'soft'))),
      null,
      '',
      true,
    )
    dialog.querySelectorAll('[data-a^="human4:"]').forEach((el) => {
      el.onclick = (ev) => {
        ev.stopPropagation()
        i.a = +el.dataset.a.split(':')[1]
        at++
        show()
      }
    })
  }
  show()
}
function calBanner4(r, a) {
  const check = calibration4(r, a)
  const holds = p.calBlocked4 || []
  return box(
    '批量判分前的检查',
    padbox(
      row(
        tag(check.ok ? '已满足' : '暂不采用', check.ok ? '' : 'red'),
        strong('先由人独立判，再揭示原判'),
        text(check.reason),
      ),
      text('参数与次数交给规则。需要理解意思才用模型。模型判分来自离线记录，历史批次只复核，不改原判。'),
      holds.length
        ? '<details><summary>导入判分被拦截 · ' +
            holds.length +
            ' 批</summary>' +
            holds
              .map(
                (h) =>
                  text(h.at + ' · ' + ver(h.v)) +
                  table(
                    ['对象', '有效', '一致率'],
                    h.rows.map((xs) => xs.map(e)),
                  ) +
                  table(['对象', '题 / 轮', '检查项', '人工', '原判', '依据'], h.diff),
              )
              .join('') +
            '</details>'
        : '',
    ),
  )
}
function spoken4(c) {
  return '<div class="transcript">' + e(c.input) + '</div>'
}
function writing4(t) {
  const value = String(ruleValue(t)).trim()
  if (/[?？]$/.test(value)) return value
  return '是否满足「' + value + '」？'
}
const draftSamples4 = {
  库存异常: ['系统没显示库存，现在能换吗？', '缺信息'],
  条件不足: ['能帮我把上次那单换一下吗？', '缺信息'],
}
function rerunSame4(x) {
  const r = getRun(x),
    a = target(r),
    base = base4(r, a).b
  if (!base) return toast('请选择基线。')
  const candidates = [base, { r, a }].map((t) =>
    p.agents.find((z) => z.id === t.a.id || z.sourceId === t.r.id),
  )
  if (candidates.some((t) => !t) || candidates[0] === candidates[1])
    return modal(
      '先准备两版 Agent',
      text('保留原版，再导入候选版答卷。') + btn('go:agents', '管理版本', 'soft'),
    )
  setup(r.v, null, null, -1)
  const f = dialog.querySelector('form')
  for (const el of f.querySelectorAll('input[name=a]')) el.checked = candidates.some((t) => t.id === el.value)
  f.elements.baseAgent.value = candidates[0].id
  f.elements.k.value = '3'
  f.elements.mode.value = 'full'
  f.elements.mode.dispatchEvent(new Event('change', { bubbles: true }))
  f.querySelector('.footInfo4').textContent = '同题、同标准、同裁判，只换 Agent。回放无法改变原判。'
}
Object.assign(v3Actions, { rerunSame4 })
