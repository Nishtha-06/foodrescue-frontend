import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { reviewApi } from "../services/api";
import ReviewEditor from "./ReviewEditor";
import { apiUrl } from "../services/apiConfig";

const getStatusClasses = (status) => {
  if (status === "RESERVED") return "bg-[#d7f5e8] text-[#00685f]";
  if (status === "COLLECTED") return "bg-[#e2e7ff] text-[#354263]";
  if (status === "CANCELLED") return "bg-[#ffdad6] text-[#ba1a1a]";
  return "bg-[#eaedff] text-[#3d4947]";
};

export default function CustomerReservationsScreen({ onNavigateToDiscover }) {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedReservationId, setSelectedReservationId] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);
  const [cancelSuccess, setCancelSuccess] = useState(null);
  const [reviewsByReservation, setReviewsByReservation] = useState({});
  const [reviewReservation, setReviewReservation] = useState(null);
  const [reviewSuccess, setReviewSuccess] = useState("");

  const fetchReservations = async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in to view your reservations.");
      }

      const response = await fetch(apiUrl("/reservations/my"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to load reservations.");
      }
      setReservations(data.reservation || []);
      try {
        const reviewData = await reviewApi.mine();
        setReviewsByReservation(Object.fromEntries((reviewData.reviews || []).map((review) => {
          const reservationId = review.reservation?._id || review.reservation;
          return [reservationId, review];
        })));
      } catch {
        setReviewsByReservation({});
      }
    } catch (error) {
      setLoadError(error.message || "Failed to load reservations.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleCancelReservation = async (reservationId) => {
    if (isCancelling) return;
    setIsCancelling(true);
    setCancelError(null);
    setCancelSuccess(null);
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please log in to cancel your reservation.");

      const response = await fetch(apiUrl(`/reservations/${reservationId}`), {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Failed to cancel reservation.");

      setReservations((previous) =>
        previous.map((entry) =>
          entry._id === reservationId ? { ...entry, status: "CANCELLED" } : entry
        )
      );
      setCancelSuccess(data.message || "Reservation cancelled successfully.");
      setSelectedReservationId(null);
    } catch (error) {
      setCancelError(error.message || "Failed to cancel reservation.");
    } finally {
      setIsCancelling(false);
    }
  };

  const selectedReservation = reservations.find((entry) => entry._id === selectedReservationId);

  const handleDiscoverClick = () => {
    if (onNavigateToDiscover) {
      onNavigateToDiscover();
    } else {
      navigate("/discover");
    }
  };

  return (
    <div className="flex flex-col w-full pb-20">
      <main className="max-w-6xl mx-auto w-full px-4 md:px-8 py-8 md:py-10 space-y-6">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-[#131b2e]">
              My Reservations
            </h1>
            <p className="mt-1 text-sm text-[#3d4947]">
              View your reserved food, pickup codes, and collection status.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDiscoverClick}
            className="self-start sm:self-auto px-5 py-2.5 rounded-full bg-[#00685f] text-white text-xs font-bold hover:bg-[#008378] transition-colors shadow-sm"
          >
            + Discover More Food
          </button>
        </header>

        {cancelSuccess && (
          <div role="status" className="rounded-xl border border-[#008378]/20 bg-[#89f5e7]/30 p-4 text-sm font-semibold text-[#005049] flex items-center justify-between">
            <span>{cancelSuccess}</span>
            <button type="button" onClick={() => setCancelSuccess(null)} className="text-xs font-bold text-[#005049] hover:underline">
              Dismiss
            </button>
          </div>
        )}
        {reviewSuccess && <div role="status" className="rounded-xl border border-[#008378]/20 bg-[#89f5e7]/30 p-4 text-sm font-semibold text-[#005049]">{reviewSuccess}</div>}

        {isLoading ? (
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#dae2fd] text-center space-y-3">
            <div className="w-10 h-10 border-4 border-[#00685f]/20 border-t-[#00685f] rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-[#3d4947]">Loading your reservations...</p>
          </div>
        ) : loadError ? (
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#dae2fd] text-center space-y-4">
            <p role="alert" className="text-sm text-red-700 font-semibold">{loadError}</p>
            {loadError.toLowerCase().includes("log in") ? (
              <Link to="/login" className="inline-block px-5 py-2.5 rounded-full bg-[#00685f] text-white text-sm font-bold hover:bg-[#008378]">
                Go to Login
              </Link>
            ) : (
              <button
                type="button"
                onClick={fetchReservations}
                className="px-5 py-2.5 rounded-full bg-[#00685f] text-white text-sm font-bold hover:bg-[#008378]"
              >
                Retry
              </button>
            )}
          </div>
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#dae2fd] text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#eaedff] flex items-center justify-center text-[#00685f]">
              <span className="material-symbols-outlined text-[28px]">receipt_long</span>
            </div>
            <h2 className="font-headline text-xl font-bold text-[#131b2e]">No reservations yet</h2>
            <p className="text-sm text-[#3d4947] max-w-md mx-auto">
              You haven&apos;t reserved any surplus food listings. Browse nearby bakeries and cafes to rescue fresh food at a discount.
            </p>
            <button
              type="button"
              onClick={handleDiscoverClick}
              className="mt-2 px-6 py-3 rounded-full bg-[#00685f] text-white text-sm font-bold hover:bg-[#008378] shadow-sm transition-colors"
            >
              Discover Surplus Food
            </button>
          </div>
        ) : (
          <section className="space-y-5" aria-label="Your reservations">
            {reservations.map((entry) => {
              const unitPrice = Number(entry.listing?.rescuePrice) || 0;
              const totalAmount = unitPrice * Number(entry.quantity || 1);
              const expiryDate = entry.listing?.expiryTime ? new Date(entry.listing.expiryTime) : null;
              const isPastExpiry = expiryDate ? expiryDate <= new Date() : false;

              return (
                <article
                  key={entry._id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-[#dae2fd] flex flex-col gap-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-headline text-xl font-bold text-[#131b2e]">
                          {entry.listing?.title || "Food listing"}
                        </h2>
                        {entry.listing?.category && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#f2f3ff] text-[#3d4947]">
                            {entry.listing.category}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-[#3d4947]">
                        Provider:{" "}
                        <span className="font-semibold text-[#131b2e]">
                          {entry.listing?.provider?.name || "Local Provider"}
                        </span>
                        {entry.listing?.provider?.phone && (
                          <>
                            {" · "}
                            <a
                              className="text-[#00685f] hover:underline"
                              href={`tel:${entry.listing.provider.phone}`}
                            >
                              {entry.listing.provider.phone}
                            </a>
                          </>
                        )}
                      </p>

                      {entry.listing?.pickupLocation && (
                        <p className="text-xs text-[#53615e] flex items-center gap-1">
                          <span className="material-symbols-outlined text-[16px] text-[#00685f]">
                            location_on
                          </span>
                          <span>Pickup: {entry.listing.pickupLocation}</span>
                        </p>
                      )}

                      {expiryDate && (
                        <p className={`text-xs flex items-center gap-1 ${isPastExpiry ? "text-red-600 font-semibold" : "text-[#53615e]"}`}>
                          <span className="material-symbols-outlined text-[16px]">
                            schedule
                          </span>
                          <span>
                            {isPastExpiry
                              ? `Pickup window ended: ${expiryDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                              : `Pickup by: ${expiryDate.toLocaleDateString()} at ${expiryDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                          </span>
                        </p>
                      )}

                      {entry.createdAt && (
                        <p className="text-xs text-[#6d7a77]">
                          Reserved on {new Date(entry.createdAt).toLocaleString()}
                        </p>
                      )}
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusClasses(entry.status)}`}>
                        {entry.status || "UNKNOWN"}
                      </span>
                      <div className="text-right">
                        <span className="text-xs text-[#6d7a77] block">Total to Pay</span>
                        <span className="font-headline text-lg font-extrabold text-[#00685f]">
                          ₹{totalAmount}
                        </span>
                        <span className="text-[10px] text-[#6d7a77] block">
                          ({entry.quantity} × ₹{unitPrice})
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pickup Code Banner */}
                  <div className="rounded-xl bg-[#f2f3ff] p-4 border border-[#eaedff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] text-[#6d7a77] uppercase tracking-wider font-bold">
                        Pickup Verification Code
                      </p>
                      <p className="font-mono text-2xl font-extrabold tracking-wider text-[#131b2e] mt-0.5">
                        {entry.pickupCode || "Unavailable"}
                      </p>
                      <p className="text-[11px] text-[#53615e] mt-1">
                        Show this code to the provider when you collect your food.
                      </p>
                    </div>

                    {entry.status === "RESERVED" && (
                      <button
                        type="button"
                        onClick={() => {
                          setCancelError(null);
                          setSelectedReservationId(entry._id);
                        }}
                        className="self-start sm:self-auto px-4 py-2 rounded-full border border-[#ba1a1a]/40 bg-white hover:bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold transition-colors"
                      >
                        Cancel Reservation
                      </button>
                    )}

                    {entry.status === "COLLECTED" && (
                      <div className="flex flex-col items-end gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#e2e7ff] text-[#354263] text-xs font-bold"><span className="material-symbols-outlined text-[16px] text-[#00685f]">check_circle</span>Collected</span>
                        <button type="button" onClick={() => { setReviewSuccess(""); setReviewReservation(entry); }} className="rounded-full border border-[#008378]/30 px-3 py-1.5 text-xs font-bold text-[#00685f] hover:bg-[#e5f6f2]">{reviewsByReservation[entry._id] ? "Edit review" : "Rate & review"}</button>
                      </div>
                    )}

                    {entry.status === "CANCELLED" && (
                      <span className="text-xs text-[#ba1a1a] font-semibold">
                        This reservation was cancelled.
                      </span>
                    )}
                  </div>
                  {reviewsByReservation[entry._id] && <div className="rounded-xl bg-[#f4fffc] p-3 text-sm"><p className="font-bold text-amber-500" aria-label={`${reviewsByReservation[entry._id].rating} out of 5 stars`}>{"★".repeat(reviewsByReservation[entry._id].rating)}{"☆".repeat(5 - reviewsByReservation[entry._id].rating)}</p><p className="mt-1 whitespace-pre-wrap text-[#53615e]">{reviewsByReservation[entry._id].comment}</p></div>}
                </article>
              );
            })}
          </section>
        )}
      </main>

      {/* Confirmation Modal */}
      {selectedReservation && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs"
          role="presentation"
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-reservation-title"
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="w-12 h-12 rounded-full bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center">
              <span className="material-symbols-outlined text-[28px]">warning</span>
            </div>
            <h2 id="cancel-reservation-title" className="font-headline font-bold text-lg text-[#131b2e]">
              Cancel this reservation?
            </h2>
            <p className="text-xs text-[#3d4947] leading-relaxed">
              Are you sure you want to cancel your reservation for{" "}
              <strong>{selectedReservation.listing?.title || "this food item"}</strong> ({selectedReservation.quantity} packs)?
              Cancelling releases the food so other customers can rescue it.
            </p>
            {cancelError && <p role="alert" className="text-sm text-red-700 font-semibold">{cancelError}</p>}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => {
                  setSelectedReservationId(null);
                  setCancelError(null);
                }}
                className="px-4 py-2 rounded-full text-xs font-semibold text-[#131b2e] hover:bg-[#f2f3ff] disabled:opacity-60"
              >
                Keep Reservation
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => handleCancelReservation(selectedReservation._id)}
                className="px-5 py-2 rounded-full text-xs font-bold bg-[#ba1a1a] text-white hover:bg-[#93000a] disabled:opacity-60 transition-colors"
              >
                {isCancelling ? "Cancelling..." : "Yes, Cancel Reservation"}
              </button>
            </div>
          </section>
        </div>
      )}
      {reviewReservation && <ReviewEditor reservation={reviewReservation} existingReview={reviewsByReservation[reviewReservation._id]} onClose={() => setReviewReservation(null)} onSaved={(review) => { setReviewsByReservation((current) => ({ ...current, [reviewReservation._id]: review })); setReviewReservation(null); setReviewSuccess(reviewsByReservation[reviewReservation._id] ? "Your review was updated." : "Thank you. Your review was submitted."); }} />}
    </div>
  );
}
