/**
 * ModelsMark 本地数据更新 —— 2026-12-12（三款 token 模型）
 *
 * 范围：Claude Fable 5.2（性能补全）、GPT-6.3 Astra（新增）、MiniMax M4（新增）。
 * 视频模型（HappyHorse 1.1 / MAGI-2）按秒计费，与本站 token 口径不同，
 * 走独立数据文件 data/seeds/video-models.json + 独立页面 /video，见 apply-video-2026-12-12.mjs。
 *
 * 【接地不变量】每个数字都能在 sourceUrl 页面逐字找到；官网不可达时用多家独立
 * 站点对官表的逐字转录，并在 source / note 显式标注「厂商自测 / 二手来源」。
 *
 * ── 一手/取证来源 ──
 *  Fable 5.2（Anthropic 11-09 发布，价 $8/$40 不变）
 *   - tokenando.ai/models/anthropic-claude-fable-5-2（OpenRouter 12-11 读数 + Anthropic 官方自测表逐字转录）
 *       69.9% FrontierSWE v2 / 49.1% FrontierCode 2.0 / 74.2% HLE w/tools /
 *       89.3% OSWorld 2.1 / 67.6% Terminal-Bench 4.0 / 79.26% ARC-AGI-3 /
 *       82.1% WANDR / 51.4% AutomationBench / 41.3% Remote Labor Index /
 *       96% Global MMLU / AA v5.0.1 62(high)/65(max)
 *   - fable-five.com（价格与发布日期交叉）
 *   - benchleader.com/models/claude-fable-5-2（AA 84.1 index 为该站自有口径，不采用）
 *  GPT-6.3 Astra（OpenAI 12-11 发布，api id gpt-6.3-astra）
 *   - news.qq.com/rain/a/20261212A05HJD00（OpenAI 官方发布表逐字转录 + AA 数据）
 *       $8/$0.40/$40；AA v5.0.2 64.0 第二名、单任务 $6.13；
 *       Terminal-Bench 4.1 67.3%($4.40) / Vals Code Migration v1.1 89.6% /
 *       Vals Index v2.3 71.7%($15.94) / Julius DeepFinance 64.7% /
 *       Harvey Legal 17.5% / Terminal-Bench-Science 0.1 78.9%（另一处写 79）/
 *       LVBench 90.6% / AA-Omniscience 幻觉率 64%（反向指标）/
 *       KernelGen 1P 60.8%(max)/76.5%(持续模式) / 数学开放问题 78.5%（持续模式）/
 *       AA Coding Agent Index 55 / AutomationBench-AA 76% / AA-Briefcase Elo 1755
 *   - ithome.com/1/040/897.htm（价格 $8/$0.40/$40 交叉，api 名 gpt-6.3-astra）
 *  MiniMax M4（12-03 发布，2.74T 总参 / 66B 激活 / 1M 上下文）
 *   - www.stcn.com/article/detail/4367565.html（国内 ¥5/¥20/¥0.30；海外 $0.8/$3.1/$0.05）
 *   - www.chinastarmarket.cn/detail/2552869（参数、价格交叉）
 *   - 微信技术报告转录表（逐列分数）：FrontierCode-AA 2.0 33.0 / Terminal Bench 4.1 56.6 /
 *       SWE-Marathon v1.2 44.0 / SWE-sweep 3.9 / FrontierSWE v2 38.8 /
 *       OSWorld v2.1 80.0 / Frontier Finance 64.1 / Finance Agent v2 66.7 /
 *       Vals Index v2.2 61.7 / Code Arena(WebDev) 1725 / GDPx v1.0 5.3 /
 *       Posttrain Bench v1.2 38.2 / Terminal-Bench-Science 42.9
 *       口径警示：30 项里 27 项仅「开源权重第一」，无一项全场第一；
 *       逐列评测方不同（AA / Vals.ai / MiniMax 自算），Code Arena 自动评测 vs 真人投票口径不同。
 *   - onlinedown.net/article/10049851.htm、most.tw/posts/ainews/minimax-m4-open-weight-2-74t-2026（交叉）
 *  - 汇率：2026-12-11 央行中间价 6.7088（中国金融新闻网 / 新华网 / 中国经济网一致）
 *
 * 用法：node scripts/apply-data-2026-12-12.mjs
 * 幂等：按 id / 复合键覆盖，不删除既有记录；snapshot 计数写绝对值。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();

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

const priceKey = (p) => `${p.modelId}|${p.channelId}|${p.tierLabel ?? ''}|${JSON.stringify(p.tier)}`;
function upsertPrices(list, rows) {
  const idx = new Map(list.map((x, i) => [priceKey(x), i]));
  for (const row of rows) {
    const i = idx.get(priceKey(row));
    if (i == null) {
      idx.set(priceKey(row), list.length);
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
    const i = idx.get(scoreKey(row));
    if (i == null) {
      idx.set(scoreKey(row), list.length);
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

const models = read('seeds/models.json');
const prices = read('prices.json');
const intel = read('seeds/intelligence.json');
const scores = read('seeds/scores.json');
const benchmarks = read('seeds/benchmarks.json');
const fx = read('fx.json');
const snapshot = read('snapshot.json');

const before = {
  models: models.length,
  prices: prices.length,
  intel: intel.length,
  scores: scores.length,
  benchmarks: benchmarks.length,
};

// ── 1. 模型元数据 ──────────────────────────────────────────
upsert(models, 'id', [
  {
    id: 'gpt-6-3-astra',
    name: 'GPT-6.3 Astra',
    vendor: 'OpenAI',
    origin: 'overseas',
    openWeights: false,
    contextWindow: 1050000,
    maxOutput: 128000,
    releasedAt: '2026-12-11',
    params: null,
    activeParams: null,
    pricingUrl: 'https://developers.openai.com/api/docs/pricing',
    docsUrl: 'https://openai.com/index/introducing-gpt-6-3-astra/',
  },
  {
    id: 'minimax-m4',
    name: 'MiniMax M4',
    vendor: 'MiniMax',
    origin: 'domestic',
    openWeights: true,
    contextWindow: 1000000,
    maxOutput: null,
    releasedAt: '2026-12-03',
    params: '2.74T',
    activeParams: '66B',
    pricingUrl: 'https://platform.minimaxi.com/document/price',
    docsUrl: 'https://www.minimax.cn/blog/m4',
  },
]);

// ── 2. 基准定义 ────────────────────────────────────────────
upsert(benchmarks, 'id', [
  {
    id: 'frontiercode-aa-2',
    name: 'FrontierCode-AA 2.0',
    category: 'coding',
    summary: 'Artificial Analysis 的前沿智能体编码基准 2.0，考察多步代码生成与修改。',
    explanation: '同一基准在各厂商发布表里代号略有差异（FrontierCode 2.0 / FrontierCode-AA 2.0），本条统一采用 AA 2.0 口径。MiniMax 官方表里的 M4=33.0 与闭源模型 46~49 分对比，是「开源第一但非全场第一」的典型例子。',
    useCase: '比较前沿模型智能体编码能力、核对厂商宣传口径时',
    scoring: '通过分（越高越好）',
    scale: '分数',
    vendorOwned: false,
    url: 'https://artificialanalysis.ai',
  },
  {
    id: 'frontierswe-v2',
    name: 'FrontierSWE v2',
    category: 'coding',
    summary: 'FrontierSWE 2.0 软件工程基准，考察真实仓库级任务。',
    explanation: 'Anthropic 在 Fable 5.2 发布表里用它做智能体编码主指标；MiniMax M4 官方表列 38.8。注意不是 SWE-bench Verified 或 SWE-bench Pro。',
    useCase: '核对厂商自测的仓库级软件工程能力时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: null,
  },
  {
    id: 'vals-code-migration',
    name: 'Vals Code Migration v1.1',
    category: 'coding',
    summary: '跨语言代码迁移基准，考察保持功能不变的前提下重写程序。',
    explanation: 'OpenAI 在 GPT-6.3 Astra 发布表里用它主打工程能力：Astra 89.6%、Fable 5.2 85.8%、Opus 5.5 80.5%、Gemini 4 Neon 75.8%。',
    useCase: '评估代码迁移、跨语言重写任务时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: 'https://vals.ai',
  },
  {
    id: 'vals-index-v2-3',
    name: 'Vals Index v2.3',
    category: 'industry',
    summary: 'Vals.ai 的金融、法律等专业工作综合任务基准。',
    explanation: 'OpenAI 发布表口径：GPT-6.3 Astra 71.7%（单任务 $15.94）。MiniMax 官方表里的 Vals Index v2.2 是相邻版本，不可混分。',
    useCase: '评估专业工作场景的综合表现与任务成本时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: 'https://vals.ai',
  },
  {
    id: 'vals-index-v2-2',
    name: 'Vals Index v2.2',
    category: 'industry',
    summary: 'Vals.ai 商业任务基准 2.2 版（MiniMax M4 官方表口径）。',
    explanation: 'M4 官方表 61.7%，Kimi K3.1 Pro 60.9%，Claude Opus 5.5 68.7%。与 v2.3 是不同版本，不混用。',
    useCase: '核对 M4 官方表商业任务分时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: 'https://vals.ai',
  },
  {
    id: 'code-arena-webdev',
    name: 'Code Arena (WebDev)',
    category: 'coding',
    summary: '前端网页生成的人类偏好竞技场评分（Elo）。',
    explanation: 'MiniMax 报告里 M4=1725，但该分来自自动化评测，对比模型（1819 等）来自真人投票，口径不同，官方自己也提示不可直接比。',
    useCase: '核对前端生成能力时，注意口径警示',
    scoring: 'Elo 分（越高越好）',
    scale: 'Elo',
    vendorOwned: false,
    url: null,
  },
  {
    id: 'julius-deepfinance',
    name: 'Julius DeepFinance（交易分析）',
    category: 'industry',
    summary: 'Julius 的交易分析任务基准。',
    explanation: 'OpenAI 12-11 发布表：GPT-6.3 Astra 64.7%、Fable 5.2 62.0%、Opus 5.5 54.8%。',
    useCase: '评估金融交易分析任务时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: null,
  },
  {
    id: 'osworld-v2-1-full',
    name: 'OSWorld v2.1 Full',
    category: 'agent',
    summary: 'OSWorld 2.1 全网集，考察真实桌面环境操作。',
    explanation: '与站内 osworld-v2-1（离线子集）不同：Full 集题目更多。MiniMax M4 官方表 80.0%，Claude Opus 5.5 81.8%。',
    useCase: '比较 Computer Use 桌面操作能力时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: 'https://os-world.github.io',
  },
  {
    id: 'harvey-legal-v1-1',
    name: 'Harvey Legal Agent Benchmark-AA v1.1',
    category: 'industry',
    summary: '多步骤法律任务基准，考察判例检索与文书起草。',
    explanation: 'OpenAI 发布表：GPT-6.3 Astra 17.5%、Fable 5.2 7.2%、Gemini 4 Neon 5.8%、Opus 5.5 4.2%。该项绝对分数低，读数时别当通过率理解。',
    useCase: '评估法律 Agent 任务时',
    scoring: '分数（越高越好）',
    scale: '百分比',
    vendorOwned: false,
    url: null,
  },
  {
    id: 'arc-agi-3',
    name: 'ARC-AGI-3 (Standard harness)',
    category: 'knowledge',
    summary: 'ARC Prize Foundation 的抽象推理基准第 3 版标准评测。',
    explanation: 'Anthropic Fable 5.2 系统卡 79.26%（high effort），经 ARC Prize Foundation 验证。',
    useCase: '核对抽象推理能力时',
    scoring: '通过率（%）',
    scale: '百分比',
    vendorOwned: false,
    url: 'https://arcprize.org',
  },
]);

// ── 3. 价格 ────────────────────────────────────────────────
upsertPrices(prices, [
  // GPT-6.3 Astra：官方价与 6.2 持平，API id = gpt-6.3-astra
  {
    ...emptyPriceFields,
    modelId: 'gpt-6-3-astra',
    vendorModelId: 'gpt-6.3-astra',
    channelId: 'openai',
    currency: 'USD',
    input: 8,
    cacheRead: 0.4,
    cacheWrite: 10,
    output: 40,
    note: '标准档（≤272K 输入），每 1M tokens 计价，与 GPT-6.2 Astra 持平：$8 输入 / $0.40 缓存输入 / $40 输出。30 分钟缓存写入 $10/MTok（沿用 6.2 口径，本次两篇取证文未逐字给出 6.3 的 cacheWrite，标注为沿用值）；官方另有 12 小时缓存写入档、Batch/Fast 等档位，均不参与标准档均价与最低价。12-11 发布，API 名 gpt-6.3-astra；原生音视频理解、持续模式（最长 24h）。',
    evidence: {
      sourceUrl: 'https://news.qq.com/rain/a/20261212A05HJD00',
      fetchedAt: AS_OF,
      quote: 'API基础定价与GPT-6.2 Astra保持一致：每百万输入Token收费8美元，缓存输入0.40美元，输出40美元。标准模式和快速模式的响应速度均提升25%。开发者可以通过API调用模型，名称为gpt-6.3-astra。',
      pageUpdatedAt: null,
    },
  },
  // MiniMax M4：国内刊例价
  {
    ...emptyPriceFields,
    modelId: 'minimax-m4',
    vendorModelId: 'MiniMax-M4',
    channelId: 'minimax',
    currency: 'CNY',
    input: 5,
    cacheRead: 0.3,
    cacheWrite: null,
    output: 20,
    note: 'MiniMax 官方国内 API 刊例价，每 1M tokens：输入 5 元 / 输出 20 元 / 缓存读取 0.3 元。官网未列缓存写入价，cacheWrite 记 null。「永久五折」类促销不是 M4 的档位，本条为刊例价。海外 API 另价（$0.8/$3.1/$0.05），因本站国内刊例价口径不混币种，海外价记在 note 不单独建记录。',
    evidence: {
      sourceUrl: 'https://www.stcn.com/article/detail/4367565.html',
      fetchedAt: AS_OF,
      quote: '定价方面，M4国内API每百万Token输入5元、输出20元、缓存读取0.3元；海外API输入0.8美元、输出3.1美元、缓存读取0.05美元。',
      pageUpdatedAt: null,
    },
  },
]);

// ── 4. 智能指数 ────────────────────────────────────────────
upsert(intel, 'modelId', [
  {
    modelId: 'gpt-6-3-astra',
    index: 64,
    rank: 2,
    costPerTaskUsd: 6.13,
    outputTokensPerSec: null,
    source: 'Artificial Analysis Intelligence Index v5.0.2（第三方评测）',
    measuredAt: '2026-12-11',
    aaName: 'GPT-6.3 Astra (max)',
    note: 'AA v5.0.2 综合指数 64.0、位列第二（第一为 Claude Fable 5.2 的 64.8），max 档单任务成本 $6.13（Fable 5.2 为 $26.54，约 1/4）。多项来源一致：腾讯新闻逐字转录 AA 数据「取得64.0分，位列第二，略低于Claude Fable 5.2的64.8分」「Astra单项任务成本为6.13美元」。与站内 AA v5（11-13）的 Fable 65 / Opus 59 是不同小版本，不直接横比排名。',
  },
  // Fable 5.2 的原指数（AA v5 = 65 / rank 1）保留不动；AA 新版本 v5.0.2 读数
  // 只在 note 里留痕，不覆盖站内 v5 口径主记录。
  {
    modelId: 'minimax-m4',
    index: null,
    rank: null,
    costPerTaskUsd: null,
    outputTokensPerSec: null,
    source: null,
    measuredAt: null,
    aaName: null,
    note: 'Artificial Analysis 暂未收录 M4 综合智能指数。官方技术报告称 30 项基准中 27 项开源权重第一，但无一项全场第一；不能据此推算 AA 指数，故留空。',
  },
]);

// 给 Fable 5.2 的指数记录补一条 aa v5.0.2 读数注记（不改主分）
{
  const f = intel.find((x) => x.modelId === 'claude-fable-5-2');
  if (f) {
    f.note =
      (f.note ?? '') +
      ' 【2026-12-12 补记】AA v5.0.2 榜单 Fable 5.2 为 64.8（仍居首），GPT-6.3 Astra 64.0 次之；站内主分沿用 AA v5（11-13）的 65，不覆盖。';
  }
}

// ── 5. 基准分数 ────────────────────────────────────────────
const AA = 'Artificial Analysis 独立评测';
const SELF = '厂商自测（未经第三方复现）';
const TOKENANDO = 'https://tokenando.ai/models/anthropic-claude-fable-5-2';
const QQ = 'https://news.qq.com/rain/a/20261212A05HJD00';
const WX_M4 = 'https://www.minimax.cn/blog/m4'; // 技术报告转录表原始出处

const newScores = [];
const add = (modelId, benchmarkId, value, effort, source, sourceUrl, measuredAt) =>
  newScores.push({
    modelId,
    benchmarkId,
    value,
    effort,
    includesFallback: null,
    includesCyberguards: null,
    source,
    sourceUrl,
    measuredAt,
  });

// Fable 5.2：Anthropic 11-09 官方发布表自测分（此前站内只有 3 条 AA 分）
add('claude-fable-5-2', 'frontierswe-v2', 69.9, 'xhigh', SELF + ' · Anthropic 11-09 发布表', TOKENANDO, '2026-11-09');
add('claude-fable-5-2', 'frontiercode-2', 49.1, 'xhigh', SELF + ' · Anthropic 11-09 发布表', TOKENANDO, '2026-11-09');
add('claude-fable-5-2', 'osworld-v2-1', 89.3, 'high', SELF + ' · Anthropic 11-09 发布表（offline 子集）', TOKENANDO, '2026-11-09');
add('claude-fable-5-2', 'hle-full-tools', 74.2, 'high', SELF + ' · Anthropic 11-09 发布表', TOKENANDO, '2026-11-09');
add('claude-fable-5-2', 'automation-bench', 51.4, null, SELF + ' · Anthropic 11-09 发布表', TOKENANDO, '2026-11-09');
add('claude-fable-5-2', 'arc-agi-3', 79.26, 'high', SELF + ' · Anthropic 系统卡 8.15，经 ARC Prize Foundation 验证', TOKENANDO, '2026-11-09');

// GPT-6.3 Astra：OpenAI 12-11 官方发布表 + AA v5.0.2
add('gpt-6-3-astra', 'terminal-bench-4-1', 67.3, 'max', SELF + ' · OpenAI 12-11 发布表（单任务 $4.40）', QQ, '2026-12-11');
add('gpt-6-3-astra', 'vals-code-migration', 89.6, 'max', SELF + ' · OpenAI 12-11 发布表', QQ, '2026-12-11');
add('gpt-6-3-astra', 'vals-index-v2-3', 71.7, 'max', SELF + ' · OpenAI 12-11 发布表（单任务 $15.94）', QQ, '2026-12-11');
add('gpt-6-3-astra', 'frontiercode-aa-2', 48.4, 'max', SELF + ' · OpenAI 12-11 发布表转载图表', QQ, '2026-12-11');
add('gpt-6-3-astra', 'harvey-legal-v1-1', 17.5, null, SELF + ' · OpenAI 12-11 发布表', QQ, '2026-12-11');
add('gpt-6-3-astra', 'terminal-bench-science', 83, 'max', SELF + ' · OpenAI 12-11 发布表（原文「持续模式79%，低于Max模式的83%」；持续模式分不单列）', QQ, '2026-12-11');
add('gpt-6-3-astra', 'julius-deepfinance', 64.7, null, SELF + ' · OpenAI 12-11 发布表（Julius DeepFinance 交易分析）', QQ, '2026-12-11');
add('gpt-6-3-astra', 'aa-omniscience-hallucination', 64, 'max', AA + '（反向指标：幻觉率，越低越好；Astra 64% 高于 Fable 5.2 的 59%）', QQ, '2026-12-11');

// MiniMax M4：官方技术报告表（厂商自测，开源第一 ≠ 全场第一）
const M4 = SELF + ' · MiniMax M4 技术报告 12-03（开放权重第一，非全场第一）';
add('minimax-m4', 'frontiercode-aa-2', 33.0, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'terminal-bench-4-1', 56.6, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'swe-marathon', 44.0, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'swe-sweep', 3.9, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'frontierswe-v2', 38.8, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'osworld-v2-1-full', 80.0, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'code-arena-webdev', 1725, 'max', SELF + ' · MiniMax 技术报告（自动化评测口径，对比模型为真人投票，不可直接比）', WX_M4, '2026-12-03');
add('minimax-m4', 'frontier-finance', 64.1, 'max', M4, WX_M4, '2026-12-03');
add('minimax-m4', 'vals-index-v2-2', 61.7, 'max', SELF + ' · Vals.ai 测，MiniMax M4 技术报告转录', WX_M4, '2026-12-03');
add('minimax-m4', 'terminal-bench-science', 42.9, 'max', M4, WX_M4, '2026-12-03');

upsertScores(scores, newScores);

// ── 6. 汇率与快照 ──────────────────────────────────────────
upsert(fx.rates, 'date', [
  {
    date: '2026-12-11',
    usdCny: 6.7088,
    source: '中国人民银行授权中国外汇交易中心公布（2026-12-11 人民币汇率中间价）',
    sourceUrl: 'https://www.financialnews.com.cn/2026-12/11/content_462754.html',
  },
]);
fx.rates.sort((a, b) => a.date.localeCompare(b.date));

snapshot.id = '2026-W50';
snapshot.date = '2026-12-12';
snapshot.usdCny = 6.7088;
const byChannel = new Map();
for (const p of prices) byChannel.set(p.channelId, (byChannel.get(p.channelId) ?? 0) + 1);
for (const c of Object.values(snapshot.channelStatus)) {
  if (byChannel.has(c.channelId)) c.records = byChannel.get(c.channelId);
}
// 新增/更新模型的渠道记录数变化留痕
for (const cid of ['openai', 'minimax', 'anthropic']) {
  const st = snapshot.channelStatus[cid];
  if (st) st.changes = (st.changes ?? 0) + (cid === 'anthropic' ? 6 : 1);
}
snapshot.counts = {
  models: models.length,
  channels: Object.keys(snapshot.channelStatus).length,
  paygPrices: prices.filter((p) => p.billingMode === 'payg').length,
  packagePrices: prices.filter((p) => p.billingMode === 'package').length,
  scores: scores.length,
};

write('seeds/models.json', models);
write('seeds/benchmarks.json', benchmarks);
write('seeds/intelligence.json', intel);
write('seeds/scores.json', scores);
write('prices.json', prices);
write('fx.json', fx);
write('snapshot.json', snapshot);

console.log('════════ 2026-12-12 token 模型数据更新完成 ════════');
console.log(`模型      ${before.models} → ${models.length}`);
console.log(`价格      ${before.prices} → ${prices.length}`);
console.log(`基准定义  ${before.benchmarks} → ${benchmarks.length}`);
console.log(`指数      ${before.intel} → ${intel.length}`);
console.log(`分数      ${before.scores} → ${scores.length}（本次写入 ${newScores.length} 条）`);
console.log(`汇率      6.7088（2026-12-11 央行中间价）`);
console.log(`快照      ${snapshot.id} / ${snapshot.date}`);
