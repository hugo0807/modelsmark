/**
 * ModelsMark 视频模型补录 —— 2026-12-12
 *
 * 新增：Seedance 2.0 / 2.5、Wan3.0 / Wan3.0-Video-Prime、MiniMax H3。
 * 口径：与 apply-video-2026-12-12.mjs 完全一致——独立 /video 域、按秒计费、
 *       每条价格必须挂 sourceUrl + fetchedAt + quote，促销价不录入。
 *
 * 【取证来源】
 *  Seedance 2.0 / 2.5
 *   - console.volcengine.com/ark/.../docs/ark/model-pricing（2026-12-11 更新）
 *       Seedance-2.5 折合价 ¥0.67 / 1.51 / 3.74 / 6.03 每秒（480p/720p/1080p/4K）
 *       Seedance-2.0 折合价 ¥0.46 / 0.99 / 2.48 / 5.05 每秒
 *       口径：16:9、输出 5 秒、输入不含视频；底层按 token 计费，折合价非固定费率
 *   - ark.volcengine.com/.../model/detail?name=doubao-seedance-2-0
 *       2.0：4–15 秒、480P–4K、24fps
 *   - volcengine 模型列表：2.5：4–30 秒、480p–4K、24fps、全模态参考
 *   - finance.eastmoney.com/a/202612103952562838.html
 *       2.0 发布 2026-02-07；2.5 上线 2026-07-31
 *  Wan3.0 / Wan3.0-Video-Prime
 *   - aliyun.com/product/news/30378（2026-08-24）
 *       标准版 ¥0.3 / 0.6 / 1.2 每秒；30 秒、1080P、原生音画、10 图/5 视频/5 音频
 *       发布期 7 折为促销，不录入
 *   - docs.bailian.console.aliyun.com/zh/model-studio/wan3-0-video-prime
 *       Prime 原价 ¥0.45 / 0.9 / 1.8 每秒；输入+输出时长均计费；30fps
 *  MiniMax H3
 *   - platform.minimax.cn/docs/pricing/overview
 *       H3：768P ¥0.50/秒、2K ¥0.80/秒；输入视频按输出分辨率同价另计
 *   - minimax.cn/blog/minimax-h3（2026-07-31）
 *       全模态、原生双声道、最高 15 秒 2K、计划开放权重
 *   - finance.cnr.cn/ycbd/20260731/t20260731_527738934.shtml
 *       AA 视频模型榜「视频编辑能力」全球第一
 *
 * 用法：node scripts/apply-video-2026-12-12-supplement.mjs
 * 幂等：按 id / modelId+channelId+resolution 覆盖，不删除既有记录。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();

const SRC = {
  seedancePrice: 'https://console.volcengine.com/ark/region:cn-beijing/docs/ark/model-pricing',
  seedance20Spec: 'https://ark.volcengine.com/region:cn-beijing/model/detail?name=doubao-seedance-2-0&openApiAccess=1',
  seedance25Spec: 'https://www.volcengine.cn/docs/82379/1554710',
  seedanceDates: 'https://finance.eastmoney.com/a/202612103952562838.html',
  wanStd: 'https://www.aliyun.com/product/news/30378',
  wanPrime: 'https://docs.bailian.console.aliyun.com/zh/model-studio/wan3-0-video-prime',
  h3Price: 'https://platform.minimax.cn/docs/pricing/overview',
  h3Blog: 'https://www.minimax.cn/blog/minimax-h3',
  h3Award: 'https://finance.cnr.cn/ycbd/20260731/t20260731_527738934.shtml',
};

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

const priceKey = (p) => `${p.modelId}|${p.channelId}|${p.resolution}`;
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

let models = [];
let prices = [];
let scores = [];
try { models = read('seeds/video-models.json'); } catch { /* 首次创建 */ }
try { prices = read('video-prices.json'); } catch { /* 首次创建 */ }
try { scores = read('seeds/video-scores.json'); } catch { /* 首次创建 */ }

