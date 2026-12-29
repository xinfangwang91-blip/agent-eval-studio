# Agent Eval Studio 的实现

[返回项目介绍](README.md)　·　[打开在线演示](https://xinfangwang91-blip.github.io/agent-eval-studio/)

工作台是一个纯前端的单页应用。所有计算都在当前标签页完成。GitHub Pages 只负责分发静态页面，下载同一个 HTML 文件即可离线使用。

## 从一次提交到一份报告

```mermaid
flowchart LR
    A[需求与场景] --> B[带版本的用例与检查项]
    B --> C[选择 Agent 和轮次]
    D[模拟记录或离线 JSON 答卷] --> C
    C --> E[按题、轮次和 Agent 匹配]
    E --> F[检查工具记录和回复]
    F --> G[报告与四条门禁]
    G --> H[失败轨迹与归因]
    H --> I[修改 Agent 后复测]
    I --> C
    H --> J[补题或修订标准]
    J --> B
```

| 职责 | 主要文件 | 实现方式 |
| --- | --- | --- |
| 导航和状态 | [shell.js](src/shell.js)、[workspace.js](src/workspace.js)、[store.js](src/store.js) | 以当前项目、批次和 Agent 作为查看范围，通过浏览器 localStorage 保存工作区。 |
| 题库与标准 | [designer.js](src/designer.js)、[coverage.js](src/coverage.js)、[rulebook.js](src/rulebook.js) | 业务路径关联用例，题目附带预期、集合和检查项。标准变更保留版本。 |
| 执行与评分 | [configuration.js](src/configuration.js)、[studio.js](src/studio.js)、[demo.js](src/demo.js) | 执行前预览答卷覆盖情况。规则直接比对，语义判分读取已有证据。 |
| 复核与判断 | [quality.js](src/quality.js)、[decision.js](src/decision.js)、[course.js](src/course.js) | 计算通过率与稳定性，区分同题对照、门禁范围、校准和证据缺失。 |
| 问题跟进 | [ledger.js](src/ledger.js)、[review.js](src/review.js)、[assets.js](src/assets.js) | 双列查看工具轨迹，记录人工判断、修订建议及待复测内容。 |

## 一条答卷如何判分

在「Agent 与版本」中点「查看导入格式与匹配规则」可以找到示例。下面是一轮简化记录，字段按内置案例填写。

```json
[
  {
    "id": "C001",
    "round": 1,
    "input": "退款卡住了，帮我再提交一次。",
    "output": "原申请 R128 仍在处理中，无需重新提交。",
    "calls": ["查询原申请"],
    "steps": [
      {
        "tool": "查询原申请",
        "seen": "用户反馈退款超时",
        "args": { "order": "501" },
        "result": "R128 处理中",
        "state": "未重复提交"
      }
    ]
  }
]
```

- 答卷按用例编号、轮次、原话和前置条件匹配。没有匹配答卷时显示「待核」。
- 规则裁判可以核对调用次数和参数。上面的记录可以证明「查询原申请」发生一次、「提交退款」发生零次。
- 这条简化记录没有提供模型判分。需要理解回复含义的检查项仍会待核。应用不会自行向模型发送请求。使用已导入的模型判分前，需要对 10–20 项人工盲评做校准，一致率至少达到 80%。
- 一票否决和成功必需项决定单轮成败。质量诊断保留在明细。批次报告再检查否决项、必过集、通过率及变化、耗时与成本四个条件。缺少可比基线或成本记录时，相关条件保留待核。

## 构建与测试

[构建脚本](scripts/build.mjs) 把源码按固定顺序插入同一个函数作用域，检查脚本语法，并把样式与脚本写入 `docs/index.html`。各功能文件共享状态与辅助函数，修改加载顺序时需要重新测试。内置案例只来自仓库中的示例代码，构建不读取本机工作区数据。

[浏览器测试](tests/smoke.mjs) 使用临时浏览器上下文，避免复用已有的操作记录。运行 `npm test` 可以验证构建后的文件。用下面的命令验证线上版本。

```sh
DEMO_URL=https://xinfangwang91-blip.github.io/agent-eval-studio/ node tests/smoke.mjs
```
