// Offline calibration. Keep independent answers separate from historical grades.
const labels3 = ['未判', '通过', '失败', '判断不了']
const finalGrade = (s, i) => i.final || (s.two ? (i.a === i.b ? i.a : 0) : i.a)
function calMetrics(s, subset = s.items) {
  const valid = subset.filter((i) => [1, 2].includes(finalGrade(s, i)))
  const y = valid.filter((i) => i.original === finalGrade(s, i)).length,
    n = valid.length
  const pairs = subset.filter((i) => i.a && i.b && i.a !== 3 && i.b !== 3)
  return {
    y,
    n,
    rate: n ? (y / n) * 100 : null,
    complete: subset.every((i) => finalGrade(s, i)),
    human: pc(pairs.filter((i) => i.a === i.b).length, pairs.length),
    mis: valid.filter((i) => i.original === 1 && finalGrade(s, i) === 2).length,
    denied: valid.filter((i) => i.original === 2 && finalGrade(s, i) === 1).length,
  }
}
function calibrate() {
  const r = completed()
  if (!r) return batchEmptyRun()
  const a = target(r),
    sessions = p.cal.filter((s) => s.rid === r.id && s.aid === a.id),
    s = by(sessions, u.session) || sessions[0]
  const h =
    head(
      '裁判校准',
      row(runSelect(done(), r), agentSel(r), btn('calNew', '新建校准', 'primary', 'plus')),
      '按检查项盲评。提交独立判断后，再看原判与分歧。',
    ) + calBanner4(r, a)
  const intro = box(
    '校准流程',
    padbox(
      row(
        tag('01　抽取作答与判据', 'blue'),
        ic('arrow'),
        tag('02　独立盲评', 'blue'),
        ic('arrow'),
        tag('03　裁定分歧', 'blue'),
        ic('arrow'),
        tag('04　修订后复验', 'blue'),
      ),
      text(
        '通过、失败与证据不足分别记录。判断不了的项目不计入一致率，门禁要求至少 ' +
          p.controls.min +
          ' 项有效判定。双人模式在本机轮流操作，不验证身份。',
      ),
    ),
  )
  if (!s)
    return (
      h +
      intro +
      nothing(
        '本批尚无校准记录',
        '可以先抽取 10 个检查项，再按分歧调整标准。',
        btn('calNew', '抽取检查项', 'primary', 'calibrate'),
      )
    )
  const m = calMetrics(s),
    roles = s.two ? ['a', 'b'] : ['a'],
    ready = s.items.every((i) => roles.every((k) => i[k]))
  const tabs = row(
    ...sessions.map((c, i) =>
      btn(
        'calOpen:' + c.id,
        '第 ' + (sessions.length - i) + ' 次 · ' + c.items.length + ' 项',
        c === s ? 'soft' : '',
      ),
    ),
  )
  const work = box(
    '独立评审',
    padbox(
      spread(
        row(
          ...roles.map((k) =>
            btn(
              'blind:' + s.id + ':' + k,
              e(s[k]) + '　' + s.items.filter((i) => i[k]).length + '/' + s.items.length,
              'primary',
              'edit',
              s.items.every((i) => i[k]),
            ),
          ),
          ready
            ? tag(m.complete ? '已完成' : '待裁定', m.complete ? 'green' : 'orange')
            : tag('进行中', 'blue'),
        ),
        text(s.date + ' · ' + s.method + ' · ' + ver(r.v)),
      ),
      text('同批同 Agent 以最近一次校准为准，不足 10 条只能练习。'),
    ),
  )
  if (!ready) return h + tabs + intro + work
  const group = (name, items) => {
    const v = calMetrics(s, items)
    return [
      e(name),
      v.n + '/' + items.length,
      pc(v.y, v.n),
      v.mis,
      v.denied,
      items.filter((i) => finalGrade(s, i) === 3).length,
    ]
  }
  return (
    h +
    tabs +
    work +
    box(
      '校准结果',
      table(
        ['判定来源', '有效 / 抽取', '人机一致率', '误放', '误杀', '证据不足'],
        [
          group('总体', s.items),
          ...uniq(s.items.map((i) => i.kind)).map((k) =>
            group(
              k,
              s.items.filter((i) => i.kind === k),
            ),
          ),
        ],
      ) +
        padbox(
          text(
            '误放指系统判通过、人工判失败。误杀指系统判失败、人工判通过。' +
              (s.two ? ' 人人一致率 ' + m.human : ' 本轮为单人模式。'),
          ),
        ),
      btn('calExport:' + s.id, '导出记录', 'plain', 'export'),
    ) +
    box(
      '逐项记录',
      table(
        ['题号 / 轮次', '检查项', '系统原判', e(s.a), ...(s.two ? [e(s.b)] : []), '最终判断', ''],
        s.items.map((i, n) => {
          const g = finalGrade(s, i)
          return [
            btn('detail:' + r.id + ':' + i.key, i.cid + ' · ' + (r.records[i.key].j + 1), 'link'),
            e(i.name),
            labels3[i.original],
            labels3[i.a],
            ...(s.two ? [labels3[i.b]] : []),
            tag(labels3[g] || '待裁定', !g || g === 3 ? 'orange' : g === i.original ? 'green' : 'red') +
              text(i.note || ''),
            row(
              btn('decide:' + s.id + ':' + n, '裁定', 'link'),
              btn('edit:' + i.cid + ':' + r.id, '修标准', 'plain'),
            ),
          ]
        }),
      ),
      jump('gate', r, '查看门禁'),
    ) +
    intro
  )
}
function calNew() {
  const r = completed(),
    a = target(r),
    items = forAgent(r, a).flatMap((q) =>
      q.checks
        .filter((t) => typeof t.pass === 'boolean')
        .map((t) => ({
          key: q.key,
          cid: q.id,
          rid: t.id,
          name: t.name,
          kind: ['规则', '模型', '规则＋模型', '人工逐题'][t.kind],
          original: t.pass ? 1 : 2,
        })),
    )
  if (!items.length) return modal('暂无可校准的原判', note('请先选择有判定记录的批次。'))
  const core = (i) => {
    const q = r.records[i.key],
      t = by(q.checks, i.rid)
    return grader4(t) && t.mode !== 2 && !challengeOnly(lookup(versionOf(r), q.id))
  }
  const n = items.filter(core).length
  modal(
    '新建校准 · #' + r.id,
    note(
      '默认抽取关键模型和混合判分。先盲评 10–20 条，有效一致率达到 80% 才可批量采用。少于 10 条仅练习，不能放行。',
    ) +
      two(
        select('抽取策略', 'method', ['通过与失败分层抽取', '随机抽取', '优先异常'], '通过与失败分层抽取'),
        num3(
          '抽取检查项数',
          'count',
          Math.min(limits4(p.controls).min, n || items.length),
          1,
          Math.min(20, items.length),
        ),
      ) +
      select(
        '判定来源',
        'kind',
        [['core', '关键模型与混合 · ' + n + ' 条'], '全部', ...uniq(items.map((i) => i.kind))],
        n ? 'core' : '全部',
      ) +
      two(field('评审 A', 'a', '评审 A'), field('评审 B（留空即单人）', 'b', '', 0, '')),
    (f) => {
      if (f.a === f.b) return fail('请区分两位评审。')
      const pool = items.filter((i) => (f.kind === 'core' ? core(i) : f.kind === '全部' || i.kind === f.kind))
      if (+f.count > pool.length) return fail('该来源仅有 ' + pool.length + ' 条可用检查项。')
      const shuffle = (a) => {
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1))
          ;[a[i], a[j]] = [a[j], a[i]]
        }
        return a
      }
      shuffle(pool)
      if (f.method === '优先异常') pool.sort((x, y) => y.original - x.original)
      if (f.method.startsWith('通过')) {
        const bad = pool.filter((i) => i.original === 2).slice(0, Math.floor(+f.count / 2))
        pool.sort((x, y) => Number(bad.includes(y)) - Number(bad.includes(x)))
      }
      const s = {
        ...f,
        rid: r.id,
        aid: a.id,
        id: uid(),
        date: stamp(),
        two: !!f.b,
        items: shuffle(pool.slice(0, +f.count)),
      }
      p.cal.unshift(s)
      u.session = s.id
      close()
      render()
      blind(s.id, 'a')
    },
    '开始盲评',
  )
}
function blind(id, role) {
  const s = by(p.cal, id),
    i = s.items.find((i) => !i[role])
  if (!i) {
    close()
    render()
    return toast('该评审已完成判定')
  }
  const r = getRun(s.rid),
    q = r.records[i.key],
    c = lookup(versionOf(r), q.id),
    t = by(q.checks, i.rid)
  modal(
    e(s[role]) + ' · 盲评 ' + (1 + s.items.indexOf(i)) + ' / ' + s.items.length,
    spread(strong(c.id + ' · ' + c.title), tag('第 ' + (q.j + 1) + ' 轮')) +
      note(strong(t.name) + text(ruleValue(t)) + (t.evidence ? text('证据 · ' + t.evidence) : '')) +
      row(
        ...[1, 2, 3].map((v) =>
          btn('grade:' + id + ':' + role + ':' + v, labels3[v], ['', 'pass', 'fail', 'soft'][v]),
        ),
      ) +
      '<div class="old transcript">' +
      e(c.input) +
      '</div>' +
      '<details open><summary>工具与写入证据</summary><pre>' +
      e(JSON.stringify(q.raw?.steps || q.raw?.branches || q.raw?.calls || '未记录', null, 2)) +
      '</pre></details>' +
      transcript(q.raw?.output || '原文缺失'),
    null,
    '',
    true,
  )
}
Object.assign(v3Actions, {
  calNew,
  blind,
  calOpen: (id) => {
    u.session = id
    render()
  },
  calExport: (id) => outputFile('校准-' + id, by(p.cal, id)),
  grade: (id, k, v) => {
    const s = by(p.cal, id),
      i = s.items.find((i) => !i[k])
    if (i) {
      i[k] = +v
      save()
      blind(id, k)
    }
  },
  decide: (id, n) => {
    const s = by(p.cal, id),
      i = s.items[n],
      r = getRun(s.rid),
      q = r.records[i.key],
      t = by(q.checks, i.rid)
    modal(
      '裁定分歧 · ' + i.cid,
      strong(i.name) +
        text(ruleValue(t)) +
        note(e('原判 ' + labels3[i.original] + ' · ' + t.reason)) +
        select(
          '人工最终判定',
          'final',
          [
            [1, '通过'],
            [2, '失败'],
            [3, '证据不足'],
          ],
          finalGrade(s, i),
        ) +
        select(
          '差异来源',
          'why',
          ['无差异', '证据提取', '规则实现', '模型裁判', '题目设计', '评审理解'],
          i.why,
        ) +
        field('裁定依据', 'note', i.note, 3) +
        '<details><summary>作答与原始工具记录</summary>' +
        transcript(q.raw?.output || '') +
        '<pre>' +
        e(JSON.stringify(q.raw?.steps || q.raw?.branches || q.raw?.calls || [])) +
        '</pre></details>',
      (f) => {
        i.final = +f.final
        i.note = f.note
        i.why = f.why
        if (i.final !== i.original) {
          const key = groupKey(r, target(r), q.id)
          p.tickets[key] ??= {
            status: '待归因',
            cause: f.why,
            owner: '我',
            desc: '校准分歧 · ' + i.name + '　' + i.note,
          }
        }
        close()
        render()
      },
      '保留裁定',
    )
  },
})
