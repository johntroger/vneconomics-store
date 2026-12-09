import { useEffect, useState } from 'react';
import { Resource } from '../types';

/**
 * Tải nội dung bài của một công cụ theo yêu cầu.
 * Nội dung được tách khỏi chỉ mục lúc build (scripts/lib/vite-resource-split.mjs)
 * để trang /tai-nguyen không phải tải ~2 MB HTML của toàn bộ 1.000+ bài.
 * Thuộc mảng /tai-nguyen (Claude Code phụ trách).
 */
export type ContentStatus = 'loading' | 'ready' | 'error';

const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

function contentUrl(r: Resource): string {
  return `/data/content/${encodeURIComponent(r.slug)}.${r.contentHash}.json`;
}

export function loadResourceContent(r: Resource): Promise<string> {
  if (r.content) return Promise.resolve(r.content);
  const key = `${r.slug}:${r.contentHash}`;
  const hit = cache.get(key);
  if (hit !== undefined) return Promise.resolve(hit);
  let p = inflight.get(key);
  if (!p) {
    p = fetch(contentUrl(r))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ content: string }>;
      })
      .then((data) => {
        cache.set(key, data.content || '');
        return data.content || '';
      })
      .finally(() => inflight.delete(key));
    inflight.set(key, p);
  }
  return p;
}

export function useResourceContent(resource: Resource | null | undefined): { html: string; status: ContentStatus } {
  const key = resource ? `${resource.slug}:${resource.contentHash}` : '';
  const initial = resource?.content ?? (key ? cache.get(key) : undefined);
  const [state, setState] = useState<{ key: string; html: string; status: ContentStatus }>({
    key,
    html: initial ?? '',
    status: initial !== undefined ? 'ready' : 'loading',
  });

  useEffect(() => {
    if (!resource) return;
    let alive = true;
    const cached = resource.content ?? cache.get(key);
    if (cached !== undefined) {
      setState({ key, html: cached, status: 'ready' });
      return;
    }
    setState({ key, html: '', status: 'loading' });
    loadResourceContent(resource)
      .then((html) => alive && setState({ key, html, status: 'ready' }))
      .catch(() => alive && setState({ key, html: '', status: 'error' }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Tránh hiện nội dung của công cụ trước trong một lượt render khi đổi trang
  if (state.key !== key) return { html: initial ?? '', status: initial !== undefined ? 'ready' : 'loading' };
  return { html: state.html, status: state.status };
}
