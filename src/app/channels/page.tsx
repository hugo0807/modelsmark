import type { Metadata } from 'next';

import { loadDataset } from '../../lib/data';
import { CHANNEL_TYPE_LABEL, type ChannelType } from '../../lib/types';
import { fmtInt } from '../../lib/format';
import { buildChannelRanks, channelBoards, type ChannelRank } from '../../lib/selectors';

export const metadata: Metadata = {
  title: '渠道对比 — ModelsMark',
  description:
    '按渠道看：覆盖了多少模型、各家上架哪些模型。回答「在哪家买」，具体价格到模型详情页逐渠道比对。',
};

/**
 * 渠道页只回答一个问题：**在哪家买**。
 *
 * 模型页已经把「同一模型在各家多少钱」说清楚了，
 * 但采购还常问「这家渠道覆盖够不够」——
 * 以「上架且有价的模型数」作为可比的覆盖指标。
 * 2026-12-19 起移除均价 / 溢价：不同负载下各家贵贱会反转，单一均价无法可靠比较。
 */

function Board({
  title,
  unit,
  rows,
  render,
}: {
  title: string;
  unit: string;
  rows: ChannelRank[];
  render: (r: ChannelRank) => string;
}) {
  return (
    <div className="board">
      <h3>
        {title}
        <span className="board-unit">{unit}</span>
      </h3>
      <table className="data">
        {/* 榜也要有表头 —— 没有 thead 时读屏软件读不出这两列是什么，校验脚本也会报列数不一致 */}
        <thead>
          <tr>
            <th className="rank-col" />
            <th>渠道</th>
            <th className="right">{unit}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td className="rank">{i + 1}</td>
              <td>{r.name}</td>
              <td className="right num">
                <b>{render(r)}</b>
              </td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={3} className="flat" style={{ padding: '12px 14px' }}>
                暂无可比数据
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

export default function ChannelsPage() {
  const ds = loadDataset();
  const ranks = buildChannelRanks(ds);
  const { byCoverage } = channelBoards(ranks);

  const byType = new Map<ChannelType, ChannelRank[]>();
  for (const r of ranks) {
    const list = byType.get(r.type) ?? [];
    list.push(r);
    byType.set(r.type, list);
  }

  return (
    <>
      <h1 className="sr-only">渠道对比</h1>

      <div className="trustbar">
        <span>
          <b>{fmtInt(ranks.length)}</b>家在售渠道
        </span>
        <span>
          <b>{fmtInt(ds.prices.length)}</b>条官网报价
        </span>
        <span className="stamp">快照 {ds.updatedAt} · 每周一 06:00 更新</span>
      </div>

      <div className="section-title">
        覆盖最广 <span className="sub">上架且有价的模型数 · 前 5 家</span>
      </div>
      <div className="boards">
        <Board
          title="覆盖最广"
          unit="上架模型数"
          rows={byCoverage}
          render={(r) => `${fmtInt(r.coverage)} 个`}
        />
      </div>

      <div className="section-title">
        全部渠道 <span className="sub">按覆盖模型数排序 · 具体价格请到各模型详情页比对</span>
      </div>
      {(['official', 'cloud', 'carrier', 'third'] as ChannelType[]).map((t) => {
        const list = byType.get(t) ?? [];
        if (!list.length) return null;
        return (
          <div className="card" key={t} style={{ marginBottom: 12 }}>
            <table className="data">
              <thead>
                <tr>
                  <th style={{ width: 200 }}>{CHANNEL_TYPE_LABEL[t]}</th>
                  <th className="right">覆盖模型</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.name}</td>
                    <td className="right num">{fmtInt(r.coverage)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}

      <div className="footnote">
        <p>
          <strong>怎么读覆盖</strong>：覆盖数是该渠道上架且有公开报价的模型数，反映「能在这家买到多少模型」。
          本站不再提供「平均价 / 平均溢价」——不同负载下各家贵贱会反转，
          单一均价没有可靠结论。具体模型请到它的详情页逐渠道比对输入 / 缓存读 / 输出三项原价。
        </p>
      </div>
    </>
  );
}
