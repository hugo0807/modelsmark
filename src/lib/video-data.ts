import fs from 'node:fs';
import path from 'node:path';
import type { VideoDataset, VideoModel, VideoPrice, VideoScore } from './types';

/**
 * 视频生成模型数据加载（独立域）。
 *
 * 视频模型按「元/秒」计费，与 token 定价体系口径不同，
 * 因此独立成文件、独立加载，绝不混入 loadDataset() 的 token 聚合管线。
 *
 * 目录约定：
 *   data/seeds/video-models.json   视频模型元数据
 *   data/video-prices.json         按秒价格（每条带 evidence）
 *   data/seeds/video-scores.json   AA 视频竞技场名次（独立口径）
 */

const DATA_DIR = path.join(process.cwd(), 'data');

function readJson<T>(file: string, fallback: T): T {
  const full = path.join(DATA_DIR, file);
  try {
    if (!fs.existsSync(full)) return fallback;
    return JSON.parse(fs.readFileSync(full, 'utf8')) as T;
  } catch (err) {
    console.warn(`[video-data] 读取 ${file} 失败，使用空值:`, err);
    return fallback;
  }
}

let cached: VideoDataset | null = null;

export function loadVideoDataset(): VideoDataset {
  if (cached) return cached;
  cached = {
    models: readJson<VideoModel[]>('seeds/video-models.json', []),
    prices: readJson<VideoPrice[]>('video-prices.json', []),
    scores: readJson<VideoScore[]>('seeds/video-scores.json', []),
  };
  return cached;
}

/** 视频模型详情：模型 + 其价格与榜单名次 */
export function getVideoDetail(id: string) {
  const ds = loadVideoDataset();
  const model = ds.models.find((m) => m.id === id);
  if (!model) return null;
  return {
    model,
    prices: ds.prices.filter((p) => p.modelId === id),
    scores: ds.scores.filter((s) => s.modelId === id),
  };
}

export function getAllVideoIds(): string[] {
  return loadVideoDataset().models.map((m) => m.id);
}
