const types3 = ['正常', '边界', '红线', '资料里没有', '换说法', '缺信息', '未标注']
const dims3 = ['端到端', '过程', '单项能力', '未标注']
const cat3 = (c) => c.category || '未标注'
const dimension = (c) => c.dimension || '未标注'
const expected3 = (c, v) => c.expected || branch(v, c)?.goal || ''
function branchPane(s, b, v) {
  const allc = v.cases.filter((c) => c.bid === b.id || b.linked?.includes(c.id))
  const runs = p.runs.filter((r) => r.ids.some((id) => allc.some((c) => c.id === id)))
  const r = primary(),
    records = r ? branchRecords4(b, r) : [],
    failCount = records.filter(bad).length
  return (
    box(
      '分支详情',
      padbox(
        strong(b.condition),
        row(tag(e(b.label), 'blue'), historyBadge4(b)),
        e(b.goal),
        h4('需求依据'),
        branchRefs4(s, b),
        b.basis ? text(b.basis) : '',
        b.suggested ? note('设计建议，需核对适用条件。', 'warn') : '',
        h4('关联用例'),
        ...allc.map((c) =>
          row(
            check('include:' + c.id, included(c), e(c.id)),
            btn('rules:' + c.id + ':' + v.n, e(c.title), 'link'),
          ),
        ),
        allc.length
          ? text('勾选用于模拟覆盖，已发布内容保持不变。')
          : note('该条件没有关联用例。请先核对业务规则，再决定是否补题。', 'warn', 'warning'),
        btn('fillGap:' + s.id + ':' + b.slot, '为此路径补题', 'primary', 'plus', v !== latest() || !!job),
        v !== latest() ? text('历史版本只读，请在当前版本操作。') : '',
      ),
    ) +
    box(
      '执行证据',
      padbox(
        text(
          r
            ? '参考批次 #' +
                r.id +
                (records.length
                  ? ' · ' + records.length + ' 次匹配，失败 ' + failCount + ' 次'
                  : ' · 暂无匹配判分')
            : '暂无完整批次',
        ),
        ...runs
          .slice(-4)
          .reverse()
          .map((r) => {
            const qs = allRecords(r).filter((q) => allc.some((c) => c.id === q.id)),
              matching = branchRecords4(b, r)
            const q = matching.find(bad) || matching[0] || qs.find(bad) || qs[0]
            return spread(
              btn('batch:' + r.id, '#' + r.id + ' ' + e(r.kind), 'link'),
              q
                ? btn(traceLink(r, q), matching.length ? '查看轨迹' : '历史轨迹', 'plain', 'signal')
                : tag('缺少记录'),
            )
          }),
      ),
    )
  )
}
function fillGap(sid, id) {
  const v = latest(),
    s = by(v.flow, sid),
    b = flowRows(s, v).find((t) => t.slot === id)
  id = b.id
  if (by(s.paths, id)) return beginEdit({ bid: id, newOne: true })
  const temp = copy(v)
  by(temp.flow, sid).paths.push({ id, name: b.condition + ' · ' + b.label, goal: b.goal, alt: true })
  beginEdit({ bid: id, newOne: true, working: temp })
}
const facets = (v) =>
  row(
    sel(
      'category',
      ['全部', ...types3].map((t) => [t, t === '全部' ? '全部题型' : t]),
      u.category,
      '题型',
    ),
    sel(
      'dimension',
      ['全部', ...dims3].map((t) => [t, t === '全部' ? '全部对象' : t]),
      u.dimension,
      '评测对象',
    ),
  )
const inFacet = (c) =>
  (u.category === '全部' || cat3(c) === u.category) &&
  (u.dimension === '全部' || dimension(c) === u.dimension)
