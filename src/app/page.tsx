import Link from 'next/link';

import { loadDataset } from '../lib/data';
import { CHANNEL_TYPE_LABEL } from '../lib/types';
import { fmtInt } from '../lib/format';
import DataTable, { type ColumnDef, type FilterDef } from '../components/common/DataTable';
import Glossary from '../components/common/Glossary';
import TrustBar from '../components/home/TrustBar';
import VerdictCards from '../components/home/VerdictCards';
import Boards from '../components/home/Boards';
import {
  buildModelRows,
  buildVerdicts,
  toTableRows,
  topByIntelligence,
  topByPrice,
  type ModelRow,
} from '../lib/selectors';

/*
 * 首页只回答一件事：**选哪个模型**。
 *
 * 2026-12-19 起移除「3:1 混合价」及其派生内容（公式条、性价比矩阵、
 * 性价比榜、性价比结论卡）。价格以厂商公布的输入 / 缓存读 / 输出三项原价
 * 直接呈现；综合成本请用成本估算页按自己的配比与缓存命中率计算。
 * 顺序：数据可信度 → 结论两卡 → 两个 Top5 → 全量表。
 */

const COLUMNS: ColumnDef[] = [
  { key: 'name', label: '模型', sortable: true },
  { key: 'releasedAt', label: '发布', sortable: true, hideSm: true },
  { key: 'input', label: '输入', type: 'price', align: 'right', sortable: true },
  {
    key: 'cacheRead',
    label: '缓存读',
    type: 'price',
    align: 'right',
    sortable: true,
    hideSm: true,
  },
  { key: 'output', label: '输出', type: 'price', align: 'right', sortable: true },
  { key: 'index', label: '能力指数', type: 'int', align: 'right', sortable: true },
  { key: 'channels', label: '渠道数', type: 'int', align: 'right', sortable: true },
];

const FILTERS: FilterDef[] = [
  { key: 'all', label: '全部' },
  { key: 'domestic', label: '国产' },
  { key: 'overseas', label: '海外' },
  { key: 'intel', label: '有能力指数' },
];

export default function HomePage() {
  const ds = loadDataset();
  const rows = buildModelRows(ds);

  /*
   * 默认排序：按官方公布时间从新到旧。
   * 未收录发布时间的模型排在已收录的之后（不猜日期、不编造），组内沿用
   * 「有能力指数的在前，其次按输入价升序」，保证同一时段内仍有可读顺序。
   */
  const ordered: ModelRow[] = [...rows].sort((a, b) => {
    const ad = a.releasedAt ?? '';
    const bd = b.releasedAt ?? '';
    if (ad !== bd) {
      if (!ad) return 1;
      if (!bd) return -1;
      return bd.localeCompare(ad);
    }
    const ai = a.index != null ? 0 : 1;
    const bi = b.index != null ? 0 : 1;
    if (ai !== bi) return ai - bi;
    return (a.input ?? Infinity) - (b.input ?? Infinity);
  });

  const verdicts = buildVerdicts(rows);

  /*
   * 只统计「真正采到报价」的渠道：
   * 渠道表里还有已收录但本期没抓到价的渠道，把它们算进来会虚报覆盖度。
   */
  const pricedChannels = new Set(ds.prices.map((p) => p.channelId));
  const typeCount = (t: string) =>
    ds.channels.filter((c) => c.type === t && pricedChannels.has(c.id)).length;

  return (
    <>
      <TrustBar
        models={ds.models.length}
        channels={pricedChannels.size}
        prices={ds.prices.length}
        updatedAt={ds.updatedAt}
      />

      <div className="section-title">
        先看结论 <span className="sub">按能力指数、输入价各取一个最优</span>
      </div>
      <VerdictCards verdicts={verdicts} />

      <div className="section-title">
        两个榜 <span className="sub">每个只看前 5 名 · 单位均为 ¥ / 百万 tokens</span>
      </div>
      <Boards intelligence={topByIntelligence(rows)} price={topByPrice(rows)} />

      <div className="section-title">
        全部模型{' '}
        <span className="sub">
          默认按发布时间从新到旧 · 价格取该模型最低输入价渠道的三项原价 · 可搜索、筛选、排序
        </span>
      </div>
      <DataTable
        rows={toTableRows(ordered)}
        columns={COLUMNS}
        filters={FILTERS}
        limit={12}
        searchPlaceholder="搜索模型或厂商"
        linkPattern="/models/{id}"
      />

      <div className="footnote">
        <p>
          <strong>口径在哪</strong>
          ：每个数字的算法、覆盖范围与不适用场景都在
          <Link href="/about">口径说明页</Link>
          ，这里只放要点：输入
          <Glossary term="input" />
          、缓存读
          <Glossary term="cacheRead" />
          、输出
          <Glossary term="output" />
          、能力指数
          <Glossary term="intelligence" />
          。
        </p>
        <p>
          <strong>四种渠道类型</strong>
          ：{Object.entries(CHANNEL_TYPE_LABEL)
            .map(([k, v]) => `${v}(${typeCount(k)})`)
            .join(' · ')}
          。模型详情页按此顺序分组展示，每个渠道价都附官网来源链接。
        </p>
        <p>
          <strong>价格口径</strong>
          ：站内只展示厂商公布的输入 / 缓存读 / 输出三项原价，统一为「¥ / 百万 tokens」，
          不合成任何单一综合价——固定配比会忽略缓存读价，无法适配不同负载。
          海外模型按央行中间价折算人民币（1 美元 = {ds.usdCny.toFixed(3)} 元）。
          全站共 {fmtInt(ds.prices.length)} 条报价，全部带来源取得时间与原文证据锚点。
          要按你自己的用量算总成本，请用<Link href="/calculator">成本估算页</Link>（可选输入配比与缓存命中率）。
        </p>
      </div>
    </>
  );
}
