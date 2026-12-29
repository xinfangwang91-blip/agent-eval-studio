// V3 navigation and project state
Object.assign(paths, {
  home: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  gate: 'M12 2 3 6v5c0 5 5 9 9 11 4-2 9-6 9-11V6zM8 12l3 3 5-6',
  cases: 'M4 5h16v16H4zM9 3h6v4H9zM8 11h8M8 15h5',
  cover: 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',
  calibrate: 'M3 7h18M12 3v17M7 20h10M6 7l-4 8q4 4 8 0L6 7M18 7l-4 8q4 4 8 0l-4-8',
  flask: 'M8 3h8M10 3v6l-7 10q-1 2 2 2h14q3 0 2-2L14 9V3M7 14h10',
  trend: 'M3 17l6-6 4 4 8-10M15 5h6v6',
  goal: 'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8M16 8V4l4-3v4h3l-3 3Z',
  signal: 'M2 12h5l3-8 4 16 3-8h5',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
  arch: 'M3 4h18v5H3zM5 9v11h14V9M10 13h4',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  foldnav: 'M3 4h18v16H3zM9 4v16',
  settings: 'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
})
Object.assign(menu, {
  home: '项目概览',
  agents: 'Agent 与版本',
  cover: '覆盖分析',
  flask: '对照实验',
  calibrate: '裁判校准',
  cases: '问题台账',
  review: '人工抽查',
  gate: '上线门禁',
  book: '公司资产库',
})

const v3Actions = {
  scope: (x) => {
    u.scope = x
    render()
  },
  trend: (x) => {
    u.trend = x
    render()
  },
  collapse: () => {
    db.slim = !db.slim
    render()
  },
  openPage: (x, y, z) => {
    if (y) u.run = +y
    if (z) u.focus = z
    go(x)
  },
  newExperiment: () => setup(),
  latest4: () => {
    const s = dialog.querySelector('[data-change=expVersion]')
    s.value = latest().n
    s.dispatchEvent(new Event('change', { bubbles: true }))
  },
  resetHome: () => {
    u.run = primary()?.id
    go('home')
  },
  globalRun: (x) => {
    u.run = +x
    go('run')
  },
  guideLegacy: () =>
    modal(
      '工作台指南',
      note(
        '本地离线版 · ' +
          (persist ? '操作仅保存在这个浏览器内。' : '当前浏览器不支持存储，关闭页面后操作会丢失。') +
          ' 内置案例和答卷均为虚构。',
      ) +
        [
          ['design', '确认核心场景，逐步拆解 PRD'],
          ['graph', '查看条件分支与缺失用例'],
          ['calibrate', '抽取检查项，独立盲评并校准'],
          ['flask', '选择 Agent 和实验变量'],
          ['run', '查看执行记录与逐步轨迹'],
          ['cases', '按证据区分产品问题与判分问题'],
          ['gate', '检查放行条件'],
          ['report', '从报告修订标准并复测'],
          ['book', '将经验复用到其他项目'],
        ]
          .map(([k, t]) => btn('go:' + k, t, 'item', k))
          .join('') +
        row(
          btn('guide', '原有功能指南', 'plain', 'help'),
          btn('reset', '重置所有项目', 'dangerlink', 'history'),
        ),
    ),
}
const onChoice = (op, val, el) => {
  if (choice4(op, val, el)) return true
  if (['category', 'dimension', 'lane', 'pool', 'asset'].includes(op)) {
    u[op] = val
    u.focusPath = ''
    render()
    return true
  }
  if (op === 'homeRun') {
    u.base = null
    u.baseRun = u.run = +val
    u.compareId = u.compareA = null
    u.focus = getRun().agents.at(-1).id
    render()
    return true
  }
  if (op === 'expVersion') {
    setup(+val, null, el.form)
    return true
  }
  return false
}
const primary = (pr = p) =>
  pr.runs.filter((r) => r.kind === '完整评测' && r.status === '已完成').at(-1) ||
  pr.runs.filter((r) => r.status === '已完成').at(-1)
const completed = () => (getRun()?.status === '已完成' ? getRun() : primary())
function prepare() {
  p.cal ??= []
  p.tickets ??= {}
  p.controls ??= copy(db.gateTemplate || defaults3)
  p.auditTrail ??= []
  p.lanes ??= []
  db.assets ??= []
}
const seg3 = (key, opts, val) =>
  '<div class="seg3">' +
  opts.map(([x, t]) => btn(key + ':' + x, t, val === x ? 'sel3' : '')).join('') +
  '</div>'
