import { lazy, type ComponentType } from 'react';

/**
 * React.lazy có thêm preload(): nếu chunk của trang đã tải xong trước khi render
 * (main.tsx preload trang hiện tại), trang hiển thị ngay, không chớp qua fallback
 * và không xoá mất HTML prerender đang hiện trên màn hình.
 */
export function lazyPage<M extends Record<string, unknown>, K extends keyof M>(
  loader: () => Promise<M>,
  name: K,
) {
  let Loaded: ComponentType | null = null;
  let pending: Promise<unknown> | null = null;
  const preload = () =>
    (pending ??= loader().then((m) => {
      Loaded = m[name] as ComponentType;
    }));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded as ComponentType })));
  const Page = () => (Loaded ? <Loaded /> : <Lazy />);
  Page.preload = preload;
  return Page;
}
