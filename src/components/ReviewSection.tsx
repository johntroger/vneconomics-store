import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  collection,
  query,
  where,
  limit,
  getDoc,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { Star, MessageSquare, Send, CheckCircle2, LogIn, AlertCircle } from 'lucide-react';
import { useTranslation, getLocaleCode } from '../core/i18n';

interface Review {
  id: string;
  productSlug: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  comment: string;
  createdAt: Timestamp | null;
}

interface ReviewSectionProps {
  productSlug: string;
  productTitle: string;
}

// Các giới hạn dưới đây phải khớp với firestore.rules (luật ở máy chủ mới là lớp chặn thật).
const MIN_COMMENT = 5;
const MAX_COMMENT = 2000;
const MAX_REVIEWS_PER_DAY = 10;
const WAIT_MS = 60_000;
const DAY_MS = 24 * 60 * 60 * 1000;
const LINK_PATTERN = /https?:\/\/|www\.|t\.me\/|zalo\.me\/|bit\.ly\//i;
const AVATAR_PATTERN = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//;

const isPermissionDenied = (error: any) => error?.code === 'permission-denied';

/**
 * Lưu đánh giá mới. Trả về 'wait' nếu vừa gửi đánh giá khác chưa đủ 60 giây, 'daily' nếu đã đủ số lượng trong ngày.
 * Đánh giá và bộ đếm reviewLimits/<uid> được ghi cùng lúc, đúng như firestore.rules yêu cầu.
 */
async function createReview(uid: string, slug: string, data: Record<string, unknown>): Promise<'ok' | 'wait' | 'daily'> {
  const reviewId = `${uid}_${slug}`;
  const reviewRef = doc(db, 'reviews', reviewId);
  const limitRef = doc(db, 'reviewLimits', uid);
  let limitData: any;
  try {
    limitData = (await getDoc(limitRef)).data();
  } catch (error) {
    if (!isPermissionDenied(error)) throw error;
    // Firebase Console còn dùng bộ luật cũ (chưa có reviewLimits): vẫn mỗi người một đánh giá, chưa có giới hạn thời gian.
    await setDoc(reviewRef, data);
    return 'ok';
  }

  const now = Date.now();
  const sameDay = limitData && now - limitData.dayStart.toMillis() <= DAY_MS;
  if (limitData && now - limitData.lastAt.toMillis() <= WAIT_MS) return 'wait';
  if (sameDay && limitData.dayCount >= MAX_REVIEWS_PER_DAY) return 'daily';

  const batch = writeBatch(db);
  batch.set(reviewRef, data);
  batch.set(limitRef, {
    lastAt: serverTimestamp(),
    lastId: reviewId,
    dayStart: sameDay ? limitData.dayStart : serverTimestamp(),
    dayCount: sameDay ? limitData.dayCount + 1 : 1,
  });
  await batch.commit();
  return 'ok';
}

