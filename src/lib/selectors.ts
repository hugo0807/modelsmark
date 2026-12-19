/**
 * 派生层 —— 排名、结论、渠道榜、成本估算。
 *
 * 全部是纯函数：输入 Dataset，输出可直接渲染的精简结构。
 *
 * 2026-12-19 起移除「3:1 混合价」及其派生指标（性价比 ¥/分、溢价率）：
 * 固定配比忽略缓存读价、无客观标准。价格类榜单改为直接按厂商公布的
 * 输入单价排名，并同时展示缓存读 / 输出三项原价；综合成本交给成本估算页
 * 按用户自己的配比与缓存命中率计算。
 */

import type { Channel, Dataset, ModelAggregate, NormalizedPrice } from './types';
import type { TableRow } from '../components/common/DataTable';
import { isStandardTier, round2 } from './compute';

// ───────────────────────────────────────────
// 首页主表行 —— 传给客户端 DataTable 的精简结构
// ───────────────────────────────────────────

export interface ModelRow {
  id: string;
  name: string;
  vendor: string;
  origin: 'domestic' | 'overseas';
  /** 官方公布时间（ISO 日期），未知为 null */
  releasedAt: string | null;
  /** 该模型最低输入价渠道的三项原价（标准档） */
  input: number | null;
  cacheRead: number | null;
  output: number | null;
  /** 能力指数，未收录为 null */
  index: number | null;
  /** 有报价的渠道数 */
  channels: number;
  /** 筛选标签 */
  tags: string[];
}

/**
 * 把聚合结果摊成表格行。
 *
 * 价格取「该模型最低输入价渠道」的三项原价 —— 与模型详情页口径一致，
 * 用户在首页看到的 ¥1.10 点进去能找到对应渠道，不会两个页面对不上。
 */
export function buildModelRows(ds: Dataset): ModelRow[] {
  return ds.aggregates.map((a) => {
    const lowest = lowestStandardRow(a);
    const index = a.intelligence?.index ?? null;
    return {
      id: a.model.id,
      name: a.model.name,
      vendor: a.model.vendor,
      origin: a.model.origin,
      releasedAt: a.model.releasedAt ?? null,
      input: lowest?.inputCny ?? null,
      cacheRead: lowest?.cacheReadCny ?? null,
      output: lowest?.outputCny ?? null,
      index,
      channels: countChannels(a.paygPrices),
      tags: [a.model.origin, index != null ? 'intel' : 'no-intel'].filter(Boolean),
    };
  });
}

/** 取该模型输入价最低的那条标准档记录 */
function lowestStandardRow(a: ModelAggregate): NormalizedPrice | null {
  const rows = a.paygPrices.filter((p) => p.inputCny != null && isStandardTier(p));
  const pool = rows.length ? rows : a.paygPrices.filter((p) => p.inputCny != null);
  return pool[0] ?? null;
}

function countChannels(prices: NormalizedPrice[]): number {
  return new Set(prices.map((p) => p.channelId)).size;
}

/**
 * 转成 DataTable 的行格式。
 * ModelRow 是 interface（无隐式索引签名），而 DataTable 按 key 动态取值，
 * 显式映射一次，明确「表格只需要这几个字段」，不把内部聚合对象漏到客户端。
 */
export function toTableRows(rows: ModelRow[]): TableRow[] {
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    vendor: r.vendor,
    tags: r.tags,
    releasedAt: r.releasedAt,
    input: r.input,
    cacheRead: r.cacheRead,
    output: r.output,
    index: r.index,
    channels: r.channels,
  }));
}

// ───────────────────────────────────────────
// 两个 Top5 榜
// ───────────────────────────────────────────

export interface RankRow {
  id: string;
  name: string;
  vendor: string;
  /** 主数值（指数 / 输入价） */
  value: number | null;
  /** 价格榜的补充三列 */
  input?: number | null;
  cacheRead?: number | null;
  output?: number | null;
}

/** 能力指数最高 Top N */
export function topByIntelligence(rows: ModelRow[], n = 5): RankRow[] {
  return rows
    .filter((r) => r.index != null)
    .sort((a, b) => (b.index ?? 0) - (a.index ?? 0))
    .slice(0, n)
    .map((r) => ({ id: r.id, name: r.name, vendor: r.vendor, value: r.index }));
}

