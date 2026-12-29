const methods4 = ['规则裁判', '模型裁判', '规则＋模型', '逐题判定']
function sameMark4(old, t) {
  return (
    !!old &&
    ['kind', 'op', 'value', 'judge', 'tool', 'evidence'].every((key) => (old[key] ?? '') === (t[key] ?? ''))
  )
}
function ruleSummary4(t) {
  return (
    labelRule(t) +
    text('取证 · ' + (t.evidence || '未填写')) +
    (t.yesExample ? text('正例 · ' + t.yesExample) : '') +
    (t.noExample ? text('反例 · ' + t.noExample) : '')
  )
}
function rules4() {
  const v = getV(u.v),
    h = head(
      '检查项库',
      v
        ? row(
            versionSel(),
            btn('versions', '版本变更', '', 'history'),
            btn('newCheck4', '新增检查项', 'primary', 'plus', v !== latest()),
          )
        : '',
    )
  if (!v) return h + batchEmpty()
  const groups = new Map()
  for (const c of v.cases)
    for (const t of c.rules) {
      const key = JSON.stringify([
        t.name,
        t.kind,
        t.op,
        t.tool,
        t.value,
        t.mode,
        t.on,
        t.judge,
        t.evidence,
        t.yesExample,
        t.noExample,
      ])
      if (!groups.has(key)) groups.set(key, { t, pairs: [] })
      groups.get(key).pairs.push({ c, t })
    }
  const allRows = [...groups.values()],
    selected = u.ruleFilter || 'all',
    judge = u.judgeFilter || 'all'
  const counts = allRows
    .filter((g) => judge === 'all' || g.t.kind == judge)
    .filter(({ t, pairs }) =>
      match(t.name, t.value, t.evidence, ...pairs.flatMap((o) => [o.c.id, o.c.title])),
    )
  const filter = (t, k) => k === 'all' || (k === 'off' ? !t.on : t.on && +k === t.mode)
  const list = counts.filter(({ t }) => filter(t, selected))
  const tabs =
    '<div class="tabs">' +
    [
      ['all', '全部检查项'],
      ['1', '一票否决'],
      ['0', '成功必需'],
      ['2', '质量诊断'],
      ['off', '已停用'],
    ]
      .map(([k, t]) =>
        btn(
          'ruleFilter:' + k,
          t + '　' + counts.filter((g) => filter(g.t, k)).length,
          k === selected ? 'active' : '',
        ),
      )
      .join('') +
    '</div>'
  const tools = spread(
    row(
      search().replace('搜索用例或回答', '搜索检查项、证据或题号'),
      sel('judgeFilter', [['all', '全部裁判'], ...methods4.map((n, i) => [i, n])], judge, '裁判类型'),
    ),
    text(
      sum(v.cases.map((c) => c.rules.length)) +
        ' 项检查 · 合并为 ' +
        allRows.length +
        ' 条标准 · ' +
        (v === latest() ? '点击查看影响范围' : '历史只读'),
    ),
  )
  return (
    h +
    (u.pub4 ? published4() : '') +
    levelHelp4() +
    tabs +
    tools +
    box(
      '',
      adaptive4(
        ['检查项 / 通过条件', '取证位置', '失败影响', '判定方式', '关联用例', ''],
        list.map(({ t, pairs }) => {
          const { c, t: local } = pairs.find((o) => match(o.c.id, o.c.title)) || pairs[0],
            cmd = 'inspect4:' + c.id + ':' + c.rules.indexOf(local)
          return [
            btn(cmd, e(t.name), 'link') + text(ruleValue(t)),
            e(t.evidence || '待补充'),
            tag(
              t.on ? ['成功必需', '一票否决', '质量诊断'][t.mode] : '停用',
              t.on ? ['blue', 'red', ''][t.mode] : '',
            ),
            e(methods4[t.kind]),
            btn(cmd, pairs.length === 1 ? e(c.id) : pairs.length + ' 题', 'link'),
            v === latest()
              ? btn('editCheck4:' + c.id + ':' + c.rules.indexOf(local), '编辑', 'soft', 'edit')
              : btn(cmd, '详情', 'plain', 'right'),
          ]
        }),
      ),
    )
  )
}
function inspect4(id, n) {
  const v = getV(u.v),
    c = lookup(v, id),
    t = c.rules[n]
  const hits = v.cases.flatMap((x) =>
    x.rules.flatMap((k, i) =>
      sameMark4(k, t) &&
      t.on === k.on &&
      t.mode === k.mode &&
      k.name === t.name &&
      k.yesExample === t.yesExample &&
      k.noExample === t.noExample
        ? [{ x, i, k }]
        : [],
    ),
  )
  const observations = done()
    .filter((r) => (r.official && !r.replay) || (!r.source && !r.replay && r.kind === '完整评测'))
    .flatMap((r) =>
      allRecords(r).flatMap((q) => {
        const h = hits.find((h) => h.x.id === q.id && sameInput4(h.x, lookup(versionOf(r), q.id)))
        if (!h) return []
        const k = by(q.checks, h.k.id)
        return sameMark4(k, t) && k.pass === false ? [{ r, q }] : []
      }),
    )
  modal(
    e(t.name),
    row(tag(methods4[t.kind], 'blue'), tag(modes[t.mode], ['blue', 'red', ''][t.mode]), text(ver(v.n))) +
      h4('通过条件') +
      strong(ruleValue(t)) +
      text('取证位置 · ' + (t.evidence || '待补充')) +
      two(
        note('正例　' + e(t.yesExample || '未记录'), 'ok', 'tick'),
        note('反例　' + e(t.noExample || '未记录'), 'warn', 'warning'),
      ) +
      h4('影响范围 · ' + hits.length + ' 题，按题修订') +
      table(
        ['用例', '集合', ''],
        hits.map(({ x, i, k }) => [
          btn('rules:' + x.id + ':' + v.n, e(x.id + ' · ' + x.title), 'link'),
          chips(x.sets),
          v === latest()
            ? row(
                btn('editCheck4:' + x.id + ':' + i, '修订此项', 'soft', 'edit'),
                k.kind > 0 || k.op === '历史判据'
                  ? btn('splitCheck4:' + x.id + ':' + i, '拆分', 'link', 'flow')
                  : '',
              )
            : text('只读'),
        ]),
      ) +
      h4('历史未通过记录 · ' + observations.length) +
      text('同输入、同检查项的原判，仅统计正式存档及完整本地评测，不等同于误判。') +
      row(
        ...observations
          .slice(-12)
          .map(({ r, q }) =>
            btn(linkRecord(r, q), '#' + r.id + ' · ' + q.id + ' 第 ' + (q.j + 1) + ' 轮', 'plain', 'signal'),
          ),
      ),
    null,
    '',
    true,
  )
  retainDialog()
}

