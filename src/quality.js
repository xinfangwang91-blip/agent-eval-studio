// Four release checks share the same scope. Historical and replay records remain immutable.
const defaults3 = {
  rate: 85,
  accuracy: 80,
  min: 10,
  time: 10,
  cost: 10,
  compare: true,
  performance: true,
  calibration: true,
  rounds: 3,
  rev: 1,
}
const eligible = (r) => r.kind === '完整评测' && r.status === '已完成'
const baseline = (r) =>
  done()
    .filter((t) => t.id < r.id && eligible(t))
    .at(-1)
const forAgent = (r, a) => allRecords(r).filter((t) => t.aid === a.id)
const allPassed = (r, a, id) => {
  const qs = forAgent(r, a).filter((q) => q.id === id)
  return qs.length === r.k && qs.every((q) => q.state === '通过')
}
const mean3 = (list, key) =>
  list.length && list.every((q) => Number.isFinite(q.raw?.[key]) && q.raw[key] >= 0)
    ? sum(list.map((q) => q.raw[key])) / list.length
    : null
const decision3 = (s) => tag(['待核', '通过', '未过'][s], ['orange', 'green', 'red'][s])
const challengeOnly = (c) => c.sets.length === 1 && c.sets[0] === 3
const gatingCases = (v) => v.cases.filter((c) => !challengeOnly(c))
const limits4 = (a) => ({
  ...defaults3,
  ...a,
  rate: Math.max(85, a?.rate || 0),
  rounds: Math.max(3, a?.rounds || 0),
  accuracy: Math.max(80, a?.accuracy || 0),
  min: Math.min(20, Math.max(10, a?.min || 0)),
  compare: true,
  performance: true,
  calibration: true,
})
const known4 = (x) => !!x && !/未记录|不详|未知|随存档|默认裁判/.test(x)
const grader4 = (t) => t.kind === 1 || t.kind === 2
function calibration4(r, a, s = p.cal.find((t) => t.rid === r.id && t.aid === a.id)) {
  const cfg = limits4(p.controls)
  if (
    !forAgent(r, a).some(
      (q) => !challengeOnly(lookup(versionOf(r), q.id)) && q.checks.some((t) => grader4(t) && t.mode !== 2),
    )
  )
    return { ok: true, reason: '放行范围没有模型判定项。' }
  const group =
    s?.items.filter((i) => {
      const q = r.records[i.key],
        t = q && by(q.checks, i.rid)
      return t && grader4(t) && t.mode !== 2 && !challengeOnly(lookup(versionOf(r), q.id))
    }) || []
  const m = s && calMetrics(s, group)
  const ok = !!m && m.complete && m.n >= cfg.min && m.n <= 20 && m.rate >= cfg.accuracy
  return {
    ok,
    reason:
      (m ? '有效 ' + m.n + ' 条，人机一致率 ' + pc(m.y, m.n) : '尚未盲评') +
      '。需 ' +
      cfg.min +
      '–20 条有效模型或混合判定，一致率 ≥ ' +
      cfg.accuracy +
      '%。',
  }
}
function gateBaseline4(r, a) {
  const first = by(r.agents, r.plan?.base)
  if (first && first !== a) return { r, a: first }
  const prev = baseline(r)
  return prev ? { r: prev, a: prev.agents.at(-1) } : null
}
function strict4(r, a, b, gateOnly = false) {
  if (!b) return ['无上一版']
  const v = versionOf(r),
    v0 = versionOf(b.r)
  const scope = (t) =>
    idsOf(t)
      .filter((c) => !gateOnly || !challengeOnly(c))
      .sort((x, y) => x.id.localeCompare(y.id))
  const x = scope(r),
    y = scope(b.r),
    why = []
  if (r.k !== b.r.k) why.push('轮次不同')
  if (
    !eq(
      x.map((c) => c.id),
      y.map((c) => c.id),
    )
  )
    why.push('题目范围不同')
  else if (
    x.some(
      (c, i) =>
        !sameInput4(c, y[i]) ||
        !eq(c.rules, y[i].rules) ||
        !eq(c.sets, y[i].sets) ||
        expected3(c, v) !== expected3(y[i], v0),
    )
  )
    why.push('输入、预期或检查项不同')
  if (x.some((c) => c.rules.some((t) => t.on && t.kind > 0))) {
    const judges = (t, agent) =>
      forAgent(t, agent)
        .filter((q) => x.some((c) => c.id === q.id) && q.checks.some((z) => z.kind > 0))
        .map((q) => q.raw?.judge)
    const js = judges(r, a),
      old = judges(b.r, b.a)
    if (!js.length || !old.length || ![...js, ...old].every(known4) || uniq([...js, ...old]).length !== 1)
      why.push('裁判不同或缺记录')
  }
  if (!known4(r.plan?.env) || r.plan.env !== b.r.plan?.env) why.push('环境不同或未记录')
  if (!known4(a.model) || a.model !== b.a.model) why.push('模型不同或未记录')
  if (r.replay || b.r.replay || [a, b.a].some((z) => ![4, 5].includes(z.type))) why.push('含回放或演示')
  return why
}
function suite4(r, a, i) {
  const cases = versionOf(r).cases.filter((c) => c.sets.includes(i)),
    qs = forAgent(r, a)
  const failed = cases.filter((c) => qs.some((q) => q.id === c.id && bad(q)))
  const passed = cases.filter((c) => allPassed(r, a, c.id))
  const missing = cases.filter((c) => qs.filter((q) => q.id === c.id && q.state !== '待核').length !== r.k)
  return {
    cases,
    failed,
    passed,
    missing,
    score: metrics(
      r,
      a,
      cases.map((c) => c.id),
    ),
  }
}
function judgeGate(r, a) {
  const cfg = limits4(p.controls),
    v = versionOf(r),
    real = eligible(r) && !r.replay && (!!r.source || a.type === 4)
  const scope = gatingCases(v),
    ids = scope.map((c) => c.id),
    core = forAgent(r, a).filter((q) => ids.includes(q.id))
  const ready =
    !!ids.length && scope.every((c) => core.filter((q) => q.id === c.id && q.state !== '待核').length === r.k)
  const veto = core.flatMap((q) => q.checks.filter((t) => t.mode === 1).map((t) => ({ ...t, cid: q.id }))),
    failed = veto.filter((t) => t.pass === false)
  const vetoCount = sum(scope.map((c) => c.rules.filter((t) => t.on && t.mode === 1).length)) * r.k
  const [gold, must, wrong] = [0, 1, 2].map((i) => suite4(r, a, i))
  const b = gateBaseline4(r, a),
    reasons = strict4(r, a, b, true)
  const prev = b && forAgent(b.r, b.a).filter((q) => ids.includes(q.id))
  const matched = !reasons.length && prev.length === r.k * ids.length && prev.every((q) => q.state !== '待核')
  const rate = metrics(r, a, ids),
    old = b && metrics(b.r, b.a, ids)
  const tests = [],
    add = (name, status, msg, desc, page) => tests.push({ name, status, msg, desc, page })
  const names = (cs) => cs.map((c) => c.id).join('、')
  add(
    '一票否决全过',
    failed.length ? 2 : !vetoCount || veto.length !== vetoCount || veto.some((t) => t.pass == null) ? 0 : 1,
    vetoCount ? veto.filter((t) => t.pass === true).length + ' / ' + vetoCount + ' 项' : '未配置',
    failed.length
      ? '触发 ' + uniq(failed.map((t) => t.cid)).join('、') + '。整题失败，不能用其他得分抵消。'
      : '逐轮检查，纯挑战题和质量诊断不参与。',
    'run',
  )
  add(
    '必过集全过',
    must.failed.length ? 2 : !must.cases.length || must.missing.length ? 0 : 1,
    must.passed.length + ' / ' + must.cases.length + ' 题',
    [
      must.failed.length ? '失败 ' + names(must.failed) : '',
      must.missing.length ? '缺判 ' + names(must.missing) : '',
    ]
      .filter(Boolean)
      .join('。') || (!must.cases.length ? '未配置必过题。' : '每题每一轮都通过。'),
    'cases',
  )
  const threshold = rate.k && 100 * rate.n < cfg.rate * rate.k
  const lower = ready && matched && rate.n * old.k < old.n * rate.k
  const issue = wrong.failed.length ? '错题复发 ' + names(wrong.failed) + '。' : ''
  const gaps = [
    !gold.cases.length ? '未配置黄金集' : gold.missing.length ? '黄金集缺判 ' + names(gold.missing) : '',
    !ready ? '非挑战题未测齐' : '',
    ...reasons,
  ].filter(Boolean)
  add(
    '通过率 ≥ ' + cfg.rate + '% 且不退步',
    issue || lower || (ready && threshold) ? 2 : gaps.length || !matched ? 0 : 1,
    rate.n + '/' + rate.k + ' · ' + rate.rate,
    issue +
      (ready && threshold ? '低于最低线。' : '') +
      (b ? '基线 #' + b.r.id + ' ' + b.a.name + '。' : '') +
      (lower
        ? '低于基线 ' + old.rate + '。'
        : matched
          ? '基线通过率 ' + old.rate + '。'
          : '不能确认没有退步。') +
      gaps.join('、'),
    'report',
  )
  const changes = ['ms', 'cost'].map((k, i) => {
    const x = mean3(core, k),
      y = b ? mean3(prev, k) : null,
      limit = i ? cfg.cost : cfg.time
    const change = x == null || y == null ? null : y === 0 ? (x === 0 ? 0 : Infinity) : (x / y - 1) * 100
    return {
      change,
      high: change != null && change > limit + 1e-8,
      label:
        (i ? '花费' : '耗时') +
        (change === null
          ? '未记录完整'
          : !isFinite(change)
            ? '从零增加'
            : (change > 0 ? '+' : '') + change.toFixed(1) + '%') +
        '（上限 +' +
        limit +
        '%）',
    }
  })
  add(
    '耗时和花费无明显恶化',
    !matched || !ready ? 0 : changes.some((c) => c.high) ? 2 : changes.some((c) => c.change === null) ? 0 : 1,
    !matched ? '缺可比基线' : changes.some((c) => c.change == null) ? '缺记录' : '逐次均值',
    (!matched
      ? '暂不比较。' + (reasons.join('、') || '基线缺判') + '。'
      : changes.map((x) => x.label).join('，')) +
      (!matched && changes[1].change == null ? ' 花费未完整记录。' : ''),
    'flask',
  )
  const cal = calibration4(r, a)
  const prerequisites = [
    !real ? '非正式批次，只能复盘' : '',
    r.k < cfg.rounds ? '每题至少 ' + cfg.rounds + ' 轮' : '',
    !cal.ok ? '裁判未通过校准' : '',
    !ready ? '缺少非挑战题判分' : '',
  ].filter(Boolean)
  const valid = !prerequisites.length
  const result = tests.some((t) => t.status === 2) ? 2 : !valid || tests.some((t) => !t.status) ? 0 : 1
  return {
    tests,
    result,
    valid,
    reviewOnly: !real,
    rate,
    cal,
    prerequisites,
    summary: !real
      ? failed.length
        ? '一票否决项未过 · ' + uniq(failed.map((t) => t.cid)).join('、') + '。本批次仅供复盘。'
        : '当前批次不参与正式放行。仅核对已有证据。'
      : result === 1
        ? '四条均通过，离线建议可放行。'
        : [
            ...tests
              .filter((t) => t.status !== 1)
              .map((t) => t.name + '（' + (t.status === 2 ? '未过' : '待核') + '）'),
            ...prerequisites,
          ].join('、'),
  }
}
const gateStatus4 = (g) =>
  g.reviewOnly
    ? g.result === 2
      ? '模拟门禁未通过'
      : '仅供复盘'
    : ['暂不放行 · 证据待核', '可放行', '暂不放行'][g.result]
