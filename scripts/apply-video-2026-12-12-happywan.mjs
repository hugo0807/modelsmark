/**
 * ModelsMark 视频模型补录 —— 2026-12-12（HappyWan + HappyHorse 人民币价）
 *
 * 1) 新增 HappyWan 标准版 / Prime 优速版：按秒计费，45 秒上限。
 * 2) 修复首版遗漏：HappyHorse 1.1 仅有 fal 美元价，补阿里云百炼官方人民币价。
 *
 * 【取证来源】
 *  HappyWan 标准版
 *   - qianwenai.com/models/happywan（千问 AI 平台官方模型页）
 *       视频生成/视频输入：480P ¥0.3、720P ¥0.6、1080P ¥1.2 每秒；输入输出同价
 *       45 秒直出、最多 70 个全模态参考、时间戳精准编辑
 *   - cls.cn/detail/2556546（财联社）
 *       发布代号 Black Falcon 在 Higgsfield Arena 视频榜登顶第一
 *  HappyWan Prime
 *   - docs.bailian.console.aliyun.com/zh/model-studio/happywan-prime
 *       输出 ¥0.45/0.9/1.8 每秒；输入 ¥0.27/0.54/1.08 每秒；45 秒、能力对齐标准版
 *  HappyHorse 1.1 人民币价（补漏）
 *   - docs.bailian.console.aliyun.com/zh/model-studio/happyhorse-1-1-t2v
 *       华北2（北京）：480P ¥0.45、720P ¥0.9、1080P ¥1.2 每秒；仅原价不含限时优惠
 *
 * 用法：node scripts/apply-video-2026-12-12-happywan.mjs
 * 幂等：按 id / modelId+channelId+resolution 覆盖，不删除既有记录。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DATA = path.join(ROOT, 'data');
const AS_OF = new Date().toISOString();

const SRC = {
  happywanStd: 'https://www.qianwenai.com/models/happywan',
  happywanPrime: 'https://docs.bailian.console.aliyun.com/zh/model-studio/happywan-prime',
  happywanArena: 'https://www.cls.cn/detail/2556546',
  happyhorseCny: 'https://docs.bailian.console.aliyun.com/zh/model-studio/happyhorse-1-1-t2v',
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
    // 修复首版遗漏：补录百炼人民币档位，fal 美元档位保留
    id: 'happyhorse-1-1',
    resolutions: ['480P', '720P', '1080P'],
    note: '视频生成模型，按秒计费，不参与 token 比价。1.0（2026-04）→ 1.1（2026-06-22）改进多参考图一致性与音画同步、新增 4 种画面比例。阿里云百炼（北京）另有 480P 档；fal 为美元价、百炼为人民币价，渠道与币种不同不可直接横比。截至 2026-12-12 品牌已并入 HappyWan 线。',
  },
  {
    id: 'happywan',
    name: 'HappyWan',
    vendor: '阿里巴巴 · ATH 多模态生成实验室 / 百炼',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-12-08',
    params: null,
    activeParams: null,
    openWeights: false,
    maxDurationSec: 45,
    resolutions: ['480P', '720P', '1080P'],
    nativeAudio: true,
    superior: '全球首个单段直出 45 秒；最多 70 组全模态参考（50 图/10 视频/10 音频）；时间戳精准编辑、数十种语言方言',
    docsUrl: SRC.happywanStd,
    note: 'Wan 与 HappyHorse 双线合并后的首款模型，发布前代号 Black Falcon 在 Higgsfield Arena 登顶。标准版视频输入与输出同价，均按秒计费、失败不计费；本表未录入发布期促销价。',
  },
  {
    id: 'happywan-prime',
    name: 'HappyWan Prime',
    vendor: '阿里巴巴 · ATH 多模态生成实验室 / 百炼',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-12-08',
    params: null,
    activeParams: null,
    openWeights: false,
    maxDurationSec: 45,
    resolutions: ['480P', '720P', '1080P'],
    nativeAudio: true,
    superior: 'HappyWan 优速版：能力对齐标准版、任务完成更快；输出价高 50%，但视频输入价仅为输出的 60%',
    docsUrl: SRC.happywanPrime,
    note: '输出与输入分别计价：输出 ¥0.45/0.9/1.8 每秒，视频输入 ¥0.27/0.54/1.08 每秒（480P/720P/1080P）。本表 pricePerSecond 取输出价，输入价见明细说明。均按视频秒数计费，失败不计费。',
  },
]);

// ── 2. 按秒报价 ────────────────────────────────────────────
const rows = [];

// HappyHorse 1.1 百炼人民币价（补齐首版遗漏）
for (const [res, val] of [['480P', 0.45], ['720P', 0.9], ['1080P', 1.2]]) {
  rows.push({
    modelId: 'happyhorse-1-1',
    channelId: 'aliyun-bailian',
    channelName: '阿里云百炼官方（北京·人民币）',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: '标准',
    note: '阿里云百炼华北2（北京）官方原价，不含限时优惠；与 fal 的美元价为不同渠道，不可直接横比。按生成秒数计费，非 token。',
    evidence: {
      sourceUrl: SRC.happyhorseCny,
      fetchedAt: AS_OF,
      quote: '视频生成（480P）0.45 每秒；视频生成（720P）0.9 每秒；视频生成（1080P）1.2 每秒。本文仅展示模型调用原价，不包含限时优惠等活动信息。',
    },
  });
}

// HappyWan 标准版（输入输出同价）
const stdQuote =
  '视频生成（输出分辨率480P）¥0.3每秒；视频生成（输出分辨率720P）¥0.6每秒；视频生成（输出分辨率1080P）¥1.2每秒。输入视频和输出视频均按时长计费，价格由输出视频分辨率决定';
for (const [res, val] of [['480P', 0.3], ['720P', 0.6], ['1080P', 1.2]]) {
  rows.push({
    modelId: 'happywan',
    channelId: 'aliyun-bailian',
    channelName: '千问AI平台 / 阿里云百炼官方',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: '标准',
    note: '标准版视频输入与输出同价；输入视频时长与输出视频时长均按秒计费，失败不计费。45 秒满时长输出成本：480P ¥13.5 / 720P ¥27 / 1080P ¥54。',
    evidence: { sourceUrl: SRC.happywanStd, fetchedAt: AS_OF, quote: stdQuote },
  });
}

// HappyWan Prime（本表 pricePerSecond 取输出价）
const primeQuote =
  '视频生成（输出分辨率480P）0.45 每秒；视频生成（输出分辨率720P）0.9 每秒；视频生成（输出分辨率1080P）1.8 每秒。视频输入（输出分辨率480P）0.27 每秒；视频输入（输出分辨率720P）0.54 每秒；视频输入（输出分辨率1080P）1.08 每秒。';
for (const [res, val] of [['480P', 0.45], ['720P', 0.9], ['1080P', 1.8]]) {
  rows.push({
    modelId: 'happywan-prime',
    channelId: 'aliyun-bailian',
    channelName: '阿里云百炼官方（Prime 优速）',
    currency: 'CNY',
    resolution: res,
    pricePerSecond: val,
    tierLabel: 'Prime 优速·输出价',
    note: '此为输出视频每秒价；视频输入另按 60% 计费（480P ¥0.27 / 720P ¥0.54 / 1080P ¥1.08 每秒）。输入与输出均按秒计，失败不计费。',
    evidence: { sourceUrl: SRC.happywanPrime, fetchedAt: AS_OF, quote: primeQuote },
  });
}

upsertPrices(prices, rows);

// ── 3. 竞技场成绩（独立口径） ──────────────────────────────
const scoreKey = (s) => `${s.modelId}|${s.benchmarkId}`;
const scoreIdx = new Map(scores.map((s, i) => [scoreKey(s), i]));
const incomingScore = {
  modelId: 'happywan',
  benchmarkId: 'higgsfield-arena',
  rank: 1,
  valueLabel: 'Higgsfield Arena 视频榜登顶（发布前代号 Black Falcon）',
  source: 'Higgsfield Arena 视频竞技场（第三方，非 Artificial Analysis）',
  sourceUrl: SRC.happywanArena,
  measuredAt: '2026-12-08',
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

console.log('════════ HappyWan 补录 + HappyHorse 人民币价补齐 ════════');
console.log(`视频模型  ${models.length} 个`);
console.log(`视频价格  ${prices.length} 条`);
console.log(`视频比分  ${scores.length} 条`);
models.forEach((m) => {
  const ps = prices.filter((p) => p.modelId === m.id);
  console.log(`  ${m.name}: ${ps.map((p) => `${p.channelName.split('（')[0]} ${p.resolution} ${p.currency} ${p.pricePerSecond}/秒`).join(' · ')}`);
});
