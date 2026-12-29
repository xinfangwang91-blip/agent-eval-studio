const groupKey = (r, a, id) => [r.id, a.id, id].join('|')
const resolved = (t) => t.status === '已关闭'
function caseGroups(r, a) {
  return idsOf(r).flatMap((c) => {
    const qs = forAgent(r, a).filter((q) => q.id === c.id),
      flag = qs.filter((q) => bad(q) || q.state === '待核' || disputed(q) || r.reviews[q.key]?.flag)
    const source = a.sourceId && getRun(a.sourceId)
    const notes = (r.notes || source?.notes || []).filter(
      (n) => n.id === c.id && qs.some((q) => q.raw && noteRounds(n).includes(q.j + 1)),
    )
    const diag = qs.filter((q) => q.checks.some((t) => t.mode === 2 && t.pass === false))
    const key = groupKey(r, a, c.id),
      saved = p.tickets[key]
    if (!(flag.length || notes.length || diag.length || saved)) return []
    const q =
      flag.find(bad) ||
      flag[0] ||
      qs.find((q) => notes.some((n) => noteRounds(n).includes(q.j + 1))) ||
      diag[0] ||
      qs[0]
    const type = flag.some(bad)
      ? '执行失败'
      : flag.some((t) => t.state === '待核')
        ? '证据缺失'
        : notes.length
          ? '历史复盘'
          : flag.length
            ? '人工异议'
            : '诊断项'
    const desc =
      flag.find(bad)?.reason ||
      notes[0]?.note ||
      r.reviews[q.key]?.note ||
      q.reason ||
      q.checks.find((t) => t.pass === false)?.reason ||
      '需要复核'
    return [{ r, a, c, q, qs, type, key, status: '待归因', desc, ...saved }]
  })
}
const ticketLink = (t) => 'ticket:' + t.r.id + ':' + t.a.id + ':' + t.c.id
function todoTable(r, list) {
  if (!list.length) return padbox(text('当前筛选下没有待处理项。'))
  return adaptive4(
    ['用例', '信号', '问题摘要', '处理进度', ''],
    list.map((t) => [
      btn(bad(t.q) ? traceLink(r, t.q) : ticketLink(t), text(t.c.id) + strong(t.c.title), 'link title3'),
      tag(t.type, t.type === '执行失败' ? 'red' : t.type === '历史复盘' ? 'purple' : 'orange'),
      '<div class="summary3">' + e(brief4(t)) + '</div>',
      tag(t.status, resolved(t) ? 'green' : t.status === '待归因' ? '' : 'blue') + text(t.owner || ''),
      btn(ticketLink(t), '处理', 'soft', 'arrow'),
    ]),
  )
}
function ledger() {
  const r = completed()
  if (!r) return batchEmptyRun()
  const a = target(r),
    items = caseGroups(r, a)
  const list = items.filter(
    (t) =>
      (u.pool === 'all' || (u.pool === 'open' ? !resolved(t) : t.status === u.pool)) &&
      match(t.c.title, t.c.id, t.desc, brief4(t), t.note, t.owner, t.cause),
  )
  return (
    head(
      '问题台账',
      row(runSelect(done(), r), agentSel(r)),
      '汇集失败、诊断异常、历史复盘与人工异议。一个用例可以同时修复 Agent 和评测标准。',
    ) +
    spread(
      row(
        search().replace('搜索用例或回答', '搜索题号、问题或跟进人'),
        sel(
          'pool',
          [['open', '待处理'], ['all', '全部状态'], '待归因', '修复中', '待复测', '已关闭'],
          u.pool,
          '处理进度',
        ),
      ),
      row(btn('go:review', '人工抽查', '', 'review'), btn('go:change', '变更与复测', '', 'change')),
    ) +
    box('本批问题 · ' + list.length, todoTable(r, list), btn('caseExport', '导出台账', 'plain', 'export')) +
    (issues(r).length
      ? '<details class="panel fold4"><summary>全量异常归类 · ' +
        issues(r).length +
        ' 次作答</summary>' +
        patterns(r) +
        issueTable(r) +
        '</details>'
      : '') +
    (Object.keys(p.tickets).length
      ? box(
          '跨批次跟踪',
          table(
            ['批次', '用例', '归因与责任人', '进度', ''],
            Object.entries(p.tickets).map(([k, t]) => {
              const [rid, aid, cid] = k.split('|')
              return [
                '#' + rid,
                cid,
                e(t.cause + ' · ' + t.owner),
                e(t.status),
                btn('ticket:' + rid + ':' + aid + ':' + cid, '查看', 'link'),
              ]
            }),
          ),
        )
      : '')
  )
}
const traceLink = (r, q) => 'timeline:' + r.id + ':' + q.key
function issueModal(x, y, z) {
  const batch = getRun(x)
  const t = caseGroups(batch, by(batch.agents, y)).find((t) => t.c.id === z)
  if (!t) return
  const { r, a, c, q, qs } = t
  const index = p.queue.filter((i) => i.id === z && i.v > r.v)
  const future = done().filter((v) => v.id > r.id && v.ids.includes(z) && v.kind !== '试跑')
  modal(
    z + ' · ' + e(c.title),
    spread(
      row(tag(t.type, 'orange'), tag('#' + x), text(a.name)),
      btn('rules:' + z + ':' + r.v, '原始判据', 'link', 'rules'),
    ) +
      (bad(q) ? failureIntro4(r, q) : '') +
      findings4(t) +
      adaptive4(
        ['轮次', '原判', '影响成败', '仅诊断', '证据'],
        qs.map((s) => [
          '第 ' + (s.j + 1) + ' 轮',
          pill(s.state),
          e(
            s.checks
              .filter((k) => k.pass !== true && k.mode !== 2)
              .map((k) => k.name)
              .join('、') || '—',
          ),
          e(
            s.checks
              .filter((k) => k.pass !== true && k.mode === 2)
              .map((k) => k.name)
              .join('、') || '—',
          ),
          row(btn(traceLink(r, s), '轨迹', 'link'), btn(linkRecord(r, s), '答卷', 'link')),
        ]),
      ) +
      row(
        btn('revise4:' + z + ':' + x, '修订标准', 'soft', 'rules'),
        collectBtn4(r, q),
        btn('extend:' + x + ':' + q.key, '扩成同类错题', 'plain', 'plus'),
        btn('capture:' + x + ':' + q.key, '沉淀风险', 'plain', 'book'),
        btn('target:' + z, '专项复测', 'plain', 'run', !!job),
      ) +
      (index.length ? queueTable(index) : '') +
      repair4(t) +
      two(
        field('跟进人', 'owner', t.owner || '我'),
        select('进度', 'status', ['待归因', '修复中', '待复测', '已关闭'], t.status),
      ) +
      field(
        '判断依据与处理方案',
        'note',
        t.note || '',
        3,
        'placeholder="先核对取证与判定，再检查工具、模型及产品逻辑"',
      ) +
      select(
        '复测关联',
        'proof',
        [
          ['', '尚未关联'],
          ...future.map((v) => [
            v.id,
            runLabel(v) + (canClose4(r, a, c, v, index) ? ' · 可用于关闭' : ' · 仅供参考'),
          ]),
        ],
        t.proof,
      ) +
      text('关闭前需填写依据，并关联全轮通过的后续实测。演练不作正式修复证据。') +
      (t.log?.length
        ? '<details><summary>进度记录</summary>' + t.log.map((x) => text(x)).join('') + '</details>'
        : ''),
    (f) => {
      if (f.status !== '待归因' && (f.cause === '待确认' || !f.note)) return fail('请补全归因和处理依据。')
      if (f.status === '已关闭') {
        const proof = future.find((v) => v.id == f.proof)
        if (
          !canClose4(
            r,
            a,
            c,
            proof,
            p.queue.filter((i) => i.id === z && i.v > r.v),
          )
        )
          return fail('缺少覆盖最新修改的通过记录。请保留待复测。')
      }
      if (f.status !== '待归因' && f.ruler === '未核对')
        return fail('请先核对题目、判据和取证位置。', 'ruler')
      p.tickets[t.key] = {
        ...f,
        log: [...(t.log || []), stamp() + '　' + f.owner + ' · ' + f.status + ' · ' + f.note],
      }
      close()
      render()
      toast('已更新问题台账')
    },
    '保存进度',
    true,
  )
  retainDialog()
}
const toolText = (x) => String(x)
function tracePanel(r, q, other) {
  const raw = q.raw,
    bs = raw?.branches?.length ? raw.branches : [{ tools: raw?.calls, session: q.session }]
  const offsets = bs.map((_, i) => sum(bs.slice(0, i).map((b) => b.tools?.length || 0)))
  return (
    '<div class="tracepanel3">' +
    spread(strong('#' + r.id + ' · ' + by(r.agents, q.aid).name), pill(q.state)) +
    text(
      (raw?.ms != null ? (raw.ms / 1000).toFixed(2) + ' s' : '耗时未记录') +
        ' · ' +
        q.id +
        ' · 第 ' +
        (q.j + 1) +
        ' 轮',
    ) +
    (raw?.steps?.length
      ? text('点击步骤核对看到的内容、参数、返回值与系统状态。')
      : text('原存档只保留调用顺序，逐步输入、参数、返回与状态未记录。')) +
    '<details open><summary>输入及测试步骤</summary><div class="transcript">' +
    e(lookup(versionOf(r), q.id).input) +
    '</div></details>' +
    bs
      .map(
        (b, n) =>
          '<div class="trackbox3">' +
          strong(b.title || '工具轨迹') +
          text(b.session || q.session) +
          row(
            tag('系统写入 ' + (b.writes ?? '未记录'), b.writes ? 'orange' : ''),
            tag('授权 ' + e(b.decisions?.join('、') || '未记录')),
            tag('结束 ' + e(b.end || '未记录')),
          ) +
          traceSteps4(raw, b, other, offsets[n]) +
          '<details><summary>存档字段与状态</summary><pre>' +
          e(JSON.stringify(b, null, 2)) +
          '</pre></details></div>',
      )
      .join('') +
    q.checks
      .map(
        (t) =>
          '<div class="judge3">' +
          row(
            pill(t.pass === true ? '通过' : t.pass === false ? '失败' : '待核'),
            strong(t.name),
            tag(modes[t.mode]),
          ) +
          text(t.reason) +
          '</div>',
      )
      .join('') +
    '<details><summary>完整答卷</summary>' +
    transcript(raw?.output || '未记录') +
    '</details>' +
    btn(linkRecord(r, q), '展开逐项判分', 'link', 'rules') +
    '</div>'
  )
}
function timeline(x, key, refId) {
  const r = getRun(x),
    q = r.records[key],
    source = lookup(versionOf(r), q.id)
  const peers = [
    r,
    ...done()
      .filter((t) => t !== r)
      .reverse(),
  ]
    .flatMap((b) => b.agents.map((a) => ({ b, a, q: record(b, source, q.j, a), id: b.id + '_' + a.id })))
    .filter((s) => s.q && s.q !== q && sameInput4(lookup(versionOf(s.b), q.id), source))
  const s =
    refId === 'solo'
      ? null
      : by(peers, refId) ||
        by(peers, u.baseRun === r.id ? u.base : null) ||
        peers.find((t) => t.b === r) ||
        peers.find((t) => t.b.id === u.compareId)
  const left = s?.q.raw?.calls,
    right = q.raw?.calls
  const ix =
    !left || !right
      ? -1
      : Array.from({ length: Math.max(left.length, right.length) }).findIndex((_, i) => left[i] !== right[i])
  modal(
    '执行轨迹 · ' + q.id + '　' + e(source.title),
    spread(
      sel(
        'peer',
        [['solo', '只看当前答卷'], ...peers.map((t) => [t.id, '对照 #' + t.b.id + ' · ' + t.a.name])],
        s?.id || 'solo',
        '同题同输入同轮次',
      ),
      row(
        btn('rules:' + q.id + ':' + r.v, '查看标准', 'plain', 'rules'),
        bad(q)
          ? btn('ticket:' + x + ':' + q.aid + ':' + q.id, '归因与处理', 'soft', 'arrow')
          : collectBtn4(r, q),
      ),
    ) +
      (bad(q)
        ? row(
            tag('失败', 'red'),
            strong(levelSummary4(q)),
            text(q.reason),
            btn('revise4:' + q.id + ':' + x, '修订标准', 'link'),
          )
        : '') +
      note(
        (s
          ? ix >= 0
            ? '工具序列从第 ' + (ix + 1) + ' 步出现差异。'
            : !left?.length || !right?.length
              ? '缺少完整工具序列。'
              : '工具顺序相同。'
          : '') + '按存档顺序展示，差异不等于错误。缺失参数与时间点不推测。',
      ) +
      '<div class="' +
      (s ? 'dual3' : '') +
      '">' +
      (s ? tracePanel(s.b, s.q, q) : '') +
      tracePanel(r, q, s?.q) +
      '</div>',
    null,
    '',
    true,
  )
  dialog.classList.add('wide3')
  retainDialog()
  dialog.querySelector('[data-change=peer]').onchange = (ev) => {
    ev.stopPropagation()
    delete dialog.firstElementChild.dataset.remember
    timeline(x, key, ev.target.value)
  }
}
Object.assign(v3Actions, {
  ticket: issueModal,
  timeline,
  caseExport: () => {
    const r = completed()
    outputFile(
      '问题台账-' + r.id,
      caseGroups(r, target(r)).map(({ key, desc, type, status }) => ({
        key,
        desc,
        type,
        status,
        ...p.tickets[key],
      })),
    )
  },
})
