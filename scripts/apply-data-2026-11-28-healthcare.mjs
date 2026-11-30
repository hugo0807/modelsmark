/**
 * ModelsMark 数据更新 —— 2026-11-28（ISO 周 2026-W48）
 *
 * 主题：OpenAI 于 2026-11-24 正式发布的 4 个 Responses API「Healthcare 模型配置」。
 *
 * ═══════════════════════════════════════════════════════════════════
 * 一、采集窗口与核查结论
 * ═══════════════════════════════════════════════════════════════════
 * 窗口：2026-11-21 → 2026-11-28（最近 7 天）。上次运行 2026-11-21（W47），
 * 已入库 Fable 5.2(11-09)、GPT-6.2 Astra/Sol(11-17)、Gemini 4 Neon(11-18)
 * 与文心 5.5 Flash Preview(11-11)。本次逐一复核四大厂商及全部在售渠道。
 *
 * 【本次录入】OpenAI Healthcare 4 配置 —— 官方 2026-11-24 API changelog 正式发布，
 *   官方定价页列有完整价目表，有 5 家独立站点对官方价目表的逐字转录。
 *   非传闻、非灰度、非第三方挂牌，符合「正式发布」红线。
 *   标准档（USD / 1M tokens，输入 / 缓存读 / 输出）：
 *     gpt-6.2-astra-healthcare   $8  / $0.40 / $40
 *     gpt-6.2-sol-healthcare     $2  / $0.10 / $10
 *     gpt-6-astra-healthcare     $10 / $1.00 / $50
 *     gpt-6.1-sol-healthcare     $2  / $0.10 / $10
 *   与各自基础模型同价（官方明确「no list-price premium」），
 *   差异在 web_search 改走专用医学文献索引 + 临床问题 harness，非独立权重。
 *
 * 【核查后不录入，仅在此说明结论】
 *  1. GLM-5.4（智谱 11-23 正式发布）—— 官方仅随 GLM Coding Plan 订阅提供，
 *     按量计费 Model API「待安全评估完成后另行公布」，官方未公布 token 单价；
 *     七牛云 / modelcompare.dev 上的 0.008/0.002/0.028 元每千 tokens 与
 *     $1.20/$4.19 均为第三方转售挂牌或推算值，不冒充官方价。
 *     https://ai-bio.cn/glm-5-4  https://www.qiniu.com/ai/model/z-ai/glm-5.4
 *     https://toapis.com/zh/blog/glm-5-4-api-guide
 *  2. 文心 5.5 Flash Preview 11-24 开源（Apache 2.0）—— 模型与 4 条千帆报价
 *     已于 11-11 入库，本次为权重开源事件，无新增/变动价格，不制造空提交。
 *     https://baike.baidu.com/item/%E6%96%87%E5%BF%835.5%20Flash%20Preview
 *  3. Gemini 4 Carbon / Argon 2026-12-01 起 $2/$10 → $4/$20 —— 尚未生效的
 *     预公告，当前刊例价未变；库内 carbon 标准档 promoNote 已标注，
 *     12-01 后再按实际生效价更新，不提前写入未来价。
 *     https://aicost.tech/gemini-api-pricing.html
 *  4. GPT-6.2 Sol (chat version)（11-23）—— ChatGPT 消费端对话变体，
 *     非 API 计价模型，无新价格。 https://siliconainews.com/tracker/ai-model-releases?kind=frontier
 *  5. Gemini 4 Neon Cyber Permissive（11-23 Vertex）—— 安全策略变体，
 *     仅聚合目录收录，无官方独立价目表。
 *     https://models.litellm.ai/new-models/2026-11
 *  6. 腾讯 Hy4 Flash 经 Fireworks AI 上线（11-25）、OpenRouter / aiarch /
 *     sovyron / toolsummary 上的 Qwen·GLM·DeepSeek·Kimi 大量调价 ——
 *     均为第三方转售平台挂牌价或 OpenRouter top-provider 口径，非厂商官方价。
 *     https://aiarch.dev/llm-pricing/changelog  https://sovyron.com/changes
 *  7. 火山方舟 Agent/Coding Plan 抵扣系数限时活动（11-23 GLM-5.4、
 *     11-25 DeepSeek 折扣升级）—— 订阅制抵扣系数，非 token 单价，且属折扣档。
 *     https://ark.volcengine.com/docs/agent-plan-personal-model-discount
 *  8. Seedream 5.x / MiniMax H3 Image / MAI-Image-2.7 等（11-24~26）——
 *     图像模型按张计价，非文本 token 口径，本站不收录。
 *  9. LingSante 3.1 Air VL（11-26 inclusionAI）—— 仅单一聚合站来源，
 *     非本站收录渠道，证据不足，不凑数。
 *
 * ═══════════════════════════════════════════════════════════════════
 * 二、来源 URL（全部 2026-11-28 实测 HEAD 200）
 * ═══════════════════════════════════════════════════════════════════
 * ── 一手原始出处（国内不可达 / 403，仅作溯源线索，不作为 evidence.sourceUrl）──
 *  · OpenAI API changelog 2026-11-24
 *      https://developers.openai.com/api/docs/changelog
 *  · OpenAI 官方定价页 #healthcare-model-configurations
 *      https://developers.openai.com/api/docs/pricing#healthcare-model-configurations
 *    本次实测返回 `Forbidden / hnd1::...`（已知阻断），无法直采，故走二手转录。
 *
 * ── 实际取证页（逐字转录官方价目表，写入 evidence.sourceUrl）──
 *  · AI Digest（官方定价页锚点的逐字转录，4 组价格 + 促销期 + 无 Batch/Flex）
 *      https://ai-digest.fjgarciahurtado.com/sources/2026/11/2026-11-25-openai-healthcare-model-configurations
 *  · Data Studios（官方定价页完整价目表 + Fast 档明细 + 缓存写入价，核验日 11-25）
 *      https://www.datastudios.org/post/openai-healthcare-models-responses-api-pricing-gpt-6-2-sol-astra-medical-search
 *
 * ── 交叉核对页（同口径逐字复述，注于 note）──
 *  · DigIntoAI   https://digintoai.com/en/articles/openai-ships-four-healthcare-api-model-configs-on-responses-api-922k-context-dec-73befeab0c93
 *  · HIMIAO      https://himiao.ai/en/news/2026-11-25-openai-healthcare-api
 *  · AllAIModel  https://allaimodel.com/models/openai/gpt-6.2-astra-healthcare
 *  · LiteLLM 新模型目录  https://models.litellm.ai/new-models/2026-11
 *  · UsagePricing（11-23 官方页快照，佐证无 Healthcare 条目 → 确属 11-24 新增）
 *      https://www.usagepricing.com/blueprint/openai
 *
 * ── 汇率（央行中间价，2026-11-27 周五；11-28 周六沿用上一交易日）──
 *  · 中国新闻网  https://www.chinanews.com.cn/cj/2026/11-27/10738519.shtml
 *      「2026年11月27日银行间外汇市场人民币汇率中间价为:1美元对人民币6.7075元」
 *  · 中国经济网（交叉核对） https://finance.ce.cn/fe/gdxw/202611/t20261127_3309843.shtml
 *      「今日人民币对美元汇率中间价报6.7075,较前一交易日调升21个基点」
 *
 * ═══════════════════════════════════════════════════════════════════
 * 三、口径与红线处理（逐条）
 * ═══════════════════════════════════════════════════════════════════
 *  1. 二手来源：官方定价页 403 Forbidden 无法直采，全部数字取自上述独立站点
 *     对官方价目表的逐字转录；每条 note 首句显式标注「二手来源」并写明
 *     原始官方出处。**不修改任何既有记录的 evidence.fetchedAt**（本脚本只做新增，
 *     不 touch 旧记录），不冒充官方直采、不假装重抓。
 *  2. 促销定价：OpenAI 把 4 个配置全部标为 promotional
 *     「available at least through December 31, 2026」，这是该配置当前唯一刊例价。
 *     与站内 Gemini 4 Carbon「首发优惠价，至 11-30」完全同构 —— 按既有范式
 *     作为标准档录入、promotional:true + promoNote 显式标注，不新增口径。
 *     其价格最高 ¥134/最低 ¥26.8，远高于首页最低价，不污染最低价。
 *  3. 折扣/限时/Batch/Priority 档排除：Fast 2x 档以
 *     tierLabel「Fast 2x 加速档」标记，命中 compute.ts PREMIUM_TIER 的「加速」，
 *     被 isStandardTier 排除，不进首页均价与最低价。官方明确这 4 个配置
 *     **无 Batch / Flex 档**（"There is no Batch or Flex pricing"），故不录入。
 *     >272K 长上下文溢价档：第三方转录只给出「Astra $16/$60、Sol $4/$15」
 *     两组数字，未区分 6 与 6.2 两代、未给缓存读价，口径不清 ——
 *     按「不推测占位」原则本次不录入，仅在 note 说明。
 *  4. 智能指数留 null：AA 与 OpenAI 官方均未发布这 4 个配置的独立评测
 *     （"OpenAI has not published a separate model card or benchmark sheet for
 *     the healthcare variants"；"no benchmark showing how the healthcare
 *     configurations differ from the base models"）。**不沿用基础模型的
 *     62 / 57 等指数**（那不是同一配置的评测结果），intelligence.index 留 null，
 *     scores 一条不加。详情页四项柱图因此不渲染 —— 属架构既定行为，只在报告说明。
 *  5. 规格字段留 null：官方 changelog 未公布与基础模型不同的上下文/输出规格，
 *     第三方转录 922K 与 1.1M 冲突，故 contextWindow / maxOutput 留 null，不猜测。
 *  6. 厂商自测 vs 第三方（AA）评测：本次无任何跑分，不涉及混口径；
 *     Terminal-Bench 4.0 / 4.1 不混写；无反向指标录入柱图。
 *
 * 用法：node scripts/apply-data-2026-11-28-healthcare.mjs
 * 幂等：按 id / 复合键 upsert；fx 按 date 去重；changes 按复合键去重；
 *      snapshot.counts / channelStatus.changes 写绝对值。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();
const TODAY = AS_OF.slice(0, 10);

// 固定周 id：运行日 2026-11-28 为周六，属 ISO 2026-W48（不写下一周 W49）
const WEEK_ID = '2026-W48';
const FX_DATE = '2026-11-27';
const USD_CNY = 6.7075;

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

// ── 来源 URL ────────────────────────────────────────────────
const SRC = {
  aiDigest:
    'https://ai-digest.fjgarciahurtado.com/sources/2026/11/2026-11-25-openai-healthcare-model-configurations',
  dataStudios:
    'https://www.datastudios.org/post/openai-healthcare-models-responses-api-pricing-gpt-6-2-sol-astra-medical-search',
  fxOfficial: 'https://www.chinanews.com.cn/cj/2026/11-27/10738519.shtml',
};

const ORIGIN =
  '原始出处：OpenAI 官方 API changelog（2026-11-24）与官方定价页 ' +
  'https://developers.openai.com/api/docs/pricing#healthcare-model-configurations';

const SECONDHAND =
  '二手来源：OpenAI 官方定价页本次实测返回 403 Forbidden（已知阻断，无法直采），' +
  '数字取自 AI Digest / Data Studios 对官方 healthcare 价目表的逐字转录' +
  '（2026-11-28 核对），并与 DigIntoAI、HIMIAO、AllAIModel、LiteLLM 新模型目录' +
  '四家独立站点交叉核对。' + ORIGIN + '。';

const PACKAGE_FIELDS = {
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

// 逐字原文（AI Digest，转录自官方定价页 #healthcare-model-configurations 锚点）
const QUOTE_STANDARD =
  'Prices (standard tier, short context, per 1M tokens input / cached / output): ' +
  '6.2 Astra healthcare $8 / $0.40 / $40; 6.2 Sol healthcare $2 / $0.10 / $10; ' +
  '6 Astra healthcare $10 / $1 / $50; 6.1 Sol healthcare $2 / $0.10 / $10. ' +
  'Long context costs about double on input. A fast tier costs twice the standard rate. ' +
  'There is no Batch or Flex pricing.';

// 逐字原文（AI Digest Summary）
const QUOTE_PROMO =
  'According to the API changelog, on 2026-11-24 OpenAI released healthcare model ' +
  'configurations for the Responses API. Prices, read from the pricing page the same day, ' +
  'match the base models and are described as promotional "at least through December 31, 2026".';

// 逐字原文（Data Studios，Fast 档明细）
const quoteFast = (row) =>
  'The pricing page also lists Fast mode rates for the four configurations, the tier ' +
  'OpenAI renamed from priority processing on July 30, 2026. ' +
  'Fast mode doubles every Standard rate. ' + row;

// ═══════════════════════════════════════════
// 1. 模型定义（4 个新增）
//    规格留 null：官方 changelog 未公布与基础模型不同的上下文 / 输出规格，
//    第三方转录 922K 与 1.1M 冲突，按不推测占位原则留空。
// ═══════════════════════════════════════════
const models = read('seeds/models.json');
const modelsBefore = models.length;

const BASE = {
  vendor: 'OpenAI',
  origin: 'overseas',
  openWeights: false,
  contextWindow: null,
  maxOutput: null,
  releasedAt: '2026-11-24',
  params: null,
  activeParams: null,
  pricingUrl: 'https://developers.openai.com/api/docs/pricing',
  docsUrl: 'https://developers.openai.com/api/docs/changelog',
};

upsert(models, 'id', [
  { ...BASE, id: 'gpt-6-2-astra-healthcare', name: 'GPT-6.2 Astra Healthcare' },
  { ...BASE, id: 'gpt-6-2-sol-healthcare', name: 'GPT-6.2 Sol Healthcare' },
  { ...BASE, id: 'gpt-6-astra-healthcare', name: 'GPT-6 Astra Healthcare' },
  { ...BASE, id: 'gpt-6-1-sol-healthcare', name: 'GPT-6.1 Sol Healthcare' },
]);

// ═══════════════════════════════════════════
// 2. 价格：4 条标准档 + 4 条 Fast 2x 溢价档
//    标准档 tier.kind='none' / tierLabel=null → isStandardTier=true
//    Fast 档 tierLabel 含「加速」→ 命中 PREMIUM_TIER → isStandardTier=false
// ═══════════════════════════════════════════
const prices = read('prices.json');
const pricesBefore = prices.length;

// 官方价目表逐字转录（Data Studios 表格）
const CONFIGS = [
  {
    id: 'gpt-6-2-astra-healthcare',
    vendorId: 'gpt-6.2-astra-healthcare',
    base: 'GPT-6.2 Astra',
    std: { input: 8, cacheRead: 0.4, cacheWrite: 10, output: 40 },
    fast: { input: 16, cacheRead: 0.8, output: 80 },
    fastRow: 'gpt-6.2-astra-healthcare $16.00 $0.80 $80.00',
    tableRow: 'gpt-6.2-astra-healthcare $8.00 $0.40 $40.00 $10.00 / $20.00 Not listed Nov 24, 2026',
    cacheNote: '30 分钟缓存写入 $10.00、12 小时 $20.00',
  },
  {
    id: 'gpt-6-2-sol-healthcare',
    vendorId: 'gpt-6.2-sol-healthcare',
    base: 'GPT-6.2 Sol',
    std: { input: 2, cacheRead: 0.1, cacheWrite: 2.5, output: 10 },
    fast: { input: 4, cacheRead: 0.2, output: 20 },
    fastRow: 'gpt-6.2-sol-healthcare $4.00 $0.20 $20.00',
    tableRow: 'gpt-6.2-sol-healthcare $2.00 $0.10 $10.00 $2.50 / $5.00 Not listed Nov 24, 2026',
    cacheNote: '30 分钟缓存写入 $2.50、12 小时 $5.00',
  },
  {
    id: 'gpt-6-astra-healthcare',
    vendorId: 'gpt-6-astra-healthcare',
    base: 'GPT-6 Astra',
    std: { input: 10, cacheRead: 1, cacheWrite: null, output: 50 },
    fast: { input: 20, cacheRead: 2, output: 100 },
    fastRow: 'gpt-6-astra-healthcare $20.00 $2.00 $100.00',
    tableRow: 'gpt-6-astra-healthcare $10.00 $1.00 $50.00 Not listed Not listed Nov 24, 2026',
    cacheNote: '官方未列出该配置的扩展缓存写入价（"Not listed"），cacheWrite 记 null',
  },
  {
    id: 'gpt-6-1-sol-healthcare',
    vendorId: 'gpt-6.1-sol-healthcare',
    base: 'GPT-6.1 Sol',
    std: { input: 2, cacheRead: 0.1, cacheWrite: null, output: 10 },
    fast: { input: 4, cacheRead: 0.2, output: 20 },
    fastRow: 'gpt-6.1-sol-healthcare $4.00 $0.20 $20.00',
    tableRow: 'gpt-6.1-sol-healthcare $2.00 $0.10 $10.00 Not listed Not listed Nov 24, 2026',
    cacheNote: '官方未列出该配置的扩展缓存写入价（"Not listed"），cacheWrite 记 null',
  },
];

const priceRows = [];
for (const c of CONFIGS) {
  const common = {
    modelId: c.id,
    vendorModelId: c.vendorId,
    channelId: 'openai',
    billingMode: 'payg',
    currency: 'USD',
    promoNote: '促销定价，官方仅承诺「至少至 2026-12-31」；期满费率官方未公布',
    ...PACKAGE_FIELDS,
  };

  // ── 标准档（Responses API 短上下文，≤272K 输入）──
  priceRows.push({
    ...common,
    input: c.std.input,
    cacheRead: c.std.cacheRead,
    cacheWrite: c.std.cacheWrite,
    output: c.std.output,
    tier: { kind: 'none' },
    tierLabel: null,
    promotional: true,
    note:
      SECONDHAND +
      ` 本条为 ${c.base} Healthcare 配置的标准档（Standard，短上下文），` +
      `按每 1M tokens 计价：输入 $${c.std.input} / 缓存读 $${c.std.cacheRead} / 输出 $${c.std.output}，` +
      `与 ${c.base} 基础模型完全同价，官方明确无刊例价溢价。` +
      `差异在 web_search 改走专用医学文献索引与临床问题 harness，非独立权重模型。` +
      `【促销定价口径】OpenAI 把 4 个 healthcare 配置全部标为 promotional，` +
      `「available at least through December 31, 2026」，期满费率未公布；` +
      `与站内 Gemini 4 Carbon 首发优惠价同构，按既有范式作为当前唯一刊例价录入标准档，` +
      `并在 promoNote 标注，不新增口径。` +
      `【缓存写入】${c.cacheNote}。` +
      `【不录入的档位，均不参与首页均价与最低价】Fast 2x 加速档另列一条并被 isStandardTier 排除；` +
      `官方明确这 4 个配置无 Batch / Flex 定价；data residency 区域处理 +10% 属溢价规则，` +
      `web search $10/1,000 次为工具调用费，均非 token 单价，不录入。` +
      `【>272K 长上下文】第三方转录仅给出「Astra $16/$60、Sol $4/$15」两组数字，` +
      `未区分 6 与 6.2 两代、未给缓存读价，口径不清，按不推测占位原则本次不录入。` +
      `【规格】官方 changelog 未公布与基础模型不同的上下文 / 输出规格，` +
      `第三方转录 922K 与 1.1M 冲突，models.json 中 contextWindow / maxOutput 留 null。` +
      `【能力数据】AA 与 OpenAI 官方均未发布该配置的独立评测或 model card，` +
      `intelligence.index 留 null、不沿用基础模型指数、不推测基准分数。`,
    evidence: {
      sourceUrl: SRC.aiDigest,
      fetchedAt: AS_OF,
      quote: QUOTE_STANDARD + ' ' + QUOTE_PROMO + ' | Data Studios 价目表逐字行：' + c.tableRow,
      pageUpdatedAt: null,
    },
  });

  // ── Fast 2x 溢价档（原 Priority processing，2026-07-30 更名）──
  priceRows.push({
    ...common,
    input: c.fast.input,
    cacheRead: c.fast.cacheRead,
    cacheWrite: null,
    output: c.fast.output,
    tier: { kind: 'none' },
    tierLabel: 'Fast 2x 加速档',
    promotional: false,
    note:
      SECONDHAND +
      ` Fast 档（OpenAI 于 2026-07-30 由 Priority processing 更名）为标准档 2 倍：` +
      `输入 $${c.fast.input} / 缓存读 $${c.fast.cacheRead} / 输出 $${c.fast.output}，` +
      `逐字来源 Data Studios「Fast mode doubles every Standard rate」及其 Fast 档价目表。` +
      `溢价档：tierLabel 含「加速」命中 compute.ts PREMIUM_TIER，` +
      `被 isStandardTier 排除，不参与首页均价、最低价与官方刊例价计算。` +
      `官方未公布 Fast 档缓存写入价，cacheWrite 记 null。`,
    evidence: {
      sourceUrl: SRC.dataStudios,
      fetchedAt: AS_OF,
      quote: quoteFast(c.fastRow),
      pageUpdatedAt: null,
    },
  });
}
upsertPrices(prices, priceRows);

// ═══════════════════════════════════════════
// 3. 智能指数：AA 未覆盖 → index 留 null，不用推测值占位
//    不沿用基础模型指数（62 / 57 等并非该 healthcare 配置的评测结果）
// ═══════════════════════════════════════════
const intelligence = read('seeds/intelligence.json');
const intelligenceBefore = intelligence.length;
upsert(intelligence, 'modelId',
  CONFIGS.map((c) => ({
    modelId: c.id,
    index: null,
    rank: null,
    costPerTaskUsd: null,
    outputTokensPerSec: null,
    source: 'Artificial Analysis（未覆盖）',
    measuredAt: '2026-11-28',
    note:
      `AA 与 OpenAI 官方均未发布 ${c.base} Healthcare 配置的独立评测：` +
      `Data Studios 逐字「OpenAI has not published a separate model card or benchmark ` +
      `sheet for the healthcare variants」「no benchmark showing how the healthcare ` +
      `configurations differ from the base models」。按不推测占位原则 index / rank / ` +
      `costPerTaskUsd / outputTokensPerSec 全部留 null；` +
      `**不得沿用基础模型的 AA 指数**（不同配置、不同评测对象）。` +
      '详情页走「评测机构暂未覆盖」分支，四项基准柱图不渲染。',
  }))
);

// 本次不写 benchmarks.json / scores.json：无任何可核实的基准分数，不补造柱图数据。

// ═══════════════════════════════════════════
// 4. 汇率（fx.json）：追加 2026-11-27 央行中间价
// ═══════════════════════════════════════════
const fx = read('fx.json');
if (!fx.rates.some((r) => r.date === FX_DATE)) {
  fx.rates.push({
    date: FX_DATE,
    usdCny: USD_CNY,
    source: '中国人民银行授权中国外汇交易中心公布 · 银行间外汇市场人民币汇率中间价',
    sourceUrl: SRC.fxOfficial,
  });
  fx.rates.sort((a, b) => a.date.localeCompare(b.date));
}

// ═══════════════════════════════════════════
// 5. 本期变动（changes.json）：4 个新增模型的标准档，按复合键去重保证幂等
// ═══════════════════════════════════════════
const changes = read('changes.json');
const changeKey = (c) => `${c.modelId}|${c.channelId}|${c.kind}|${c.tierLabel ?? ''}`;
const changeIdx = new Set(changes.map(changeKey));
const blendUsd = (input, output) => (input * 3 + output) / 4;
for (const c of CONFIGS) {
  const row = {
    kind: 'added',
    modelId: c.id,
    channelId: 'openai',
    billingMode: 'payg',
    fromCny: null,
    toCny: Math.round(blendUsd(c.std.input, c.std.output) * USD_CNY * 100) / 100,
    delta: null,
    tierLabel: null,
  };
  if (!changeIdx.has(changeKey(row))) {
    changes.push(row);
    changeIdx.add(changeKey(row));
  }
}

// ═══════════════════════════════════════════
// 6. 快照元信息（snapshot.json）
//    只更新真实变动的 openai 渠道 dataAsOf；其它渠道保留原值，不伪造全量重抓。
//    counts / changes 写绝对值保证幂等。
// ═══════════════════════════════════════════
const snapshot = read('snapshot.json');
snapshot.id = WEEK_ID;
snapshot.date = TODAY;
snapshot.usdCny = USD_CNY;

const byChannel = new Map();
for (const p of prices) byChannel.set(p.channelId, (byChannel.get(p.channelId) ?? 0) + 1);
snapshot.channelStatus.openai = {
  ...(snapshot.channelStatus.openai ?? {}),
  channelId: 'openai',
  status: 'ok',
  dataAsOf: AS_OF,
  records: byChannel.get('openai') ?? 0,
  error: null,
  changes: priceRows.length, // 绝对值：本次该渠道新增记录数
};
snapshot.counts = {
  models: models.length,
  channels: read('seeds/channels.json').length,
  paygPrices: prices.filter((p) => p.billingMode === 'payg').length,
  packagePrices: prices.filter((p) => p.billingMode === 'package').length,
  scores: read('seeds/scores.json').length,
};
snapshot.builtAt = AS_OF;

// ═══════════════════════════════════════════
// 落盘
// ═══════════════════════════════════════════
write('seeds/models.json', models);
write('prices.json', prices);
write('seeds/intelligence.json', intelligence);
write('fx.json', fx);
write('changes.json', changes);
write('snapshot.json', snapshot);

// 轻量自检：标准档应被判为标准档、Fast 档应被排除（复刻 compute.ts 判定）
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
const stdCount = priceRows.filter(isStd).length;
const excludedCount = priceRows.length - stdCount;

console.log('════════ 2026-11-28 OpenAI Healthcare 配置数据更新 ════════');
console.log(`模型      ${modelsBefore} → ${models.length}（新增 4）`);
console.log(`价格      ${pricesBefore} → ${prices.length}（新增 ${prices.length - pricesBefore}）`);
console.log(`  标准档 ${stdCount} 条进首页均价；溢价档 ${excludedCount} 条被 isStandardTier 排除`);
console.log(`智能指数  ${intelligenceBefore} → ${intelligence.length}（新增 4，index 均为 null）`);
console.log(`基准分数  未改动（AA/官方均未覆盖，不补造柱图数据）`);
console.log(`汇率      ${USD_CNY} @ ${FX_DATE}（周六沿用上一交易日）`);
console.log(`快照      ${snapshot.id} / ${snapshot.date}`);
console.log(`counts    ${JSON.stringify(snapshot.counts)}`);
console.log(`openai    records=${snapshot.channelStatus.openai.records} changes=${snapshot.channelStatus.openai.changes}`);
console.log(`取证时间  ${AS_OF}`);
if (stdCount !== 4 || excludedCount !== 4) {
  console.error('❌ 自检失败：标准档/排除档数量不符');
  process.exit(1);
}
