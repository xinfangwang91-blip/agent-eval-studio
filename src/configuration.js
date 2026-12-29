// One form for batch, trial and targeted re-evaluations. Only a launch commits selections.
function setup(vn, only, previous, suite) {
  if (job) return toast('当前有未结束的批次')
  const v = getV(vn) || latest()
  if (!v) return modal('尚无可用评测集', batchEmpty())
  if (!p.agents.length) return modal('尚未添加 Agent', btn('go:agents', '前往 Agent 接入', 'primary'))
  const selected = only ? v.cases.filter((c) => only.includes(c.id)) : v.cases
  const used = new Set(
    p.runs.flatMap((r) =>
      Object.values(r.records)
        .filter((q) => q.raw)
        .map((q) => lookup(versionOf(r), q.id).input.trim()),
    ),
  )
  const fresh = selected.filter((c) => !used.has(c.input.trim()))
  const prev = previous && new FormData(previous),
    picked = prev ? prev.getAll('a') : u.agentIds
  const set = previous ? +previous.elements.set.value : (suite ?? u.set),
    mode0 = previous?.elements.mode?.value || 'auto'
  const inSet = (c, n) => n < 0 || c.sets.includes(n)
  const preferred = (n) => {
    const pool = selected.filter((c) => inSet(c, n))
    const special = pool.filter((c) => ['C003', 'C005'].includes(c.id) && c.fixture)
    return (special.length ? special : pool).slice(0, 2).map((c) => c.id)
  }
  const oldTrial =
    prev?.getAll('trial').filter((id) => selected.some((c) => c.id === id && inSet(c, set))) || []
  const trials = oldTrial.length ? oldTrial : preferred(set)
  const version = only
    ? row(tag(ver(v.n), 'blue'), strong('专项复测'), text(selected.map((c) => c.id).join('、')))
    : '<div class="two"><div class="field">' +
      spread(
        '评测集版本',
        v !== latest() ? btn('latest4', '用当前版 ' + ver(latest().n), 'link') : text('当前版'),
      ) +
      sel(
        'expVersion',
        p.versions
          .slice()
          .reverse()
          .map((t) => [t.n, ver(t.n) + ' · ' + t.title]),
        v.n,
        '选择评测版本',
      ) +
      '</div>' +
      select(
        '评测范围',
        'set',
        [
          [-1, '全部用例 · ' + v.cases.length + ' 题'],
          ...sets.map((t, i) => [i, t + ' · ' + selected.filter((c) => c.sets.includes(i)).length + ' 题']),
        ],
        set,
      ) +
      '</div>'
  const agentList =
    spread(
      h4('评测对象'),
      select(
        '基线',
        'baseAgent',
        p.agents.map((a) => [a.id, a.name]),
        previous?.elements.baseAgent.value || picked[0],
      ),
    ) +
    '<div class="choices pickAgents4">' +
    p.agents
      .map((a) =>
        ck(
          'a',
          picked.includes(a.id),
          a.id,
          '<div>' + strong(a.name) + text(a.type === 5 ? '历史 #' + a.sourceId : types[a.type]) + '</div>',
        ),
      )
      .join('') +
    '</div>'
  const settings =
    '<div class="taskFields4 ' +
    (only ? 'two' : '') +
    '">' +
    (only
      ? ''
      : select(
          '运行方式',
          'mode',
          [
            ['auto', '试跑通过后自动全量'],
            ['trial', '仅试跑 1–2 题'],
            ['full', '直接批量执行'],
            ['fresh', '只测新题 · ' + fresh.length + ' 题'],
          ],
          mode0,
        )) +
    field('每题轮数', 'k', previous?.elements.k.value ?? 3, 0, 'required type="number" min="1" max="20"') +
    field(
      '抽查比例（%）',
      'rate',
      previous?.elements.rate.value ?? 20,
      0,
      'required type="number" min="0" max="100"',
    ) +
    '</div>'
  const trialBox = only
    ? ''
    : '<details id="trialBox" class="extra4"><summary>试跑用例 <span id="chosenTrial4"></span></summary><div class="choices">' +
      selected.map((c) => ck('trial', trials.includes(c.id), c.id, c.id + '　' + e(c.title))).join('') +
      '</div></details>'
  const extra =
    '<details class="plan3 extra4"><summary>高级设置 <span>实验名称、改动说明、环境与裁判</span></summary>' +
    padbox(
      two(
        field('实验名称', 'title', '对照评测 · ' + ver(v.n)),
        select('实验目的', 'goal', expKinds, expKinds[0]),
      ),
      field('尺子改动 · 评测集或标准', 'change', v.title, 2),
      two(
        field('Agent 改了什么', 'agentChange', '', 2, 'placeholder="如换货前先确认"'),
        field('因为哪类题', 'why', '', 2, 'placeholder="如 C001 超时后重复提交"'),
      ),
      two(field('环境快照标识', 'env', '本地演示 v1'), field('裁判配置标识', 'judge', '内置演示 v1')),
      text('这些标识随评测保存，历史作答与运行环境保持原样。'),
    ) +
    '</details>'
  const body =
    '<div class="workGrid4"><div class="workMain4">' +
    version +
    '<div class="objects4">' +
    agentList +
    '</div>' +
    settings +
    '<div>' +
    trialBox +
    extra +
    '</div></div>' +
    '<section class="workSide4"><div id="forecast4" aria-live="polite"></div><div id="match3"></div></section></div>'
  const agents = (form) => {
    const ids = new FormData(form).getAll('a')
    return p.agents
      .filter((a) => ids.includes(a.id))
      .sort(
        (x, y) =>
          Number(y.id === form.elements.baseAgent.value) - Number(x.id === form.elements.baseAgent.value),
      )
  }
  const batch = (mode) => {
    if (mode === 'fresh') return fresh
    const focus = selected.filter((c) => only || inSet(c, +form.elements.set.value))
    return focus.length ? v.cases.filter((c) => focus.includes(c) || c.sets.includes(0)) : []
  }
  modal(
    only ? '专项复测' : '新建评测',
    body,
    (f, fd) => {
      const aa = agents(form),
        trial = fd.getAll('trial'),
        list = batch(f.mode)
      if (!aa.length) return fail('请至少选择一个 Agent。', 'a')
      if (f.mode === 'fresh' && !fresh.length) return fail('当前没有未测的新题，请调整运行方式。', 'mode')
      if (['auto', 'trial'].includes(f.mode) && (!trial.length || trial.length > 2)) {
        $('#trialBox').open = true
        return fail('请选择 1–2 条试跑用例。', 'trial')
      }
      if (f.mode !== 'trial' && !list.length) return fail('所选评测集为空。', only ? null : 'set')
      if (f.mode === 'auto' && trial.some((id) => !by(list, id))) return fail('试跑用例需在批量范围内。')
      u.agentIds = aa.map((a) => a.id)
      close()
      const task = {
        v,
        aa,
        plan: {
          base: aa[0].id,
          title: f.title,
          goal: f.goal,
          scaleNote: f.change,
          agentChange: f.agentChange,
          why: f.why,
          judge: f.judge,
          env: f.env,
        },
        ids: list.map((c) => c.id),
        k: +f.k,
        rate: +f.rate,
        kind: f.mode === 'fresh' ? '独立新题' : only || +f.set >= 0 ? '专项复测' : '完整评测',
        change: f.change,
      }
      if (only || ['full', 'fresh'].includes(f.mode)) launch(task)
      else launch({ ...task, kind: '试跑', k: 1, ids: trial }, f.mode === 'auto' ? task : null)
    },
    '开始离线评测',
    true,
  )
  dialog.classList.add('workDialog4', 'setupDesk4')
  const form = dialog.querySelector('form')
  form
    .querySelector('footer')
    .insertAdjacentHTML(
      'afterbegin',
      '<small class="footInfo4">' + ic('lock', 14) + ' 仅在本机执行，不调用线上服务</small>',
    )
  if (previous) {
    for (const key of ['env', 'judge', 'goal', 'change', 'title', 'agentChange', 'why']) {
      const old = previous.elements[key],
        x = form.elements[key]
      if (!['change', 'title'].includes(key) || old.dataset.edited) {
        x.value = old.value
        x.dataset.edited = old.dataset.edited || ''
      }
    }
    form.querySelector('.plan3').open = previous.querySelector('.plan3').open
    $('#trialBox').open = previous.querySelector('#trialBox').open
  }
  form.addEventListener(
    'invalid',
    (ev) => {
      const details = ev.target.closest('details')
      if (details) details.open = true
    },
    true,
  )
  const update = (ev) => {
    const mode = form.elements.mode?.value || 'full',
      set = only ? -1 : +form.elements.set.value
    if (!only) {
      $('#trialBox').hidden = ['full', 'fresh'].includes(mode)
      form.elements.set.disabled = mode === 'fresh'
      form.elements.k.disabled = mode === 'trial'
      for (const el of form.querySelectorAll('[name=trial]')) {
        el.closest('label').hidden = !inSet(lookup(v, el.value), set)
        if (ev?.target.name === 'set') el.checked = preferred(set).includes(el.value)
      }
    }
    const fd = new FormData(form),
      trial = fd.getAll('trial')
    if (!only) $('#chosenTrial4').textContent = (trial.join('、') || '尚未选择') + ' · 每题 1 轮'
    chooseBase4(form, fd.getAll('a'))
    const aa = agents(form),
      n = aa.length,
      k = mode === 'trial' ? 1 : Math.min(20, Math.max(1, +form.elements.k.value || 1))
    const list = mode === 'trial' ? selected.filter((c) => trial.includes(c.id)) : batch(mode)
    const count = list.length * k * n,
      pilot = mode === 'auto' ? trial.length * n : 0
    $('#forecast4').innerHTML =
      spread(h4('执行预览'), tag(ver(v.n))) +
      '<div class="totalDesk4">' +
      (count + pilot) +
      '<small> 次作答' +
      (pilot ? '上限' : '') +
      '</small></div>' +
      text(
        (mode === 'trial' ? '试跑 ' : only ? '复测 ' : '批量 ') +
          list.length +
          ' 题 × ' +
          k +
          ' 轮 × ' +
          n +
          ' 个 Agent',
      ) +
      (!['trial', 'fresh'].includes(mode) && (only || set >= 0)
        ? text('含黄金集 ' + list.filter((c) => c.sets.includes(0)).length + ' 题，跨集去重。')
        : '') +
      (pilot ? text('含试跑 ' + pilot + ' 次，试跑未全过将停止。') : '')
    planPreview(v, aa, list, k, mode)
  }
  form.oninput = (ev) => {
    if (['change', 'title'].includes(ev.target.name)) ev.target.dataset.edited = 1
    update(ev)
  }
  form.onchange = update
  update()
}
function planPreview(v, selected, list, k, mode) {
  const targetNode = $('#match3'),
    total = list.length * k
  if (!selected.length) {
    targetNode.innerHTML = text('选择评测对象后核对答卷。')
    return
  }
  const labels = [],
    history = []
  for (const a of selected) {
    let count = 0,
      changed = 0
    const r = a.type === 5 && getRun(a.sourceId)
    if (r) history.push('#' + r.id + '　' + judgeSource4(r, r.agents[0]))
    for (const c of list)
      for (let j = 0; j < k; j++) {
        const raw = simulate(c, j, a)
        if (!raw) continue
        count++
        if (raw.archiveMarks && c.rules.some((t) => t.on && !sameMark4(by(raw.archiveMarks, t.id), t)))
          changed++
      }
    labels.push(
      '<div class="matchRow4">' +
        spread(
          strong((selected.length > 1 && a === selected[0] ? '基线 · ' : '') + a.name),
          text('匹配 ' + count + ' / ' + total),
        ) +
        '<div class="gauge4" style="--level:' +
        (100 * count) / (total || 1) +
        '%"><div></div></div>' +
        (count < total || changed
          ? row(
              count < total ? tag('缺卷 ' + (total - count) + ' 份待核', 'orange') : '',
              changed ? tag(changed + ' 份判据变化', 'orange') : '',
            )
          : '') +
        '</div>',
    )
  }
  targetNode.innerHTML =
    h4(mode === 'auto' ? '批量答卷匹配' : '答卷匹配') +
    labels.join('') +
    (history.length
      ? '<div class="judgeInfo4">' + h4('历史裁判') + history.map(text).join('') + '</div>'
      : '') +
    text(
      selected.some((a) => a.type === 4)
        ? '采用导入的模型判分前需盲评 10–20 项，一致率 ≥ 80%。'
        : '仅离线核验。缺卷或判分缺证据时保留待核。',
    )
}
