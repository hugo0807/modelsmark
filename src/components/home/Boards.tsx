/**
 * 两个 Top5 榜 —— 能力指数最高 / 输入价最低。
 *
 * 2026-12-19 起移除「性价比最优」榜：它依赖固定配比混合价，
 * 不同负载下的性价比排序完全不同，用一个配比下结论会误导。
 *
 * 价格榜同时给出输入 / 缓存读 / 输出三列原价 —— 只给一个数字，
 * 用户既看不出这个价怎么来的，也没法按自己的负载重算。
 */

import Link from 'next/link';

import { fmtInt, fmtPrice } from '../../lib/format';
import type { RankRow } from '../../lib/selectors';

export default function Boards({
  intelligence,
  price,
}: {
  intelligence: RankRow[];
  price: RankRow[];
}) {
  return (
    <div className="boards">
      <Board
        title="能力指数最高"
        unit="指数"
        rows={intelligence}
        // 整数，无需小数位
        renderValue={(v) => fmtInt(v)}
      />
      <Board
        title="输入价最低"
        unit="¥ / 百万 tokens"
        rows={price}
        renderValue={(v) => fmtPrice(v)}
        extra
      />
    </div>
  );
}

function Board({
  title,
  unit,
  rows,
  renderValue,
  extra = false,
}: {
  title: string;
  unit: string;
  rows: RankRow[];
  renderValue: (v: number | null) => string;
  /** 是否额外展示输入 / 缓存读 / 输出三列（目前只有价格榜需要） */
  extra?: boolean;
}) {
  return (
    <div className="board">
      <h3>
        {title}
        <span className="board-unit">{unit}</span>
      </h3>
      <table className="data">
        <thead>
          <tr>
            <th className="rank-col" />
            <th>模型</th>
            {/* 输入 / 缓存读 / 输出 三列只在大屏显示，小屏靠下面的价格与上面的单位行 */}
            {extra && (
              <>
                <th className="right hide-sm">缓存读</th>
                <th className="right hide-sm">输出</th>
              </>
            )}
            <th className="right">{extra ? '输入' : unit}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td className="rank">{i + 1}</td>
              <td>
                <Link className="m-link" href={`/models/${r.id}`}>
                  {r.name}
                </Link>
              </td>
              {extra && (
                <>
                  <td className="right num hide-sm m-sub">{fmtPrice(r.cacheRead ?? null)}</td>
                  <td className="right num hide-sm">{fmtPrice(r.output ?? null)}</td>
                </>
              )}
              <td className="right num">
                <b>{renderValue(r.value)}</b>
              </td>
            </tr>
          ))}
          {rows.length === 0 ? (
            <tr>
              <td colSpan={extra ? 5 : 3} className="flat" style={{ padding: '12px 14px' }}>
                暂无可比数据
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