export const ReviewSection: React.FC<ReviewSectionProps> = ({ productSlug, productTitle }) => {
  const { user, signInWithGoogle } = useAuth();
  const { lang, tx } = useTranslation();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [ownReviewId, setOwnReviewId] = useState<string | null>(null);

  // Đã đánh giá trang này rồi thì điền sẵn nội dung cũ để sửa, thay vì tạo thêm đánh giá thứ hai.
  useEffect(() => {
    setOwnReviewId(null);
    if (!user) return;
    let cancelled = false;
    getDocs(
      query(collection(db, 'reviews'), where('productSlug', '==', productSlug), where('userId', '==', user.uid), limit(1))
    )
      .then((snapshot) => {
        const own = snapshot.docs[0];
        if (cancelled || !own) return;
        setOwnReviewId(own.id);
        setSelectedRating(own.data().rating || 5);
        setCommentText((current) => current || own.data().comment || '');
      })
      .catch((error) => console.warn('Không đọc được đánh giá của bạn:', error));
    return () => {
      cancelled = true;
    };
  }, [user, productSlug]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const reviewsRef = collection(db, 'reviews');
      const q = query(reviewsRef, where('productSlug', '==', productSlug), limit(50));
      const snapshot = await getDocs(q);
      const items: Review[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        items.push({
          id: doc.id,
          productSlug: data.productSlug,
          userId: data.userId,
          userName: data.userName || tx({ vi: 'Người dùng ẩn danh', en: 'Anonymous User', zh: '匿名用户' }),
          userAvatar: data.userAvatar || '',
          rating: data.rating || 5,
          comment: data.comment || '',
          createdAt: data.createdAt || null,
        });
      });

      items.sort((a, b) => {
        const tA = a.createdAt?.toMillis
          ? a.createdAt.toMillis()
          : (a.createdAt as any)?.seconds
          ? (a.createdAt as any).seconds * 1000
          : 0;
        const tB = b.createdAt?.toMillis
          ? b.createdAt.toMillis()
          : (b.createdAt as any)?.seconds
          ? (b.createdAt as any).seconds * 1000
          : 0;
        return tB - tA;
      });

      setReviews(items);
    } catch (error: any) {
      console.warn('Firestore reviews fetch notice:', error?.message || error);
    } finally {
      setLoading(false);
    }
  }, [productSlug, lang]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const ratingDescriptions: { [key: number]: string } = {
    1: tx({ vi: 'Rất tệ — Chưa đáp ứng nhu cầu', en: 'Poor — Did not meet needs', zh: '很差 — 未满足需求' }),
    2: tx({ vi: 'Tạm ổn — Còn nhiều hạn chế', en: 'Fair — Notable limitations', zh: '一般 — 仍有较多限制' }),
    3: tx({ vi: 'Khá tốt — Dùng ổn định', en: 'Good — Works reliably', zh: '较好 — 运行稳定' }),
    4: tx({ vi: 'Rất tốt — Đúng như mong đợi', en: 'Very Good — Works as expected', zh: '很好 — 符合预期' }),
    5: tx({ vi: 'Tuyệt vời — Rất đáng sử dụng!', en: 'Excellent — Highly recommended!', zh: '极佳 — 非常值得使用！' }),
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    const comment = commentText.trim();
    if (comment.length < MIN_COMMENT || comment.length > MAX_COMMENT) {
      setErrorMessage(
        tx({
          vi: 'Nội dung đánh giá cần từ 5 đến 2.000 ký tự.',
          en: 'Reviews must be between 5 and 2,000 characters.',
          zh: '评价内容需为 5 至 2,000 个字符。',
        })
      );
      return;
    }
    if (LINK_PATTERN.test(comment)) {
      setErrorMessage(
        tx({
          vi: 'Để tránh quảng cáo, đánh giá không được chứa liên kết. Bạn bỏ liên kết rồi gửi lại nhé.',
          en: 'To prevent spam, reviews cannot contain links. Please remove the link and try again.',
          zh: '为防止垃圾广告，评价中不能包含链接。请删除链接后重新提交。',
        })
      );
      return;
    }

    setSubmitting(true);
    try {
      if (ownReviewId) {
        await updateDoc(doc(db, 'reviews', ownReviewId), { rating: selectedRating, comment });
      } else {
        // Không lấy phần đầu email làm tên hiển thị vì đánh giá là công khai
        const name = (user.displayName || '').trim().slice(0, 120);
        const avatar = user.photoURL || '';
        const result = await createReview(user.uid, productSlug, {
          productSlug,
          productTitle: productTitle.slice(0, 300),
          userId: user.uid,
          userName:
            name && !LINK_PATTERN.test(name)
              ? name
              : tx({ vi: 'Người dùng Google', en: 'Google User', zh: 'Google 用户' }),
          userAvatar: AVATAR_PATTERN.test(avatar) && avatar.length <= 500 ? avatar : '',
          rating: selectedRating,
          comment,
          createdAt: serverTimestamp(),
        });
        if (result !== 'ok') {
          setErrorMessage(
            result === 'wait'
              ? tx({
                  vi: 'Bạn vừa gửi một đánh giá khác. Vui lòng chờ khoảng 1 phút rồi gửi tiếp.',
                  en: 'You just posted another review. Please wait about a minute before posting again.',
                  zh: '您刚刚提交过另一条评价，请等待约 1 分钟后再提交。',
                })
              : tx({
                  vi: 'Bạn đã gửi đủ 10 đánh giá trong 24 giờ. Vui lòng quay lại vào ngày mai.',
                  en: 'You have reached the limit of 10 reviews in 24 hours. Please come back tomorrow.',
                  zh: '您在 24 小时内已提交 10 条评价，请明天再来。',
                })
          );
          return;
        }
        setOwnReviewId(`${user.uid}_${productSlug}`);
      }

      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 5000);
      await fetchReviews();
    } catch (error: any) {
      console.error('Error saving review:', error);
      setErrorMessage(
        isPermissionDenied(error)
          ? tx({
              vi: 'Đánh giá chưa được chấp nhận. Vui lòng đăng nhập lại bằng Google, chờ một phút rồi thử lại.',
              en: 'Your review was not accepted. Please sign in with Google again, wait a minute, and retry.',
              zh: '评价未被接受。请重新使用 Google 登录，稍等一分钟后重试。',
            })
          : tx({
              vi: 'Không gửi được đánh giá, có thể do kết nối mạng. Vui lòng thử lại.',
              en: 'Could not submit your review, possibly due to a network issue. Please try again.',
              zh: '评价提交失败，可能是网络问题，请重试。',
            })
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8 mt-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-brand-600" />
            <h2 className="text-xl font-bold text-ink-900 tracking-tight">
              {tx({
                vi: 'Đánh Giá & Nhận Xét Từ Cộng Đồng',
                en: 'Community Reviews & Notes',
                zh: '社区评价与实战反馈',
              })}
            </h2>
          </div>
          <p className="text-xs text-ink-500 mt-1">
            {tx({
              vi: `Chia sẻ trải nghiệm thực tế của bạn khi sử dụng công cụ ${productTitle.split(/[:：]/)[0]}`,
              en: `Share your hands-on experience using ${productTitle.split(/[:：]/)[0]}`,
              zh: `分享您实际使用 ${productTitle.split(/[:：]/)[0]} 的真实体验`,
            })}
          </p>
        </div>

        {averageRating !== null ? (
          <div className="flex items-center gap-3 bg-amber-50/80 border border-amber-200/80 px-4 py-2 rounded-xl shrink-0">
            <div className="text-2xl font-black text-amber-600">{averageRating}</div>
            <div>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      star <= Math.round(Number(averageRating))
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <div className="text-[11px] font-medium text-ink-500 mt-0.5">
                {tx({
                  vi: `${reviews.length} lượt đánh giá thực tế`,
                  en: `${reviews.length} user reviews`,
                  zh: `${reviews.length} 条真实评价`,
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl shrink-0 text-xs font-medium text-ink-500">
            {loading
              ? tx({ vi: 'Đang tải đánh giá...', en: 'Loading reviews...', zh: '正在加载评价...' })
              : tx({ vi: 'Chưa có đánh giá', en: 'No reviews yet', zh: '暂无评价' })}
          </div>
        )}
      </div>

      <div className="my-8 p-5 sm:p-6 bg-slate-50/70 border border-slate-200/80 rounded-xl">
        <h3 className="text-sm font-bold text-ink-900 mb-3 flex items-center gap-2">
          <span>
            {ownReviewId
              ? tx({ vi: 'Sửa đánh giá của bạn', en: 'Edit your review', zh: '修改您的评价' })
              : tx({ vi: 'Gửi đánh giá của bạn', en: 'Write a review', zh: '提交您的评价' })}
          </span>
          {user && (
            <span className="text-[11px] font-normal text-ink-500">
              ({tx({ vi: 'Đang đăng nhập với tên', en: 'Signed in as', zh: '当前登录账号' })}{' '}
              <strong>{user.displayName || user.email}</strong>)
            </span>
          )}
        </h3>

        <div className="mb-4">
          <label className="block text-xs font-medium text-ink-700 mb-1.5">
            {tx({ vi: 'Mức độ hài lòng của bạn:', en: 'Your rating:', zh: '您的评分:' })}
          </label>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                onClick={() => setSelectedRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-1 hover:scale-110 transition-transform focus:outline-none"
                title={tx({ vi: `${star} sao`, en: `${star} stars`, zh: `${star} 星` })}
              >
                <Star
                  className={`w-6 h-6 transition-colors ${
                    star <= (hoverRating || selectedRating)
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
            <span className="text-xs font-semibold text-amber-700 ml-2">
              {ratingDescriptions[hoverRating || selectedRating]}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <textarea
              rows={3}
              maxLength={MAX_COMMENT}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={tx({
                vi: 'Chia sẻ cảm nhận, cách bạn áp dụng công cụ này trong công việc hoặc lưu ý cho người mới...',
                en: 'Share how you used this tool in your workflow, pros/cons, or tips for newcomers...',
                zh: '分享您在实际工作中的使用体验、优缺点或给新手的避坑建议...',
              })}
              className="w-full text-xs sm:text-sm p-3.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:outline-none placeholder:text-ink-400 text-ink-900 transition-all resize-y"
              required
            />
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="text-[11px] text-ink-400">
              {tx({
                vi: '* Hãy chia sẻ trải nghiệm thật, không chèn liên kết. Mỗi người một đánh giá cho mỗi trang. Bình luận quảng cáo hoặc không liên quan sẽ bị gỡ.',
                en: '* Please share genuine hands-on feedback without links. One review per person per page. Spam or off-topic promotional comments will be removed.',
                zh: '* 请分享真实使用体验，勿附链接。每人每页限一条评价。广告或无关内容将被清理。',
              })}
            </div>

            {user ? (
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {submitting
                    ? tx({ vi: 'Đang gửi...', en: 'Submitting...', zh: '提交中...' })
                    : ownReviewId
                      ? tx({ vi: 'Cập nhật đánh giá', en: 'Update review', zh: '更新评价' })
                      : tx({ vi: 'Đăng đánh giá', en: 'Submit review', zh: '发布评价' })}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-ink-800 font-semibold text-xs transition-colors shadow-2xs cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-brand-600" />
                <span>
                  {tx({
                    vi: 'Đăng nhập Google để gửi đánh giá',
                    en: 'Sign in with Google to review',
                    zh: '使用 Google 登录并发表评价',
                  })}
                </span>
              </button>
            )}
          </div>

          {errorMessage && (
            <div className="mt-3 p-3.5 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start gap-2 animate-in fade-in leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {submitSuccess && (
            <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>
                {tx({
                  vi: 'Cảm ơn bạn! Đánh giá của bạn đã được lưu và hiển thị trực tiếp.',
                  en: 'Thank you! Your review has been published.',
                  zh: '感谢您的分享！您的评价已成功发布。',
                })}
              </span>
            </div>
          )}
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-ink-800">
          {tx({
            vi: `Tất cả nhận xét (${reviews.length})`,
            en: `All reviews (${reviews.length})`,
            zh: `全部评价 (${reviews.length})`,
          })}
        </h3>

        {loading ? (
          <div className="py-8 text-center text-xs text-ink-400">
            {tx({
              vi: 'Đang tải dữ liệu đánh giá từ Firebase...',
              en: 'Loading reviews from Firebase...',
              zh: '正在从 Firebase 加载评价数据...',
            })}
          </div>
        ) : reviews.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    {AVATAR_PATTERN.test(rev.userAvatar) ? (
                      <img
                        src={rev.userAvatar}
                        alt={rev.userName}
                        className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 font-bold text-xs">
                        {rev.userName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-ink-900">{rev.userName}</span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-1.5 py-0.2 rounded font-medium">
                          {tx({ vi: 'Đã xác thực', en: 'Verified', zh: '已认证' })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        {rev.createdAt && (
                          <span className="text-[10px] text-ink-400">
                            •{' '}
                            {new Date(
                              rev.createdAt.toDate
                                ? rev.createdAt.toDate()
                                : (rev.createdAt as any).seconds
                                ? (rev.createdAt as any).seconds * 1000
                                : Date.now()
                            ).toLocaleDateString(getLocaleCode(lang))}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-2 text-xs text-ink-700 leading-relaxed pl-10.5">{rev.comment}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-10 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-medium text-ink-500">
              {tx({
                vi: 'Chưa có đánh giá nào cho công cụ này.',
                en: 'No reviews yet for this tool.',
                zh: '该工具暂无社区评价。',
              })}
            </p>
            <p className="text-[11px] text-ink-400 mt-0.5">
              {tx({
                vi: 'Hãy là người đầu tiên chia sẻ trải nghiệm sử dụng!',
                en: 'Be the first to share your hands-on experience!',
                zh: '欢迎成为第一位分享实战体验的用户！',
              })}
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