/**
 * 输入价最低 Top N —— 按厂商公布的输入单价升序。
 * 同时带出缓存读 / 输出三列：只给一个数字，用户既看不出价怎么来的，
 * 也没法按自己的负载重算。这里不再做任何配比混合。
 */
export function topByPrice(rows: ModelRow[], n = 5): RankRow[] {
  return rows
    .filter((r) => r.input != null)
    .sort((a, b) => (a.input ?? Infinity) - (b.input ?? Infinity))
    .slice(0, n)
    .map((r) => ({
      id: r.id,
      name: r.name,
      vendor: r.vendor,
      value: r.input,
      input: r.input,
      cacheRead: r.cacheRead,
      output: r.output,
    }));
}

// ───────────────────────────────────────────
// 首页结论卡
// ───────────────────────────────────────────

export interface Verdict {
  key: 'intelligence' | 'price';
  title: string;
  modelId: string;
  modelName: string;
  vendor: string;
  /** 卡片主数值的展示文本，如「71」「¥0.30」 */
  metric: string;
  metricUnit: string;
  /** 一句话理由 */
  reason: string;
}

/**
 * 结论卡：能力最强 / 输入价最低。
 *
 * 「性价比最优」依赖固定配比混合价，已随混合价一并移除 —— 不同负载的
 * 性价比排序完全不同，用一个配比下结论会误导。需要按自己的用量算，
 * 请用成本估算页。
 */
export function buildVerdicts(rows: ModelRow[]): Verdict[] {
  const out: Verdict[] = [];
  const byIntel = topByIntelligence(rows, 1)[0];
  if (byIntel) {
    out.push({
      key: 'intelligence',
      title: '能力指数最高',
      modelId: byIntel.id,
      modelName: byIntel.name,
      vendor: byIntel.vendor,
      metric: String(byIntel.value),
      metricUnit: 'AA 智能指数',
      reason: `${byIntel.vendor}出品，综合能力指数 ${byIntel.value} 分，是本站收录模型里的最高分。`,
    });
  }
  const byPrice = topByPrice(rows, 1)[0];
  if (byPrice) {
    out.push({
      key: 'price',
      title: '输入价最低',
      modelId: byPrice.id,
      modelName: byPrice.name,
      vendor: byPrice.vendor,
      metric: `¥${byPrice.value?.toFixed(2)}`,
      metricUnit: '输入价 / 百万 tokens',
      reason: `输入 ¥${byPrice.input?.toFixed(2) ?? '—'}、缓存读 ¥${byPrice.cacheRead?.toFixed(2) ?? '—'}、输出 ¥${byPrice.output?.toFixed(2) ?? '—'}，三项均为厂商刊例原价。综合成本请按自己的配比到成本估算页计算。`,
    });
  }
  return out;
}

// ───────────────────────────────────────────
// 渠道榜 —— 换视角比「在哪家买」
// ───────────────────────────────────────────

export interface ChannelRank {
  id: string;
  name: string;
  type: Channel['type'];
  /** 上架且有价的模型数 */
  coverage: number;
}

/**
 * 渠道维度聚合：以「覆盖模型数」为唯一可比指标。
 * 均价 / 溢价原依赖 3:1 混合价，已移除 —— 不同负载下各家贵贱会反转，
 * 单一均价无法给出可靠结论。
 */
export function buildChannelRanks(ds: Dataset): ChannelRank[] {
  const acc = new Map<string, Set<string>>();
  for (const p of ds.prices) {
    if (p.billingMode !== 'payg') continue;
    if (p.inputCny == null) continue;
    const set = acc.get(p.channelId) ?? new Set<string>();
    set.add(p.modelId);
    acc.set(p.channelId, set);
  }

  return ds.channels
    .filter((c) => acc.has(c.id))
    .map((c) => ({ id: c.id, name: c.name, type: c.type, coverage: acc.get(c.id)!.size }))
    .sort((a, b) => b.coverage - a.coverage);
}

/** 覆盖最广 Top N */
export function channelBoards(ranks: ChannelRank[], n = 5) {
  return { byCoverage: [...ranks].sort((a, b) => b.coverage - a.coverage).slice(0, n) };
}

// ───────────────────────────────────────────
// 成本估算
// ───────────────────────────────────────────

