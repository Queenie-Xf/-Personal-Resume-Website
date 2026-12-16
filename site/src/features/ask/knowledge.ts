import { revisions } from './revisions'
export const projects = ['ChatDB', 'TrailMind']
const repos = ['query-chatDB', 'trailmin']
const aliases = [
  /chat\s?db|酒店|航班|mongo|sqlite|sql|hotel|flight/i,
  /trailmind|trailmin\b|hikebot|徒步|天气|weather|wta/i,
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
    0,
    'resume',
    /数据清洗|spark|pandas|数据量|效率|指标|metrics|cleaning|dataset|成绩|性能|performance/i,
    '简历记录 ChatDB 用 Pandas 和 Spark 清洗、对齐超过 12,000 条旅游数据，平均查询响应时间缩短 30%。这是简历自述，代码未提供对应基准测试。',
    'The résumé reports cleaning and aligning over 12,000 travel records with Pandas and Spark, and a 30% reduction in average query response time. These are résumé claims, not verified benchmarks.',
  ],
  [
    1,
    'resume',
    /向量|embedding|langchain|redis|检索|rag|指标|metrics|性能|performance/i,
    '简历中，TrailMind 用向量嵌入处理 CSV、PDF 和 HTML，以 LangChain 组织数据流程，用 Redis 管理多轮会话。规划器代码中的天气仍为模拟值。',
    'The résumé describes embeddings for CSV, PDF and HTML, LangChain pipelines and Redis for dialogue state. The linked planner still uses simulated weather.',
  ],
]
export function lookup(q: string, scope: number[], zh: boolean) {
  const named = aliases.flatMap((r, i) => (r.test(q) ? [i] : []))
  const explicit = projects.flatMap((p, i) =>
    q.toLowerCase().includes(p.toLowerCase()) ? [i] : [],
  )
  const ids = explicit.length ? explicit : named.length ? named : scope
  const denied =
    /taobao|淘宝|reddit|trailmate|onherway|攀岩|portfolio|dashboard|health|聚类/i.test(
      q,
    ) ||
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
          .sort(
            (a, b) =>
              Number(b[1] === 'resume' && b[2].test(q)) -
              Number(a[1] === 'resume' && a[2].test(q)),
          )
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
        path === 'resume'
          ? 'resume-' + (zh ? 'zh' : 'en') + '.pdf'
          : 'https://github.com/Queenie-Xf/' +
            repos[i] +
            '/blob/' +
            revisions[repos[i]] +
            '/' +
            path,
    })),
  }
}