// ── 1. 模型元数据 ──────────────────────────────────────────
upsert(models, 'id', [
  {
    id: 'seedance-2-0',
    name: 'Seedance 2.0',
    vendor: '字节跳动 · Seed / 火山方舟',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-02-07',
    params: null,
    activeParams: null,
    openWeights: false,
    maxDurationSec: 15,
    resolutions: ['480P', '720P', '1080P', '4K'],
    nativeAudio: true,
    superior: '4–15 秒、最高 4K、24fps；支持图文音视频参考、视频编辑与延长',
    docsUrl: SRC.seedancePrice,
    note: '火山方舟底层按 token 计费；本页折合价取官方「16:9、输出 5 秒、输入不含视频」示例，不是固定每秒费率。带输入视频时另有计费，且存在最低 token 用量限制。',
  },
  {
    id: 'seedance-2-5',
    name: 'Seedance 2.5',
    vendor: '字节跳动 · Seed / 火山方舟',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-07-31',
    params: null,
    activeParams: null,
    openWeights: false,
    maxDurationSec: 30,
    resolutions: ['480P', '720P', '1080P', '4K'],
    nativeAudio: true,
    superior: '4–30 秒长镜头、最高 4K、24fps；全模态参考（最多 30 图/10 视频/10 音频），支持编辑与延长',
    docsUrl: SRC.seedancePrice,
    note: '火山方舟底层按 token 计费；本页折合价取官方「16:9、输出 5 秒、输入不含视频」示例，不是固定每秒费率。带参考视频时按输入+输出 token 计费，且有最低 token 用量限制。2.5-flash 未单列。',
  },
  {
    id: 'wan-3-0',
    name: 'Wan3.0 Video',
    vendor: '阿里巴巴 · 阿里云百炼',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-08-24',
    params: null,
    activeParams: null,
    openWeights: false,
    maxDurationSec: 30,
    resolutions: ['480P', '720P', '1080P'],
    nativeAudio: true,
    superior: '原生 30 秒长叙事、最高 1080P；支持图文音视频/文档/网页输入，最多 10 图 + 5 视频 + 5 音频参考',
    docsUrl: SRC.wanStd,
    note: '按秒计费，输入视频与输出视频均计时长，失败不计费。本表录官方原价，发布期 7 折促销价不录入。',
  },
  {
    id: 'wan-3-0-prime',
    name: 'Wan3.0-Video-Prime',
    vendor: '阿里巴巴 · 阿里云百炼',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-08-24',
    params: null,
    activeParams: null,
    openWeights: false,
    maxDurationSec: 30,
    resolutions: ['480P', '720P', '1080P'],
    nativeAudio: true,
    superior: 'Wan3.0 优速版：能力对齐标准版、30fps、端到端速度显著提升；最长 30 秒 1080P',
    docsUrl: SRC.wanPrime,
    note: 'Prime 原价约为标准版 1.5 倍。计费时长 = 输入视频时长 + 输出视频时长；资源紧张时可能降级按标准版单价计费。',
  },
  {
    id: 'minimax-h3',
    name: 'MiniMax H3',
    vendor: 'MiniMax',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-07-31',
    params: null,
    activeParams: null,
    openWeights: true,
    maxDurationSec: 15,
    resolutions: ['768P', '2K'],
    nativeAudio: true,
    superior: '通用全模态生成，原生双声道音画同出；最高 15 秒 2K；AA 视频榜「视频编辑能力」全球第一',
    docsUrl: SRC.h3Price,
    note: '官方称首款开源多模态生成模型，发布时宣布近期开放权重。输入视频按输出分辨率同价另计；图片前 5 张免费、超出 ¥0.20/张（本表未列）。H3-Highspeed / Lite 未单列。',
  },
]);

// ── 2. 按秒报价（全部为官方人民币价） ───────────────────────
const seedanceQuote25 =
  'Seedance-2.5 折合价格（元/秒） 0.67 1.51 3.74 6.03（480p/720p/1080p/4K）；价格均按 16:9、输出视频时长 5 秒估算';
const seedanceQuote20 =
  'Seedance-2.0 折合价格（元/秒） 0.46 0.99 2.48 5.05（480p/720p/1080p/4K）；价格均按 16:9、输出视频时长 5 秒估算';
const seedanceNote = (version) =>
  `火山方舟按 token 计费；该折合价来自官方 5 秒 16:9 样片示例（输入不含视频），非固定每秒费率。Seedance ${version} 底层单价：480p/720p 70 元/M token、1080p 77、4K 31。`;

const priceRows = [];

