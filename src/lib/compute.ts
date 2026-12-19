import type {
  Channel,
  IntelligenceScore,
  Model,
  ModelAggregate,
  NormalizedPrice,
  PriceRecord,
  Score,
} from './types';
import { CHANNEL_TYPE_ORDER } from './types';

/**
 * 价格归一化与聚合。
 *
 * 2026-12-19 起移除「3:1 混合价」：把输入/输出按固定配比压成一个标量，
 * 既忽略缓存读价（头部模型缓存折扣达 20–120 倍），配比本身也无客观标准。
 * 站内不再派生任何单一综合价，只保留厂商公布的三项原始单价
 * （输入 / 缓存读 / 输出）。需要按自己的负载算总成本，请用成本估算页——
 * 那里允许自选输入输出配比与缓存命中率，口径是显式的。
 */

/**
 * 是否为「标准档」报价。
 *
 * 同一渠道同一模型常有忙时/闲时、批量、低优、经济版等多档报价。
 * 若把这些特殊档与标准档混在一起展示「最低价」，会被批量/低优价严重拉低，
 * 产生「云厂商比官方便宜 70%」这类误导结论。
 *
 * 判定口径：
 * - 高峰时段视为刊例价本身，属于标准档
 * - 其余条件档位（闲时/批量/长上下文/加速）都不算
 */
const DISCOUNT_TIER =
  /(闲时|空闲|低峰|夜间|批量|低优|经济版|五折|折扣|兜底|秒杀|活动价|offpeak|batch)/i;

/**
 * 溢价档 —— 与折扣档相反，是「加钱才给」的那一档。
 *
 * 典型两类：
 * · 长上下文上档：「>512K」比「≤512K」贵一倍多
 * · 加速档：「优先」（Priority）比「标准」贵 50%
 */
const PREMIUM_TIER = /(优先|priority|加速|高优|turbo|极速)/i;

export function isStandardTier(p: {
  tier: { kind: string };
  tierLabel?: string | null;
}): boolean {
  const kind = p.tier?.kind;
  // 免费模型（官网标价 0）单独标注，不参与最低价选取 ——
  // 免费不等于高性价比，这类模型通常还有调用限流。
  if (p.tierLabel && /免费/.test(p.tierLabel)) return false;
  // 高峰时段即刊例价本身，算标准档；其余条件档位（闲时/批量/长上下文）都不算
  if (kind === 'peak') return true;
  if (kind !== 'none') return false;
  const label = p.tierLabel ?? '';
  if (label && DISCOUNT_TIER.test(label)) return false;
  // 加速档 / 优先档是溢价档，不是刊例价
  if (label && PREMIUM_TIER.test(label)) return false;
  // 「>256K」这类上档是溢价档，不参与标准档
  if (label.includes('>')) return false;
  /*
   * 「32K-256K」「256K-1M」这类区间档是按上下文长度加价的溢价档，
   * 刊例价是其中最左边的那个区间（通常写成 ≤32K / ≤128K）。
   */
  if (/\d+\s*[KM]\s*[-–~至]\s*\d+\s*[KM]/i.test(label)) return false;
  return true;
}

/** 汇率换算：人民币价格原样返回，美元价格按给定汇率折算 */
export function toCny(
  amount: number | null | undefined,
  currency: 'CNY' | 'USD',
  usdCny: number
): number | null {
  if (amount == null || amount === undefined || Number.isNaN(amount)) return null;
  return currency === 'USD' ? round2(amount * usdCny) : round2(amount);
}

/**
 * 套餐折算单价（每百万 token，人民币）
 * 额度 ÷ 价格 = 每百万 token 单价
 * 这是「套餐总价 ÷ 套餐额度」的直算，不是输入输出配比混合，予以保留。
 * 仅 token 口径可算；积分制/次数制返回 null
 */
export function packageBlended(
  packageQuota: number | null | undefined,
  packagePriceCny: number | null | undefined
): number | null {
  if (!packageQuota || !packagePriceCny) return null;
  return round4((packagePriceCny / packageQuota) * 1_000_000);
}

/** 套餐折算单价（每次调用，人民币）—— 仅 calls 口径可算 */
export function packagePerCall(
  packageCalls: number | null | undefined,
  packagePriceCny: number | null | undefined
): number | null {
  if (!packageCalls || !packagePriceCny) return null;
  return round4(packagePriceCny / packageCalls);
}

/**
 * 缓存折扣率：缓存读取价相对标准输入价的折扣
 * 0.9 表示缓存读取比标准输入便宜 90%
 */
