import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { SURPLUS_ITEMS } from "../data/mockData";
import ProviderReviews from "./ProviderReviews";
import { apiUrl } from "../services/apiConfig";

export const ItemDetailScreen = ({ item: listing, onBackToDiscover, onReserveSuccess }) => {
  const navigate = useNavigate();
  const fallbackImg = "/images/food-placeholder.svg";
  const item = {
    ...listing,
    providerName: listing.provider?.name || listing.providerName || "Food Partner",
    pickupLocation: listing.pickupLocation || listing.providerAddress || "Pickup at Partner Store",
    mainImage: listing.mainImage || fallbackImg,
  };

  const [selectedImage, setSelectedImage] = useState(item.mainImage);
  const [selectedThumbIndex, setSelectedThumbIndex] = useState(0);

  const listingQuantity = Math.max(0, Number(item.quantity) || 0);
  const [remainingQuantity, setRemainingQuantity] = useState(Math.max(0, Number(item.remainingQuantity) || 0));
  const isAvailable = item.status === "AVAILABLE" && remainingQuantity > 0;
  const maxStock = isAvailable ? remainingQuantity : 0;

  const [quantity, setQuantity] = useState(maxStock > 0 ? 1 : 0);
  const [isReserving, setIsReserving] = useState(false);
  const [reserveError, setReserveError] = useState(null);
  const [reservedSuccess, setReservedSuccess] = useState(null);

  const unitPrice = Number(item.rescuePrice) || 0;
  const originalPrice = Number(item.originalPrice) || 0;
  const discountPercent = originalPrice > 0 ? Math.round(((originalPrice - unitPrice) / originalPrice) * 100) : 0;
  const totalPayable = quantity * unitPrice;
  const totalSaved = quantity * (originalPrice - unitPrice);
  
  const rawGallery = Array.isArray(item.galleryImages) ? item.galleryImages : [];
  const allImages = Array.from(new Set([item.mainImage, ...rawGallery])).filter(Boolean);
  if (allImages.length === 0) {
    allImages.push(fallbackImg);
  }

  const expiryFormatted = item.expiryTime
    ? new Date(item.expiryTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : null;

  const handleQtyChange = (delta) => {
    const next = quantity + delta;
    if (next >= 1 && next <= maxStock) {
      setQuantity(next);
    }
  };

  const handleReserve = async () => {
    if (isReserving || !item._id || quantity < 1 || quantity > maxStock) return;
    setReserveError(null);
    setReservedSuccess(null);

    try {
      setIsReserving(true);

      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Please log in as a customer to reserve this food.");
      }

      const response = await fetch(apiUrl("/reservations"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          listingId: item._id,
          quantity,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("Unable to read reservation response from server.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to reserve food");
      }

      const pickupCode = data.reservation?.pickupCode;
      if (!pickupCode) {
        throw new Error("Reservation succeeded, but no pickup code was returned.");
      }

      const updatedRemainingQuantity =
        data.reservation?.listing?.remainingQuantity !== undefined
          ? data.reservation.listing.remainingQuantity
          : Math.max(0, remainingQuantity - quantity);

      setRemainingQuantity(updatedRemainingQuantity);
      setQuantity((currentQuantity) => Math.min(currentQuantity, Math.max(0, updatedRemainingQuantity)));
      setReservedSuccess({
        pickupCode,
        reservationId: data.reservation._id,
        quantity,
      });

      onReserveSuccess?.(data.reservation, quantity);
    } catch (error) {
      console.error("Reservation failed:", error);
      setReserveError(error.message || "Failed to reserve food.");
    } finally {
      setIsReserving(false);
    }
  };

  return (
    <div className="flex flex-col w-full pb-20">
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 space-y-8">
        {/* Breadcrumb Hierarchy */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#3d4947] font-medium flex-wrap">
          <button onClick={onBackToDiscover} className="hover:text-[#00685f] transition-colors cursor-pointer">
            Discover
          </button>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-[#3d4947]">{item.category || "Surplus"}</span>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-[#3d4947]">{item.providerName}</span>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-[#131b2e] font-bold truncate max-w-xs md:max-w-md">
            {item.title}
          </span>
        </nav>

        {/* Main Content Dual-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN: Visuals & Narrative (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* Main Hero Showcase */}
            <div className="relative w-full rounded-2xl overflow-hidden bg-[#f2f3ff] shadow-md border border-[#dae2fd]/60 group">
              <div className="aspect-[16/10] w-full relative overflow-hidden bg-[#eaedff]">
                <img
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  src={selectedImage}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#283044]/60 via-transparent to-black/20 pointer-events-none" />

                {/* Priority & Status Badges */}
                <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                  {item.rescuePriority === "HIGH" ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#a73a00] text-white shadow-md text-[11px] font-bold tracking-wider uppercase animate-pulse">
                      <span className="w-2 h-2 rounded-full bg-white" />
                      High Rescue Priority · {item.expiresInText || "Urgent Rescue"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00685f] text-white shadow-md text-[11px] font-bold tracking-wider uppercase">
                      {item.status || "AVAILABLE"}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#00685f] text-[11px] font-bold shadow-sm">
                    <span className="material-symbols-outlined text-[16px] text-[#00685f]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      eco
                    </span>
                    Surplus Food Rescue
                  </span>
                </div>

                {/* Image Caption Tag */}
                <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm text-[#131b2e]">
                  <span className="material-symbols-outlined text-[16px] text-[#a73a00]">
                    local_fire_department
                  </span>
                  <span className="text-xs font-semibold">
                    {item.category} · Ready for Pickup
                  </span>
                </div>
              </div>

              {/* Thumbnail Gallery */}
              {allImages.length > 1 && (
                <div className="p-3 bg-white grid grid-cols-4 gap-2.5">
                  {allImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedImage(imgUrl);
                        setSelectedThumbIndex(idx);
                      }}
                      className={`rounded-xl overflow-hidden aspect-[4/3] focus:outline-none transition-all cursor-pointer ${
                        selectedThumbIndex === idx ? "ring-2 ring-[#00685f] opacity-100" : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={imgUrl} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Surplus Transparency Note */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#dae2fd]/60 space-y-6">
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#00685f] uppercase tracking-widest block">
                  Surplus Transparency Note
                </span>
                <h2 className="font-headline text-2xl font-bold text-[#131b2e]">
                  {item.title}
                </h2>
                <p className="text-sm text-[#3d4947] leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Feature & Safety Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#f2f3ff] text-[#131b2e]">
                  <span className="material-symbols-outlined text-[#00685f] text-[20px]">eco</span>
                  <span className="text-[11px] font-bold">{item.category || "Surplus"}</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#f2f3ff] text-[#131b2e]">
                  <span className="material-symbols-outlined text-[#a73a00] text-[20px]">
                    schedule
                  </span>
                  <span className="text-[11px] font-bold">Fresh Surplus</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#f2f3ff] text-[#131b2e]">
                  <span className="material-symbols-outlined text-[#825100] text-[20px]">
                    shopping_bag
                  </span>
                  <span className="text-[11px] font-bold">Bring Own Bag</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#f2f3ff] text-[#131b2e]">
                  <span className="material-symbols-outlined text-[#00685f] text-[20px]">
                    verified
                  </span>
                  <span className="text-[11px] font-bold">Quality Verified</span>
                </div>
              </div>

              {/* Included Items / Details */}
              {item.includedItems && item.includedItems.length > 0 && (
                <div className="p-4 rounded-xl bg-[#eaedff] space-y-2.5">
                  <h3 className="font-headline text-sm font-bold text-[#131b2e] flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#00685f] text-[20px]">
                      inventory_2
                    </span>
                    What&apos;s included in this rescue pack:
                  </h3>
                  <ul className="space-y-2 text-xs text-[#3d4947]">
                    {item.includedItems.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="material-symbols-outlined text-[16px] text-[#00685f] mt-0.5 shrink-0">
                          check_circle
                        </span>
                        <span>
                          <strong className="text-[#131b2e] font-semibold">{inc.title}: </strong>
                          {inc.desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Provider Profile Card & Map */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#dae2fd]/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#eaedff] flex items-center justify-center text-[#00685f] font-bold text-xl ring-2 ring-[#00685f]/20">
                    {(item.providerName || "P").slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-headline text-xl font-bold text-[#131b2e]">
                        {item.providerName}
                      </h3>
                      <span className="material-symbols-outlined text-[#00685f] text-[18px]">
                        verified
                      </span>
                    </div>
                    <p className="text-xs text-[#3d4947]">{item.pickupLocation}</p>
                    {item.provider?.phone && (
                      <p className="text-xs text-[#6d7a77] mt-0.5">Phone: {item.provider.phone}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Location & Directions */}
              <div className="relative rounded-2xl overflow-hidden shadow-inner border border-[#dae2fd]">
                <div className="w-full h-44 bg-[#e5f6f2]">
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="flex flex-col items-center">
                      <div className="px-3 py-1 bg-white text-[#131b2e] rounded-full shadow-lg text-xs font-bold flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#00685f] animate-ping" />
                        Pickup Counter
                      </div>
                      <span className="material-symbols-outlined text-[#00685f] text-[36px] -mt-1 drop-shadow" style={{ fontVariationSettings: "'FILL' 1" }}>
                        location_on
                      </span>
                    </div>
                  </div>
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 bg-white/95 backdrop-blur-md p-3 rounded-xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-[#00685f]">pin_drop</span>
                      <p className="text-xs font-bold text-[#131b2e] truncate max-w-[200px] sm:max-w-xs">
                        {item.pickupLocation}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.pickupLocation)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 bg-[#00685f] text-white rounded-full text-xs font-bold hover:bg-[#008378] transition-colors flex items-center gap-1 shadow-sm shrink-0"
                    >
                      <span className="material-symbols-outlined text-[14px]">turn_right</span>
                      Directions
                    </a>
                  </div>
                </div>
              </div>
              <ProviderReviews providerId={item.provider?._id || item.provider} />
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Reservation & Action Card (5 cols) */}
          <div className="lg:col-span-5 sticky top-28 space-y-4">
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl border border-[#dae2fd]/80 space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#a73a00] to-[#fd651e]" />

              {/* Header & Store Info */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#a73a00] font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">schedule</span>
                    {expiryFormatted ? `Expires at ${expiryFormatted}` : "Active Listing"}
                  </span>
                  <div className="flex items-center gap-1 text-[#3d4947] text-xs">
                    <span className="material-symbols-outlined text-[#00685f] text-[18px]">place</span>
                    <span className="truncate max-w-[140px]">{item.pickupLocation}</span>
                  </div>
                </div>
                <h1 className="font-headline text-2xl font-bold text-[#131b2e] mt-1 leading-snug">
                  {item.title}
                </h1>
                <p className="text-xs text-[#3d4947] mt-0.5">
                  {item.providerName}
                </p>
              </div>

              {/* Price Display Section */}
              <div className="p-4 rounded-xl bg-[#f2f3ff] flex items-center justify-between border border-[#eaedff]">
                <div className="flex items-baseline gap-2">
                  <span className="font-headline text-2xl font-extrabold text-[#00685f]">
                    ₹{item.rescuePrice}
                  </span>
                  <span className="text-sm text-[#3d4947] line-through">
                    ₹{item.originalPrice}
                  </span>
                  <span className="text-xs text-[#3d4947]">/ pack</span>
                </div>
                {discountPercent > 0 && (
                  <span className="px-3 py-1 rounded-full bg-[#fd651e] text-white text-[11px] font-bold shadow-xs">
                    Save ₹{item.originalPrice - item.rescuePrice} ({discountPercent}% OFF)
                  </span>
                )}
              </div>

              {/* Urgent Stock Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold flex items-center gap-1.5 ${remainingQuantity > 0 ? "text-[#a73a00]" : "text-gray-500"}`}>
                    <span className={`w-2 h-2 rounded-full ${remainingQuantity > 0 ? "bg-[#a73a00]" : "bg-gray-400"}`} />
                    Stock: {remainingQuantity} of {listingQuantity} remaining
                  </span>
                  <span className="text-[#3d4947] font-semibold">
                    {listingQuantity > 0 ? Math.round((remainingQuantity / listingQuantity) * 100) : 0}% left
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#dae2fd] overflow-hidden">
                  <div
                    className="h-full bg-[#a73a00] rounded-full transition-all duration-300"
                    style={{
                      width: `${listingQuantity > 0 ? (remainingQuantity / listingQuantity) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>

              {/* Quantity Selector & Realtime Cost Calculation */}
              {isAvailable && !reservedSuccess && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="font-headline font-bold text-sm text-[#131b2e]">
                      Select Quantity
                    </label>
                    <div className="inline-flex items-center rounded-full bg-[#f2f3ff] p-1 shadow-inner border border-[#eaedff]">
                      <button
                        aria-label="Decrease quantity"
                        onClick={() => handleQtyChange(-1)}
                        disabled={quantity <= 1 || isReserving}
                        type="button"
                        className="w-8 h-8 rounded-full bg-white text-[#131b2e] flex items-center justify-center hover:bg-[#eaedff] transition-colors active:scale-95 disabled:opacity-30 cursor-pointer shadow-xs"
                      >
                        <span className="material-symbols-outlined text-[18px]">remove</span>
                      </button>
                      <span className="w-10 text-center font-headline font-bold text-sm text-[#131b2e]">
                        {quantity}
                      </span>
                      <button
                        aria-label="Increase quantity"
                        onClick={() => handleQtyChange(1)}
                        disabled={quantity >= maxStock || isReserving}
                        type="button"
                        className="w-8 h-8 rounded-full bg-white text-[#131b2e] flex items-center justify-center hover:bg-[#eaedff] transition-colors active:scale-95 disabled:opacity-30 cursor-pointer shadow-xs"
                      >
                        <span className="material-symbols-outlined text-[18px]">add</span>
                      </button>
                    </div>
                  </div>

                  {/* Total Price Summary */}
                  <div className="flex items-center justify-between py-3 px-4 rounded-xl bg-[#eaedff] text-[#131b2e]">
                    <span className="text-xs text-[#3d4947]">Total to Pay at Counter:</span>
                    <div className="text-right">
                      <span className="font-headline text-xl font-bold text-[#00685f]">
                        ₹{totalPayable}
                      </span>
                      {totalSaved > 0 && (
                        <span className="text-[11px] text-[#a73a00] block font-semibold">
                          (Save ₹{totalSaved})
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Errors / Feedback */}
              {reserveError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {reserveError}
                </div>
              )}

              {/* Reserved Success Card */}
              {reservedSuccess ? (
                <div className="p-5 rounded-2xl bg-[#f4fffc] border border-[#00685f] space-y-4">
                  <div className="flex items-center gap-2 text-[#00685f] font-bold">
                    <span className="material-symbols-outlined text-2xl">check_circle</span>
                    <span>Reservation Confirmed!</span>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#dae2fd] text-center space-y-1">
                    <p className="text-xs text-[#6d7a77]">Your Pickup Verification Code</p>
                    <p className="font-mono text-2xl font-black text-[#00685f] tracking-widest">
                      {reservedSuccess.pickupCode}
                    </p>
                    <p className="text-[11px] text-[#3d4947]">Show this code to the provider at counter</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("/reservations")}
                    className="w-full py-3 px-6 rounded-full bg-[#00685f] hover:bg-[#008378] text-white font-headline font-bold text-sm shadow-md transition-all text-center flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>View in My Reservations</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </button>
                </div>
              ) : (
                /* Primary Reservation CTA */
                <div className="space-y-2">
                  <button
                    onClick={handleReserve}
                    disabled={isReserving || !isAvailable || quantity < 1}
                    type="button"
                    className="w-full py-4 px-6 rounded-full text-white font-headline font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 bg-[#00685f] hover:bg-[#008378]"
                  >
                    {isReserving ? (
                      <span>Reserving your pickup...</span>
                    ) : !isAvailable ? (
                      <span>Sold Out / Unavailable</span>
                    ) : (
                      <>
                        <span>
                          Confirm &amp; Reserve Food ({quantity} Pack{quantity > 1 ? "s" : ""})
                        </span>
                        <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                      </>
                    )}
                  </button>
                  <p className="text-center text-[11px] text-[#6d7a77]">
                    Pay upon pickup at counter. Free cancellation before expiry.
                  </p>
                </div>
              )}

              {/* Trust & Safe Badges */}
              <div className="p-3.5 rounded-xl bg-[#f2f3ff] space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#00685f] text-[18px] shrink-0 mt-0.5">
                    verified_user
                  </span>
                  <p className="text-[#131b2e] leading-snug">
                    <strong className="font-bold">Zero Upfront Payment:</strong> Pay in-person via
                    UPI or cash upon pickup. 100% Edible Quality Guaranteed.
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[#fd651e] text-[18px] shrink-0 mt-0.5">
                    key
                  </span>
                  <p className="text-[#3d4947] leading-snug">
                    An instant pickup code is generated for your reservation and saved to your account.
                  </p>
                </div>
              </div>
            </div>

            {/* Community Impact Ribbon */}
            <div className="bg-[#eaedff] rounded-2xl p-4 flex items-center justify-between shadow-xs border border-[#dae2fd]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#00685f] shadow-xs">
                  <span className="material-symbols-outlined text-[22px]">public</span>
                </div>
                <div>
                  <p className="font-headline font-bold text-xs text-[#131b2e]">
                    Direct Food Surplus Rescue
                  </p>
                  <p className="text-[11px] text-[#3d4947]">
                    Connecting surplus food directly with mindful local eaters
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


