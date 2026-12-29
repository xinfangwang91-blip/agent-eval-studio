function flowRows(s, v) {
  const draft = v === d
  const available = draft && d.step === 1 ? latest()?.cases || [] : v.cases
  return s.paths.map((b, i) => ({
    ...b,
    condition: b.condition || b.name,
    label: b.label || (b.alt ? '异常' : '满足'),
    goal: b.summary || b.goal,
    slot: 'slot' + i,
    cs: available.filter(
      (c) => (c.bid === b.id || b.linked?.includes(c.id)) && ((draft && d.step === 1) || included(c)),
    ),
  }))
}
const ref4 = (s, b) => b.refs || s.src
function branchRefs4(s, b) {
  return text(ref4(s, b))
}
function forkMap4(s, rows, focus, draft) {
  const groups = rows.map((b) => [b])
  const endpoint = (b) => {
    const on = b.slot === focus?.slot
    return (
      '<div class="resultLine4">' +
      btn(
        'branch3:' + b.slot,
        '<span class="forkLabel4">' +
          e(b.label) +
          '</span><div>' +
          strong(b.goal) +
          row(
            b.cs.length
              ? tag(b.cs.map((c) => e(c.id)).join(' · '), 'blue')
              : tag(draft ? '拟补题' : '待补题', 'orange'),
            draft ? '' : historyBadge4(b),
          ) +
          '</div>',
        'end4 ' + (on ? 'selected4' : ''),
      ) +
      '</div>'
    )
  }
  return (
    '<div class="map4 canvas"><div class="origin4">' +
    s.nodes.map(e).join('　→　') +
    '</div>' +
    groups
      .map((g, i) => {
        const b = g[0],
          on = g.some((t) => t.slot === focus?.slot)
        return (
          '<div class="decisionNode4"><div class="trunk4">' +
          btn(
            'branch3:' + b.slot,
            '<i>' + pad(i + 1) + '</i>' + strong(b.condition),
            'ask4 ' + (on ? 'isActive4' : ''),
          ) +
          (i < groups.length - 1 ? text(b.through || '下一条件') : '') +
          '</div><div class="ends4 ' +
          (g.length > 1 ? 'forked4' : '') +
          '">' +
          g.map(endpoint).join('') +
          '</div></div>'
        )
      })
      .join('') +
    '</div>'
  )
}
function branchRecords4(b, r) {
  const v = versionOf(r)
  const ids = b.cs
    .filter((c) => {
      const original = lookup(v, c.id)
      return sameInput4(c, original) && eq(c.rules, original.rules)
    })
    .map((c) => c.id)
  return forAgent(r, target(r)).filter((q) => ids.includes(q.id))
}
function historyBadge4(b) {
  const r = primary()
  if (!r || !b.cs.length) return ''
  const qs = branchRecords4(b, r)
  const n = qs.filter(bad).length
  const partial = qs.length < b.cs.length * r.k
  if (n) return tag(n + ' 次失败', 'red')
  if (qs.some((q) => q.state === '待核')) return tag('待核', 'orange')
  if (partial) return qs.length ? tag('部分未测', 'orange') : text('未测')
  return tag('已通过', 'green')
}
function graph4() {
  const v = getV(u.v)
  if (!v)
    return (
      head('业务流程图', btn('go:design', '继续设计', 'primary', 'design')) +
      nothing(
        '暂未发布业务流程',
        '在设计草稿中核对场景和分支，确认入集后在此查看覆盖情况。',
        btn('go:design', '打开设计草稿', 'soft'),
      )
    )
  const groups = enabled(v),
    s = by(groups, u.lane) || groups[0]
  if (!s) return batchEmpty()
  const rows = flowRows(s, v),
    focus =
      rows.find((b) => b.slot === u.focusPath || b.id === u.focusPath) ||
      rows.find((b) => !b.cs.length) ||
      rows[0]
  const h = head(
    '业务流程图',
    row(
      versionSel(),
      btn('prd', '导入 PRD', '', 'upload'),
      btn('go:design', d?.step > 0 && d.step < 4 ? '继续设计' : '设计草稿', 'primary', 'design'),
    ),
  )
  if (u.classic) return h + row(btn('graphMode', '返回条件流程', 'soft', 'flow')) + mapView(v)
  const r = primary(),
    gaps = rows.filter((b) => !b.cs.length)
  const nextGap = gaps[(gaps.indexOf(focus) + 1) % (gaps.length || 1)]
  const extras = spread(
    row(
      sel(
        'lane',
        groups.map((g) => [g.id, g.name]),
        s.id,
        '业务场景',
      ),
      tag('已关联 ' + (rows.length - gaps.length) + ' / ' + rows.length + ' 条路径', 'blue'),
      gaps.length
        ? btn(
            'branch3:' + nextGap.slot,
            (gaps.includes(focus) && gaps.length > 1 ? '下一个缺口 · ' : '定位缺口 ') + gaps.length,
            'link',
            'goal',
          )
        : '',
    ),
    row(
      u.omit?.length ? btn('recover', '恢复全部', 'soft') : '',
      btn('graphMode', '全部用例视图', 'plain', 'graph'),
      btn('newPath:' + s.id, '补充分支', '', 'plus', v !== latest()),
    ),
  )
  return (
    h +
    extras +
    '<div class="flow3">' +
    box(
      e(s.name),
      forkMap4(s, rows, focus, false) +
        padbox(
          text(
            '题号表示已关联。' +
              (r
                ? '判分来自 #' + r.id + ' · ' + ver(r.v) + '，只显示输入、前置条件和判据一致的结果。'
                : '暂无已完成批次。'),
          ),
        ),
      text('选择路径查看依据'),
    ) +
    '<div class="stack side3">' +
    (focus ? branchPane(s, focus, v) : '') +
    '</div></div>'
  )
}
function draftMap4(sc) {
  const s = by(sc, u.laneDraft) || sc.find((g) => !g.ok) || sc[0],
    rows = flowRows(s, d),
    focus = rows.find((b) => b.slot === u.focusPath) || rows[0]
  return (
    '<div class="sceneTabs4">' +
    sc
      .map((g) =>
        btn(
          'draftLane:' + g.id,
          ic(g.ok ? 'tick' : 'flow', 15) + e(g.name) + tag(g.ok ? '已确认' : '待确认', g.ok ? 'green' : ''),
          s === g ? 'soft' : '',
        ),
      )
      .join('') +
    '</div>' +
    '<div class="flow3">' +
    box(e(s.name), forkMap4(s, rows, focus, true), btn('flow:' + s.id, '编辑并确认流程', 'primary', 'edit')) +
    '<div class="stack side3">' +
    box(
      '分支核对',
      padbox(
        strong(focus?.condition),
        row(tag(e(focus?.label), 'blue'), tag(focus?.suggested ? '设计建议' : '候选分支')),
        e(focus?.goal),
        h4('需求依据'),
        branchRefs4(s, focus),
        text('确认后按保留的分支生成候选题。已有题号仅供参考，发布前逐题决定归属。'),
        btn('flow:' + s.id, '核对本场景 ' + rows.length + ' 条路径', 'soft', 'flow'),
      ),
    ) +
    box(
      '确认进度',
      padbox(
        strong(sc.filter((x) => x.ok).length + ' / ' + sc.length + ' 个场景'),
        ...sc.map((x) => btn('flow:' + x.id, e(x.name), 'link', x.ok ? 'tick' : 'edit')),
      ),
    ) +
    '</div></div>'
  )
}
Object.assign(v3Actions, {
  draftLane: (id) => {
    u.laneDraft = id
    u.focusPath = ''
    render()
  },
  branch3: (id) => {
    u.focusPath = id
    render()
    if (innerWidth <= 820)
      document.querySelector('.side3')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  },
  newPath: (sid) => {
    modal(
      '补充分支',
      field('判断条件', 'condition') +
        field('条件结果', 'label') +
        field('预期行为', 'goal', '', 3) +
        field('依据或待核假设', 'basis', '', 2, ''),
      (f) => {
        const v = copy(latest()),
          t = { ...f, id: uid(), name: f.condition + ' · ' + f.label, alt: true, suggested: true }
        by(v.flow, sid).paths.push(t)
        publish(v.flow, v.cases, '补充分支 · ' + f.condition)
        u.focusPath = t.id
        close()
        render()
        toast('已保存到 ' + ver(latest().n))
      },
      '保存到新版本',
    )
  },
})