const gateTag = (g) => tag(gateStatus4(g), g.reviewOnly ? 'blue' : ['orange', 'green', 'red'][g.result])
const gateList = (g, mini) =>
  mini
    ? '<div class="gatelist3">' +
      g.tests
        .map((t) =>
          btn(
            'go:' + t.page,
            `<i class="sign3 s${t.status}">${['·', '✓', '×'][t.status]}</i><span>${t.name}</span>${text(t.msg)}${ic('right', 13)}`,
            'gate3',
          ),
        )
        .join('') +
      '</div>'
    : adaptive4(
        ['判定条件', '结果', '实测', '依据与限制', ''],
        g.tests.map((t) => [
          strong(t.name),
          decision3(t.status),
          e(t.msg),
          e(t.desc),
          btn('go:' + t.page, '查看', 'link', 'right'),
        ]),
      )
function gate() {
  const r = getRun() || primary()
  const h = head(
    '上线门禁',
    row(btn('policy', '门禁配置', '', 'settings'), r ? btn('saveGate', '留存结论', 'primary', 'arch') : ''),
    '离线评估只记录建议，不会执行发布。',
  )
  if (!r) return h + batchEmptyRun()
  const a = target(r),
    g = judgeGate(r, a)
  return (
    h +
    spread(
      row(runSelect(p.runs, r), agentSel(r)),
      row(tag('规则 v' + p.controls.rev, 'blue'), tag('评测集 ' + ver(r.v))),
    ) +
    box(
      '门禁结论',
      padbox(
        spread(
          row(gateTag(g), strong(g.summary)),
          r.status === '已完成' ? jump('report', r, '打开报告') : jump('run', r, '执行记录'),
        ),
      ) + gateList(g, false),
      text('#' + r.id + ' · ' + r.kind),
    ) +
    box(
      '判定前提',
      padbox(
        spread(
          row(
            tag(g.cal.ok ? '已满足' : '待校准', g.cal.ok ? '' : 'red'),
            strong('裁判校准'),
            text(g.cal.reason),
          ),
          btn('go:calibrate', '去校准', 'link', 'right'),
        ),
        text(
          '仅完整实测或正式导入可评估放行。要求非挑战题至少 ' +
            limits4(p.controls).rounds +
            ' 轮，缺证据就拦下。基线取同批指定的对照对象，否则取上一完整批次。',
        ),
      ),
    ) +
    suitePanel4(r, a, gateBaseline4(r, a)) +
    box(
      '决策记录',
      p.auditTrail.length
        ? table(
            ['时间', '范围', '结果', ''],
            p.auditTrail.map((item, i) => [
              e(item.at),
              e(item.name),
              item.g ? gateTag(item.g) : tag('策略变更'),
              btn('gateLog:' + i, '快照', 'link'),
            ]),
          )
        : padbox(text('留存后，规则与判定依据将一起保存在本机。')),
    )
  )
}
const num3 = (label, name, value, min = 0, max = 100) =>
  field(label, name, value, 0, 'type="number" required min="' + min + '" max="' + max + '"')
