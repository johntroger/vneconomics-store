import { useEffect, useState } from 'react';
import { Resource } from '../types';
import { getLanguage, type SupportedLanguage } from '../core/i18n/i18nService';

/**
 * Tải nội dung bài của một công cụ theo yêu cầu và ngôn ngữ đang chọn (vi / en / zh).
 * Nội dung được tách khỏi chỉ mục lúc build (scripts/lib/vite-resource-split.mjs).
 */
export type ContentStatus = 'loading' | 'ready' | 'error';

const cache = new Map<string, string>();
const inflight = new Map<string, Promise<string>>();

function resolveHashAndUrl(r: Resource, lang: SupportedLanguage): { key: string; url: string } {
  const slugEnc = encodeURIComponent(r.slug);
  if (lang === 'en' && r.contentHashEn) {
    return {
      key: `en:${r.slug}:${r.contentHashEn}`,
      url: `/data/content/en/${slugEnc}.${r.contentHashEn}.json`,
    };
  }
  if (lang === 'zh' && r.contentHashZh) {
    return {
      key: `zh:${r.slug}:${r.contentHashZh}`,
      url: `/data/content/zh/${slugEnc}.${r.contentHashZh}.json`,
    };
  }
  return {
    key: `vi:${r.slug}:${r.contentHash}`,
    url: `/data/content/${slugEnc}.${r.contentHash}.json`,
  };
}

export function loadResourceContent(
  r: Resource,
  lang: SupportedLanguage = getLanguage()
): Promise<string> {
  if (lang === 'vi' && r.content) return Promise.resolve(r.content);
  const { key, url } = resolveHashAndUrl(r, lang);
  const hit = cache.get(key);
  if (hit !== undefined) return Promise.resolve(hit);
  let p = inflight.get(key);
  if (!p) {
    p = fetch(url)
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

export function useResourceContent(
  resource: Resource | null | undefined
): { html: string; status: ContentStatus } {
  const lang = getLanguage();
  const key = resource ? resolveHashAndUrl(resource, lang).key : '';
  const initial =
    lang === 'vi' && resource?.content ? resource.content : key ? cache.get(key) : undefined;
  const [state, setState] = useState<{ key: string; html: string; status: ContentStatus }>({
    key,
    html: initial ?? '',
    status: initial !== undefined ? 'ready' : 'loading',
  });

  useEffect(() => {
    if (!resource) return;
    let alive = true;
    const cached = (lang === 'vi' ? resource.content : undefined) ?? cache.get(key);
    if (cached !== undefined) {
      setState({ key, html: cached, status: 'ready' });
      return;
    }
    setState({ key, html: '', status: 'loading' });
    loadResourceContent(resource, lang)
      .then((html) => alive && setState({ key, html, status: 'ready' }))
      .catch(() => alive && setState({ key, html: '', status: 'error' }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (state.key !== key) {
    return { html: initial ?? '', status: initial !== undefined ? 'ready' : 'loading' };
  }
  return { html: state.html, status: state.status };
}
