
import { useCallback, useEffect, useRef, useState } from "react";
import { reviewApi } from "../services/api";

const stars = (rating) => "★".repeat(rating) + "☆".repeat(5 - rating);

export default function ProviderReviews({ providerId }) {
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
  });
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(Boolean(providerId));
  const [error, setError] = useState("");

  // Tracks the latest API request.
  const requestId = useRef(0);

  const load = useCallback(async (pageNumber = 1) => {
    if (!providerId) return;

    const currentRequestId = ++requestId.current;

    setLoading(true);
    setError("");

    try {
      const result = await reviewApi.provider(providerId, pageNumber);

      // Ignore outdated API responses.
      if (currentRequestId !== requestId.current) return;

      setSummary(result.summary);
      setReviews((current) =>
        pageNumber === 1
          ? result.reviews
          : [...current, ...result.reviews]
      );
      setPage(pageNumber);
      setPages(result.pagination?.pages || 0);
    } catch (loadError) {
      if (currentRequestId !== requestId.current) return;

      setError(loadError.message || "Unable to load provider reviews.");
    } finally {
      if (currentRequestId === requestId.current) {
        setLoading(false);
      }
    }
  }, [providerId]);

  // Reload reviews whenever the provider changes.
  useEffect(() => {
    setReviews([]);
    setSummary({ averageRating: 0, totalReviews: 0 });
    setPage(0);
    setPages(0);
    setError("");

    if (providerId) {
      load(1);
    } else {
      setLoading(false);
    }

    // Invalidate pending requests when the provider changes or component unmounts.
    return () => {
      requestId.current += 1;
    };
  }, [providerId, load]);

  return (
    <section
      className="mt-5 border-t border-[#eaedff] pt-5"
      aria-label="Provider reviews"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h4 className="font-headline text-lg font-bold text-[#131b2e]">
            Customer reviews
          </h4>

          <p className="mt-1 text-sm text-[#53615e]">
            {summary.totalReviews ? (
              <>
                <span className="font-bold text-amber-500">
                  ★ {summary.averageRating.toFixed(1)}
                </span>
                {" · "}
                {summary.totalReviews} review
                {summary.totalReviews === 1 ? "" : "s"}
              </>
            ) : (
              "No reviews yet"
            )}
          </p>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {reviews.length > 0 && (
        <div className="mt-3 divide-y divide-[#eaedff]">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="py-3 first:pt-0"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="truncate text-sm font-bold text-[#131b2e]">
                  {review.user?.name || "FoodRescue user"}
                </span>

                <span
                  className="shrink-0 text-sm text-amber-500"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {stars(review.rating)}
                </span>
              </div>

              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#53615e]">
                {review.comment}
              </p>

              <time className="mt-1 block text-[11px] text-[#6d7a77]">
                {new Date(review.createdAt).toLocaleDateString()}
              </time>
            </article>
          ))}
        </div>
      )}

      {loading && (
        <p className="mt-3 text-xs text-[#6d7a77]">
          Loading reviews…
        </p>
      )}

      {!loading && page < pages && (
        <button
          type="button"
          onClick={() => load(page + 1)}
          className="mt-3 text-xs font-bold text-[#00685f] hover:underline"
        >
          Load more reviews
        </button>
      )}
    </section>
  );
}