export function cacheDiscount(
  price: Pick<NormalizedPrice, 'inputCny' | 'cacheReadCny'>
): number | null {
  if (!price.inputCny || price.cacheReadCny === null) return null;
  if (price.inputCny <= 0) return null;
  const d = 1 - price.cacheReadCny / price.inputCny;
  if (d < 0.01) return null;
  return round2(d);
}

export function formatDiscount(d: number | null | undefined): string {
  if (d === null || d === undefined) return '—';
  const pct = d * 100;
  if (pct >= 99.5) return '>99%';
  return `${pct.toFixed(pct >= 10 ? 0 : 1)}%`;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

/** 归一化单条价格记录：只换算币种，不派生任何综合价 */
export function normalizePrice(record: PriceRecord, usdCny: number): NormalizedPrice {
  const inputCny = toCny(record.input, record.currency, usdCny);
  const cacheReadCny = toCny(record.cacheRead, record.currency, usdCny);
  const cacheWriteCny = toCny(record.cacheWrite, record.currency, usdCny);
  const outputCny = toCny(record.output, record.currency, usdCny);

  return {
    modelId: record.modelId,
    channelId: record.channelId,
    billingMode: record.billingMode,
    currency: record.currency,
    inputNative: record.input,
    cacheReadNative: record.cacheRead,
    cacheWriteNative: record.cacheWrite,
    outputNative: record.output,
    inputCny,
    cacheReadCny,
    cacheWriteCny,
    outputCny,
    tier: record.tier,
    tierLabel: record.tierLabel,
    evidence: record.evidence,
    promotional: record.promotional,
    promoNote: record.promoNote,
    note: record.note,
    packageQuota: record.packageQuota,
    packageQuotaUnit: record.packageQuotaUnit,
    packagePeriod: record.packagePeriod,
    packagePriceCny: toCny(record.packagePrice, record.currency, usdCny),
    packageTierName: record.packageTierName,
    packageMerged: record.packageMerged,
    packageManualActivation: record.packageManualActivation,
    packageCalls: record.packageCalls,
    packageIncludes: record.packageIncludes,
    packageBlendedCny:
      record.billingMode === 'package'
        ? packageBlended(record.packageQuota, toCny(record.packagePrice, record.currency, usdCny))
        : undefined,
    packagePerCallCny:
      record.billingMode === 'package'
        ? packagePerCall(record.packageCalls, toCny(record.packagePrice, record.currency, usdCny))
        : undefined,
  };
}

/** 批量归一化：逐条换算，不再需要任何「官方基准价」中间步骤 */
export function normalizeAll(records: PriceRecord[], usdCny: number): NormalizedPrice[] {
  return records.map((r) => normalizePrice(r, usdCny));
}

/**
 * 按模型聚合 —— 「模型是主键，渠道是维度」的直接落点。
 * 报价按输入价升序排列（输入价是厂商公布的原价，不是派生指标）。
 */
export function aggregateByModel(
  models: Model[],
  prices: NormalizedPrice[],
  channels: Channel[],
  intelligence: IntelligenceScore[],
  scores: Score[]
): ModelAggregate[] {
  const intelMap = new Map(intelligence.map((i) => [i.modelId, i]));

  return models
    .map((model) => {
      const modelPrices = prices.filter((p) => p.modelId === model.id);
      const paygPrices = modelPrices
        .filter((p) => p.billingMode === 'payg')
        .sort((a, b) => (a.inputCny ?? Infinity) - (b.inputCny ?? Infinity));
      const packagePrices = modelPrices
        .filter((p) => p.billingMode === 'package')
        .sort((a, b) => (a.packagePriceCny ?? Infinity) - (b.packagePriceCny ?? Infinity));

      return {
        model,
        paygPrices,
        packagePrices,
        intelligence: intelMap.get(model.id) ?? null,
        scores: scores.filter((s) => s.modelId === model.id),
      };
    })
    .filter((agg) => agg.paygPrices.length > 0 || agg.packagePrices.length > 0);
}

/**
 * 按渠道类型分组（模型详情页报价表的 4 类分隔带）
 */
export function groupByChannelType(
  prices: NormalizedPrice[],
  channels: Channel[]
): Array<{ type: (typeof CHANNEL_TYPE_ORDER)[number]; rows: NormalizedPrice[] }> {
  const channelMap = new Map(channels.map((c) => [c.id, c]));
  return CHANNEL_TYPE_ORDER.map((type) => ({
    type,
    rows: prices.filter((p) => channelMap.get(p.channelId)?.type === type),
  })).filter((g) => g.rows.length > 0);
}