function policy(global = false) {
  const a = limits4(global ? db.gateTemplate : p.controls)
  modal(
    global ? '公司默认门禁 · 仅用于新项目' : '项目门禁配置',
    note('四条门禁同时生效，不能关闭基线、性能或模型校准。纯挑战题只观察。跨集题仍按其他所属集验收。') +
      two(
        num3('最低作答通过率（%）', 'rate', a.rate, 85),
        num3('每题至少执行轮数', 'rounds', a.rounds, 3, 20),
      ) +
      text('默认把耗时或花费上涨超过 10% 视为明显恶化，可调整。') +
      two(
        num3('耗时增幅上限（%）', 'time', a.time, 0, 500),
        num3('成本增幅上限（%）', 'cost', a.cost, 0, 500),
      ) +
      two(
        num3('一致率最低值（%）', 'accuracy', a.accuracy, 80),
        num3('最少有效检查数', 'min', a.min, 10, 20),
      ) +
      field('修改说明', 'reason', '更新验收标准'),
    (f) => {
      const c = { rev: a.rev + 1 }
      for (const k of ['rate', 'accuracy', 'time', 'cost', 'min', 'rounds']) c[k] = Number(f[k])
      for (const k of ['performance', 'calibration', 'compare']) c[k] = true
      if (global) db.gateTemplate = c
      else {
        p.controls = c
        p.auditTrail.unshift({ at: stamp(), name: f.reason, controls: copy(c) })
      }
      close()
      render()
      toast('已保存门禁规则')
    },
    '保存为新版本',
  )
}
Object.assign(v3Actions, {
  policy: () => policy(),
  defaultGate: () => policy(true),
  saveGate: () => {
    const r = getRun(),
      a = target(r)
    p.auditTrail.unshift({
      at: stamp(),
      name: '#' + r.id + ' · ' + a.name,
      g: judgeGate(r, a),
      controls: limits4(p.controls),
    })
    render()
    toast('门禁快照已保存在本机')
  },
  gateLog: (i) => {
    const x = p.auditTrail[i]
    modal(
      '决策快照',
      strong(x.name) +
        text(x.at) +
        (x.g
          ? row(gateTag(x.g), text(x.g.summary)) +
            table(
              ['条件', '结果', '详情'],
              x.g.tests.map((t) => [t.name, decision3(t.status), t.msg + '　' + t.desc]),
            )
          : '') +
        text(
          '门禁 v' +
            x.controls.rev +
            ' · 通过率 ' +
            x.controls.rate +
            '% · ' +
            x.controls.rounds +
            ' 轮 · 一致率 ' +
            x.controls.accuracy +
            '% · 至少 ' +
            x.controls.min +
            ' 项',
        ),
      null,
      '',
      true,
    )
  },
})
