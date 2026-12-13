import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiUrl } from "../services/apiConfig";

export default function ProviderListingsScreen({
  onNavigateToDashboard,
  onNavigateToEditListing,
}) {
  const location = useLocation();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const successMessage = location.state?.successMessage;

  // Fetch all listings created by the logged-in provider.
  const fetchListings = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Please log in as a provider to view your listings."
        );
      }

      const response = await fetch(
        apiUrl("/listings/provider"),
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "Unable to read the listings response. Please try again."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load your listings."
        );
      }

      if (!Array.isArray(data.listings)) {
        throw new Error(
          "The server returned an invalid listings response."
        );
      }

      setListings(data.listings);
    } catch (fetchError) {
      setError(
        fetchError.message || "Failed to load your listings."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  // Navigates to the dedicated EditListingScreen for a selected listing.
  const handleEdit = (listing) => {
    setActionMessage("");
    setActionError("");

    if (onNavigateToEditListing) {
      onNavigateToEditListing(listing._id);
    } else {
      navigate(`/provider/listings/${listing._id}/edit`);
    }
  };

  // Cancels a provider's listing.
  const handleCancel = async (listing) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel "${listing.title}"?`
    );

    if (!confirmed) {
      return;
    }

    setActionMessage("");
    setActionError("");

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        apiUrl(`/listings/${listing._id}/cancel`),
        {
          // IMPORTANT:
          // Backend route is:
          // router.delete("/:id/cancel", auth, cancelListing)
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "Unable to read the cancellation response."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to cancel listing."
        );
      }

      setActionMessage(
        "Food listing cancelled successfully."
      );

      await fetchListings();
    } catch (cancelError) {
      setActionError(
        cancelError.message || "Failed to cancel listing."
      );
    }
  };

  return (
    <main className="min-h-screen bg-[#faf8ff] px-4 py-8 text-[#131b2e] md:px-8">
      <section className="mx-auto max-w-6xl">

        {/* Back button */}
        <button
          type="button"
          onClick={onNavigateToDashboard}
          className="mb-5 text-sm font-semibold text-[#00685f]"
        >
          ← Back to Dashboard
        </button>

        {/* Page heading */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-headline text-2xl font-bold md:text-3xl">
              Surplus Listings
            </h1>

            <p className="mt-1 text-sm text-[#3d4947]">
              Manage the food listings you have published.
            </p>
          </div>
        </div>

        {/* Success message from navigation */}
        {successMessage && (
          <p
            role="status"
            className="mt-5 rounded-xl border border-[#b8e5d9] bg-[#e5f6f2] p-3 text-sm text-[#00685f]"
          >
            {successMessage}
          </p>
        )}

        {/* Action success message */}
        {actionMessage && (
          <p
            role="status"
            className="mt-5 rounded-xl border border-[#b8e5d9] bg-[#e5f6f2] p-3 text-sm text-[#00685f]"
          >
            {actionMessage}
          </p>
        )}

        {/* Action error */}
        {actionError && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {actionError}
          </p>
        )}

        {/* Loading */}
        {loading ? (
          <div className="mt-6 rounded-2xl border border-[#dae2fd] bg-white p-8 text-sm text-[#3d4947]">
            Loading your listings...
          </div>
        ) : error ? (
          /* Error */
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-[#dae2fd] bg-white p-8 text-sm text-red-700"
          >
            {error}
          </div>
        ) : listings.length === 0 ? (
          /* Empty state */
          <div className="mt-6 rounded-2xl border border-[#dae2fd] bg-white p-8 text-sm text-[#3d4947]">
            You have not published any listings yet.
          </div>
        ) : (
          /* Listings */
          <div className="mt-6 grid gap-4">

            {listings.map((listing) => (
              <article
                key={listing._id}
                className="rounded-2xl border border-[#dae2fd] bg-white p-5 shadow-sm md:p-6"
              >
                {/* Listing header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">

                  <div>
                    <h2 className="font-headline text-lg font-bold">
                      {listing.title}
                    </h2>

                    <p className="mt-1 text-sm text-[#3d4947]">
                      {listing.category}
                    </p>
                  </div>

                  <span className="self-start rounded-full bg-[#008378]/15 px-3 py-1 text-xs font-bold text-[#00685f]">
                    {listing.adminDeactivated ? "HIDDEN BY ADMIN" : listing.status}
                  </span>
                </div>

                {listing.adminDeactivated && (
                  <p className="mt-2 rounded-xl border border-[#dae2fd] bg-[#f2f3ff] p-3 text-xs text-[#3d4947]">
                    This listing is hidden from customer discovery.
                    {listing.adminDeactivationReason ? ` Reason: ${listing.adminDeactivationReason}` : ""}
                  </p>
                )}

                {/* Listing information */}
                <p className="mt-4 text-sm text-[#3d4947]">
                  Quantity: {listing.quantity} · Remaining:{" "}
                  {listing.remainingQuantity}
                </p>

                <p className="mt-1 text-sm text-[#3d4947]">
                  Pickup location: {listing.pickupLocation}
                </p>

                <p className="mt-1 text-sm text-[#3d4947]">
                  Original price: ₹{listing.originalPrice}
                  {" · "}
                  Rescue price: ₹{listing.rescuePrice}
                </p>

                <p className="mt-2 text-xs text-[#6d7a77]">
                  Expires{" "}
                  {listing.expiryTime
                    ? new Date(
                        listing.expiryTime
                      ).toLocaleString()
                    : "—"}

                  {listing.rescuePriority
                    ? ` · ${listing.rescuePriority} priority`
                    : ""}
                </p>

                {/* Action buttons */}
                <div className="mt-5 flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={() => handleEdit(listing)}
                    disabled={
                      listing.status === "CANCELLED" ||
                      listing.status === "COLLECTED"
                    }
                    className="rounded-xl bg-[#00685f] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#00564f] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCancel(listing)}
                    disabled={
                      listing.status === "CANCELLED" ||
                      listing.status === "COLLECTED"
                    }
                    className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel Listing
                  </button>

                </div>
              </article>
            ))}

          </div>
        )}
      </section>
    </main>
  );
}
