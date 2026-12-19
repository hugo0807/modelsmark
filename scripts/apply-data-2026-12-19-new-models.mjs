/**
 * ModelsMark 本地数据更新 —— 2026-12-19（2026-W51）
 *
 * 范围：新增两个正式发布的模型
 *   1. DeepSeek-V4.1-Flash-1214（token 价目表，官方一手来源）
 *   2. Seedance 2.6（视频域按秒计价，独立文件，不混入 token 聚合管线）
 *
 * 【接地不变量】每个数字都必须能在 sourceUrl 指向的页面逐字找到。
 *
 * ── 一手来源（本次逐字读取，写入 evidence / sourceUrl）──
 *  - DeepSeek 官方《模型 & 价格》https://api-docs.deepseek.com/zh-cn/quick_start/pricing
 *      「模型版本 DeepSeek-V4.1-Flash-1214 ... 百万tokens输入（缓存命中）空闲时段0.02元
 *        高峰时段0.04元 ... 输入（缓存未命中）空闲时段1元 高峰时段2元 ... 输出
 *        空闲时段4元 高峰时段8元 ... 该模型现已升级为 DeepSeek-V4.1-Flash-1214，
 *        调用方式保持不变 ... 上下文长度1M 输出长度最大384K」
 *      → 官方页已明确升级到 1214，价格与旧 1017 版本一致（不调价）。
 *  - 百度智能云千帆《价格》https://cloud.baidu.com/doc/qianfan-docs/s/Jm8r1826a（更新时间 2026-12-14）
 *      「DeepSeek-V4.1-Flash DeepSeek-V4.1-Flash-1214 ... 输入（高峰时段：8:00-22:00）
 *        0.002 元/千tokens ... 命中缓存（高峰时段）0.00004 元/千tokens ...
 *        输出（高峰时段）0.008 元/千tokens ... 输入（空闲时段：22:00-次日8:00）
 *        0.001 元/千tokens ... 命中缓存（空闲时段）0.00002 元/千tokens ...
 *        输出（空闲时段）0.004 元/千tokens」
 *      → 与 DeepSeek 官方高峰价一致；千帆时段定义为 8:00-22:00，与官方
 *        9:00-12:00、14:00-18:00 不同，各自按原文标注，不混写。
 *  - IT之家 2026-12-14 https://www.ithome.com/0/104/1764.htm
 *      「Terminal Bench 4.1: 61.1 / Terminal Bench Science 0.1: 46.5 /
 *        SWE-sweep: 13.1 / OSWorld V2.1: 83.3 / THU-ResearchMath: 65.7」
 *      → 厂商自测跑分，逐字留存于 intelligence.note，不写入 AA 口径基准表。
 *
 * ── 视频域来源 ──
 *  - 火山引擎方舟《模型列表》https://console.volcengine.com/ark/region:cn-beijing/docs/82379/1330310?lang=zh
 *      「Doubao-Seedance-2.6 ... 模型ID doubao-seedance-2-6-261215 ... 时长 4–30 秒
 *        分辨率 720P/1080P/4K 帧率 24 fps ... 价格 720P 70 元/M token
 *        1080P 77 元/M token 4K 31 元/M token」
 *  - 腾讯新闻/鞭牛士（转 AI普瑞斯）2026-12-18 https://news.qq.com/rain/a/20261218A0HKY200
 *      「Seedance 2.6的720P每秒1.5元，1080P每秒3.7元，4K每秒6元。
 *        Seedance 2.6 Flash 720P每秒0.6元，1080P每秒1.2元」
 *      → **二手来源**：转录火山引擎官网价目表，原始出处为上面的火山引擎官方页。
 *        视频域 pricePerSecond 字段是「元/秒」，与官方底层「元/M token」口径不同，
 *        此处逐字采用每秒价并显式标注二手来源，不伪装成官方直采。
 *
 * ── 汇率 ──
 *  - 中国新闻网 2026-12-18 https://www.chinanews.com/cj/2026/12-18/10750787.shtml
 *      「2026年12月18日银行间外汇市场人民币汇率中间价为：1美元对人民币6.7060元」
 *      → 12-19 为周六，沿用上一交易日 12-18 中间价。
 *
 * ── 口径红线 ──
 *  1. 未正式发布的传闻模型不录入：两个模型均有官方正式上线证据。
 *  2. AA 未覆盖 → intelligence.index 留 null；厂商自测跑分（Terminal-Bench 4.1
 *     等）只在 note 逐字留存，不写入 scores.json，不进四项基准柱图。
 *  3. Terminal-Bench 4.1 与站内 4.0 是不同基准，不混写。
 *  4. 空闲档（offpeak）为半价档，isStandardTier 判定为 false，不进首页均价与最低价；
 *     高峰档（peak）为刊例价，进标准档。
 *  5. 视频模型写独立域（video-models.json / video-prices.json），不混入 token 管线。
 *
 * 用法：node scripts/apply-data-2026-12-19-new-models.mjs
 * 幂等：按 id / 复合键 upsert；changes / fx 去重；snapshot.counts 写绝对值。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();
const TODAY = AS_OF.slice(0, 10);

const WEEK_ID = '2026-W51';
const FX_DATE = '2026-12-18';
const USD_CNY = 6.706;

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

const videoPriceKey = (p) => `${p.modelId}|${p.channelId}|${p.resolution}|${p.tierLabel ?? ''}`;
function upsertVideoPrices(list, rows) {
  const idx = new Map(list.map((x, i) => [videoPriceKey(x), i]));
  for (const row of rows) {
    const k = videoPriceKey(row);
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
  dsOfficial: 'https://api-docs.deepseek.com/zh-cn/quick_start/pricing',
  qianfan: 'https://cloud.baidu.com/doc/qianfan-docs/s/Jm8r1826a',
  ithome: 'https://www.ithome.com/0/104/1764.htm',
  volcengine: 'https://console.volcengine.com/ark/region:cn-beijing/docs/82379/1330310?lang=zh',
  seedanceNews: 'https://news.qq.com/rain/a/20261218A0HKY200',
  fxOfficial: 'https://www.chinanews.com/cj/2026/12-18/10750787.shtml',
};

const DS = 'deepseek-v4-1-flash-1214';
const SD = 'seedance-2-6';

const QUOTE_DS_PEAK =
  '模型版本 DeepSeek-V4.1-Flash-1214 ... 百万tokens输入（缓存命中）空闲时段0.02元 ' +
  '高峰时段0.04元 ... 百万tokens输入（缓存未命中）空闲时段1元 高峰时段2元 ... ' +
  '百万tokens输出 空闲时段4元 高峰时段8元 ... ' +
  '(1)模型名请使用 deepseek-flash。该模型现已升级为 DeepSeek-V4.1-Flash-1214，' +
  '调用方式保持不变 ... 上下文长度1M 输出长度最大384K';
const QUOTE_DS_QF =
  'DeepSeek-V4.1-Flash DeepSeek-V4.1-Flash-1214 推理服务 ' +
  '输入（高峰时段：8:00-22:00） 0.002 元/千tokens ' +
  '命中缓存（高峰时段：8:00-22:00） 0.00004 元/千tokens ' +
  '输出（高峰时段：8:00-22:00） 0.008 元/千tokens ' +
  '输入（空闲时段：22:00-次日8:00） 0.001 元/千tokens ' +
  '命中缓存（空闲时段：22:00-次日8:00） 0.00002 元/千tokens ' +
  '输出（空闲时段：22:00-次日8:00） 0.004 元/千tokens';
const QUOTE_SD_SEC =
  '12月18日消息，今日晚间Seedance 2.6模型正式上线。火山引擎网站显示，' +
  'API价格与2.5系列保持一致。值得注意的是，Seedance 2.6系列取消了480P。' +
  'Seedance 2.6的720P每秒1.5元，1080P每秒3.7元，4K每秒6元。' +
  'Seedance 2.6 Flash 720P每秒0.6元，1080P每秒1.2元';

// ═══════════════════════════════════════════
// 第一部分：DeepSeek-V4.1-Flash-1214（token 域）
// ═══════════════════════════════════════════

// 1. 模型元数据
const models = read('seeds/models.json');
const modelsBefore = models.length;
upsert(models, 'id', [
  {
    id: DS,
    name: 'DeepSeek V4.1-Flash-1214',
    vendor: 'DeepSeek',
    origin: 'domestic',
    openWeights: false,
    // 官方页逐字：上下文长度 1M、输出长度最大 384K
    contextWindow: 1000000,
    maxOutput: 384000,
    releasedAt: '2026-12-14',
    // 官方公开页未列参数规模；第三方站点的 552B/8B+16B 属推算，按不推测占位留 null
    params: null,
    activeParams: null,
    pricingUrl: SRC.dsOfficial,
    docsUrl: SRC.dsOfficial,
  },
]);

// 2. 价格：官方渠道两档 + 千帆渠道两档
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

const NOTE_DS_COMMON =
  'DeepSeek 官方页逐字：「该模型现已升级为 DeepSeek-V4.1-Flash-1214，调用方式保持不变。' +
  '旧模型名 deepseek-v4-flash / deepseek-v4-flash-vision-exp 仍可调用，但对应模型已下线，' +
  '请求由 DeepSeek-V4.1-Flash-1214 模型提供服务，并按 Flash 价格计费。」' +
  '即 API 入口 deepseek-flash 已切换到 1214，价格与旧 1017 版本一致（官方明确「价格保持不变」）。' +
  '官网按每 1M tokens 标价：input 取「输入（缓存未命中）」，cacheRead 取「输入（缓存命中）」，' +
  'output 取「输出」；官网未列缓存写入价，cacheWrite 记 null。';

const priceRows = [
  {
    modelId: DS,
    channelId: 'deepseek',
    billingMode: 'payg',
    currency: 'CNY',
    vendorModelId: 'deepseek-flash',
    input: 2,
    cacheRead: 0.04,
    cacheWrite: null,
    output: 8,
    tier: {
      kind: 'peak',
      window: '北京时间周一至周五（不含中国法定节假日）9:00-12:00、14:00-18:00',
      note: '官网原文：(2) 空闲时段价格为高峰时段价格的一半。北京时间周一至周五（不含中国法定节假日）9:00 - 12:00、14:00 - 18:00 为高峰时段。',
    },
    tierLabel: '高峰时段',
    promotional: false,
    promoNote: null,
    note:
      NOTE_DS_COMMON +
      ' 高峰时段 input=2 元、cacheRead=0.04 元、output=8 元 / 百万 tokens，均为空闲时段 2 倍。' +
      '高峰档为刊例价，isStandardTier 判定为 true，参与首页均价与最低价。',
    ...PACKAGE_FIELDS,
    evidence: {
      sourceUrl: SRC.dsOfficial,
      fetchedAt: AS_OF,
      quote: QUOTE_DS_PEAK,
      pageUpdatedAt: null,
    },
  },
  {
    modelId: DS,
    channelId: 'deepseek',
    billingMode: 'payg',
    currency: 'CNY',
    vendorModelId: 'deepseek-flash',
    input: 1,
    cacheRead: 0.02,
    cacheWrite: null,
    output: 4,
    tier: {
      kind: 'offpeak',
      window: '北京时间除高峰时段外的全部时间（含周末及中国法定节假日全天）',
      note: '官网原文：(2) 空闲时段价格为高峰时段价格的一半。其余时段，包括周末及中国法定节假日全天均为空闲时段。',
    },
    tierLabel: '空闲时段',
    promotional: false,
    promoNote: null,
    note:
      NOTE_DS_COMMON +
      ' 空闲时段 input=1 元、cacheRead=0.02 元、output=4 元 / 百万 tokens。' +
      '半价档，isStandardTier 判定为 false，不参与首页均价与最低价。',
    ...PACKAGE_FIELDS,
    evidence: {
      sourceUrl: SRC.dsOfficial,
      fetchedAt: AS_OF,
      quote: QUOTE_DS_PEAK,
      pageUpdatedAt: null,
    },
  },
  {
    modelId: DS,
    channelId: 'baidu-qianfan',
    billingMode: 'payg',
    currency: 'CNY',
    vendorModelId: 'DeepSeek-V4.1-Flash-1214',
    input: 2,
    cacheRead: 0.04,
    cacheWrite: null,
    output: 8,
    tier: {
      kind: 'peak',
      window: '高峰时段：8:00-22:00',
      note: '千帆官网原文：输入（高峰时段：8:00-22:00）0.002 元/千tokens；命中缓存（高峰时段）0.00004 元/千tokens；输出（高峰时段）0.008 元/千tokens。',
    },
    tierLabel: '高峰时段',
    promotional: false,
    promoNote: null,
    note:
      '百度千帆官方价目表（更新时间 2026-12-14）逐字列出 DeepSeek-V4.1-Flash-1214 版本，' +
      '原文以「元/千tokens」计价，本表按 1 元/千tokens = 1000 元/百万tokens 换算：' +
      '输入 0.002→2 元、命中缓存 0.00004→0.04 元、输出 0.008→8 元（每百万 tokens），' +
      '与 DeepSeek 官方高峰价完全一致。注意千帆时段定义为 8:00-22:00，' +
      '与 DeepSeek 官方 9:00-12:00、14:00-18:00 不同，各自按原文标注、不混写。' +
      '官网未列缓存写入价，cacheWrite 记 null。高峰档为刊例价，进入标准档。',
    ...PACKAGE_FIELDS,
    evidence: {
      sourceUrl: SRC.qianfan,
      fetchedAt: AS_OF,
      quote: QUOTE_DS_QF,
      pageUpdatedAt: '2026-12-14',
    },
  },
  {
    modelId: DS,
    channelId: 'baidu-qianfan',
    billingMode: 'payg',
    currency: 'CNY',
    vendorModelId: 'DeepSeek-V4.1-Flash-1214',
    input: 1,
    cacheRead: 0.02,
    cacheWrite: null,
    output: 4,
    tier: {
      kind: 'offpeak',
      window: '空闲时段：22:00-次日8:00',
      note: '千帆官网原文：输入（空闲时段：22:00-次日8:00）0.001 元/千tokens；命中缓存（空闲时段）0.00002 元/千tokens；输出（空闲时段）0.004 元/千tokens。',
    },
    tierLabel: '空闲时段',
    promotional: false,
    promoNote: null,
    note:
      '百度千帆官方价目表（更新时间 2026-12-14）逐字列出 1214 版本空闲档，' +
      '原文「元/千tokens」换算为「元/百万tokens」：输入 0.001→1 元、' +
      '命中缓存 0.00002→0.02 元、输出 0.004→4 元。' +
      '半价档，isStandardTier 判定为 false，不参与首页均价与最低价。',
    ...PACKAGE_FIELDS,
    evidence: {
      sourceUrl: SRC.qianfan,
      fetchedAt: AS_OF,
      quote: QUOTE_DS_QF,
      pageUpdatedAt: '2026-12-14',
    },
  },
];
upsertPrices(prices, priceRows);

// 3. 智能指数：AA 未覆盖 1214 → index 留 null；厂商自测跑分只在 note 逐字留存
const intelligence = read('seeds/intelligence.json');
const intelligenceBefore = intelligence.length;
upsert(intelligence, 'modelId', [
  {
    modelId: DS,
    index: null,
    rank: null,
    costPerTaskUsd: null,
    outputTokensPerSec: null,
    source: 'Artificial Analysis（未覆盖 DeepSeek-V4.1-Flash-1214）',
    measuredAt: '2026-12-19',
    note:
      '截至 2026-12-19，Artificial Analysis 未发布 DeepSeek-V4.1-Flash-1214 的独立' +
      ' Intelligence Index / 成本 / 吞吐数据，按「评测机构未覆盖则留 null、不用推测值占位」' +
      '原则，index / rank / costPerTaskUsd / outputTokensPerSec 全部留 null。' +
      '厂商自测跑分（IT之家 2026-12-14 逐字转录 DeepSeek 发布稿，非第三方评测）：' +
      'Terminal Bench 4.1 = 61.1、Terminal Bench Science 0.1 = 46.5、' +
      'SWE-sweep = 13.1、OSWorld V2.1 = 83.3、THU-ResearchMath = 65.7。' +
      '这些是**厂商自测**，与 Artificial Analysis 口径不同，不写入 seeds/scores.json、' +
      '不进四项基准柱图。特别地，Terminal-Bench 4.1 与站内已有的 4.0 是不同基准版本，' +
      '不混写为同一条。',
  },
]);

// ═══════════════════════════════════════════
// 第二部分：Seedance 2.6（视频域，独立文件）
// ═══════════════════════════════════════════

const videoModels = read('seeds/video-models.json');
const videoModelsBefore = videoModels.length;
upsert(videoModels, 'id', [
  {
    id: SD,
    name: 'Seedance 2.6',
    vendor: '字节跳动 · Seed / 火山方舟',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-12-18',
    params: null,
    activeParams: null,
    openWeights: false,
    // 火山引擎官方模型列表逐字：时长 4–30 秒、分辨率 720P/1080P/4K、帧率 24 fps
    maxDurationSec: 30,
    resolutions: ['720P', '1080P', '4K'],
    // 全模态参考含音频输入；官方列「输入 文本/图片/视频/音频」
    nativeAudio: true,
    superior:
      '4–30 秒、最高 4K、24fps；支持文字/图片/视频/音频全模态参考，可生成、编辑与延长视频；' +
      '12-18 正式上线，API 价格与 2.5 系列保持一致，取消 480P。',
    docsUrl: SRC.volcengine,
    note:
      '视频生成模型，按秒计费，不参与 token 比价。火山引擎官方模型 ID ' +
      'doubao-seedance-2-6-261215；官方页逐字给出时长 4–30 秒、分辨率 720P/1080P/4K、' +
      '帧率 24 fps，底层按 token 计价（720P 70 元/M token、1080P 77、4K 31，' +
      '与 Seedance 2.0/2.5 底层单价一致）。本页 pricePerSecond 取腾讯新闻/鞭牛士' +
      '（二手来源，转录火山引擎官网）逐字公布的每秒价 1.5/3.7/6 元，' +
      '与站内 Seedance 2.5 的「5 秒 16:9 样片折合价」口径不同，不可直接横比。' +
      '2.6 系列取消 480P；Flash 版本未单列（本条只记标准版）。' +
      '发布节奏：12-16 FORCE 大会预告，12-18 API 正式上线，releasedAt 取正式上线日。',
  },
]);

const videoPrices = read('video-prices.json');
const videoPricesBefore = videoPrices.length;
const videoPriceRows = [
  {
    modelId: SD,
    channelId: 'volcengine',
    channelName: '火山方舟官方（每秒价·二手转录）',
    currency: 'CNY',
    resolution: '720P',
    pricePerSecond: 1.5,
    tierLabel: '标准',
    note:
      '二手来源：腾讯新闻/鞭牛士（转 AI普瑞斯）2026-12-18 转录火山引擎官网价目表，' +
      '原始出处 https://console.volcengine.com/ark/region:cn-beijing/docs/82379/1330310 ，' +
      '该官方页只列底层 token 单价（720P 70 元/M token），每秒价为媒体转录口径。' +
      'Seedance 2.6 取消 480P，故无 480P 档。',
    evidence: {
      sourceUrl: SRC.seedanceNews,
      fetchedAt: AS_OF,
      quote: QUOTE_SD_SEC,
    },
  },
  {
    modelId: SD,
    channelId: 'volcengine',
    channelName: '火山方舟官方（每秒价·二手转录）',
    currency: 'CNY',
    resolution: '1080P',
    pricePerSecond: 3.7,
    tierLabel: '标准',
    note:
      '二手来源：同上，腾讯新闻逐字给出 Seedance 2.6 1080P 每秒 3.7 元；' +
      '原始出处为火山引擎官方模型列表页（底层 1080P 77 元/M token）。',
    evidence: {
      sourceUrl: SRC.seedanceNews,
      fetchedAt: AS_OF,
      quote: QUOTE_SD_SEC,
    },
  },
  {
    modelId: SD,
    channelId: 'volcengine',
    channelName: '火山方舟官方（每秒价·二手转录）',
    currency: 'CNY',
    resolution: '4K',
    pricePerSecond: 6,
    tierLabel: '标准',
    note:
      '二手来源：同上，腾讯新闻逐字给出 Seedance 2.6 4K 每秒 6 元；' +
      '原始出处为火山引擎官方模型列表页（底层 4K 31 元/M token）。',
    evidence: {
      sourceUrl: SRC.seedanceNews,
      fetchedAt: AS_OF,
      quote: QUOTE_SD_SEC,
    },
  },
];
upsertVideoPrices(videoPrices, videoPriceRows);

// 4. 智能指数（视频域）：AA 视频榜未覆盖 2.6 → 不写 video-scores.json

// ═══════════════════════════════════════════
// 第三部分：汇率 / 变动 / 快照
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

const changes = read('changes.json');
const changeKey = (c) => `${c.modelId}|${c.channelId}|${c.kind}|${c.tierLabel ?? ''}`;
const changeIdx = new Set(changes.map(changeKey));
const blendCny = (input, output) => (input * 3 + output) / 4;
const newChanges = [
  {
    kind: 'added',
    modelId: DS,
    channelId: 'deepseek',
    billingMode: 'payg',
    fromCny: null,
    toCny: Math.round(blendCny(2, 8) * 100) / 100,
    delta: null,
    tierLabel: '高峰时段',
  },
  {
    kind: 'added',
    modelId: DS,
    channelId: 'baidu-qianfan',
    billingMode: 'payg',
    fromCny: null,
    toCny: Math.round(blendCny(2, 8) * 100) / 100,
    delta: null,
    tierLabel: '高峰时段',
  },
];
for (const c of newChanges) {
  if (!changeIdx.has(changeKey(c))) changes.push(c);
}

const snapshot = read('snapshot.json');
snapshot.id = WEEK_ID;
snapshot.date = TODAY;
snapshot.usdCny = USD_CNY;

const byChannel = new Map();
for (const p of prices) byChannel.set(p.channelId, (byChannel.get(p.channelId) ?? 0) + 1);
for (const cid of ['deepseek', 'baidu-qianfan']) {
  snapshot.channelStatus[cid] = {
    ...(snapshot.channelStatus[cid] ?? {}),
    channelId: cid,
    status: 'ok',
    dataAsOf: AS_OF,
    records: byChannel.get(cid) ?? 0,
    error: null,
    changes: 2, // 绝对值：本次该渠道新增记录数（高峰 + 空闲）
  };
}
snapshot.counts = {
  models: models.length,
  channels: read('seeds/channels.json').length,
  paygPrices: prices.filter((p) => p.billingMode === 'payg').length,
  packagePrices: prices.filter((p) => p.billingMode === 'package').length,
  scores: read('seeds/scores.json').length,
};
snapshot.builtAt = AS_OF;

// ── 落盘 ───────────────────────────────────────────
write('seeds/models.json', models);
write('prices.json', prices);
write('seeds/intelligence.json', intelligence);
write('fx.json', fx);
write('changes.json', changes);
write('snapshot.json', snapshot);
write('seeds/video-models.json', videoModels);
write('video-prices.json', videoPrices);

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
const stdCount = priceRows.filter(isStd).length;
const excludedCount = priceRows.length - stdCount;

console.log('════════ 2026-12-19 新模型数据更新 ════════');
console.log(`token 模型     ${modelsBefore} → ${models.length}（新增 1：${DS}）`);
console.log(`token 价格     ${pricesBefore} → ${prices.length}（新增 ${prices.length - pricesBefore}）`);
console.log(`  标准档 ${stdCount} 条进首页均价；折扣档 ${excludedCount} 条被 isStandardTier 排除`);
console.log(`智能指数       ${intelligenceBefore} → ${intelligence.length}（新增 1，index 留 null）`);
console.log(`视频模型       ${videoModelsBefore} → ${videoModels.length}（新增 1：${SD}）`);
console.log(`视频价格       ${videoPricesBefore} → ${videoPrices.length}（新增 ${videoPrices.length - videoPricesBefore} 档）`);
console.log(`汇率           ${USD_CNY} @ ${FX_DATE}（周六沿用上一交易日中间价）`);
console.log(`快照           ${snapshot.id} / ${snapshot.date}`);
console.log(`counts         ${JSON.stringify(snapshot.counts)}`);
console.log(`取证时间       ${AS_OF}`);
if (stdCount !== 2 || excludedCount !== 2 || videoPrices.length - videoPricesBefore !== 3) {
  console.error('❌ 自检失败：标准档/排除档/视频档数量不符');
  process.exit(1);
}
