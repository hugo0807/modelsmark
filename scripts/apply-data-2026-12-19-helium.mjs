/**
 * ModelsMark 本地数据更新 —— 2026-12-19（2026-W51）补充批次：Gemini Helium / Argon
 *
 * 与同日的 apply-data-2026-12-19-new-models.mjs 互补、不重叠：
 *   那个脚本已录入 DeepSeek-V4.1-Flash-1214（token 域）与 Seedance 2.6（视频域），
 *   本脚本处理「重点厂商 Google」本周剩下的两件事：
 *     1. 新增 Gemini Helium（12-18 GA，官方定价页直采 + AA 官方评测逐字转录）
 *     2. 修正 Gemini 4 Argon：12-15 官方弃用，请求自动路由到 Carbon 并按 Carbon 费率计费；
 *        线上原记录仍是「首发优惠价 $2/$0.10/$10（promotional=true，截止 11-30）」，
 *        属于已失效的低价，必须改为 $4/$0.20/$20 并取消促销标记。
 *
 * 采集窗口：2026-12-12 → 2026-12-19（最近 7 天）。
 *
 * 【接地不变量】每个数字都必须能在 sourceUrl 指向的页面逐字找到；
 * 不改动已有 evidence 的 fetchedAt 来假装重抓，本脚本只写新记录与本次真实重抓的 Argon 记录。
 *
 * ── 一手来源（本次逐字读取，写入 evidence / sourceUrl）──
 *  - Google 官方《Gemini Developer API pricing》https://ai.google.dev/gemini-api/docs/pricing
 *      「Gemini Helium ... FeatureFree TierPaid Tier, per 1M tokens in USD
 *        Input priceFree of charge$1.50
 *        Output price (including thinking tokens)Free of charge$7.50
 *        Context caching priceFree of charge$0.075
 *        Implicit caching only (explicit caching is not supported).」
 *      「Gemini Carbon ... Input priceNot available$4.00
 *        Output price (including thinking tokens)Not available$20.00
 *        Context caching priceNot available$0.20」
 *      「Gemini 3.8 Flash ... $0.75 through December 31, 2026. $1.50 starting January 1, 2027.」
 *        → 2027-01-01 才生效的涨价，本次不录入（未生效）。
 *  - Google AI Studio《Release notes》https://aistudio.google.com/docs/changelog
 *      「December 18, 2026 Gemini Helium (gemini-helium) generally available (GA) ...
 *        Succeeding gemini-4-hydrogen ... unified 1M-token context window
 *        (with a 64K-token per-request default), five configurable thinking levels」
 *      「December 15, 2026 Gemini 4 Argon deprecation: gemini-4-argon is deprecated ...
 *        Effective December 15, 2026, API requests to gemini-4-argon from existing projects
 *        automatically route to gemini-4-carbon at Gemini 4 Carbon rates.
 *        New projects cannot call gemini-4-argon.」
 *  - Artificial Analysis 官方评测文章 https://artificialanalysis.ai/articles/gemini-helium
 *      「Helium (xhigh) scores 55 on Artificial Analysis Intelligence Index v5.1 ...
 *        at ~32% of Opus's Cost per Task ($3.80 vs $11.99)」
 *      「At its default high effort, Helium scores 50 ... ($2.28 vs $3.61)」
 *      「On AA-Briefcase ... Helium (xhigh) reaches 1753 Elo ... It leads on
 *        Presentation Elo (1884), 82 points ahead of GPT-6.3 Astra (max, 1802)」
 *      「Terminal-Bench 4.1 (62% vs 55%) and Terminal-Bench-Science (59% vs 50%)」
 *      「Helium (xhigh) more than doubles that to 18% ... in exchange for a 6 point
 *        gain in accuracy (56% vs 50%)」
 *      「Pricing: $1.50/$7.50 per 1M input/output tokens ... Cached input tokens
 *        receive a 95% discount ($0.075)」
 *
 * ── 二手来源（仅用于 Helium 的 Batch/Flex、Priority 档）──
 *  - LiteLLM Model Catalog https://models.litellm.ai/models/gemini-helium
 *      「Other Gemini Helium prices on Google AI Studio
 *        Priority input$2.70 per 1M tokens Priority output$13.50 per 1M tokens
 *        Flex input$0.75 per 1M tokens Flex output$3.75 per 1M tokens」
 *      「gemini/gemini-helium$1.50$7.50$0.075$0.75$3.751M」
 *      「Added Dec 18, 2026 / Prices updated December 18, 2026 Checked December 19, 2026」
 *      原始出处：Google 官方定价页 + LiteLLM 开源 model_prices_and_context_window.json
 *      （该页 Sources 段逐字列出官方定价页 URL）。官方页本次只显示
 *      Standard/Batch/Flex/Priority 标签、未逐字给出 Helium 各档美元单价，
 *      故这两档在 note 里显式标注「二手来源」并写明原始出处，不冒充官方直采。
 *
 * ── 交叉核对 / 未采纳的来源 ──
 *  - https://tech.ifeng.com/c/8yyiYazrLrh 、 https://news.qq.com/rain/a/20261219A0704H00
 *    IT之家 12-19 对 AA 推文的逐字转引：55 分 / $3.80 / 1884 / 62% / 18% 一致。
 *  - https://www.36kr.com/p/4118320609660928 、
 *    https://deepmind.google/technologies/gemini/pro
 *    Google 官方发布表（厂商自测）：Terminal-Bench 4.1「Cheating adjusted 60.0%」、
 *    Terminal-Bench Science「Native harness 61.0%」、HLE-Diamond 64.7%、
 *    SWE-sweep mini-SWE 9.1% 等。与 AA 独立评测口径（62% / 59%）不同，
 *    按红线不与 AA 分数混写、不进同一柱图，仅在注释与本脚本说明中留痕。
 *  - https://platform.claude.com/docs/en/about-claude/pricing
 *    Anthropic 官方价目表逐字核对：Fable 5.2 $8/$0.20/$40、Opus 5.5 $4/$0.20/$20、
 *    Sonnet 5.5 $2/$0.10/$10、Haiku 5.5 $0.10/$0.01/$0.50，与站内一致 → 本周无调价。
 *  - https://developers.openai.com/api/docs/models/gpt-live-1.2
 *    12-18 新增 GPT-Live-1.2，按会话时长计费（Active $0.05 / Active with video $0.07 /
 *    Standby $0.02 每分钟），不是每百万 token 口径 → 不进本站 token 价格表。
 *  - https://cloud.baidu.com/doc/qianfan-docs/s/Jm8r1826a（更新时间 2026-12-14）
 *    仅新增 DeepSeek-V4.1-Flash-1214 行（已由同日另一脚本录入），无文心新价目行；
 *    12-18 媒体报道的「文心 5.0 发布」在千帆官方价目表没有对应价格行 → 不录入。
 *  - https://www.chinamoney.com.cn/chinese/bkccpr/ 与
 *    https://www.safe.gov.cn/AppStructured/hlw/RMBQuery.do
 *    2026-12-18 USD/CNY 中间价 6.7060（12-19 为周六，沿用上一交易日），
 *    已由同日脚本写入 fx.json，本脚本幂等 upsert 一次，不重复追加。
 *
 * ── 口径红线 ──
 *  1. 未正式发布 / 未生效的不录入：Helium 12-18 GA 有官方 changelog；
 *     Gemini 3.8 Flash 2027-01-01 涨价、文心 5.0 无价目行、GPT-Live-1.2 按分钟计费，
 *     均不写入 token 价表。
 *  2. AA 已覆盖 Helium（v5.1 = 55），故 intelligence.index 记 55；
 *     rank 留 null（v5.1 与站内 v5 / v5.0.2 是不同评测版本，不跨版本排名）。
 *  3. 厂商自测（Google 发布表）与第三方（AA）分开标注，不混口径；
 *     Terminal-Bench 4.0 / 4.1 是不同基准，不混写。
 *  4. 反向指标（AA-Omniscience 幻觉率 18%）只进完整基准表、不进四项柱图：
 *     把它排在 Helium scores 数组末位，前四项均为正向指标。
 *  5. Batch/Flex 五折档（tier.kind=batch + 标签含「五折」）与
 *     Priority 优先档（标签命中 PREMIUM_TIER）必须被 isStandardTier 排除，
 *     不进首页均价与最低价；标准档 tier.kind=none / tierLabel=null 才是刊例价。
 *
 * 用法：node scripts/apply-data-2026-12-19-helium.mjs
 * 幂等：按 id / 复合键 upsert；changes、fx 去重；snapshot.counts 写绝对值。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();
const TODAY = AS_OF.slice(0, 10);

const WEEK_ID = '2026-W51';
const USD_CNY = 6.706; // 2026-12-18 央行中间价，周六沿用
const FX_DATE = '2026-12-18';
const M = 'gemini-helium';
const CH = 'google-ai-studio';

const SRC = {
  pricing: 'https://ai.google.dev/gemini-api/docs/pricing',
  changelog: 'https://aistudio.google.com/docs/changelog',
  aa: 'https://artificialanalysis.ai/articles/gemini-helium',
  litellm: 'https://models.litellm.ai/models/gemini-helium',
  fx: 'https://www.chinanews.com/cj/2026/12-18/10750787.shtml',
};

const QUOTE_HELIUM_STD =
  'Gemini Helium ... FeatureFree TierPaid Tier, per 1M tokens in USD ' +
  'Input priceFree of charge$1.50 ' +
  'Output price (including thinking tokens)Free of charge$7.50 ' +
  'Context caching priceFree of charge$0.075 ' +
  'Implicit caching only (explicit caching is not supported).';
const QUOTE_CARBON =
  'Gemini Carbon is not available on the Free tier. ' +
  'FeatureFree TierPaid Tier, per 1M tokens in USD ' +
  'Input priceNot available$4.00 ' +
  'Output price (including thinking tokens)Not available$20.00 ' +
  'Context caching priceNot available$0.20 ' +
  'Implicit caching only (explicit caching is not supported).';
const QUOTE_TIERS =
  'Other Gemini Helium prices on Google AI Studio ' +
  'Priority input$2.70 per 1M tokens Priority output$13.50 per 1M tokens ' +
  'Flex input$0.75 per 1M tokens Flex output$3.75 per 1M tokens';

const read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const write = (f, v) =>
  fs.writeFileSync(path.join(DATA, f), JSON.stringify(v, null, 2) + '\n', 'utf8');

function upsert(list, key, rows) {
  const idx = new Map(list.map((x, i) => [x[key], i]));
  for (const row of rows) {
    const i = idx.get(row[key]);
    if (i == null) {
      idx.set(row[key], list.length);
      list.push(row);
    } else {
      list[i] = { ...list[i], ...row };
    }
  }
  return list;
}

const priceKey = (p) => `${p.modelId}|${p.channelId}|${p.tierLabel ?? ''}`;
function upsertPrices(list, rows) {
  const idx = new Map(list.map((x, i) => [priceKey(x), i]));
  for (const row of rows) {
    const k = priceKey(row);
    const i = idx.get(k);
    if (i == null) {
      idx.set(k, list.length);
      list.push(row);
    } else {
      list[i] = { ...list[i], ...row };
    }
  }
  return list;
}

const scoreKey = (s) => `${s.modelId}|${s.benchmarkId}|${s.effort ?? ''}`;
function upsertScores(list, rows) {
  const idx = new Map(list.map((x, i) => [scoreKey(x), i]));
  for (const row of rows) {
    const k = scoreKey(row);
    const i = idx.get(k);
    if (i == null) {
      idx.set(k, list.length);
      list.push(row);
    } else {
      list[i] = { ...list[i], ...row };
    }
  }
  return list;
}

const models = read('seeds/models.json');
const benchmarks = read('seeds/benchmarks.json');
const prices = read('prices.json');
const intel = read('seeds/intelligence.json');
const scores = read('seeds/scores.json');
const changes = read('changes.json');
const fx = read('fx.json');
const snapshot = read('snapshot.json');

const before = {
  models: models.length,
  benchmarks: benchmarks.length,
  prices: prices.length,
  intel: intel.length,
  scores: scores.length,
  changes: changes.length,
};

// ── 1. 模型元数据 ──────────────────────────────────────────
upsert(models, 'id', [
  {
    id: M,
    name: 'Gemini Helium',
    vendor: 'Google',
    origin: 'overseas',
    openWeights: false,
    contextWindow: 1048576,
    maxOutput: 1048576,
    releasedAt: '2026-12-18',
    params: null,
    activeParams: null,
    pricingUrl: SRC.pricing,
    docsUrl: 'https://aistudio.google.com/docs/models/gemini-helium',
  },
]);

// ── 2. 基准定义（仅补 AA 官方文章里逐字给出、站内尚无的两项）──
upsert(benchmarks, 'id', [
  {
    id: 'aa-briefcase',
    name: 'AA-Briefcase（智能体知识工作 Elo）',
    category: 'agent',
    summary: 'Artificial Analysis 自建的智能体知识工作评测，交付 PDF 报告 / 演示文稿等真实产出，按 Elo 计分。',
    explanation:
      'AA  proprietary agentic knowledge work evaluation。Helium (xhigh) 1753 Elo，领先 Hydrogen (xhigh, 1563) 190 分；其中 Presentation Elo 1884，领先 GPT-6.3 Astra (max, 1802) 82 分。注意 Presentation Elo 是子项，不与总榜 Elo 混用。与站内 GDPVal-AA v2.1 同为 Elo 但不是同一套题目。',
    useCase: '评估「模型自己做完一份可交付文档 / 汇报材料」的智能体场景',
    scoring: 'Elo 分（越高越好）',
    scale: 'Elo',
    vendorOwned: false,
    url: 'https://artificialanalysis.ai',
  },
  {
    id: 'aa-omniscience-accuracy',
    name: 'AA-Omniscience 准确率',
    category: 'knowledge',
    summary: '知识可靠性测试中答对的比例，与「幻觉率」互补的正向指标。',
    explanation:
      'AA-Omniscience 的正向侧指标。Helium (xhigh) 56%，较 Hydrogen (xhigh, 50%) 提高 6 个百分点，代价是幻觉率从 8% 升到 18%。与站内 aa-omniscience-hallucination（反向指标，越低越好）方向相反，不可相加或互换。',
    useCase: 'RAG 校验、事实核查类场景看「不瞎编」与「答得对」的取舍',
    scoring: '准确率（%，越高越好）',
    scale: '百分比',
    vendorOwned: false,
    url: 'https://artificialanalysis.ai',
  },
]);

// ── 3. 价格 ────────────────────────────────────────────────
const emptyPriceFields = {
  billingMode: 'payg',
  currency: 'USD',
  cacheWrite: null,
  promotional: false,
  promoNote: null,
  packageQuota: null,
  packageQuotaUnit: 'mixed',
  packagePeriod: null,
  packagePrice: null,
  packageTierName: null,
  packageMerged: null,
  packageManualActivation: null,
  packageCalls: null,
  packageIncludes: null,
};

const heliumRows = [
  {
    ...emptyPriceFields,
    modelId: M,
    vendorModelId: 'gemini-helium',
    channelId: CH,
    input: 1.5,
    cacheRead: 0.075,
    output: 7.5,
    tier: { kind: 'none' },
    tierLabel: null,
    note:
      '官方定价页 2026-12-19 直采。Gemini Helium 12-18 GA，接替 Gemini 4 Hydrogen，标准档与上代完全同价：每 1M tokens 输入 $1.50 / 缓存输入 $0.075 / 输出（含 thinking tokens）$7.50。输出价已包含思考 token；仅隐式缓存（95% 折扣），显式缓存不支持，官网未列缓存写入费，cacheWrite 记 null。统一 1M token 上下文、五档思考强度（minimal/low/medium/high 默认/xhigh）。Batch/Flex 五折档与 Priority 优先档在本表另列且被 isStandardTier 排除；本条为唯一刊例价。',
    evidence: {
      sourceUrl: SRC.pricing,
      fetchedAt: AS_OF,
      quote: QUOTE_HELIUM_STD,
      pageUpdatedAt: '2026-12-18',
    },
  },
  {
    ...emptyPriceFields,
    modelId: M,
    vendorModelId: 'gemini-helium',
    channelId: CH,
    input: 0.75,
    cacheRead: null,
    output: 3.75,
    tier: {
      kind: 'batch',
      note: 'Google 官方 Batch / Flex 档：面向可等待的离线任务，输入 / 输出为标准档五折。',
    },
    tierLabel: 'Batch / Flex 五折档',
    note:
      '二手来源：Google 官方定价页本次只列出 Standard/Batch/Flex/Priority 标签、未逐字给出 Helium 各档美元单价，此档取自 LiteLLM Model Catalog 对官表的转录（Added/Prices updated Dec 18, 2026，Checked Dec 19, 2026；原始出处为 Google 官方定价页 https://ai.google.dev/gemini-api/docs/pricing 与 LiteLLM 开源 model_prices_and_context_window.json）。转录页未给 Batch/Flex 的缓存读价，cacheRead 记 null，不按标准档折扣推算。折扣档，tier.kind=batch 且标签含「五折」，被 isStandardTier 排除，不进首页均价与最低价。',
    evidence: {
      sourceUrl: SRC.litellm,
      fetchedAt: AS_OF,
      quote: QUOTE_TIERS,
      pageUpdatedAt: '2026-12-18',
    },
  },
  {
    ...emptyPriceFields,
    modelId: M,
    vendorModelId: 'gemini-helium',
    channelId: CH,
    input: 2.7,
    cacheRead: null,
    output: 13.5,
    tier: { kind: 'none' },
    tierLabel: 'Priority 优先档',
    note:
      '二手来源：同上，取自 LiteLLM Model Catalog 对 Google 官方价目表的转录（原始出处 https://ai.google.dev/gemini-api/docs/pricing ）。Priority 为常设溢价档（约标准档 1.8 倍，非限时促销），转录页未给该档缓存读价，cacheRead 记 null。TierCondition 枚举没有 priority 类型，以 kind=none + 档位标签表达；标签命中 PREMIUM_TIER，被 isStandardTier 排除，不进首页均价与最低价。',
    evidence: {
      sourceUrl: SRC.litellm,
      fetchedAt: AS_OF,
      quote: QUOTE_TIERS,
      pageUpdatedAt: '2026-12-18',
    },
  },
];

// Argon：12-15 弃用，按 Carbon 费率计费。原「首发优惠价」已失效，必须修正。
const argonRow = {
  input: 4,
  cacheRead: 0.2,
  output: 20,
  promotional: false,
  promoNote: null,
  note:
    '【2026-12-19 修正，本次真实重抓官方定价页】原记录为 11-30 到期的首发优惠价 $2/$0.10/$10（promotional=true），已失效。Google AI Studio Release notes 12-15 逐字：gemini-4-argon is deprecated，既有项目的 API 请求自 2026-12-15 起自动路由到 gemini-4-carbon at Gemini 4 Carbon rates，新项目不可调用（https://aistudio.google.com/docs/changelog）。因此本条改按官方定价页「Gemini Carbon」段落的现行费率 $4.00 / $0.20 / $20.00 计费，取消促销标记。输出价含 thinking tokens；仅隐式缓存，无缓存写入费。弃用模型保留在表内供历史比价，不再作为可新购渠道。Gemini 3.8 Flash 的 introductory 价翻倍要到 2027-01-01 才生效，本次不录入。',
  evidence: {
    sourceUrl: SRC.pricing,
    fetchedAt: AS_OF,
    quote: QUOTE_CARBON,
    pageUpdatedAt: null,
  },
};

upsertPrices(prices, [
  ...heliumRows,
  { modelId: 'gemini-4-argon', channelId: CH, tierLabel: null, ...argonRow },
]);

// ── 4. 智能指数 ────────────────────────────────────────────
upsert(intel, 'modelId', [
  {
    modelId: M,
    index: 55,
    rank: null,
    costPerTaskUsd: 3.8,
    outputTokensPerSec: null,
    source: 'Artificial Analysis Intelligence Index v5.1（第三方评测，官方文章 2026-12-18）',
    measuredAt: '2026-12-19',
    aaName: 'Gemini Helium (xhigh)',
    note:
      'AA 官方文章逐字：Helium (xhigh) 在 Intelligence Index v5.1 得 55 分，比 Hydrogen (xhigh, 50) 高 5 分、比 GPT-6.2 Sol (max, 54) 高 1 分、与 Claude Opus 5.5 (max, 55) 持平，单任务成本 $3.80 约为 Opus $11.99 的 32%；默认 high 档 50 分、$2.28（Hydrogen xhigh 为 $3.61）。【口径警示】v5.1 与站内主榜 AA v5（11-13）、AA v5.0.2（12-11）是不同评测版本，分数不可跨版本直接横比，故 rank 留 null（详情页会显示「未列入全球排名」）。吞吐 251 tokens/s 仅见于二手媒体对 AA 跟进数据的转引、非本次官方文章逐字，outputTokensPerSec 留 null。',
  },
]);

// ── 5. 基准分数（数组顺序 = 详情页柱图候选顺序）────────────
//   前四项均为 AA 第三方口径的正向指标，反向指标幻觉率排末位。
const AA = 'Artificial Analysis 独立评测（官方文章 2026-12-18，Intelligence Index v5.1 口径）';
const newScores = [
  {
    modelId: M,
    benchmarkId: 'terminal-bench-4-1',
    value: 62,
    effort: 'xhigh',
    includesFallback: null,
    includesCyberguards: null,
    source: `${AA}；Terminal-Bench 4.1 62% vs Hydrogen (xhigh) 55%，AA 独立口径；Google 官方发布表的「Cheating adjusted 60.0%」是厂商自测另一口径，不混写`,
    sourceUrl: SRC.aa,
    measuredAt: '2026-12-18',
  },
  {
    modelId: M,
    benchmarkId: 'terminal-bench-science',
    value: 59,
    effort: 'xhigh',
    includesFallback: null,
    includesCyberguards: null,
    source: `${AA}；Terminal-Bench-Science 59% vs Hydrogen (xhigh) 50%；Google 官方表「Native harness 61.0%」为厂商自测口径，不混写`,
    sourceUrl: SRC.aa,
    measuredAt: '2026-12-18',
  },
  {
    modelId: M,
    benchmarkId: 'aa-briefcase',
    value: 1753,
    effort: 'xhigh',
    includesFallback: null,
    includesCyberguards: null,
    source: `${AA}；AA-Briefcase 总榜 Elo 1753（领先 Hydrogen 1563 共 190 分），Presentation Elo 1884 是子项不并入`,
    sourceUrl: SRC.aa,
    measuredAt: '2026-12-18',
  },
  {
    modelId: M,
    benchmarkId: 'aa-omniscience-accuracy',
    value: 56,
    effort: 'xhigh',
    includesFallback: null,
    includesCyberguards: null,
    source: `${AA}；AA-Omniscience 准确率 56% vs Hydrogen 50%（+6pp），代价是幻觉率升至 18%`,
    sourceUrl: SRC.aa,
    measuredAt: '2026-12-18',
  },
  // 反向指标：只进完整基准表，排在数组末位确保不进四项柱图
  {
    modelId: M,
    benchmarkId: 'aa-omniscience-hallucination',
    value: 18,
    effort: 'xhigh',
    includesFallback: null,
    includesCyberguards: null,
    source: `${AA}；反向指标（越低越好）：Helium xhigh 18%，Hydrogen 8%；low 档 30%、minimal 档 59%。柱图按数值画宽度，故不进四项柱图`,
    sourceUrl: SRC.aa,
    measuredAt: '2026-12-18',
  },
];
upsertScores(scores, newScores);

// ── 6. 本期变动（changes.json，复合键去重保证幂等）──────────
const changeKey = (c) => `${c.modelId}|${c.channelId}|${c.kind}|${c.tierLabel ?? ''}`;
const changeIdx = new Map(changes.map((c, i) => [changeKey(c), i]));
const blendCny = (input, output) => Math.round(((input * 3 + output) / 4) * USD_CNY * 100) / 100;
const newChanges = [
  {
    kind: 'added',
    modelId: M,
    channelId: CH,
    billingMode: 'payg',
    fromCny: null,
    toCny: blendCny(1.5, 7.5),
    delta: null,
    tierLabel: null,
  },
  {
    kind: 'price',
    modelId: 'gemini-4-argon',
    channelId: CH,
    billingMode: 'payg',
    fromCny: blendCny(2, 10),
    toCny: blendCny(4, 20),
    delta: 1,
    tierLabel: null,
  },
];
for (const c of newChanges) {
  const i = changeIdx.get(changeKey(c));
  if (i == null) {
    changeIdx.set(changeKey(c), changes.length);
    changes.push(c);
  } else {
    changes[i] = { ...changes[i], ...c };
  }
}

// ── 7. 汇率（幂等，不重复追加）──────────────────────────────
upsert(fx.rates, 'date', [
  {
    date: FX_DATE,
    usdCny: USD_CNY,
    source: '中国人民银行授权中国外汇交易中心公布 · 银行间外汇市场人民币汇率中间价',
    sourceUrl: SRC.fx,
  },
]);
fx.rates.sort((a, b) => a.date.localeCompare(b.date));

// ── 8. 快照元信息 ──────────────────────────────────────────
snapshot.id = WEEK_ID;
snapshot.date = TODAY;
snapshot.usdCny = USD_CNY;
const byChannel = new Map();
for (const p of prices) byChannel.set(p.channelId, (byChannel.get(p.channelId) ?? 0) + 1);
snapshot.channelStatus[CH] = {
  ...(snapshot.channelStatus[CH] ?? {}),
  channelId: CH,
  status: 'ok',
  dataAsOf: AS_OF,
  records: byChannel.get(CH) ?? 0,
  error: null,
  changes: 3, // 绝对值：本次该渠道新增 3 条 Helium 记录（另有 1 条 Argon 修正）
};
snapshot.counts = {
  models: models.length,
  channels: read('seeds/channels.json').length,
  paygPrices: prices.filter((p) => p.billingMode === 'payg').length,
  packagePrices: prices.filter((p) => p.billingMode === 'package').length,
  scores: scores.length,
};
snapshot.builtAt = AS_OF;

// ── 落盘 ───────────────────────────────────────────────────
write('seeds/models.json', models);
write('seeds/benchmarks.json', benchmarks);
write('prices.json', prices);
write('seeds/intelligence.json', intel);
write('seeds/scores.json', scores);
write('changes.json', changes);
write('fx.json', fx);
write('snapshot.json', snapshot);

// ── 轻量自检：复刻 compute.ts 的 isStandardTier 判定 ──────────
const DISCOUNT_TIER = /(闲时|空闲|低峰|夜间|批量|低优|经济版|五折|折扣|兜底|秒杀|活动价|offpeak|batch)/i;
const PREMIUM_TIER = /(优先|priority|加速|高优|turbo|极速)/i;
const isStd = (p) => {
  if (p.tierLabel && /免费/.test(p.tierLabel)) return false;
  if (p.tier.kind === 'peak') return true;
  if (p.tier.kind !== 'none') return false;
  const label = p.tierLabel ?? '';
  if (label && DISCOUNT_TIER.test(label)) return false;
  if (label && PREMIUM_TIER.test(label)) return false;
  if (label.includes('>')) return false;
  if (/\d+\s*[KM]\s*[-–~至]\s*\d+\s*[KM]/i.test(label)) return false;
  return true;
};
const stdCount = heliumRows.filter(isStd).length;
const excludedCount = heliumRows.length - stdCount;
const own = scores.filter((s) => s.modelId === M);
const picked = [...new Set(own.map((s) => s.benchmarkId))].slice(0, 4);
const argon = prices.find((p) => p.modelId === 'gemini-4-argon' && p.channelId === CH);

console.log('════════ 2026-12-19 Gemini Helium / Argon 补充批次 ════════');
console.log(`模型      ${before.models} → ${models.length}（新增 1：${M}）`);
console.log(`基准定义  ${before.benchmarks} → ${benchmarks.length}（新增 2）`);
console.log(`价格      ${before.prices} → ${prices.length}（Helium 3 条 + Argon 修正 1 条）`);
console.log(`  标准档 ${stdCount} 条进首页均价；折扣/溢价档 ${excludedCount} 条被 isStandardTier 排除`);
console.log(`智能指数  ${before.intel} → ${intel.length}（Helium v5.1=55，rank 留 null）`);
console.log(`基准分数  ${before.scores} → ${scores.length}（Helium ${newScores.length} 条）`);
console.log(`  四项柱图 ${picked.join(' / ')}；反向指标未进柱图: ${picked.includes('aa-omniscience-hallucination') ? '否（异常）' : '是'}`);
console.log(`变动      ${before.changes} → ${changes.length}`);
console.log(`汇率      ${USD_CNY} @ ${FX_DATE}（周六沿用上一交易日）`);
console.log(`快照      ${snapshot.id} / ${snapshot.date} · counts ${JSON.stringify(snapshot.counts)}`);
console.log(`google-ai-studio records=${snapshot.channelStatus[CH].records}`);
console.log(`Argon     ${argon.input}/${argon.cacheRead}/${argon.output} promotional=${argon.promotional}`);
console.log(`取证时间  ${AS_OF}`);

if (
  stdCount !== 1 ||
  excludedCount !== 2 ||
  picked.length !== 4 ||
  picked.includes('aa-omniscience-hallucination') ||
  argon.input !== 4 ||
  argon.cacheRead !== 0.2 ||
  argon.output !== 20 ||
  argon.promotional !== false
) {
  console.error('❌ 自检失败：标准档/排除档/柱图/Argon 口径不符');
  process.exit(1);
}