for (const [res, val] of [['480P', 0.46], ['720P', 0.99], ['1080P', 2.48], ['4K', 5.05]]) {
  priceRows.push({
    modelId: 'seedance-2-0',
    channelId: 'volcengine',
    channelName: '火山方舟官方（折合价）',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: '标准',
    note: seedanceNote('2.0'),
    evidence: { sourceUrl: SRC.seedancePrice, fetchedAt: AS_OF, quote: seedanceQuote20 },
  });
}
for (const [res, val] of [['480P', 0.67], ['720P', 1.51], ['1080P', 3.74], ['4K', 6.03]]) {
  priceRows.push({
    modelId: 'seedance-2-5',
    channelId: 'volcengine',
    channelName: '火山方舟官方（折合价）',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: '标准',
    note: seedanceNote('2.5'),
    evidence: { sourceUrl: SRC.seedancePrice, fetchedAt: AS_OF, quote: seedanceQuote25 },
  });
}
for (const [res, val] of [['480P', 0.3], ['720P', 0.6], ['1080P', 1.2]]) {
  priceRows.push({
    modelId: 'wan-3-0',
    channelId: 'aliyun-bailian',
    channelName: '阿里云百炼官方',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: '标准',
    note: '官方原价，输入视频与输出视频均按秒计费、失败不计费；发布期 7 折活动价未录入。',
    evidence: {
      sourceUrl: SRC.wanStd,
      fetchedAt: AS_OF,
      quote: 'wan3.0-video 无需申请即可直接调用，480P/720P/1080P 价格分别为 0.3/0.6/1.2 元/秒，失败不计费，并提供 Prime 优速推理服务。',
    },
  });
}
for (const [res, val] of [['480P', 0.45], ['720P', 0.9], ['1080P', 1.8]]) {
  priceRows.push({
    modelId: 'wan-3-0-prime',
    channelId: 'aliyun-bailian',
    channelName: '阿里云百炼官方',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: 'Prime 优速',
    note: 'Prime 优速推理原价；计费时长 = 输入视频时长 + 输出视频时长。资源紧张时可能降级按 wan3.0-video 标准单价计费。',
    evidence: {
      sourceUrl: SRC.wanPrime,
      fetchedAt: AS_OF,
      quote: '视频生成（480P）0.45 每秒；视频生成（720P）0.9 每秒；视频生成（1080P）1.8 每秒。计费规则：输入视频和输出视频均按秒数计费。',
    },
  });
}
for (const [res, val] of [['768P', 0.5], ['2K', 0.8]]) {
  priceRows.push({
    modelId: 'minimax-h3',
    channelId: 'minimax-official',
    channelName: 'MiniMax 开放平台官方',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: '标准',
    note: '官方输出视频每秒价；输入视频按所选输出分辨率同价另计，图片前 5 张免费、超出 ¥0.20/张。音频输入免费。',
    evidence: {
      sourceUrl: SRC.h3Price,
      fetchedAt: AS_OF,
      quote: 'MiniMax-H3 画质优先，适合高品质视频创作：2K 输出视频 ¥0.80/秒、输入视频 ¥0.80/秒；768P 输出视频 ¥0.50/秒、输入视频 ¥0.50/秒。',
    },
  });
}

upsertPrices(prices, priceRows);

// ── 3. 视频榜成绩（独立口径，不混入文本智能指数） ────────────
const scoreKey = (s) => `${s.modelId}|${s.benchmarkId}`;
const scoreIdx = new Map(scores.map((s, i) => [scoreKey(s), i]));
const incomingScore = {
  modelId: 'minimax-h3',
  benchmarkId: 'aa-video-edit',
  rank: 1,
  valueLabel: 'AA 视频模型榜·视频编辑能力全球第一（2026-07）',
  source: 'Artificial Analysis 视频模型榜 编辑能力项（与文本智能指数不同口径）',
  sourceUrl: SRC.h3Award,
  measuredAt: '2026-07-31',
};
const scoreAt = scoreIdx.get(scoreKey(incomingScore));
if (scoreAt == null) {
  scoreIdx.set(scoreKey(incomingScore), scores.length);
  scores.push(incomingScore);
} else {
  scores[scoreAt] = { ...scores[scoreAt], ...incomingScore };
}

write('seeds/video-models.json', models);
write('video-prices.json', prices);
write('seeds/video-scores.json', scores);

console.log('════════ 视频模型补录完成 ════════');
console.log(`视频模型  ${models.length} 个`);
console.log(`视频价格  ${prices.length} 条`);
console.log(`视频比分  ${scores.length} 条`);
models.forEach((m) => {
  const ps = prices.filter((p) => p.modelId === m.id);
  console.log(`  ${m.name}: ${ps.map((p) => `${p.resolution} ${p.currency} ${p.pricePerSecond}/秒`).join(' · ')}`);
});
