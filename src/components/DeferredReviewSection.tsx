import React, { Suspense, useEffect, useRef, useState } from 'react';

const LazyReviewSection = React.lazy(() =>
  import('./ReviewSection').then((m) => ({ default: m.ReviewSection }))
);

/** Chỉ tải Firebase và đọc đánh giá khi người dùng cuộn tới gần khối đánh giá. */
export const DeferredReviewSection: React.FC<{ productSlug: string; productTitle: string }> = ({
  productSlug,
  productTitle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (shouldLoad) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div ref={containerRef} className="min-h-[120px]">
      {shouldLoad ? (
        <Suspense fallback={<div className="min-h-[120px]" aria-busy="true" />}>
          <LazyReviewSection key={productSlug} productSlug={productSlug} productTitle={productTitle} />
        </Suspense>
      ) : null}
    </div>
  );
};
