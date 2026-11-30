/**
 * ModelsMark 本地数据更新 —— 2026-11-30（ISO 周 2026-W49）
 *
 * 主题：阿里云百炼 Qwen4-Max 正式版（model id `qwen4-max`）于 2026-11-25 上线，
 *       官方定价页首次给出正式版人民币按量价目表。本次录入标准档 + Batch 半价档。
 *
 * ═══════════════════════════════════════════════════════════════════
 * 一、采集窗口与核查结论
 * ═══════════════════════════════════════════════════════════════════
 * 窗口：2026-11-23 → 2026-11-30（最近 7 天）。上次运行 2026-11-28（W48）已核实
 * OpenAI Healthcare 4 配置并落盘，但未推送（本次随工作区一并提交）。
 * 本次逐一复核四大厂商及全部在售渠道。
 *
 * 【本次录入】Qwen4-Max 正式版 —— 阿里云官方帮助中心 2026-11-25 更新的模型页
 *   明确写出「qwen4-max-preview 已下线，原模型 ID 的请求自动路由至 qwen4-max，
 *   并按 qwen4-max 标准价格计费；预览期的限时折扣不再适用」，
 *   且官方模型价格页（2026-11-27 更新）列出完整价目表，国内网络**可直接访问**。
 *   非传闻、非灰度、非第三方挂牌，符合「正式发布」红线，属**官方页直采**。
 *   标准档（CNY / 1M tokens，华北2·北京）：输入 10 元 / 输出 30 元（思维链+回答）
 *     · 缓存读 = null：官方公开页**未公布**该模型的缓存命中/创建单价，
 *       context-cache 页逐字写明「qwen4-max：显式缓存创建和命中价格不适用
 *       上述通用比例。具体价格请参见百炼控制台」。二手站点流传的
 *       命中 ¥0.5、创建 5m ¥12.5 / 1h ¥20 属对控制台价格的转录/推算，
 *       按「不推测占位」原则**不录入**，也不冒充官方直采。
 *     · 免费额度 100 万 Token（90 天）不是单价，不进价格表。
 *   Batch 档（CNY / 1M tokens）：输入 5 元 / 输出 15 元 —— 官方「Batch 单价」
 *     表逐字给出，且官方计费规则写明「输入和输出 Token 单价均按实时推理
 *     价格的 50% 计费」。该档 tier.kind='batch'，被 isStandardTier 排除，
 *     不进首页均价与最低价。
 *
 * 【核查后不录入，仅在此说明结论】
 *  1. Gemini 4 Carbon / Argon 12-01 起 $2/$10 → $4/$20 —— 今日 2026-11-30
 *     仍是首发优惠价最后一天（官方口径「优惠价持续至 2026-11-30 含当天」），
 *     涨价属**尚未生效的预公告**。按 11-28 既定处理「不提前写入未来价」，
 *     本次不改动；库内两条 promoNote 已准确标注「至 2026-11-30；12/1 起 $4/$20」。
 *     https://aicost.tech/gemini-api-pricing.html
 *     https://qcode.cc/ai-api-deprecations-dec-2026-feb-2027
 *  2. Claude Mythos 5.2 / Fable 5.2（Anthropic 11-09 发布，$8/$40）—— 窗口外
 *     旧发布，Fable 5.2 及 4 条 Anthropic 报价已于 11-14 入库；Mythos 5.2 与
 *     Fable 共用底层模型、同价、仅限审核机构，非独立计价 SKU，不重复录入。
 *     https://51allai.com/posts/2026/11/claude-fable-mythos-5-2
 *  3. Anthropic 窗口内仅为**下线/弃用**：claude-sonnet-4-5 于 11-30 退役、
 *     claude-opus-4-8 fast mode 于 11-30 移除、opus-4-5 于 11-23 转 Deprecated
 *     （2027-01-22 退役）。均为模型生命周期事件，非调价，不改价格表。
 *     https://qcode.cc/claude-opus-4-5-november-24-retirement-status
 *  4. OpenAI 窗口内无新计价模型：11-30 停用 Agent Builder / Evals / v1/prompts，
 *     12-01 关停 gpt-image-1-mini 等旧图像模型（图像按张计价，本站不收录）；
 *     GPT 文本模型无价格变动。
 *     https://apiwatch.reignventures.co/
 *  5. 百度文心 5.5 Flash Preview 11-24 开源（Apache 2.0）—— 模型与 4 条千帆
 *     报价已于 11-11 入库，本次为权重开源事件，无新增/变动价格，不制造空提交。
 *     https://baike.baidu.com/item/%E6%96%87%E5%BF%835.5%20Flash%20Preview
 *  6. GLM-5.4（智谱 11-23）—— 官方仅随 GLM Coding Plan 订阅提供，按量计费
 *     Model API「待安全评估完成后另行公布」，无官方 token 单价，不录入。
 *  7. 「决策模型」一批（11-26，Gemini Decision 1 / Microsoft-Decision-1 /
 *     OpenAI Decision API 等）—— 单一 CSDN 汇编来源，非文本 token 按量计价口径，
 *     证据不足，不凑数。 https://damodev.csdn.net/6b08c22440858c2d881e0ed0.html
 *  8. DeepSeek V4.1 Flash 在 readaitime.com 的 11-25~11-28 价格折线、Nous Portal
 *     11-24 限时 80% 促销、OpenRouter / modelcompare.dev 的批量「新增模型」——
 *     均为第三方转售平台挂牌价 or 限时促销/路由目录收录，非厂商官方价，
 *     且属折扣档，按红线排除。 https://www.readaitime.com/llm/deepseek-v4-1-flash
 *  9. Kimi K3 / Qwen4-Max 在 traktoken、getcheapai、modelsage 等聚合站的
 *     「调价」「能力分」—— 第三方归一化分数与挂牌价，非官方口径，不录入。
 *
 * 【智能指数与基准分数的口径处理（不混口径）】
 *   Artificial Analysis 官方模型页（https://artificialanalysis.ai/models/qwen4-max）
 *   给出 Qwen4 Max 的 **Intelligence Index v5.0.2 = 43**（#51/95），
 *   并给出 cost/task $3.27、输出速度 97 tok/s、首答 69.06s、18.0 min/task。
 *   但站内 intelligence.json 现有榜单是 **v5 / v5.0.1** 快照（Fable 5.2 = 65
 *   等），v5.0.2 换用了 9 项新评测（含 Terminal-Bench **4.1**、FrontierCode-AA 2.0
 *   等），与站内 v5.0.1 的 4.0 系列**不是同一套题目与权重**，直接并入首页
 *   「能力指数最高」横比就是混口径。按「第三方评测与厂商自测分开标注、
 *   不混口径」与「不用推测值占位」原则：
 *     · intelligence.index / rank / costPerTaskUsd / outputTokensPerSec 全部留 null，
 *       在 note 里逐字记录 AA v5.0.2=43 及版本差异，供下次全量升版时统一处理；
 *     · 不写 benchmarks.json / scores.json —— AA 页面未逐字公布该模型的分项分数，
 *       阿里官方对比图里的 Terminal-Bench 4.0 48.5 / DeepSWE 75.7 / HLE 51.7
 *       等属**厂商自测**（且为二手转录），不混入站内 AA 口径四项柱图。
 *       详情页走「评测机构暂未覆盖」分支，柱图不渲染，不补造数据。
 *
 * 【汇率】2026-11-30（周一）央行中间价 1 USD = 6.7080 CNY，当日有新中间价，
 *   无需沿用上一交易日；fx.json 追加该条。
 *
 * ═══════════════════════════════════════════════════════════════════
 * 二、来源 URL（全部 2026-11-30 实测 Node fetch HEAD 200）
 * ═══════════════════════════════════════════════════════════════════
 *  ── 官方一手（本次实际取证，写入 evidence.sourceUrl）──
 *   · 阿里云百炼模型价格页（更新时间 2026-11-27 12:14:43）
 *       https://help.aliyun.com/zh/model-studio/model-pricing
 *   · 阿里云 Qwen4-Max 模型页（更新时间 2026-11-25 11:34:28）
 *       https://help.aliyun.com/zh/model-studio/qwen4-max-preview
 *   · 阿里云上下文缓存计费页（更新时间 2026-11-27；缓存价例外说明）
 *       https://help.aliyun.com/zh/model-studio/context-cache
 *   · 阿里云显式缓存（Qwen4）页（更新时间 2026-11-16 09:35:11）
 *       https://help.aliyun.com/zh/model-studio/explicit-cache-qwen4
 *   · 阿里云国际站 Qwen4-Max 页（交叉核对，USD 计价；本站按国内站 CNY 录入）
 *       https://www.alibabacloud.com/help/zh/model-studio/qwen4-max-preview
 *  ── 智能指数核查（一手，仅作结论说明，不写入 evidence）──
 *   · https://artificialanalysis.ai/models/qwen4-max
 *  ── 汇率（fx.json）──
 *   · https://www.chinanews.com.cn/cj/2026/11-30/10739842.shtml
 *   · https://finance.ce.cn/fe/gdxw/202611/t20261130_3313386.shtml
 *
 * 说明：本次**没有**任何数字来自二手转录；官方页不可达的情况本次不存在。
 *       既有记录（含 11-28 OpenAI Healthcare）的 evidence.fetchedAt 一律不改动，
 *       不谎称重抓。
 *
 * 用法：node scripts/apply-data-2026-11-30-qwen4-max.mjs
 * 幂等：按 id / 复合键 upsert，changes/fx 去重，snapshot.counts 与 changes 写绝对值。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();
const TODAY = AS_OF.slice(0, 10);

const WEEK_ID = '2026-W49';
const FX_DATE = '2026-11-30';
const USD_CNY = 6.7080;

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

const SRC = {
  pricing: 'https://help.aliyun.com/zh/model-studio/model-pricing',
  modelPage: 'https://help.aliyun.com/zh/model-studio/qwen4-max-preview',
  cachePage: 'https://help.aliyun.com/zh/model-studio/context-cache',
  fxOfficial: 'https://www.chinanews.com.cn/cj/2026/11-30/10739842.shtml',
};

const M = 'qwen4-max';

// 官方页逐字锚点（用于 evidence.quote，保持可逐字复核）
const QUOTE_STD =
  '计费规则：按输入Token和输出Token计费。| 影响计费的因素：若模型支持Batch调用，' +
  '其输入和输出Token单价均按实时推理价格的50%计费；若模型支持上下文缓存，' +
  '仅输入Token享有折扣。两者不能同时生效。| 模型 ID（Model ID）模式 ' +
  '单次请求的输入Token数 输入单价（每百万Token）输出单价（每百万Token）' +
  ' 思维链+回答 免费额度 | qwen4-max 非思考和思考模式 0<Token≤1M 10元 30元 100万Token';

const QUOTE_BATCH =
  'qwen4-max — Batch 单价（每百万 Token） API 输入输出 ' +
  'Batch File 5元 15元 Batch Chat（限时 5 折）原价 10元 原价 30元 | ' +
  '模型价格页：若模型支持Batch调用，其输入和输出Token单价均按实时推理价格的50%计费';

const NOTE_COMMON =
  '官方页直采（2026-11-30 取证，国内网络可达，非二手来源）。阿里云百炼 Qwen4-Max ' +
  '正式版于 2026-11-25 上线：官方模型页逐字写明「qwen4-max-preview 已下线，' +
  '原模型 ID 的请求自动路由至 qwen4-max，并按 qwen4-max 标准价格计费；' +
  '预览期的限时折扣不再适用」。币种为人民币（CNY / 每百万 Token），' +
  '地域为华北2（北京），区间 0<Token≤1M，非思考与思考模式同价，' +
  '输出价含思维链+回答。上下文 1,000,000 Token，最大输出 131,072（思考模式 262,144）。';

// ───────────────────────────────────────────
// 1. 模型元数据
// ───────────────────────────────────────────
const models = read('seeds/models.json');
const modelsBefore = models.length;
upsert(models, 'id', [
  {
    id: M,
    name: 'Qwen4-Max',
    vendor: '阿里巴巴',
    origin: 'domestic',
    openWeights: false,
    // 官方模型页「模型限流与上下文」逐字：上下文长度 1,000,000 / 最大输出长度 131,072
    contextWindow: 1000000,
    maxOutput: 131072,
    // 正式版上线日：官方模型页 2026-11-25 更新 + preview 下线路由说明；
    // Preview 曾于 11-11 首发，不作为本条 releasedAt。
    releasedAt: '2026-11-25',
    // 官方公开页未列参数规模；2.4T / 71B 仅见于二手站点，按不推测占位留 null
    params: null,
    activeParams: null,
    pricingUrl: SRC.pricing,
    docsUrl: SRC.modelPage,
  },
]);

// ───────────────────────────────────────────
// 2. 价格：标准档 + Batch 半价档
// ───────────────────────────────────────────
const prices = read('prices.json');
const pricesBefore = prices.length;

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

const basePrice = {
  modelId: M,
  channelId: 'aliyun-bailian',
  billingMode: 'payg',
  currency: 'CNY',
  vendorModelId: 'qwen4-max',
  promotional: false,
  promoNote: null,
  ...PACKAGE_FIELDS,
};

const priceRows = [
  {
    ...basePrice,
    // 官方公开页未公布该模型缓存命中/创建单价（明确「具体价格请参见百炼控制台」），
    // 二手站点的 0.5 / 12.5 / 20 元属推算，按不推测占位留 null。
    input: 10,
    cacheRead: null,
    cacheWrite: null,
    output: 30,
    tier: { kind: 'none' },
    tierLabel: null,
    note:
      NOTE_COMMON +
      ' 【缓存价留空说明】官方上下文缓存页逐字写明「qwen4-max：显式缓存创建和命中价格' +
      '不适用上述通用比例。具体价格请参见百炼控制台」，公开定价页亦未列出该模型的' +
      '缓存命中/创建单价；二手站点流传的命中 ¥0.5、创建 5m ¥12.5 / 1h ¥20 属对' +
      '控制台价格的转录或按通用比例推算，**非官方公布值**，按不推测占位原则' +
      ' cacheRead / cacheWrite 一律留 null，不冒充官方直采。' +
      ' 【不录入的项】免费额度 100 万 Token（90 天）非单价；Batch 半价档在本表另列' +
      '并被 isStandardTier 排除；弗吉尼亚/国际部署 10.938 元 / 32.813 元为地域价，' +
      '非华北2（北京）刊例价，本次不单列；美国地域价 14.988 元等属 qwen3.8-max，' +
      '与本模型无关。',
    evidence: {
      sourceUrl: SRC.pricing,
      fetchedAt: AS_OF,
      quote: QUOTE_STD,
      pageUpdatedAt: '2026-11-27 12:14:43',
    },
  },
  {
    ...basePrice,
    input: 5,
    cacheRead: null,
    cacheWrite: null,
    output: 15,
    tier: {
      kind: 'batch',
      note:
        '官网原文：若模型支持 Batch 调用，其输入和输出 Token 单价均按实时推理价格的 50% 计费；Batch 与上下文缓存折扣不能同时生效。',
    },
    tierLabel: 'Batch 半价档',
    note:
      NOTE_COMMON +
      ' 本条为**折扣档**：官方「qwen4-max — Batch 单价」表逐字给出 Batch File ' +
      '输入 5 元 / 输出 15 元，Batch Chat 标注「限时 5 折」原价 10 元 / 30 元。' +
      'tier.kind=batch 且档位名含「半价」，被 isStandardTier 排除，不参与首页均价' +
      '与最低价计算。Batch 与上下文缓存折扣不能同时生效，故 cacheRead / cacheWrite ' +
      '记为 null。',
    evidence: {
      sourceUrl: SRC.modelPage,
      fetchedAt: AS_OF,
      quote: QUOTE_BATCH,
      pageUpdatedAt: '2026-11-25 11:34:28',
    },
  },
];
upsertPrices(prices, priceRows);

// ───────────────────────────────────────────
// 3. 智能指数：AA 已给出 v5.0.2=43，但与站内 v5/v5.0.1 不同版本 → 全部留 null
// ───────────────────────────────────────────
const intelligence = read('seeds/intelligence.json');
const intelligenceBefore = intelligence.length;
upsert(intelligence, 'modelId', [
  {
    modelId: M,
    index: null,
    rank: null,
    costPerTaskUsd: null,
    outputTokensPerSec: null,
    source: 'Artificial Analysis（v5.0.2 与站内 v5.0.1 口径不同，未并入）',
    measuredAt: '2026-11-30',
    note:
      'Artificial Analysis 官方模型页（https://artificialanalysis.ai/models/qwen4-max）' +
      '逐字给出「Artificial Analysis Intelligence Index v5.0.2」= 43（#51/95），' +
      '以及 $3.27/task、97 tok/s、首答 69.06s、18.0 min/task。但站内现有榜单为 ' +
      'v5 / v5.0.1 快照（Fable 5.2=65 等），而 v5.0.2 换用了 9 项新评测（含 ' +
      'Terminal-Bench **4.1**、FrontierCode-AA 2.0、AA-Omniscience v1.1 等），' +
      '题目集与权重均不同，直接并入首页「能力指数最高」横比即混口径。按不混口径、' +
      '不用推测值占位原则，index / rank / costPerTaskUsd / outputTokensPerSec ' +
      '全部留 null，详情页走「评测机构暂未覆盖」分支；待站内全量升到 v5.0.2 时' +
      '统一回填。阿里官方对比图里的 Terminal-Bench 4.0 48.5 / DeepSWE 75.7 / ' +
      'HLE 51.7 等属**厂商自测**且为二手转录，不混入站内 AA 口径基准表，' +
      '本次不写 benchmarks.json / scores.json，四项基准柱图不渲染（不补造数据）。',
  },
]);

// ───────────────────────────────────────────
// 4. 汇率：追加 2026-11-30 央行中间价
// ───────────────────────────────────────────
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

// ───────────────────────────────────────────
// 5. 本期变动：新增模型的标准档（复合键去重，保证幂等）
// ───────────────────────────────────────────
const changes = read('changes.json');
const changeKey = (c) => `${c.modelId}|${c.channelId}|${c.kind}|${c.tierLabel ?? ''}`;
const changeIdx = new Set(changes.map(changeKey));
const blendCny = (input, output) => (input * 3 + output) / 4;
const newChange = {
  kind: 'added',
  modelId: M,
  channelId: 'aliyun-bailian',
  billingMode: 'payg',
  fromCny: null,
  toCny: Math.round(blendCny(10, 30) * 100) / 100,
  delta: null,
  tierLabel: null,
};
if (!changeIdx.has(changeKey(newChange))) changes.push(newChange);

// ───────────────────────────────────────────
// 6. 快照元信息（只更新真实变动的 aliyun-bailian；不伪造全量重抓）
// ───────────────────────────────────────────
const snapshot = read('snapshot.json');
snapshot.id = WEEK_ID;
snapshot.date = TODAY;
snapshot.usdCny = USD_CNY;

const byChannel = new Map();
for (const p of prices) byChannel.set(p.channelId, (byChannel.get(p.channelId) ?? 0) + 1);
const cid = 'aliyun-bailian';
snapshot.channelStatus[cid] = {
  ...(snapshot.channelStatus[cid] ?? {}),
  channelId: cid,
  status: 'ok',
  dataAsOf: AS_OF,
  records: byChannel.get(cid) ?? 0,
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

// ───────────────────────────────────────────
// 落盘
// ───────────────────────────────────────────
write('seeds/models.json', models);
write('prices.json', prices);
write('seeds/intelligence.json', intelligence);
write('fx.json', fx);
write('changes.json', changes);
write('snapshot.json', snapshot);

// ───────────────────────────────────────────
// 轻量自检：复刻 compute.ts 的 isStandardTier 判定
// ───────────────────────────────────────────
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

console.log('════════ 2026-11-30 Qwen4-Max 正式版数据更新 ════════');
console.log(`模型      ${modelsBefore} → ${models.length}（新增 1）`);
console.log(`价格      ${pricesBefore} → ${prices.length}（新增 ${prices.length - pricesBefore}）`);
console.log(`  标准档 ${stdCount} 条进首页均价；折扣档 ${excludedCount} 条被 isStandardTier 排除`);
console.log(`智能指数  ${intelligenceBefore} → ${intelligence.length}（新增 1，index 留 null）`);
console.log(`基准分数  未改动（AA 未逐字公布分项，厂商自测不混入口径）`);
console.log(`汇率      ${USD_CNY} @ ${FX_DATE}（周一当日中间价）`);
console.log(`快照      ${snapshot.id} / ${snapshot.date}`);
console.log(`counts    ${JSON.stringify(snapshot.counts)}`);
console.log(`${cid}  records=${snapshot.channelStatus[cid].records} changes=${snapshot.channelStatus[cid].changes}`);
console.log(`取证时间  ${AS_OF}`);
if (stdCount !== 1 || excludedCount !== 1) {
  console.error('❌ 自检失败：标准档/排除档数量不符');
  process.exit(1);
}