export interface CostEstimate {
  id: string;
  name: string;
  vendor: string;
  /** 按输入价 × 月用量算的月成本（元）—— 仅作输入侧量级参考 */
  monthly: number | null;
  yearly: number | null;
  index: number | null;
}

/**
 * 输入价口径的粗略月成本（元）。
 * 这不是综合成本 —— 不含输出与缓存，只给输入侧的量级参考。
 * 精确估算请用 estimateUsage（可选配比与缓存命中率）。
 */
export function estimateMonthlyCost(rows: ModelRow[], tokensPerMonthMillion: number): CostEstimate[] {
  if (!Number.isFinite(tokensPerMonthMillion) || tokensPerMonthMillion <= 0) return [];
  return rows
    .filter((r) => r.input != null)
    .map((r) => ({
      id: r.id,
      name: r.name,
      vendor: r.vendor,
      monthly: round2(r.input! * tokensPerMonthMillion),
      yearly: round2(r.input! * tokensPerMonthMillion * 12),
      index: r.index,
    }))
    .sort((a, b) => (a.monthly ?? Infinity) - (b.monthly ?? Infinity));
}

/** 单模型成本：给定输入/输出占比，按实际用量而不是固定配比估算 */
export function estimateByUsage(
  inputCny: number | null,
  outputCny: number | null,
  inputMillion: number,
  outputMillion: number
): number | null {
  if (inputCny == null || outputCny == null) return null;
  return round2(inputCny * inputMillion + outputCny * outputMillion);
}

// ───────────────────────────────────────────
// 用量成本估算 —— 成本计算器（综合成本的唯一正确口径）
// ───────────────────────────────────────────

export interface UsageParams {
  /** 月总用量（百万 tokens），输入 + 输出合计 */
  totalMillion: number;
  /** 输入占总用量的比例，0–1（3:1 负载 = 0.75） */
  inputShare: number;
  /** 缓存命中率，0–1 */
  cacheHit: number;
}

export interface UsageEstimate {
  id: string;
  name: string;
  vendor: string;
  origin: ModelRow['origin'];
  index: number | null;
  /** 月成本（元） */
  monthly: number;
  /** 年成本（元） */
  yearly: number;
  /** 月成本拆分，用于解释这个数是怎么来的 */
  parts: { input: number; cache: number; output: number };
  /** 折算后的实际单价 ¥ / 百万 tokens（含缓存命中后的等效价） */
  effective: number;
  /** 缓存价缺失、按输入价保守计的标记 */
  cacheAssumed: boolean;
}

/**
 * 按用户自己的用量结构估算月成本 —— 这是站内唯一的综合成本口径。
 *
 * 月成本 = 输入用量 ×（1 − 命中率）× 输入价
 *        ＋ 输入用量 × 命中率 × 缓存读价
 *        ＋ 输出用量 × 输出价
 *
 * 缓存读价缺失时按输入价计（保守偏高），并标记出来，不假装这家渠道没有缓存。
 */
export function estimateUsage(rows: ModelRow[], p: UsageParams): UsageEstimate[] {
  const total = Number.isFinite(p.totalMillion) ? p.totalMillion : 0;
  const share = Math.min(Math.max(p.inputShare, 0), 1);
  const hit = Math.min(Math.max(p.cacheHit, 0), 1);
  if (total <= 0) return [];

  const inM = total * share;
  const outM = total * (1 - share);

  return rows
    .map((r) => {
      const unitIn = r.input;
      const unitOut = r.output;
      if (unitIn == null || unitOut == null) return null;
      // 缓存读价缺失时按输入价计 —— 保守，不会低估成本
      const cacheAssumed = r.cacheRead == null;
      const unitCache = r.cacheRead ?? unitIn;
      const inputCost = inM * (1 - hit) * unitIn;
      const cacheCost = inM * hit * unitCache;
      const outputCost = outM * unitOut;
      const monthly = inputCost + cacheCost + outputCost;
      return {
        id: r.id,
        name: r.name,
        vendor: r.vendor,
        origin: r.origin,
        index: r.index,
        monthly: round2(monthly),
        yearly: round2(monthly * 12),
        parts: {
          input: round2(inputCost),
          cache: round2(cacheCost),
          output: round2(outputCost),
        },
        effective: round2(monthly / total),
        cacheAssumed,
      };
    })
    .filter((x): x is UsageEstimate => x != null)
    .sort((a, b) => a.monthly - b.monthly);
}
