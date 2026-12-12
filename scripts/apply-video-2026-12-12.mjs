/**
 * ModelsMark 视频模型扩展 —— 2026-12-12
 *
 * 背景：HappyHorse 1.1（阿里）与 MAGI-2（Sand.ai）是视频生成模型，
 * 按「元/秒」计费，与本站 token 定价体系口径完全不同。
 * 为不污染 92+ 文本模型的均价、最低价、性价比矩阵与成本计算器，
 * 视频模型走独立数据文件 + 独立页面 /video，绝不进 prices.json / models.json。
 *
 * 【接地不变量】每个数字都能在 sourceUrl 逐字找到。
 *
 * ── 取证来源 ──
 *  HappyHorse 1.1（阿里淘天未来生活实验室，视频生成，2026-06-22）
 *   - ai-studio.video/zh/blog/happy-horse-ai-video-generator
 *       fal API 720P $0.14/秒、1080P $0.18/秒（1.1 版），1.0 为 $0.28/秒；
 *       1.1 发布 2026-06-22；9 种画面比例；原生音频+7 语言口型同步
 *   - inference.sh/apps/alibaba/happyhorse-1-0-t2v
 *       150 亿参数、40 层单流 transformer、8 步去噪、1M 上下文不适用（视频）
 *   - scenemixer.com/guides/happyhorse-ai-video-model（AA 视频竞技场 4 月匿名登顶）
 *  MAGI-2（Sand.ai，视频生成，2026-11-25）
 *   - cnstock.com/commonDetail/833387（480B 参数、30 秒 1080P、¥0.5/秒、AA 榜首、国产芯片适配）
 *   - kw.beijing.gov.cn/.../202611/t20261126_4958494.html（480B、¥0.5/秒、参数 114B→480B、激活 6B→28B）
 *   - wangsu.com/news/content/news/4355（I2V 全球第一、4-30 秒、50ms 级切镜、20 份素材、2 万字符 prompt）
 *
 * 【口径警示 —— 必须写进页面】
 *  1. 视频模型按「每秒生成时长」计费，不是 token，无法折算 ¥/百万 tokens，
 *     因此不进首页比价、性价比矩阵、成本计算器；只在 /video 独立展示。
 *  2. 官网价格与第三方平台（fal / 阿里云百炼）价格不同，本表每条都标注渠道与币种。
 *  3. AA 视频竞技场榜单与文本智能指数（Intelligence Index）是两套评测，不可横比。
 *
 * 用法：node scripts/apply-video-2026-12-12.mjs
 * 幂等：按 id 覆盖，不删除既有记录。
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

const priceKey = (p) => `${p.modelId}|${p.channelId}|${p.resolution ?? ''}`;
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
try { models = read('seeds/video-models.json'); } catch { /* 首次创建 */ }
try { prices = read('video-prices.json'); } catch { /* 首次创建 */ }

// ── 1. 视频模型元数据 ──────────────────────────────────────
upsert(models, 'id', [
  {
    id: 'happyhorse-1-1',
    name: 'HappyHorse 1.1',
    vendor: '阿里巴巴 · 淘天未来生活实验室',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-06-22',
    params: '15B',
    openWeights: false,
    maxDurationSec: 15,
    resolutions: ['720P', '1080P'],
    nativeAudio: true,
    superior: '原生音画同生成、7 语言口型同步；4 月以 1.0 版在 AA 视频竞技场匿名登顶',
    docsUrl: 'https://ai-studio.video/zh/blog/happy-horse-ai-video-generator',
    note: '视频生成模型，按秒计费，不参与 token 比价。1.0（2026-04）→ 1.1（2026-06-22）改进多参考图一致性与音画同步、新增 4 种画面比例、降低 1080p 价格。截至 2026-11-13 HappyHorse 2.0 未发布。',
  },
  {
    id: 'magi-2',
    name: 'MAGI-2',
    vendor: 'Sand.ai',
    origin: 'domestic',
    kind: 'video-generation',
    releasedAt: '2026-11-25',
    params: '480B',
    activeParams: '28B',
    openWeights: false,
    maxDurationSec: 30,
    resolutions: ['1080P'],
    nativeAudio: true,
    superior: 'AA 榜单 I2V（图生视频）全球第一；原生 30 秒 1080P 带音频；50ms 级精准切镜；多模态参考最多 20 份素材',
    docsUrl: 'https://www.cnstock.com/commonDetail/833387',
    note: '视频生成模型，按秒计费，不参与 token 比价。总参 114B→480B、每视频 token 激活 6B→28B、训练数据约 3 倍。Sand.ai 承诺尽快开放权重（截至本快照未开放）。已完成海光、摩尔线程国产芯片适配。',
  },
]);