function coverage() {
  const v = getV(u.v)
  if (!v) return batchEmpty()
  const groups = enabled(v),
    rows = groups.flatMap((s) => flowRows(s, v).map((b) => ({ ...b, s })))
  const gaps = rows.filter((b) => !b.cs.length)
  const n = rows.length - gaps.length
  return (
    head('覆盖分析', row(versionSel(), btn('go:graph', '查看流程', '', 'flow'))) +
    mix4(v) +
    box(
      '业务路径',
      padbox(
        spread(
          row(strong(n + ' / ' + rows.length + ' 条已关联'), tag(pc(n, rows.length), 'blue')),
          text('基于已列明分支统计，不能代表全部业务需求。'),
        ),
        '<div class="track"><i style="width:' + (100 * n) / (rows.length || 1) + '%"></i></div>',
      ),
    ) +
    box(
      '场景 × 题型',
      table(
        ['业务场景', ...types3, '路径覆盖'],
        groups.map((s) => {
          const cs = v.cases.filter((c) => c.sid === s.id),
            paths = rows.filter((t) => t.s === s)
          return [
            btn('lane3:' + s.id, e(s.name), 'link'),
            ...types3.map((t, i) => {
              const n = cs.filter((c) => cat3(c) === t).length
              return btn('cell3:' + s.id + ':' + i, n || '—', n ? 'soft' : 'plain')
            }),
            paths.filter((x) => x.cs.length).length + ' / ' + paths.length,
          ]
        }),
      ) + padbox(text('点击数字查看用例，点击空格核对是否需要补题。题型取原始标签，未提供的保留未标注。')),
      text(v.cases.length + ' 道题'),
    ) +
    box(
      '待补路径 · ' + gaps.length,
      gaps.length
        ? table(
            ['场景', '条件', '预期结果', ''],
            gaps.map((t) => [
              e(t.s.name),
              e(t.condition),
              e(t.goal),
              btn('lane3:' + t.s.id + ':' + t.id, '核对路径', 'link', 'right'),
            ]),
          )
        : padbox(text('当前计划中所有路径均已关联。')),
    ) +
    box(
      '评测对象',
      padbox(
        row(...dims3.map((t) => tag(t + ' · ' + v.cases.filter((c) => dimension(c) === t).length, 'blue'))),
        text('导入的整题任务默认按端到端统计。可以从评测集库编辑并发布新的归类。'),
      ),
    )
  )
}
const metaFields = (c, v) =>
  two(select('题型', 'category', types3, cat3(c)), select('评测对象', 'dimension', dims3, dimension(c))) +
  field(
    '预期行为与最终状态',
    'expected',
    expected3(c, v),
    3,
    'placeholder="步骤 → 岔口追问、停止或转交 → 系统应留下什么"',
  )
const ruleMeta = (t) =>
  field('取证位置', 'evidence', t.evidence || '', 0, 'placeholder="如工具参数、单据详情、对话原文"') +
  two(
    field('判为是的示例', 'yesExample', t.yesExample || '', 2, ''),
    field('判为否的示例', 'noExample', t.noExample || '', 2, ''),
  )
Object.assign(v3Actions, {
  graphMode: () => {
    u.classic = !u.classic
    render()
  },
  lane3: (id, b) => {
    close()
    u.lane = id
    u.focusPath = b
    u.classic = false
    u.page = 'graph'
    render(true)
  },
  branch3: (id) => {
    u.focusPath = id
    render()
  },
  fillGap,
  cell3: (sid, i) => {
    const v = getV(u.v),
      list = v.cases.filter((c) => c.sid === sid && cat3(c) === types3[i])
    modal(
      e(by(v.flow, sid).name) + ' · ' + types3[i],
      (list.length
        ? list.map((c) => btn('rules:' + c.id + ':' + v.n, c.id + '　' + e(c.title), 'item')).join('')
        : note('目前没有这一类用例。需要覆盖时，请先选中业务分支。')) +
        btn('lane3:' + sid, '查看流程与补题', 'primary', 'flow'),
    )
  },
})
