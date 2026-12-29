import React from 'react';
import { Link } from 'react-router-dom';
import type { InlineLinkMatch } from '../types/pageData';

interface Props {
  text: string;
  links?: InlineLinkMatch[];
  /**
   * Tập các href đã gắn ở những đoạn trước trên cùng một trang để đảm bảo
   * quy tắc First-Occurrence-Only (mỗi URL đích chỉ gắn tối đa 1 lần trên toàn bài).
   */
  usedHrefs?: Set<string>;
  maxInBlock?: number;
}

const LINK_CLASS =
  'text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-800 hover:decoration-brand-600 font-medium transition-colors';

/**
 * Hiển thị văn bản thuần có gắn thẻ <Link> ngữ cảnh của React Router cho các cụm từ
 * đã được Engine lựa chọn sẵn lúc build (0 KB từ điển phía trình duyệt, khớp 100% SSR/Prerender).
 */
export const InlineLinkedText: React.FC<Props> = ({
  text,
  links,
  usedHrefs,
  maxInBlock = 2,
}) => {
  if (!text || !links || links.length === 0) return <>{text}</>;

  const activeLinks = links.filter((l) => !usedHrefs || !usedHrefs.has(l.href));
  if (activeLinks.length === 0) return <>{text}</>;

  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let blockCount = 0;
  let keySeq = 0;

  while (remaining.length > 0 && blockCount < maxInBlock) {
    let earliestIdx = -1;
    let bestMatch: InlineLinkMatch | null = null;

    for (const item of activeLinks) {
      if (usedHrefs?.has(item.href)) continue;
      const idx = remaining.indexOf(item.term);
      if (idx === -1) continue;
      if (
        earliestIdx === -1 ||
        idx < earliestIdx ||
        (idx === earliestIdx && bestMatch && item.term.length > bestMatch.term.length)
      ) {
        earliestIdx = idx;
        bestMatch = item;
      }
    }

    if (earliestIdx === -1 || !bestMatch) break;

    if (earliestIdx > 0) {
      nodes.push(remaining.slice(0, earliestIdx));
    }
    const matched = remaining.slice(earliestIdx, earliestIdx + bestMatch.term.length);
    nodes.push(
      <Link key={`inl-${keySeq++}`} to={bestMatch.href} className={LINK_CLASS}>
        {matched}
      </Link>
    );
    usedHrefs?.add(bestMatch.href);
    blockCount += 1;
    remaining = remaining.slice(earliestIdx + bestMatch.term.length);
  }

  if (nodes.length === 0) return <>{text}</>;
  if (remaining.length > 0) nodes.push(remaining);
  return <>{nodes}</>;
};
