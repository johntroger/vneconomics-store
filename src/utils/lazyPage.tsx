import { lazy, type ComponentType } from 'react';

/**
 * React.lazy có thêm preload(): nếu chunk của trang đã tải xong trước khi render
 * (main.tsx preload trang hiện tại), trang hiển thị ngay, không chớp qua fallback
 * và không xoá mất HTML prerender đang hiện trên màn hình.
 *
 * `data`: gói dữ liệu trang cần có ngay khi hiển thị, tải song song với mã trang.
 */
export function lazyPage<M extends Record<string, unknown>, K extends keyof M>(
  loader: () => Promise<M>,
  name: K,
  data?: () => Promise<unknown>,
) {
  let Loaded: ComponentType | null = null;
  let pending: Promise<unknown> | null = null;
  const loadAll = () => Promise.all([loader(), data?.()]).then(([m]) => m);
  const preload = () =>
    (pending ??= loadAll().then(
      (m) => {
        Loaded = m[name] as ComponentType;
      },
      (err) => {
        pending = null; // lỗi mạng tạm thời: lần mở sau được thử lại
        throw err;
      }
    ));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded as ComponentType })));
  const Page = () => (Loaded ? <Loaded /> : <Lazy />);
  Page.preload = preload;
  return Page;
}