// ── 2. 视频价格（按秒 / 每分辨率） ─────────────────────────
upsertPrices(prices, [
  // HappyHorse 1.1 @ fal（海外平台，美元/秒）
  {
    modelId: 'happyhorse-1-1',
    channelId: 'fal',
    channelName: 'fal（海外平台）',
    currency: 'USD',
    resolution: '720P',
    pricePerSecond: 0.14,
    tierLabel: '标准',
    note: 'HappyHorse 1.1 在 fal 的 720P 价格为 $0.14/秒；1.0 版同价。按生成秒数计费，非 token。',
    evidence: {
      sourceUrl: 'https://ai-studio.video/zh/blog/happy-horse-ai-video-generator',
      fetchedAt: AS_OF,
      quote: 'fal API 价格(720p) 每秒 $0.14（Happy Horse 1.0 / 1.1 相同）',
    },
  },
  {
    modelId: 'happyhorse-1-1',
    channelId: 'fal',
    channelName: 'fal（海外平台）',
    currency: 'USD',
    resolution: '1080P',
    pricePerSecond: 0.18,
    tierLabel: '标准',
    note: 'HappyHorse 1.1 在 fal 的 1080P 价格降为 $0.18/秒（1.0 版为 $0.28/秒）。按生成秒数计费，非 token。',
    evidence: {
      sourceUrl: 'https://ai-studio.video/zh/blog/happy-horse-ai-video-generator',
      fetchedAt: AS_OF,
      quote: 'fal API 价格(1080p) Happy Horse 1.0 每秒 $0.28 / 1.1 每秒 $0.18',
    },
  },
  // MAGI-2 @ Sand.ai 官方（人民币/秒）
  {
    modelId: 'magi-2',
    channelId: 'sandai',
    channelName: 'Sand.ai 官方',
    currency: 'CNY',
    resolution: '1080P',
    pricePerSecond: 0.5,
    tierLabel: '标准',
    note: 'MAGI-2 官方定价 ¥0.5/秒（1080P），一段 30 秒视频约 15 元。按生成秒数计费，非 token。',
    evidence: {
      sourceUrl: 'https://www.cnstock.com/commonDetail/833387',
      fetchedAt: AS_OF,
      quote: '模型参数量480B同期尺寸最大,支持原生30秒的1080P视频及音频生成,定价为每秒0.5元。按公布定价计算,生成一段30秒的1080P视频仅需15元。',
    },
  },
]);

// ── 3. 视频能力分（AA 视频竞技场，独立口径，不与文本指数混） ──
let scores = [];
try { scores = read('seeds/video-scores.json'); } catch { /* 首次创建 */ }
const scoreKey = (s) => `${s.modelId}|${s.benchmarkId}`;
function upsertVideoScores(list, rows) {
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
upsertVideoScores(scores, [
  {
    modelId: 'happyhorse-1-1',
    benchmarkId: 'aa-video-arena',
    rank: 1,
    valueLabel: 'T2V/I2V 匿名登顶（2026-04，1.0 版）',
    source: 'Artificial Analysis Video Arena（视频榜，与文本智能指数不同口径）',
    sourceUrl: 'https://scenemixer.com/guides/happyhorse-ai-video-model',
    measuredAt: '2026-04-10',
  },
  {
    modelId: 'magi-2',
    benchmarkId: 'aa-video-arena',
    rank: 1,
    valueLabel: 'I2V（图生视频）全球第一（2026-11）',
    source: 'Artificial Analysis 视频生成榜 I2V 维度（与文本智能指数不同口径）',
    sourceUrl: 'https://www.wangsu.com/news/content/news/4355',
    measuredAt: '2026-11-25',
  },
]);

write('seeds/video-models.json', models);
write('video-prices.json', prices);
write('seeds/video-scores.json', scores);

console.log('════════ 视频模型扩展数据写入完成 ════════');
console.log(`视频模型  ${models.length} 个`);
console.log(`视频价格  ${prices.length} 条`);
console.log(`视频比分  ${scores.length} 条`);
models.forEach((m) => {
  const ps = prices.filter((p) => p.modelId === m.id);
  console.log(`  ${m.name}: ${ps.map((p) => `${p.resolution} ${p.currency} ${p.pricePerSecond}/秒`).join(' · ')}`);
});
