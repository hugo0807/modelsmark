/**
 * ModelsMark 本地数据更新 —— 2026-12-19（2026-W51）补充批次：Gemini Decision 2 / Gemini Titanium
 *
 * 与同日另外两个脚本互补、不重叠：
 *   - apply-data-2026-12-19-new-models.mjs：DeepSeek-V4.1-Flash-1214 + Seedance 2.6（视频域）
 *   - apply-data-2026-12-19-helium.mjs：Gemini Helium + Gemini 4 Argon 弃用修正
 *   本脚本处理 11:39 那一批遗漏的「Google 同一周发布的另外两个正式模型」：
 *     1. Gemini Decision 2（12-15 GA，决策模型，$0.10/M 输入、$0 输出）
 *     2. Gemini Titanium（12-16 发布，前沿网络安全模型，$6/M 输入、$30/M 输出）
 *
 * 采集窗口：2026-12-12 → 2026-12-19（最近 7 天）。
 *
 * 【接地不变量】每个数字都必须能在 sourceUrl 指向的页面逐字找到；
 * 不改动任何已有 evidence 的 fetchedAt 来假装重抓。本次两页均为官方一手来源、
 * 国内网络可达（WebFetch 直读成功），故 sourceUrl 直接写 DeepMind 官方博客。
 *
 * ── 一手来源（本次逐字读取，写入 evidence / sourceUrl）──
 *  - Google DeepMind 官方博客《Gemini Decision 2: A frontier decision model》
 *    https://deepmind.google/blog/gemini-decision-2-a-frontier-decision-model
 *      「at the same price of $0.10 per 1M input tokens with $0 output tokens.」
 *      「Gemini Decision 2 costs $0.10 per 1M input tokens and $0 for output tokens,
 *        with a no-cost tier in Google AI Studio for prototyping.」
 *      「Gemini Decision 2 ties for the top spot on the Artificial Analysis Decision
 *        Index with a score of 79.」
 *      「You can access it today through the Gemini Decisions API in Google AI Studio
 *        and in public preview in Gemini for business.」
 *      页面标注发布时间：Dec 15, 2026。
 *  - Google Cloud 官方文档《Gemini Decision 2》
 *    https://docs.cloud.google.cn/gemini/platform/models/gemini/decision
 *      「输出 token 数量为零」「输入 token 限制 262,144 输出 token 限制 0」
 *      「结算仅基于输入 token，输出 token 不计费」「Decisions API preview 受支持」
 *  - Google DeepMind 官方博客《Advancing frontier cyber defense with Gemini Titanium》
 *    https://deepmind.google/blog/advancing-frontier-cyber-defense-with-gemini-titanium/
 *      「Titanium is priced at $6 per million input tokens and $30 per million output tokens.」
 *      「Select cybersecurity partners and critical infrastructure customers have access
 *        to Titanium now through Fairwind Beacon.」
 *      页面标注发布时间：Dec 16, 2026。
 *  - 二手交叉核对（不写入 evidence，仅佐证）：
 *    https://www.163.com/dy/article/LEAG1NGO0511B8LM.html （IT之家：Titanium $6/$30、Fairwind Beacon）
 *    https://www.163.com/dy/article/LE8KT25V0511B8LM.html （IT之家：Decision 2 $0.10/$0、AA 决策指数 79）
 *    https://pubt.io/view/FDFF92ED66E67CC144006A40A450F1363C518170 （Google 原文逐字转录，12-15）
 *
 * ── 口径红线（写错就是编数据）──
 *  1. 两个模型均为正式发布（官方博客 + 官方定价），非传闻/灰度，故录入价格表。
 *  2. AA 未覆盖两者的「Intelligence Index」：Decision 2 的 79 是 AA **Decision Index**
 *     （决策指数，与站内 Intelligence Index 完全不同的基准），Titanium 只有厂商自测 +
 *     安全合作伙伴测试，二者 intelligence.index 一律留 null，不用推测值占位。
 *  3. 厂商自测跑分（Titanium 的 SEC-bench Pro 92.2%、SRE-Bench 99.2%、Gray Swan ASR 0.3%
 *     等）只在 intelligence.note 逐字留存并标注「厂商自测/合作方测试」，不写入 scores.json、
 *     不进四项基准柱图，不与 AA 口径混写。
 *  4. Decision 2 是决策模型：输出 token 数恒为 0（官方原文），output 字段记 null 而非 0 ——
 *     站内 compute.blendedPrice 要求输入/输出双侧都有价才计算混合价，若把 0 当输出价会算出
 *     $0.075/M（≈¥0.50）的虚低价并抢占首页「价格最低」榜首。记 null 后 blended=null，
 *     该模型不进首页均价/最低价/矩阵，但输入价 $0.10 与官方原文照常展示。这与站点
 *     compute.ts「缺失一侧当 0 会算出虚低价，属严重误导」的设计约定一致。
 *  5. 两者均为刊例价（tier.kind=none、无折扣档），无 Batch/Priority/限时档需排除。
 *  6. 汇率沿用 2026-12-18 央行中间价 6.706（12-19 为周六，无新中间价），fx.json 已由
 *     同日脚本写入，本脚本幂等 upsert 同一条、不重复追加。
 *
 * 用法：node scripts/apply-data-2026-12-19-google-specialty.mjs
 * 幂等：按 id / 复合键 upsert，不删除既有记录；changes / fx 去重；snapshot.counts 写绝对值。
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
const CH = 'google-ai-studio';

const SRC = {
  decision: 'https://deepmind.google/blog/gemini-decision-2-a-frontier-decision-model',
  decisionDoc: 'https://docs.cloud.google.cn/gemini/platform/models/gemini/decision',
  titanium: 'https://deepmind.google/blog/advancing-frontier-cyber-defense-with-gemini-titanium/',
};

const QUOTE_DECISION =
  'Gemini Decision 2 costs $0.10 per 1M input tokens and $0 for output tokens, ' +
  'with a no-cost tier in Google AI Studio for prototyping.';
const QUOTE_TITANIUM =
  'Titanium is priced at $6 per million input tokens and $30 per million output tokens.';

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

const emptyPriceFields = {
  billingMode: 'payg',
  tier: { kind: 'none' },
  tierLabel: null,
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

const D2 = 'gemini-decision-2';
const TI = 'gemini-titanium';

const models = read('seeds/models.json');
const prices = read('prices.json');
const intel = read('seeds/intelligence.json');
const changes = read('changes.json');
const fx = read('fx.json');
const snapshot = read('snapshot.json');

const before = {
  models: models.length,
  prices: prices.length,
  intel: intel.length,
  changes: changes.length,
};

// ───────────────────────────────────────────
// 1. 模型元数据
// ───────────────────────────────────────────
upsert(models, 'id', [
  {
    id: D2,
    name: 'Gemini Decision 2',
    vendor: 'Google',
    origin: 'overseas',
    openWeights: false,
    contextWindow: 262144,
    maxOutput: 0,
    releasedAt: '2026-12-15',
    params: null,
    activeParams: null,
    pricingUrl: SRC.decision,
    docsUrl: SRC.decisionDoc,
  },
  {
    id: TI,
    name: 'Gemini Titanium',
    vendor: 'Google',
    origin: 'overseas',
    openWeights: false,
    contextWindow: null,
    maxOutput: null,
    releasedAt: '2026-12-16',
    params: null,
    activeParams: null,
    pricingUrl: SRC.titanium,
    docsUrl: SRC.titanium,
  },
]);

// ───────────────────────────────────────────
// 2. 价格
// ───────────────────────────────────────────
upsertPrices(prices, [
  {
    ...emptyPriceFields,
    modelId: D2,
    vendorModelId: 'gemini-decision-2',
    channelId: CH,
    currency: 'USD',
    input: 0.1,
    cacheRead: null,
    output: null, // 决策模型输出 token 恒为 0，记 null 避免虚假 ¥0.50 混合价抢占最低价榜
    note:
      '官方一手定价（Google DeepMind 博客 2026-12-15）：$0.10/1M 输入 token、$0 输出 token，' +
      'Google AI Studio 有免费原型层。这是决策模型（Decisions API），对共享输入一次前预填充即返回' +
      '每个选项的概率分数，输出 token 数恒为 0（Google Cloud 官方文档：输入上限 262,144、输出上限 0、' +
      '结算仅基于输入 token）；故 output 记 null 而非 0 —— 站内混合价公式要求输入输出双侧都有价，' +
      '若把 0 当输出价会算出 $0.075/M（≈¥0.50）的虚低价、错误抢占首页「价格最低」榜，' +
      '这与 compute.ts「缺失一侧当 0 属严重误导」的约定一致。缓存读价官方未单列，记 null。' +
      'AA 决策指数 79（与站内 Intelligence Index 不同基准，见 intelligence.note）。' +
      '企业版为公开预览，个人版 Google AI Studio 已可用。',
    evidence: {
      sourceUrl: SRC.decision,
      fetchedAt: AS_OF,
      quote: QUOTE_DECISION,
      pageUpdatedAt: '2026-12-15',
    },
  },
  {
    ...emptyPriceFields,
    modelId: TI,
    vendorModelId: 'gemini-titanium',
    channelId: CH,
    currency: 'USD',
    input: 6,
    cacheRead: null,
    output: 30,
    note:
      '官方一手定价（Google DeepMind 博客 2026-12-16）：$6/1M 输入 token、$30/1M 输出 token。' +
      '前沿网络安全专用模型，通过限制级 Fairwind Beacon 层级向获批的合作伙伴与关键基础设施客户开放，' +
      '企业版 API 随发布逐步放开；非通用公开发售模型，采购需通过 Google Cloud 审核。' +
      '官方页未列缓存读价与上下文窗口，分别记 null。刊例价为标准档，无 Batch/Priority/限时档。' +
      'SEC-bench Pro 92.2%、SRE-Bench 99.2% 等为厂商自测/合作方测试，见 intelligence.note，' +
      '不进 AA 基准柱图。',
    evidence: {
      sourceUrl: SRC.titanium,
      fetchedAt: AS_OF,
      quote: QUOTE_TITANIUM,
      pageUpdatedAt: '2026-12-16',
    },
  },
]);

// ───────────────────────────────────────────
// 3. 智能指数（AA 未覆盖 Intelligence Index → 一律 null；自测分数只留 note）
// ───────────────────────────────────────────
upsert(intel, 'modelId', [
  {
    modelId: D2,
    index: null,
    rank: null,
    costPerTaskUsd: null,
    outputTokensPerSec: null,
    source: 'Artificial Analysis Decision Index v2.1（决策指数，非 Intelligence Index）',
    measuredAt: '2026-12-15',
    aaName: 'Gemini Decision 2',
    note:
      '【口径警示】Google 官方称其在 Artificial Analysis Decision Index 得 79 分、并列第一，' +
      '但这是「决策指数」（衡量批量判断/评分任务），与站内 Intelligence Index（通用智能指数）' +
      '是完全不同的基准，不能填入 index 字段横比，故 index 留 null。' +
      '官方原文：「Gemini Decision 2 ties for the top spot on the Artificial Analysis Decision ' +
      'Index with a score of 79.」。端到端 API 延迟 120–170 ms。',
  },
  {
    modelId: TI,
    index: null,
    rank: null,
    costPerTaskUsd: null,
    outputTokensPerSec: null,
    source: null,
    measuredAt: null,
    aaName: null,
    note:
      'Artificial Analysis 未发布 Titanium 的 Intelligence Index，index 留 null。' +
      '【厂商自测，未经第三方复现，不与 AA 口径横比】Google 12-16 发布表：SEC-bench Pro 漏洞发现 ' +
      'pass@1 92.2%、SRE-Bench 逆向工程成功率 99.2%、WebExploitBench v1.2 较 Gemini 4 Neon 高 14.6 个百分点、' +
      'Gray Swan 间接提示注入基准 2.0 攻击成功率 0.3%（ASR@15，越低越好）、Chrome 测试已验证漏洞为同级模型 5 倍（含 140 个未知漏洞）。' +
      '【合作方测试】Wiz Red Agent 15 分钟发现一处此前未发现的绕过漏洞；Mandiant 模拟演习 2 小时内完成九主机网络全部已知提权路径。' +
      '上述分数一律不写入 scores.json、不进四项基准柱图。',
  },
]);

// ───────────────────────────────────────────
// 4. 汇率（幂等 upsert，不重复追加）
// ───────────────────────────────────────────
upsert(fx.rates, 'date', [
  {
    date: FX_DATE,
    usdCny: USD_CNY,
    source: '中国人民银行授权中国外汇交易中心公布 · 银行间外汇市场人民币汇率中间价',
    sourceUrl: 'https://www.chinanews.com/cj/2026/12-18/10750787.shtml',
  },
]);
fx.rates.sort((a, b) => a.date.localeCompare(b.date));

// ───────────────────────────────────────────
// 5. 本期变动（changes.json，复合键去重保证幂等）
// ───────────────────────────────────────────
const changeKey = (c) => `${c.modelId}|${c.channelId}|${c.kind}|${c.tierLabel ?? ''}`;
const changeIdx = new Map(changes.map((c, i) => [changeKey(c), i]));
const blendCny = (input, output) => Math.round(((input * 3 + output) / 4) * USD_CNY * 100) / 100;
const newChanges = [
  {
    // Decision 2 输出为 null → 无混合价，toCny 记 null（仅记输入价事件）
    kind: 'added',
    modelId: D2,
    channelId: CH,
    billingMode: 'payg',
    fromCny: null,
    toCny: null,
    delta: null,
    tierLabel: null,
  },
  {
    kind: 'added',
    modelId: TI,
    channelId: CH,
    billingMode: 'payg',
    fromCny: null,
    toCny: blendCny(6, 30),
    delta: null,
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

// ───────────────────────────────────────────
// 6. 快照元信息同步（绝对值，幂等）
// ───────────────────────────────────────────
snapshot.id = WEEK_ID;
snapshot.date = TODAY;
snapshot.usdCny = USD_CNY;
const byChannel = new Map();
for (const p of prices) byChannel.set(p.channelId, (byChannel.get(p.channelId) ?? 0) + 1);
for (const c of Object.values(snapshot.channelStatus)) {
  if (byChannel.has(c.channelId)) c.records = byChannel.get(c.channelId);
}
snapshot.channelStatus[CH] = {
  ...(snapshot.channelStatus[CH] ?? {}),
  channelId: CH,
  status: 'ok',
  dataAsOf: AS_OF,
  records: byChannel.get(CH) ?? 0,
  error: null,
  changes: 2, // 绝对值：本次该渠道新增 2 条记录（Decision 2 + Titanium）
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
write('seeds/intelligence.json', intel);
write('changes.json', changes);
write('fx.json', fx);
write('snapshot.json', snapshot);

console.log('════════ 2026-12-19 Google Decision 2 / Titanium 补录完成 ════════');
console.log(`模型      ${before.models} → ${models.length}`);
console.log(`价格      ${before.prices} → ${prices.length}`);
console.log(`智能指数  ${before.intel} → ${intel.length}（2 条新增，index 均为 null）`);
console.log(`变动      ${before.changes} → ${changes.length}`);
console.log(`快照      ${snapshot.id} / ${snapshot.date} · 汇率 ${USD_CNY}`);
console.log(`抓取时间  ${AS_OF}`);
