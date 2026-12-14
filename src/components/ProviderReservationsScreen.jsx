// Display and manage reservations made for the logged-in provider's food listings.
import { useEffect, useState } from "react";
import { apiUrl } from "../services/apiConfig";

export const ProviderReservationsScreen = ({ onBack, initialVerificationId }) => {
  const [reservations, setReservations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [pickupCodes, setPickupCodes] = useState({});
  const [verificationOpenId, setVerificationOpenId] = useState(initialVerificationId || null);
  const [verifyingId, setVerifyingId] = useState(null);
  const [verifyError, setVerifyError] = useState(null);
  const [verifySuccess, setVerifySuccess] = useState(null);

  const fetchReservations = async () => {
    try {
      setIsLoading(true);
      setLoadError(null);

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in as a provider to view reservations.");
      }

      const user = JSON.parse(localStorage.getItem("user") || "null");
      if (user?.role && user.role !== "PROVIDER") {
        throw new Error("Only providers can view provider reservations.");
      }

      const response = await fetch(
        apiUrl("/reservations/provider"),
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load provider reservations."
        );
      }

      setReservations(data.reservations || []);
    } catch (error) {
      setLoadError(
        error.message || "Failed to load provider reservations."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, []);

  const handleVerifyPickup = async (reservationId) => {
    if (verifyingId !== null) return;
    try {
      setVerifyError(null);
      setVerifySuccess(null);

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in to verify pickup.");
      }

      const code = (pickupCodes[reservationId] || "").trim().toUpperCase();

      if (!code) {
        setVerifyError("Please enter the pickup code to verify.");
        return;
      }

      setVerifyingId(reservationId);

      const response = await fetch(
        apiUrl("/reservations/verify"),
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            pickupCode: code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to verify pickup."
        );
      }

      const verifiedReservationId = data.reservation?._id || reservationId;

      // Update the verified reservation in the local state immediately
      setReservations((prev) =>
        prev.map((item) =>
          item._id === verifiedReservationId
            ? {
                ...item,
                status: "COLLECTED",
              }
            : item
        )
      );

      setPickupCodes((prev) => ({ ...prev, [reservationId]: "" }));
      setVerificationOpenId(null);
      setVerifySuccess(data.message || `Pickup verified! Reservation ${code} marked as Collected.`);
    } catch (error) {
      setVerifyError(
        error.message || "Failed to verify pickup."
      );
    } finally {
      setVerifyingId(null);
    }
  };

  const getStatusClasses = (status) => {
    if (status === "RESERVED") {
      return "bg-[#008378]/15 text-[#00685f]";
    }
    if (status === "COLLECTED") {
      return "bg-[#89f5e7]/40 text-[#005049]";
    }
    if (status === "CANCELLED") {
      return "bg-[#ffdad6] text-[#ba1a1a]";
    }
    return "bg-[#eaedff] text-[#3d4947]";
  };

  if (isLoading) {
    return (
      <div className="flex flex-col w-full pb-20">
        <div className="max-w-6xl mx-auto w-full px-4 md:px-8 py-8 md:py-10">
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#dae2fd] text-center space-y-3">
            <div className="w-10 h-10 border-4 border-[#00685f]/20 border-t-[#00685f] rounded-full animate-spin mx-auto" />
            <h1 className="font-headline text-2xl font-bold text-[#131b2e]">
              Provider Reservations
            </h1>
            <p className="text-sm text-[#3d4947]">
              Loading reservations and customer pickups...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col w-full pb-20">
        <div className="max-w-6xl mx-auto w-full px-4 md:px-8 py-8 md:py-10">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#dae2fd] text-center">
            <h1 className="font-headline text-2xl font-bold text-[#131b2e] mb-3">
              Provider Reservations
            </h1>
            <p role="alert" className="text-sm text-red-700 mb-5 font-semibold">
              {loadError}
            </p>
            <button
              type="button"
              onClick={fetchReservations}
              className="px-5 py-2.5 rounded-full bg-[#00685f] text-white text-sm font-bold hover:bg-[#008378] transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full pb-20">
      <div className="max-w-6xl mx-auto w-full px-4 md:px-8 py-8 md:py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4">
            <h1 className="font-headline text-2xl md:text-3xl font-bold text-[#131b2e]">
              Customer Pickups &amp; Reservations
            </h1>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="text-sm font-semibold text-[#00685f] hover:underline"
              >
                ← Back to Dashboard
              </button>
            )}
          </div>
          <p className="text-sm text-[#3d4947] mt-1">
            Manage incoming pickups for your surplus food listings and verify customer codes.
          </p>
        </div>

        {/* Success message */}
        {verifySuccess && (
          <div className="mb-5 p-4 rounded-xl bg-[#89f5e7]/30 border border-[#008378]/20 text-sm text-[#005049] font-semibold flex items-center justify-between">
            <span>{verifySuccess}</span>
            <button
              type="button"
              onClick={() => setVerifySuccess(null)}
              className="text-xs font-bold text-[#005049] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Error message */}
        {verifyError && (
          <div
            role="alert"
            className="mb-5 p-4 rounded-xl bg-[#ffdad6] border border-[#ba1a1a]/20 text-sm text-[#ba1a1a] font-semibold flex items-center justify-between"
          >
            <span>{verifyError}</span>
            <button
              type="button"
              onClick={() => setVerifyError(null)}
              className="text-xs font-bold text-[#ba1a1a] hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Empty state */}
        {reservations.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-[#dae2fd] text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#eaedff] flex items-center justify-center text-[#00685f] mb-4">
              <span className="material-symbols-outlined text-[28px]">
                receipt_long
              </span>
            </div>
            <h2 className="font-headline text-xl font-bold text-[#131b2e] mb-2">
              No reservations yet
            </h2>
            <p className="text-sm text-[#3d4947]">
              Customers have not reserved any of your surplus food listings yet.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {reservations.map((entry) => {
              const isReserved = entry.status === "RESERVED";
              const isCollected = entry.status === "COLLECTED";
              const isCancelled = entry.status === "CANCELLED";

              return (
                <article
                  key={entry._id}
                  className="bg-white rounded-2xl p-6 shadow-sm border border-[#dae2fd] space-y-4"
                >
                  {/* Top section */}
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 flex-wrap">
                        <h2 className="font-headline text-xl font-bold text-[#131b2e]">
                          {entry.listing?.title || "Food listing"}
                        </h2>
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${getStatusClasses(
                            entry.status
                          )}`}
                        >
                          {entry.status}
                        </span>
                      </div>

                      <p className="text-sm text-[#3d4947]">
                        Quantity reserved:{" "}
                        <strong className="text-[#131b2e]">
                          {entry.quantity} {Number(entry.quantity) === 1 ? "pack" : "packs"}
                        </strong>
                        {entry.listing?.remainingQuantity !== undefined && (
                          <span className="text-[#6d7a77]">
                            {" "}· {entry.listing.remainingQuantity} remaining in batch
                          </span>
                        )}
                      </p>

                      {entry.createdAt && (
                        <p className="text-xs text-[#6d7a77]">
                          Reserved: {new Date(entry.createdAt).toLocaleString()}
                        </p>
                      )}
                    </div>

                  </div>

                  {/* Customer and Listing metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-[#f2f3ff]/70 rounded-xl p-4 border border-[#eaedff]">
                      <div className="flex items-center gap-2 text-[#00685f] font-headline font-bold text-sm mb-2">
                        <span className="material-symbols-outlined text-[20px]">
                          person
                        </span>
                        Customer Information
                      </div>
                      <p className="text-sm font-bold text-[#131b2e]">
                        {entry.user?.name || "Customer"}
                      </p>
                      {entry.user?.email && (
                        <p className="text-xs text-[#3d4947] mt-0.5">
                          Email: {entry.user.email}
                        </p>
                      )}
                      {entry.user?.phone && (
                        <p className="text-xs text-[#3d4947] mt-0.5">
                          Phone:{" "}
                          <a href={`tel:${entry.user.phone}`} className="text-[#00685f] hover:underline">
                            {entry.user.phone}
                          </a>
                        </p>
                      )}
                    </div>

                    <div className="bg-[#f2f3ff]/70 rounded-xl p-4 border border-[#eaedff]">
                      <div className="flex items-center gap-2 text-[#00685f] font-headline font-bold text-sm mb-2">
                        <span className="material-symbols-outlined text-[20px]">
                          inventory_2
                        </span>
                        Listing &amp; Price
                      </div>

                      <p className="text-sm font-bold text-[#131b2e]">
                        {entry.listing?.title || "Food listing"}
                      </p>
                      <p className="text-xs text-[#3d4947] mt-0.5">
                        Price at reservation: ₹{entry.rescuePrice ?? entry.listing?.rescuePrice ?? 0} / pack
                        {" · "}
                        Total to collect: ₹
                        {(Number(entry.rescuePrice ?? entry.listing?.rescuePrice) || 0) *
                          Number(entry.quantity || 1)}
                      </p>

                      {entry.listing?.pickupLocation && (
                        <p className="text-xs text-[#6d7a77] mt-0.5">
                          Location: {entry.listing.pickupLocation}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Verification action area for RESERVED items */}
                  {isReserved && (
                    <div className="pt-4 border-t border-[#eaedff]">
                      <button
                        type="button"
                        onClick={() => {
                          setVerifyError(null);
                          setVerificationOpenId((current) => current === entry._id ? null : entry._id);
                        }}
                        disabled={verifyingId !== null}
                        className="px-6 py-2.5 rounded-full bg-[#00685f] text-white text-sm font-bold hover:bg-[#008378] transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                      >
                        Verify Pickup
                      </button>
                      {verificationOpenId === entry._id && (
                        <form
                          onSubmit={(event) => {
                            event.preventDefault();
                            handleVerifyPickup(entry._id);
                          }}
                          className="mt-4 flex flex-col sm:flex-row items-end gap-3"
                        >
                          <div className="flex-1 w-full">
                            <label
                              htmlFor={`pickup-${entry._id}`}
                              className="block text-xs font-bold text-[#3d4947] mb-1.5"
                            >
                              Enter the customer&apos;s pickup code:
                            </label>
                            <input
                              id={`pickup-${entry._id}`}
                              type="text"
                              autoComplete="off"
                              value={pickupCodes[entry._id] || ""}
                              onChange={(event) =>
                                setPickupCodes((prev) => ({
                                  ...prev,
                                  [entry._id]: event.target.value.toUpperCase(),
                                }))
                              }
                              placeholder="FR-XXXXXX"
                              className="w-full px-4 py-2.5 rounded-xl border border-[#dae2fd] bg-white font-mono text-sm font-bold tracking-wider text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={verifyingId !== null}
                            className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-[#00685f] text-white text-sm font-bold hover:bg-[#008378] transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
                          >
                            {verifyingId === entry._id ? "Verifying..." : "Confirm Pickup"}
                          </button>
                        </form>
                      )}
                    </div>
                  )}

                  {/* Collected state */}
                  {isCollected && (
                    <div className="pt-3 border-t border-[#eaedff]">
                      <div className="p-3 rounded-xl bg-[#89f5e7]/20 border border-[#008378]/20 flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-[20px] text-[#00685f]">
                          check_circle
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#005049]">
                            Pickup Completed
                          </p>
                          <p className="text-[11px] text-[#3d4947]">
                            This reservation has been successfully collected and confirmed.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cancelled state */}
                  {isCancelled && (
                    <div className="pt-3 border-t border-[#eaedff]">
                      <div className="p-3 rounded-xl bg-[#ffdad6]/40 border border-[#ba1a1a]/20 flex items-center gap-2.5">
                        <span className="material-symbols-outlined text-[20px] text-[#ba1a1a]">
                          cancel
                        </span>
                        <div>
                          <p className="text-xs font-bold text-[#ba1a1a]">
                            Reservation Cancelled
                          </p>
                          <p className="text-[11px] text-[#6d7a77]">
                            The customer cancelled this reservation. Reserved portions were returned to inventory.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
