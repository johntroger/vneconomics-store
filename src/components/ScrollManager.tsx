import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Truyền vào `state` khi chỉ đổi bộ lọc/từ khóa trên cùng một trang (setSearchParams),
 * để trang giữ nguyên vị trí đang xem. Mọi điều hướng khác vẫn về đầu trang.
 */
export const KEEP_SCROLL_STATE = { keepScroll: true } as const;

const STORAGE_KEY = 'vne_scroll_positions';
const MAX_ENTRIES = 50;
const RESTORE_TIMEOUT_MS = 1500;

function readPositions(): Map<string, number> {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return new Map<string, number>(raw ? JSON.parse(raw) : []);
  } catch {
    return new Map();
  }
}

/** Lần mở trang này là tải lại / quay lại từ web khác, hay là một lượt truy cập mới? */
function isFreshVisit(): boolean {
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  return !nav || nav.type === 'navigate' || nav.type === 'prerender';
}

const jumpTo = (top: number) => window.scrollTo({ top, behavior: 'instant' as ScrollBehavior });

/** Cuộn tới vị trí đã lưu, chờ nội dung tải đủ dài; dừng ngay khi người dùng tự thao tác. */
function restoreTo(top: number): () => void {
  const deadline = performance.now() + RESTORE_TIMEOUT_MS;
  const events = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
  let frame = 0;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    events.forEach((name) => window.removeEventListener(name, stop));
  };
  const step = () => {
    jumpTo(top);
    if (Math.abs(window.scrollY - top) <= 2 || performance.now() > deadline) stop();
    else frame = window.requestAnimationFrame(step);
  };
  events.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  step();
  return stop;
}

/** Trang mới: về đầu. Đổi bộ lọc: giữ nguyên chỗ. Nút Quay lại / Tiến: về đúng vị trí đã xem. */
export function ScrollManager() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { pathname, search, key } = location;
  const page = pathname + search;
  const entryKey = `${key}|${page}`;

  const positions = useRef<Map<string, number> | null>(null);
  if (!positions.current) positions.current = readPositions();
  const currentKey = useRef(entryKey);
  const previousPage = useRef<string | null>(null);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const map = positions.current!;
    const remember = () => {
      map.delete(currentKey.current);
      map.set(currentKey.current, Math.round(window.scrollY));
      if (map.size > MAX_ENTRIES) map.delete(map.keys().next().value as string);
    };
    const persist = () => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...map]));
      } catch {
        // Trình duyệt chặn sessionStorage: chỉ mất khả năng nhớ vị trí sau khi tải lại
      }
    };
    window.addEventListener('scroll', remember, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      window.removeEventListener('scroll', remember);
      window.removeEventListener('pagehide', persist);
    };
  }, []);

  useLayoutEffect(() => {
    const isFirst = previousPage.current === null;
    const samePage = previousPage.current === page;
    previousPage.current = page;
    currentKey.current = entryKey;

    if (isFirst) {
      const saved = isFreshVisit() ? undefined : positions.current!.get(entryKey);
      return saved ? restoreTo(saved) : undefined;
    }
    if (navigationType === 'POP') {
      if (samePage) return; // chỉ đổi #neo: để trình duyệt tự cuộn
      return restoreTo(positions.current!.get(entryKey) ?? 0);
    }
    const keep = (location.state as { keepScroll?: boolean } | null)?.keepScroll;
    if (!keep && !(samePage && location.hash)) jumpTo(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryKey]);

  return null;
}