// Publish a single standard without resubmitting the entire test case.
function published4() {
  const { id, n } = u.pub4
  return (
    '<div class="savedRule4">' +
    spread(
      row(ic('tick'), strong(id + ' 已同步至 ' + ver(n)), text('已加入复测队列，旧报告保留原判。')),
      row(
        btn('versions:' + n, '查看变化', 'plain'),
        btn('target:' + id, '立即复测', 'soft', 'run', !!job),
        ib('dismiss4', 'close', '收起提示'),
      ),
    ) +
    '</div>'
  )
}
function publishChecks4(v, prior, k, next, from, reason, retire) {
  if (v !== latest()) return fail('评测集版本已更新，请重新打开检查项。')
  const c = copy(prior)
  if (k === 'new') c.rules.push(...next)
  else c.rules.splice(+k, 1, ...next)
  if (retire) {
    const t = by(c.rules, retire)
    if (!t || t.mode === 1) return fail('请保留否决项。')
    t.on = false
    reason += ' · 同时停用「' + t.name + '」'
  }
  const count = c.rules.filter((t) => t.on).length
  if (count > 4 || count < 2) return fail('启用项需为 2–4 条。请先拆题，或明确选择一条旧项停用。', 'retire')
  if (!c.rules.some((t) => t.on && t.mode !== 2)) return fail('至少保留一个启用的成功必需项或否决项。')
  const changed = commitCase4({ v, c, prior, from, reason })
  u.pub4 = { id: c.id, n: changed.n }
  const pending = dialogHistory.findLastIndex((entry) => entry.node.querySelector('[name=proof]'))
  if (pending >= 0) {
    dialogHistory.length = pending + 1
    backDialog()
    const form = dialog.querySelector('form')
    if (form.elements.status.value === '已关闭') {
      form.elements.status.value = '待复测'
      form.elements.proof.value = ''
    }
    for (const opt of form.elements.proof.options)
      if (opt.value) opt.textContent = opt.textContent.replace('可用于关闭', '仅供参考')
    form
      .querySelector('.body')
      .insertAdjacentHTML(
        'afterbegin',
        note(e(c.id) + ' 已发布至 ' + ver(changed.n) + '，请复测后再关闭问题。', 'ok', 'tick'),
      )
    dialog.scrollTop = 0
  } else close()
  render()
  toast(c.id + ' 已同步至 ' + ver(changed.n) + '，已加入复测队列')
}
function comparisonFields4(old, t) {
  const fields = [
    ['名称', old.name, t.name],
    ['判分条件', ruleValue(old), ruleValue(t)],
    ['取证位置', old.evidence, t.evidence],
    ['判定方式', methods4[old.kind], methods4[t.kind]],
    ['失败影响', modes[old.mode], modes[t.mode]],
    ['正例', old.yesExample, t.yesExample],
    ['反例', old.noExample, t.noExample],
    ['启用状态', old.on ? '启用' : '停用', t.on ? '启用' : '停用'],
  ]
  return fields.filter(([, a, b]) => (a ?? '') !== (b ?? ''))
}
function startRule4(id, k, from, split = false) {
  const v = latest(),
    c = lookup(v, id),
    adding = k === 'new',
    t = adding ? genRule('', 1, 0, '') : c.rules[k]
  if (!t) return toast('请在当前版本选择有效检查项。')
  const canSplit = !adding && (t.kind > 0 || t.op === '历史判据')
  const hits = adding
    ? v.cases.map((x) => ({ x, i: 'new' }))
    : v.cases.flatMap((x) =>
        x.rules.flatMap((a, i) => (sameMark4(a, t) && !comparisonFields4(a, t).length ? [{ x, i }] : [])),
      )
  const itemOpts = c.rules.map((a, i) => [i, a.name])
  const picker =
    adding || (hits.length > 1 && !from)
      ? select(
          '应用用例',
          'cid',
          hits.map((h) => [h.x.id + '|' + h.i, h.x.id + ' · ' + h.x.title]),
          id + '|' + k,
        )
      : ''
  const checkPicker = adding ? '' : select('当前检查项', 'idx', itemOpts, k)
  const context = picker && checkPicker ? two(picker, checkPicker) : picker || checkPicker
  const reason = field('变更说明', 'reason', '', 2, 'placeholder="可选，默认使用本次修改的检查项名称"')
  const half = (i, name, rule, evidence) =>
    '<div class="splitFields4">' +
    field('检查项 ' + i, 'name' + i, name) +
    field('通过条件', 'value' + i, rule, 3) +
    field('取证位置', 'proof' + i, evidence) +
    '</div>'
  const fields = split
    ? two(half(1, '', '', t.evidence), half(2, '', '', t.evidence)) +
      text('保留原判定方式、启用状态和失败影响，两项分别取证。') +
      reason
    : two(
        select(
          '失败影响',
          'mode',
          modes.map((x, i) => [i, x]),
          t.mode,
        ),
        select(
          '判定方式',
          'kind',
          methods4.map((x, i) => [i, x]),
          t.kind,
        ),
      ) +
      field('通过条件', 'rubric', t.kind ? t.value : '', 2, 'placeholder="每项只检查一个条件"') +
      '<div class="opLine4">' +
      select(
        '判断条件',
        'op',
        [
          '调用次数',
          '参数等于',
          '非空',
          '包含',
          '不包含',
          '等于',
          ...(t.op === '历史判据' ? ['历史判据'] : []),
        ],
        t.op,
      ) +
      field('工具名或 submit.date', 'tool', t.tool, 0, '') +
      field('通过条件', 'expected', t.kind ? '' : t.value, 0, '') +
      '</div>' +
      field(
        '取证位置',
        'evidence',
        t.evidence || (adding ? '回复原文' : ''),
        0,
        'placeholder="如费用清单、操作日志、答卷原文"',
      ) +
      '<details class="extra4"><summary>正反例与变更说明 <span>选填</span></summary>' +
      stack(
        two(
          field('正例', 'yesExample', t.yesExample || '', 2, ''),
          field('反例', 'noExample', t.noExample || '', 2, ''),
        ),
        reason,
      ) +
      '</details>' +
      '<details class="extra4" ' +
      (adding ? 'open' : '') +
      '><summary>名称、裁判与启用状态</summary>' +
      stack(
        two(field('检查项名称', 'name', t.name), field('裁判标识', 'judge', t.judge || '默认裁判', 0, '')),
        ck('on', t.on, 'yes', '启用此检查项'),
      ) +
      '</details>'
  const overflow = c.rules.filter((z) => z.on).length + (adding || (split && t.on) ? 1 : 0) > 4
  const retire = overflow
    ? select(
        '已满 4 项 · 若确需替换，请选择要停用的旧项',
        'retire',
        [
          ['', '暂不替换，先返回拆题'],
          ...c.rules
            .filter((z) => z !== t && z.on && z.mode !== 1)
            .map((z) => [z.id, modes[z.mode] + ' · ' + z.name]),
        ],
        '',
      )
    : ''
  const heading = spread(
    row(tag(id, 'blue'), strong(c.title)),
    canSplit ? btn('swapRule4', split ? '取消拆分' : '拆成两项', 'plain', 'flow') : '',
  )
  const body =
    '<div class="workGrid4"><div class="workMain4">' +
    heading +
    context +
    retire +
    fields +
    '</div><section class="workSide4 rulePreview4">' +
    spread(h4('发布预览'), tag(ver(v.n) + ' → ' + ver(nextN()))) +
    row(text('仅更新 ' + c.id), chips(c.sets)) +
    text('先确认写法　每条只问一个是非问题，写清回复段落或工具参数。') +
    (overflow ? text('优先拆成另一道题。主动替换会改变标准，旧项保留在历史版本。') : '') +
    (hits.length > 1 && !adding ? text('另外 ' + (hits.length - 1) + ' 项同名同标准的检查保留原样。') : '') +
    (from ? text('来自报告 #' + from + ' · ' + ver(getRun(from).v) + '，按当前库修订。') : '') +
    '<div id="ruleDelta4" aria-live="polite"></div>' +
    '<div class="resetRow4">' +
    btn('resetRule4', '还原修改', 'plain', 'history') +
    btn('ruleSource4', '查看用例', 'link', 'doc') +
    '</div></section></div>'
  const build = (f) => {
    if (split) {
      if (f.name1 === f.name2 || f.value1 === f.value2) return { error: '两项需分别填写不同的名称和条件。' }
      return {
        items: [1, 2].map((i) => ({
          ...genRule(f['name' + i], t.kind, t.mode, f['value' + i], t.kind ? '包含' : '历史判据'),
          judge: t.judge,
          evidence: f['proof' + i],
          on: t.on,
        })),
      }
    }
    let error = ''
    const item = ruleFromForm4(t, f, (x) => {
      error = x
    })
    if (!f.name) error = '请填写检查项名称。'
    return { error, items: [item] }
  }
  const action = split ? '拆分检查项' : adding ? '新增检查项' : '编辑检查项'
  modal(
    action,
    body,
    (f) => {
      const { error, items } = build(f)
      if (error) return fail(error)
      if (!adding && !split && !comparisonFields4(t, items[0]).length) return fail('没有检测到规则变更。')
      publishChecks4(v, c, k, items, from, f.reason || action + ' · ' + (adding ? f.name : t.name), f.retire)
    },
    '发布 ' + ver(nextN()) + ' 并加入复测',
    true,
  )
  dialog.classList.add('workDialog4', 'editorDesk4')
  const form = dialog.querySelector('form'),
    els = form.elements
  form
    .querySelector('footer')
    .insertAdjacentHTML(
      'afterbegin',
      '<small class="footInfo4">' + ic('history', 15) + ' 发布为新版本，历史答卷与原判保留</small>',
    )
  const original = new FormData(form)
  const redraw = (id, k, mode) => {
    delete form.dataset.remember
    startRule4(id, k, from, mode)
  }
  form.addEventListener(
    'invalid',
    (ev) => {
      const d = ev.target.closest('details')
      if (d) d.open = true
    },
    true,
  )
  function update() {
    if (!split) {
      const llm = els.kind.value !== '0',
        op = els.op.value
      form.querySelector('.opLine4').hidden = llm
      for (const [name, hide] of Object.entries({
        tool: !['调用次数', '参数等于'].includes(op),
        expected: op === '非空',
        rubric: !llm,
        judge: !llm,
      }))
        els[name].closest('label').hidden = hide
    }
    const fd = new FormData(form),
      f = Object.fromEntries([...fd].map(([key, val]) => [key, val.trim()])),
      { error, items } = build(f)
    const changed = !adding && !split && !error ? comparisonFields4(t, items[0]) : []
    const dirty = [...new Set([...original.keys(), ...fd.keys()])].some(
      (key) => !['idx', 'cid'].includes(key) && fd.get(key) !== original.get(key),
    )
    const swap = form.querySelector('[data-a=swapRule4]')
    for (const el of [els.cid, els.idx, swap]) if (el) el.disabled = dirty
    form.querySelector('[data-a=resetRule4]').disabled = !dirty
    const submit = form.querySelector('[type=submit]')
    submit.disabled = !adding && !split && !changed.length && !error
    const recheck = split || adding || (!error && !sameMark4(t, items[0]))
    const html = error
      ? text(error)
      : split
        ? '<div class="changeCard4">' +
          text('原条件') +
          e(ruleValue(t)) +
          text('拆分后') +
          items.map((item, i) => strong(i + 1 + ' · ' + item.name)).join('') +
          '</div>'
        : adding
          ? ruleSummary4(items[0])
          : !changed.length
            ? '<div class="changeCard4">' +
              text('当前通过条件') +
              strong(ruleValue(t)) +
              text('取证位置') +
              strong(t.evidence || '未记录') +
              '</div>'
            : changed
                .map(
                  ([label, a, b]) =>
                    '<div class="changeCard4">' +
                    text(label) +
                    '<del>' +
                    e(a || '未填写') +
                    '</del><ins>' +
                    e(b || '未填写') +
                    '</ins></div>',
                )
                .join('')
    form.querySelector('#ruleDelta4').innerHTML =
      html +
      (f.retire ? text('将停用　' + by(c.rules, f.retire).name) : '') +
      (!error
        ? note(
            recheck
              ? '需要按新条件复测 ' +
                  c.id +
                  ' 的全部轮次，核对' +
                  e(split ? '两个新判据' : items[0].evidence || '新取证位置') +
                  '，同时回跑黄金集。缺证据待核。'
              : changed.length
                ? '取证与判据未变。可沿用匹配判分，按新设置汇总。'
                : '修改后在这里核对差异。',
            recheck ? 'warn' : '',
          )
        : '') +
      (dirty && (els.idx || els.cid) ? text('还原修改后可切换其他检查项或用例。') : '')
  }
  form.oninput = (ev) => {
    if (!['idx', 'cid'].includes(ev.target.name)) update()
  }
  form.onchange = (ev) => {
    if (ev.target === els.idx) return redraw(id, ev.target.value, false)
    if (ev.target === els.cid) {
      const [cid, i] = ev.target.value.split('|')
      return redraw(cid, i, false)
    }
    update()
  }
  form.querySelector('[data-a=resetRule4]').onclick = () => redraw(id, k, split)
  form.querySelector('[data-a=swapRule4]')?.addEventListener('click', () => redraw(id, k, !split))
  form.querySelector('[data-a=ruleSource4]').onclick = () => {
    retainDialog()
    caseDetail(id, v.n)
  }
  update()
}
function revise4(id, rid) {
  const r = getRun(rid),
    c = lookup(latest(), id),
    qs = forAgent(r, target(r)).filter((q) => q.id === id)
  const marks = qs.flatMap((q) => q.checks).filter((k) => k.pass !== true)
  const mark = marks.find((k) => k.mode !== 2) || marks[0]
  const k = c.rules.findIndex((t) => t.id === mark?.id)
  startRule4(id, Math.max(0, k), +rid)
}
Object.assign(v3Actions, {
  inspect4,
  revise4,
  dismiss4: () => {
    u.pub4 = null
    render()
  },
  ruleFilter: (k) => {
    u.ruleFilter = k
    render()
  },
  editCheck4: (id, k) => startRule4(id, k),
  splitCheck4: (id, k) => startRule4(id, k, null, true),
  newCheck4: () =>
    startRule4((latest().cases.find((c) => match(c.id, c.title)) || latest().cases[0]).id, 'new'),
})