const newExpBtn = () => btn('newExperiment', '新建评测', 'primary', 'plus', !!job || !latest())
const jump = (page, r, label, cls = 'link') => btn('openPage:' + page + ':' + r.id, label, cls, 'right')
function allProjects() {
  return (
    box(
      '项目质量概览',
      table(
        ['项目', '评测集', '最近完整评测或可用批次', '通过率', '稳定通过', '待复测', ''],
        db.projects.map((pr, i) => {
          const r = primary(pr),
            v = latest(pr),
            a = r?.agents.at(-1),
            qs = r ? allRecords(r).filter((q) => q.aid === a.id && q.state !== '待核') : [],
            full = r?.ids.filter((id) => qs.filter((q) => q.id === id).length === r.k) || []
          return [
            strong(pr.name),
            v ? ver(v.n) + ' · ' + v.cases.length + ' 题' : '未发布',
            r ? '#' + r.id + ' · ' + r.kind : '—',
            pc(qs.filter((q) => !bad(q)).length, qs.length),
            pc(full.filter((id) => qs.filter((q) => q.id === id).every((q) => !bad(q))).length, full.length),
            pr.queue.filter(
              (x) =>
                !pr.runs.some(
                  (r) =>
                    !r.replay &&
                    r.status === '已完成' &&
                    r.kind !== '试跑' &&
                    r.v >= x.v &&
                    r.ids.includes(x.id) &&
                    allRecords(r)
                      .filter((q) => q.id === x.id)
                      .every((q) => q.state === '通过'),
                ),
            ).length,
            btn('project:' + i, '进入', 'link', 'right'),
          ]
        }),
      ),
      btn('newproject', '新建项目', 'soft', 'plus'),
    ) +
    box(
      '各项目完整评测走势',
      padbox(
        ...db.projects.map((pr, i) =>
          spread(
            strong(pr.name),
            row(
              ...pr.runs
                .filter((r) => r.kind === '完整评测' && r.status === '已完成')
                .map((r) => {
                  const q = allRecords(r).filter((x) => x.aid === r.agents.at(-1).id && x.state !== '待核')
                  return tag('#' + r.id + '　' + pc(q.filter((x) => !bad(x)).length, q.length), 'blue')
                }),
              btn('project:' + i, '查看项目', 'link'),
            ),
          ),
        ),
      ),
      text('各项目独立统计，取各批次最后一列 Agent'),
    )
  )
}
function chart3(current) {
  const runs = done()
    .filter((r) => r.kind === '完整评测')
    .slice(-6)
  const opts = [
    ['rate', '通过率'],
    ['once', '至少一次'],
    ['every', '全轮通过'],
  ]
  const n = runs.length
  const vals = runs.map((r) => parseFloat(metrics(r, target(r))[u.trend]))
  const floor = Math.min(50, Math.floor(Math.min(100, ...vals.filter(Number.isFinite)) / 25) * 25)
  const y = (v) => 20 + (135 * (100 - v)) / (100 - floor)
  const xx = (i) => (n === 1 ? 290 : 76 + (i * 450) / (n - 1))
  const xy = vals.map((v, i) => (isFinite(v) ? [xx(i), y(v)] : null)).filter(Boolean)
  const line = xy.map((t) => t.join(',')).join(' ')
  const threshold = p.controls.rate
  const graph = xy.length
    ? `<svg class="chart3" viewBox="0 0 580 196" role="img" aria-label="历次完整评测结果">
 <defs><linearGradient id="fill3" x1="0" x2="0" y1="0" y2="1"><stop stop-color="var(--plot)" stop-opacity=".18"/><stop offset="1" stop-color="var(--plot)" stop-opacity=".01"/></linearGradient></defs>
 ${[100, 75, 50, 25, 0]
   .filter((t) => t >= floor)
   .map(
     (t) =>
       `<path stroke="var(--line)" stroke-dasharray="4 4" d="M48 ${y(t)}H552"/><text x="38" y="${y(t) + 4}" text-anchor="end">${t}%</text>`,
   )
   .join('')}
 ${false ? `<line x1="48" x2="552" y1="${y(threshold)}" y2="${y(threshold)}" stroke="var(--sub)" stroke-dasharray="5 4"/>` : ''}
 <polygon points="${xy[0][0]},155 ${line} ${xy.at(-1)[0]},155" fill="url(#fill3)"/><polyline points="${line}" fill="none" stroke="var(--plot)" stroke-width="3.2" stroke-linejoin="round"/>
 ${runs.map((r, i) => (isFinite(vals[i]) ? `<g data-a="openPage:report:${r.id}" tabindex="0" role="button" aria-label="查看第 ${r.id} 批报告"><title>${e(runLabel(r))}</title><circle cx="${xx(i)}" cy="${y(vals[i])}" r="12" fill="var(--plot)" opacity="${r === current ? 0.13 : 0}"/><circle cx="${xx(i)}" cy="${y(vals[i])}" r="5" fill="#fff" stroke="var(--plot)" stroke-width="3"/><text class="value3" x="${xx(i)}" y="${y(vals[i]) - 10}" text-anchor="middle">${vals[i].toFixed(1)}%</text><text x="${xx(i)}" y="182" text-anchor="middle">#${r.id}</text></g>` : '')).join('')}</svg>`
    : text('尚无完整评测')
  return box(
    '完整评测趋势',
    `<div class="plot3">${row('<span class="legend3"></span>', text('历史成绩'), text('· 仅统计完整批次'))}${graph}${text('点选批次查看报告。历史配置有差异，趋势仅供参考。')}</div>`,
    seg3('trend', opts, u.trend),
  )
}
root.addEventListener('keydown', (ev) => {
  if (['Enter', ' '].includes(ev.key) && ev.target.matches('g[data-a]')) click(ev.target.dataset.a, ev.target)
})
