import { useEffect, useState } from "react";
import { adminApi, queryString } from "../../services/adminApi";
import { Message, PageHeading, Pagination, Panel, secondaryButton, StatusPill } from "./AdminUI";

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadReviews = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApi(`/reviews${queryString({ page, limit: 20, status })}`);
      setReviews(result.reviews || []);
      setPagination(result.pagination);
    } catch (loadError) {
      setError(loadError.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReviews(); }, [page, status]);

  const moderate = async (review, nextStatus) => {
    setSavingId(review._id);
    setError("");
    setNotice("");
    try {
      await adminApi(`/reviews/${review._id}/moderation`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) });
      setNotice(`Review ${nextStatus.toLowerCase()}.`);
      await loadReviews();
    } catch (actionError) {
      setError(actionError.message || "Unable to update review.");
    } finally {
      setSavingId("");
    }
  };

  const remove = async (review) => {
    if (!window.confirm("Permanently remove this review? This cannot be undone.")) return;
    setSavingId(review._id);
    setError("");
    setNotice("");
    try {
      await adminApi(`/reviews/${review._id}`, { method: "DELETE" });
      setNotice("Review removed.");
      await loadReviews();
    } catch (actionError) {
      setError(actionError.message || "Unable to remove review.");
    } finally {
      setSavingId("");
    }
  };

  return <div className="space-y-6">
    <PageHeading eyebrow="Community moderation" title="Reviews" description="Review customer feedback and hide inappropriate content from provider profiles." />
    <Message error>{error}</Message><Message>{notice}</Message>
    <Panel title="Customer reviews" description="Reviewer and reservation details are read-only. Hidden reviews are excluded from public rating totals.">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><label className="text-xs font-bold text-[#3d4947]">Show <select value={status} onChange={(event) => { setPage(1); setStatus(event.target.value); }} className="ml-2 rounded-lg border border-[#dae2fd] bg-white px-3 py-2"><option value="ALL">All reviews</option><option value="VISIBLE">Visible</option><option value="HIDDEN">Hidden</option></select></label><span className="text-xs text-[#6d7a77]">{pagination?.total || 0} reviews</span></div>
      {loading ? <p className="py-8 text-center text-sm text-[#6d7a77]">Loading reviews…</p> : reviews.length === 0 ? <p className="py-8 text-center text-sm text-[#6d7a77]">No reviews in this view.</p> : <div className="space-y-3">{reviews.map((review) => <article key={review._id} className="rounded-xl border border-[#eaedff] p-4"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="font-bold text-[#131b2e]">{review.user?.name || "FoodRescue user"}</span><span className="text-amber-500" aria-label={`${review.rating} stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span><StatusPill status={review.moderationStatus} /></div><p className="mt-1 text-xs text-[#53615e]">For {review.provider?.name || "Provider"} · {review.reservation?.listing?.title || "Food reservation"} · {new Date(review.createdAt).toLocaleDateString()}</p><p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[#3d4947]">{review.comment}</p></div><div className="flex shrink-0 gap-2"><button type="button" disabled={savingId === review._id} onClick={() => moderate(review, review.moderationStatus === "VISIBLE" ? "HIDDEN" : "VISIBLE")} className={secondaryButton}>{review.moderationStatus === "VISIBLE" ? "Hide" : "Restore"}</button><button type="button" disabled={savingId === review._id} onClick={() => remove(review)} className="rounded-full bg-[#ffdad6] px-4 py-2.5 text-xs font-bold text-[#ba1a1a] hover:bg-[#f6c5c2] disabled:opacity-50">Remove</button></div></div></article>)}</div>}
      <div className="mt-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>
    </Panel>
  </div>;
}
