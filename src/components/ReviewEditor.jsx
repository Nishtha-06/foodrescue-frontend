import { useState } from "react";
import { reviewApi } from "../services/api";

export default function ReviewEditor({ reservation, existingReview, onClose, onSaved }) {
  const [rating, setRating] = useState(existingReview?.rating || 5);
  const [comment, setComment] = useState(existingReview?.comment || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const cleanComment = comment.trim();
    if (!cleanComment) return setError("Please write a review before submitting.");
    if (cleanComment.length > 500) return setError("Reviews can be up to 500 characters.");
    setLoading(true);
    setError("");
    try {
      const payload = { rating, comment: cleanComment };
      const result = existingReview
        ? await reviewApi.update(existingReview._id, payload)
        : await reviewApi.create({ ...payload, reservationId: reservation._id });
      onSaved(result.review);
    } catch (submitError) {
      setError(submitError.message || "Unable to save your review.");
    } finally {
      setLoading(false);
    }
  };

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="review-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
      <div className="flex items-start justify-between gap-4"><div><h2 id="review-title" className="font-headline text-xl font-bold text-[#131b2e]">{existingReview ? "Edit your review" : "Rate & review"}</h2><p className="mt-1 text-sm text-[#53615e]">Share your experience with {reservation.listing?.provider?.name || "this provider"}.</p></div><button type="button" onClick={onClose} aria-label="Close review form" className="rounded-full p-1 text-[#6d7a77] hover:bg-[#f2f3ff]"><span className="material-symbols-outlined">close</span></button></div>
      <form onSubmit={submit} className="mt-6 space-y-5">
        <fieldset><legend className="text-sm font-bold text-[#3d4947]">Your rating</legend><div className="mt-2 flex gap-1" role="radiogroup" aria-label="Rating from one to five stars">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value} star${value === 1 ? "" : "s"}`} onClick={() => setRating(value)} className={`text-3xl transition-colors ${rating >= value ? "text-amber-400" : "text-[#cbd3d1]"}`}>★</button>)}</div></fieldset>
        <label className="block text-sm font-bold text-[#3d4947]">Your review<textarea required maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} rows={5} placeholder="What did you think of your pickup?" className="mt-2 w-full resize-y rounded-xl border border-[#c9d8d4] px-4 py-3 text-sm font-normal text-[#131b2e] outline-none focus:border-[#008378] focus:ring-2 focus:ring-[#008378]/15" /></label>
        <div className="flex items-center justify-between gap-3"><span className="text-xs text-[#6d7a77]">{comment.length}/500</span><div className="flex gap-2"><button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-semibold text-[#53615e] hover:bg-[#f2f3ff]">Cancel</button><button disabled={loading} className="rounded-full bg-[#008378] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#00685f] disabled:opacity-60">{loading ? "Saving…" : existingReview ? "Save changes" : "Submit review"}</button></div></div>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </form>
    </section>
  </div>;
}
