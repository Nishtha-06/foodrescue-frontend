import { useState, useEffect } from "react";
import { apiUrl } from "../services/apiConfig";

const inputClass = "w-full rounded-xl bg-[#f2f3ff] px-3 py-2 text-xs text-[#131b2e] outline-none focus:ring-1 focus:ring-[#00685f]";

export default function ProviderListingCreateModal({ title, setTitle, originalPrice, setOriginalPrice, rescuePrice, setRescuePrice, quantity, setQuantity, onClose, onCreated }) {
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [pickupLocation, setPickupLocation] = useState("");
  const [expiryTime, setExpiryTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [mainIndex, setMainIndex] = useState(0);
  const [imageError, setImageError] = useState("");

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      selectedFiles.forEach((item) => {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      });
    };
  }, []);

  const handleFileChange = (e) => {
    setImageError("");
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    if (selectedFiles.length + files.length > 5) {
      setImageError("Maximum 5 images allowed per listing.");
      return;
    }

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const newEntries = [];
    for (const f of files) {
      if (!validTypes.includes(f.type.toLowerCase())) {
        setImageError(`"${f.name}" has an unsupported format. Only JPG, PNG, and WEBP are allowed.`);
        return;
      }
      if (f.size > maxSize) {
        setImageError(`"${f.name}" exceeds the 5MB size limit.`);
        return;
      }
      newEntries.push({
        id: `${Date.now()}-${Math.random()}`,
        file: f,
        previewUrl: URL.createObjectURL(f),
      });
    }

    setSelectedFiles((prev) => [...prev, ...newEntries]);
    e.target.value = "";
  };

  const handleRemoveImage = (indexToRemove) => {
    setImageError("");
    setSelectedFiles((prev) => {
      const target = prev[indexToRemove];
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, idx) => idx !== indexToRemove);
    });

    if (mainIndex === indexToRemove) {
      setMainIndex(0);
    } else if (mainIndex > indexToRemove) {
      setMainIndex(mainIndex - 1);
    }
  };

  const handleSetMain = (index) => {
    setMainIndex(index);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    setImageError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please log in as a provider to create a listing.");
      return;
    }

    setLoading(true);
    setStatusMessage("Saving listing...");

    try {
      let uploadedUrls = [];

      // Step 1: Upload images if any selected
      if (selectedFiles.length > 0) {
        setStatusMessage("Uploading food images...");
        const formData = new FormData();
        selectedFiles.forEach((item) => {
          formData.append("images", item.file);
        });

        const uploadRes = await fetch(apiUrl("/listings/upload-images"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        });

        let uploadData;
        try {
          uploadData = await uploadRes.json();
        } catch {
          throw new Error("Unable to parse image upload response.");
        }

        if (!uploadRes.ok || !uploadData.success || !Array.isArray(uploadData.urls)) {
          throw new Error(uploadData.message || "Failed to upload food images. Please try again.");
        }

        uploadedUrls = uploadData.urls;
      }

      // Step 2: Form mainImage and galleryImages from uploaded URLs
      setStatusMessage("Publishing surplus listing...");
      const mainImageUrl = uploadedUrls[mainIndex] || uploadedUrls[0] || "";
      const galleryImageUrls = uploadedUrls.filter((_, idx) => idx !== mainIndex);

      // Step 3: Create listing with image URLs
      const response = await fetch(apiUrl("/listings"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title,
          description,
          category,
          quantity: Number(quantity),
          originalPrice: Number(originalPrice),
          rescuePrice: Number(rescuePrice),
          pickupLocation,
          expiryTime: new Date(expiryTime).toISOString(),
          mainImage: mainImageUrl,
          galleryImages: galleryImageUrls,
        }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("Unable to read the server response. Please try again.");
      }

      if (!response.ok || !data.success || !data.listing) {
        throw new Error(data.message || "Could not publish this listing.");
      }

      onCreated(data.message || "Surplus listing published successfully.");
    } catch (publishError) {
      setError(publishError.message || "Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
      setStatusMessage("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs">
      <section role="dialog" aria-modal="true" aria-labelledby="create-listing-title" className="my-6 w-full max-w-lg space-y-4 rounded-3xl bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#eaedff] pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00685f]">add_circle</span>
            <h2 id="create-listing-title" className="font-headline text-base font-bold text-[#131b2e]">
              Create Surplus Batch Listing
            </h2>
          </div>
          <button type="button" onClick={onClose} disabled={loading} aria-label="Close" className="rounded-full p-1 text-[#6d7a77] hover:bg-[#f2f3ff] disabled:opacity-50 cursor-pointer">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-bold text-[#131b2e]">
            Surplus Batch Title
            <input className={`${inputClass} mt-1`} type="text" required value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>

          <label className="block text-xs font-bold text-[#131b2e]">
            Description
            <textarea className={`${inputClass} mt-1`} required rows={2} value={description} onChange={(event) => setDescription(event.target.value)} />
          </label>

          {/* Food Photos Upload Section */}
          <div className="rounded-2xl border border-[#dae2fd] bg-[#faf8ff] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-xs font-bold text-[#131b2e]">Food Photos</span>
                <span className="text-[11px] text-[#6d7a77]">Upload up to 5 photos from your laptop (JPG, PNG, WEBP)</span>
              </div>
              <span className="text-[11px] font-bold text-[#00685f]">{selectedFiles.length} / 5</span>
            </div>

            {selectedFiles.length < 5 && (
              <div>
                <input
                  id="create-photo-input"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  multiple
                  disabled={loading}
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="create-photo-input"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-[#00685f] bg-[#f4fffc] text-xs font-bold text-[#00685f] hover:bg-[#e2f7f4] transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                  <span>Choose Images from Laptop</span>
                </label>
              </div>
            )}

            {imageError && (
              <p role="alert" className="text-xs text-red-700 bg-red-50 p-2 rounded-lg">
                {imageError}
              </p>
            )}

            {selectedFiles.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 pt-1">
                {selectedFiles.map((item, idx) => {
                  const isMain = idx === mainIndex;
                  return (
                    <div
                      key={item.id}
                      className={`relative group rounded-xl overflow-hidden border aspect-square bg-[#eaedff] flex flex-col justify-between ${
                        isMain ? "ring-2 ring-[#00685f] border-transparent" : "border-[#dae2fd]"
                      }`}
                    >
                      <img src={item.previewUrl} alt={`Selected ${idx + 1}`} className="w-full h-full object-cover" />

                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(idx)}
                        disabled={loading}
                        aria-label="Remove image"
                        className="absolute top-1 right-1 w-5 h-5 bg-black/70 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs transition-colors cursor-pointer disabled:opacity-50"
                      >
                        ×
                      </button>

                      {/* Main badge or Set Main button */}
                      <div className="absolute bottom-1 inset-x-1">
                        {isMain ? (
                          <span className="block text-center text-[9px] font-bold py-0.5 px-1 bg-[#00685f] text-white rounded-md shadow-xs">
                            Main Image
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSetMain(idx)}
                            disabled={loading}
                            className="w-full text-[9px] font-bold py-0.5 px-1 bg-white/90 hover:bg-white text-[#131b2e] rounded-md shadow-xs transition-all cursor-pointer"
                          >
                            Set Main
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-bold text-[#131b2e]">
              Category
              <input className={`${inputClass} mt-1`} type="text" required value={category} onChange={(event) => setCategory(event.target.value)} placeholder="e.g. Bakery" />
            </label>

            <label className="block text-xs font-bold text-[#131b2e]">
              Pickup Location
              <input className={`${inputClass} mt-1`} type="text" required value={pickupLocation} onChange={(event) => setPickupLocation(event.target.value)} />
            </label>

            <label className="block text-xs font-bold text-[#131b2e]">
              Expiry Date &amp; Time
              <input className={`${inputClass} mt-1`} type="datetime-local" required min={new Date().toISOString().slice(0, 16)} value={expiryTime} onChange={(event) => setExpiryTime(event.target.value)} />
            </label>

            <label className="block text-xs font-bold text-[#131b2e]">
              Original Price (₹)
              <input className={`${inputClass} mt-1`} type="number" min="0" value={originalPrice} onChange={(event) => setOriginalPrice(Number(event.target.value))} />
            </label>

            <label className="block text-xs font-bold text-[#00685f]">
              Rescue Price (₹)
              <input className={`${inputClass} mt-1 border border-[#00685f] bg-[#f4fffc] font-bold text-[#00685f]`} type="number" min="0" required value={rescuePrice} onChange={(event) => setRescuePrice(Number(event.target.value))} />
            </label>

            <label className="block text-xs font-bold text-[#131b2e]">
              Quantity
              <input className={`${inputClass} mt-1`} type="number" min="1" required value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} />
            </label>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose} disabled={loading} className="rounded-full px-4 py-2 text-xs font-semibold text-[#6d7a77] hover:bg-[#f2f3ff] disabled:opacity-50 cursor-pointer">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="rounded-full bg-[#00685f] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#008378] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer">
              {loading ? (statusMessage || "Publishing...") : "Publish Surplus Drop"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
