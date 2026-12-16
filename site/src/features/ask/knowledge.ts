import { revisions } from './revisions'
export const projects = [
  'ChatDB',
  'TrailMind',
  'TrailMate',
  'Taobao',
  'Health Dashboard',
  'Reddit',
  'OnHerWay',
  'Portfolio',
]
const repos = [
  'query-chatDB',
  'trailmin',
  'TrailMate',
  'taobao-price-tracker',
  'Diabetes-and-social-factors',
  'DSCI560-lab5',
  'HacktheWorld',
  '-Personal-Resume-Website',
]
const aliases = [
  /chat\s?db|酒店|航班|mongo|sqlite|sql|hotel|flight/i,
  /trailmind|trailmin\b|hikebot|徒步|天气|weather|wta/i,
  /trailmate/i,
  /taobao|tmall|淘宝|天猫|比价/i,
  /obesity|health|diabetes|健康|肥胖/i,
  /reddit|560|聚类|cluster|ocr/i,
  /onherway|hacktheworld|拼图/i,
  /portfolio|攀岩|网站|climb|动画|折膝/i,
]
type Fact = [number, string, RegExp, string, string]
const facts: Fact[] = [
  [
    0,
    'query_engine.py#L574-L599',
    /architecture|流程|架构|route|nlp|语言|识别|query|查询|error|异常|失败|llm|模型/i,
    'ChatDB 用 detect_query_type 识别问题。无法分类时返回错误，航班问题走 MongoDB 查询生成器，没有指定条数时默认限制为 20 条。这里可以确认的是代码分流。',
    'ChatDB calls detect_query_type and returns an error for unrecognized requests. Flight questions go to the MongoDB query generator with a default limit of 20. This routing is explicit in code.',
  ],
  [
    0,
    'app/sql_agent.py#L26-L119',
    /sql|hotel|酒店|房价|view|数据库|database/i,
    '酒店数据使用 SQLite。create_views 组织酒店和费率视图，execute_sql_query 把 SQL 和参数分别交给游标执行。',
    'The hotel side uses SQLite. create_views prepares hotel and rate views. execute_sql_query passes the statement and its parameters separately to the cursor.',
  ],
  [
    0,
    'app/mongo_agent.py#L107-L218',
    /mongo|flight|航班|nosql|聚合|数据库|database/i,
    '航班模块用 PyMongo 执行聚合管道，并提供按出发地、目的地或航空公司筛选的函数。',
    'The flight module runs aggregation pipelines through PyMongo and provides filters for airports and airlines.',
  ],
  [
    1,
    'backend/auto_planner_service.py#L76-L150',
    /architecture|架构|流程|intent|推荐|ollama|llm|模型|\bai\b|plan|路线/i,
    'TrailMind 的异步规划器通过兼容 OpenAI 的客户端调用 Ollama，从群聊消息提取路线意图，再匹配路线、补充路况并生成计划。',
    'TrailMind uses an OpenAI-compatible client for Ollama. Its asynchronous planner extracts trail intent from a chat message, resolves the trail and adds trip-report context before generating a plan.',
  ],
  [
    1,
    'backend/auto_planner_service.py#L107-L149',
    /wta|天气|weather|risk|限制|limit|挑战|mock|路况|数据|rag|检索|hazard/i,
    '规划器检查 WTA 报告中的风险，最多取前三条报告作为上下文。此版本的规划器使用模拟天气，不能当作实时预报。',
    'The planner checks WTA reports for hazards and includes up to three reports as context. Weather in this pipeline is mocked, so it is not a live forecast.',
  ],
  [
    1,
    'backend/auto_planner_service.py#L252-L303',
    /json|公告|announcement|保存|storage|database|数据库/i,
    '生成阶段把路线、日期、天气和路况整理为 JSON，另一个函数负责将公告写入群聊数据库。',
    'The generation stage combines trail, date, weather and reports into JSON. A separate function writes the announcement to the chat database.',
  ],
  [
    2,
    'backend/app/services/planner.py#L55-L180',
    /ollama|trailmate|规划|planner|匹配/i,
    'TrailMate 的 planner.py 把意图提取、路线名模糊匹配、JSON 生成和公告入库拆成独立方法。',
    'TrailMate separates intent extraction, fuzzy trail matching, JSON generation and announcement persistence into separate planner methods.',
  ],
  [
    3,
    'README.md',
    /excel|csv|价格|price|异常|历史/i,
    '淘宝价格工具区分券后价和优惠前价，导出 Excel 快照，并把优惠后价写入 CSV。与上次相比涨跌达到 20% 时会提示。',
    'The tracker distinguishes discounted and original prices, exports Excel snapshots and appends discounted prices to CSV. It flags changes of at least 20% since the last run.',
  ],
  [
    4,
    'README.md',
    /地图|chart|map|可视化|visual/i,
    '美国健康指标仪表盘结合地图和动态图表，比较各地区成人肥胖率与环境、人口等指标。相关性不能证明因果。',
    'The US health dashboard combines maps and dynamic charts to compare adult obesity with demographic and environmental indicators across regions. Associations do not establish causation.',
  ],
  [
    5,
    'README.md',
    /ocr|kmeans|tf-idf|文本|模型/i,
    'Reddit 项目用 PRAW 采集数据，Tesseract 提取图片文字，SQLite 存储数据，并用 TF-IDF、Doc2Vec 与 KMeans 做文本分析和聚类检索。',
    'The Reddit pipeline combines PRAW, Tesseract OCR and SQLite with TF-IDF, Doc2Vec and KMeans for text analysis and cluster search.',
  ],
  [
    6,
    'OnHerWay - 副本/App.tsx#L484-L630',
    /map|社区|地图|react/i,
    'HacktheWorld 中的 OnHerWay 前端将拼图数据传给地图组件，另有社区视图和拼图编辑弹窗。单独的 OnHerWay 仓库只有标题。',
    'The OnHerWay implementation in HacktheWorld passes puzzle data to a map and includes a community view and a puzzle editor. The separate OnHerWay repository only has a title.',
  ],
  [
    7,
    'site/src/features/climbing/route.ts#L32-L80',
    /route|算法|路径|路线/i,
    '网站用 A* 在候选身体位置之间搜索，综合移动距离和长距离移动的额外代价来选择路线。',
    'The portfolio uses A* to choose between candidate body positions, adding a penalty for longer moves to the travel distance.',
  ],
  [
    7,
    'site/src/features/climbing/Figure.tsx#L18-L170',
    /动画|animation|折膝|姿势|motion/i,
    '各章节对应动作计时器。人物根据动作阶段调整髋部、肩部和四肢的目标坐标，重播时重置计时。',
    'Section-specific timing controls hip, shoulder and limb targets. Replaying restarts the animation clock.',
  ],
]
export function lookup(q: string, scope: number[], zh: boolean) {
  const named = aliases.flatMap((r, i) => (r.test(q) ? [i] : []))
  const explicit = projects.flatMap((p, i) =>
    q.toLowerCase().includes(p.toLowerCase()) ? [i] : [],
  )
  const ids = explicit.length ? explicit : named.length ? named : scope
  const denied =
    /贡献|负责|contribut|your role|salary|薪资|准确率|accuracy|团队人数|why did|why choose|为什么用|用时多久|团队分工|api key|password|精度|何时|薪水|who built|为什么选择|个人分工|绩效|密码|secret/i.test(
      q,
    )
  const broad = /compare|对比|区别|比较/i.test(q)
  const match = denied
    ? []
    : facts.filter(([i, , r]) => (ids.length ? ids.includes(i) : r.test(q)))
  const picks = ids.length
    ? ids.flatMap((i) =>
        match
          .filter((f) => f[0] === i)
          .sort((a, b) => Number(b[2].test(q)) - Number(a[2].test(q)))
          .slice(0, broad || ids.length > 1 ? 1 : 2),
      )
    : match.slice(0, 3)
  return {
    ids,
    items: picks.map(([i, path, , cn, en]) => ({
      i,
      body: zh ? cn : en,
      path,
      url:
        'https://github.com/Queenie-Xf/' +
        repos[i] +
        '/blob/' +
        revisions[repos[i]] +
        '/' +
        path,
    })),
  }
}
