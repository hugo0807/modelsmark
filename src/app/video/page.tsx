import type { Metadata } from 'next';
import Link from 'next/link';

import { loadVideoDataset } from '../../lib/video-data';
import type { VideoModel, VideoPrice } from '../../lib/types';

export const metadata: Metadata = {
  title: '视频生成模型 — ModelsMark',
  description:
    '视频生成模型按「每秒生成时长」计费，与 token 定价口径不同。HappyWan、HappyHorse、MAGI-2、Seedance 2.0/2.5、Wan3.0/Prime、MiniMax H3 的官方报价与能力对比。',
};

/**
 * 视频生成模型页。
 *
 * 为什么独立成页而不是塞进首页：
 * 视频模型按秒计费，无法折算成 ¥/百万 tokens。若混入首页比价表，
 * 会被当成「每百万 token 单价」参与均价与最低价计算，产生数量级错误。
 * 因此单独展示，并在页首明确口径差异。
 */

const fmtPrice = (p: VideoPrice) => {
  const symbol = p.currency === 'CNY' ? '¥' : '$';
  return `${symbol}${p.pricePerSecond.toFixed(p.pricePerSecond < 1 ? 2 : 1)}`;
};

function modelPrices(model: VideoModel, prices: VideoPrice[]): VideoPrice[] {
  return prices
    .filter((p) => p.modelId === model.id)
    .sort((a, b) => a.pricePerSecond - b.pricePerSecond);
}

export default function VideoPage() {
  const ds = loadVideoDataset();
  const { models, prices, scores } = ds;

  return (
    <>
      <div className="section-title">
        视频生成模型 <span className="sub">按秒计费 · 与 token 价格不同口径</span>
      </div>

      <div className="card card-pad" style={{ marginBottom: 20 }}>
        <div style={{ fontWeight: 600, marginBottom: 8 }}>为什么要单独看</div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.7, margin: 0 }}>
          视频生成模型按「每秒生成时长」收费，不是按 token。它们无法折算成
          「¥ / 百万 tokens」，因此不进入首页的价格对比、性价比矩阵与成本估算器——
          否则会把「元/秒」当成「元/百万 token」，产生数量级错误。本页保留原始计费单位，
          每条价格都附来源与原文证据。AA 视频竞技场榜单与文本智能指数是两套评测，不可横比。
        </p>
      </div>

      <div className="section-title">
        模型对比 <span className="sub">共 {models.length} 个 · 点击厂商文档看官方口径</span>
      </div>
      <div className="card" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '12px 14px' }}>模型</th>
              <th style={{ padding: '12px 14px' }}>厂商</th>
              <th style={{ padding: '12px 14px' }}>参数</th>
              <th style={{ padding: '12px 14px' }}>最长时长</th>
              <th style={{ padding: '12px 14px' }}>分辨率</th>
              <th style={{ padding: '12px 14px' }}>原生音频</th>
              <th style={{ padding: '12px 14px' }}>视频榜</th>
              <th style={{ padding: '12px 14px', textAlign: 'right' }}>最低价</th>
            </tr>
          </thead>
          <tbody>
            {models.map((m) => {
              const mp = modelPrices(m, prices);
              const lowest = mp[0];
              const rank = scores.find((s) => s.modelId === m.id);
              return (
                <tr key={m.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '12px 14px', fontWeight: 600 }}>{m.name}</td>
                  <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                    {m.vendor}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    {m.params ?? '—'}
                    {m.activeParams ? ` / 激活 ${m.activeParams}` : ''}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    {m.maxDurationSec != null ? `${m.maxDurationSec} 秒` : '—'}
                  </td>
                  <td style={{ padding: '12px 14px' }}>{m.resolutions.join(' / ')}</td>
                  <td style={{ padding: '12px 14px' }}>{m.nativeAudio ? '是' : '否'}</td>
                  <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                    {rank ? (
                      <span title={rank.valueLabel}>
                        {rank.rank === 1 ? '🥇 ' : ''}
                        {rank.valueLabel}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 600 }}>
                    {lowest ? `${fmtPrice(lowest)}/秒` : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="section-title">
        按秒报价明细 <span className="sub">每条附渠道与原文证据</span>
      </div>
      {models.map((m) => {
        const mp = modelPrices(m, prices);
        return (
          <div key={m.id} className="card card-pad" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{m.name}</div>
              {m.docsUrl && (
                <a href={m.docsUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13 }}>
                  官方/说明页 →
                </a>
              )}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginTop: 4 }}>
              {m.superior}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14, marginTop: 12 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '8px 10px' }}>渠道</th>
                  <th style={{ padding: '8px 10px' }}>分辨率</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right' }}>每秒价格</th>
                  <th style={{ padding: '8px 10px', textAlign: 'right' }}>30 秒成本</th>
                </tr>
              </thead>
              <tbody>
                {mp.map((p, i) => {
                  const total = p.pricePerSecond * 30;
                  const symbol = p.currency === 'CNY' ? '¥' : '$';
                  return (
                    <tr key={`${p.channelId}-${p.resolution}-${i}`} style={{ borderBottom: '1px dashed var(--border)' }}>
                      <td style={{ padding: '8px 10px' }}>{p.channelName}</td>
                      <td style={{ padding: '8px 10px' }}>{p.resolution}</td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', fontWeight: 600 }}>
                        {fmtPrice(p)} / 秒
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right', color: 'var(--text-secondary)' }}>
                        ≈ {symbol}{total.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            <details style={{ marginTop: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
              <summary style={{ cursor: 'pointer' }}>数据口径与来源说明（{mp.length} 条）</summary>
              <ul style={{ marginTop: 8, paddingLeft: 18, lineHeight: 1.7 }}>
                {mp.map((p, i) => (
                  <li key={i} style={{ marginBottom: 8 }}>
                    <strong>{p.channelName} · {p.resolution}</strong>：{p.note}
                    <br />
                    来源：
                    <a href={p.evidence.sourceUrl} target="_blank" rel="noopener noreferrer">
                      {p.evidence.sourceUrl}
                    </a>
                    <br />
                    原文：「{p.evidence.quote}」（抓取 {p.evidence.fetchedAt.slice(0, 10)}）
                  </li>
                ))}
              </ul>
            </details>
          </div>
        );
      })}

      <div className="footnote">
        <p>
          <strong>不收录说明</strong>
          ：本站主库只收录按 token 计费的文本/多模态大模型。视频生成模型因计费单位不同，
          单列本页，不参与首页任何价格排名与能力矩阵。若厂商后续推出按 token 计价的视频 API，
          将并入主库口径。
        </p>
        <p>
          <strong>返回</strong>：<Link href="/">首页</Link> · <Link href="/about">口径说明</Link>
        </p>
      </div>
    </>
  );
}
