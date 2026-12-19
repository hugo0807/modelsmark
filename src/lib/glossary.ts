/**
 * 口径单一数据源。
 *
 * 之前同一套口径写了四份：首页表头 tooltip ×4、模型页卡片 hover ×4、
 * 首页脚注、/about 正文。改一处漏三处，且 hover 在手机与触屏上打不开。
 *
 * 现在只有这一份定义，页面通过 key 引用，由 Glossary 组件渲染成
 * 可点击展开的抽屉（桌面悬停仅作增强，不再是唯一入口）。
 */

export interface GlossaryEntry {
  /** 简短术语名，用于表头与行内标注 */
  term: string;
  /** 一句话说明，显示在抽屉标题下方或表头提示 */
  short: string;
  /** 完整说明，展开后可见 */
  body: string;
  /** 口径边界 —— 这个数字「不算什么」，防止误读 */
  limit?: string;
}

export const GLOSSARY = {
  input: {
    term: '输入价',
    short: '每百万输入 tokens 的价格',
    body: '调用时传给模型的内容（prompt、上下文、历史对话）按输入价计费，单位统一折算为 ¥ / 百万 tokens。美元计价渠道按当期汇率折算。',
    limit: '不含缓存命中部分——缓存命中走「缓存读价」，通常只有输入价的 1～3 折。',
  },
  cacheRead: {
    term: '缓存读价',
    short: '命中上下文缓存时的输入价格',
    body: '当请求的开头部分与此前请求完全一致时，命中部分走缓存读价，通常是输入价的 1～3 折。长对话、固定 system prompt、批量评测场景下命中率高。',
    limit: '不是所有渠道都公布缓存价；显示「—」表示该渠道未公布，不代表不支持缓存。',
  },
  output: {
    term: '输出价',
    short: '每百万输出 tokens 的价格',
    body: '模型生成的内容按输出价计费。主流模型输出价通常高于输入价 3～5 倍。',
    limit: '不含思考链（reasoning）单独计费的渠道——个别渠道把思考 token 单独计价，本站按该渠道公布的输出价口径收录。',
  },
  intelligence: {
    term: '能力指数',
    short: 'Artificial Analysis 综合智能指数',
    body: '第三方评测机构 Artificial Analysis 的综合能力评分，聚合多项公开基准（推理、编码、Agent、知识等）后归一化的分数，越高越强。',
    limit: '未收录不等于能力差——本站只收录 AA 榜单覆盖的模型，大量国内模型与垂直模型不在其评测范围内。',
  },
  standardTier: {
    term: '标准档',
    short: '刊例价本身，排除折扣档与溢价档',
    body: '同一模型在同一渠道常有忙时/闲时、批量、低优等多档报价。本站的最低价比价只取标准档——即刊例价本身。',
    limit: '不含批量推理、闲时/空闲时段、低优先级等折扣档；也不含长上下文上档、加速/优先等溢价档。这些档位只在模型详情页单独列出。',
  },
  package: {
    term: '套餐折合单价',
    short: '套餐总价 ÷ 额度，折算回 ¥ / 百万 tokens',
    body: '把资源包、次数包、积分包折算成与按量价可比的单价，用于判断「买套餐是否真的更便宜」。',
    limit: '积分制与次数制套餐没有 token 额度，无法折算为单价，单独按「每次调用成本」展示。',
  },
  snapshot: {
    term: '数据快照',
    short: '本站数据的采集时点',
    body: '每次采集生成一份快照，记录当次抓到的全部价格与来源证据。价格页展示的是最近一次快照的数据。',
    limit: '价格随时可能调整，下单前请以渠道官方页面为准——每条价格都提供原文链接可供核对。',
  },
  usdCny: {
    term: '汇率',
    short: '美元价格折算人民币的当期汇率',
    body: '海外渠道常以美元标价，本站按快照当期的汇率统一折算为人民币，便于与国内渠道横向比较。',
    limit: '汇率随快照更新，不同快照之间的价格比较需留意汇率变动。',
  },
} as const satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof GLOSSARY;

export function glossary(key: GlossaryKey): GlossaryEntry {
  return GLOSSARY[key];
}
