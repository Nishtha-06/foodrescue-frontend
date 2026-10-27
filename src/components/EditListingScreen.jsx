import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function EditListingScreen({ onBack }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    quantity: "",
    originalPrice: "",
    rescuePrice: "",
    pickupLocation: "",
    expiryTime: "",
  });

  const [images, setImages] = useState([]);
  const [mainId, setMainId] = useState("");
  const [imageError, setImageError] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingStatus, setSavingStatus] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      images.forEach((item) => {
        if (item.isNew && item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, [images]);

  // Fetch the existing listing
  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Please log in as a provider.");
        }

        const response = await fetch(
          `http://localhost:5000/api/listings/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to load food listing."
          );
        }

        const listing = data.listing;

        // Convert expiry date into the format required by <input type="datetime-local">
        const expiryDate = listing.expiryTime
          ? new Date(listing.expiryTime)
          : null;

        const formattedExpiry = expiryDate
          ? new Date(
              expiryDate.getTime() -
                expiryDate.getTimezoneOffset() * 60000
            )
              .toISOString()
              .slice(0, 16)
          : "";

        setFormData({
          title: listing.title || "",
          description: listing.description || "",
          category: listing.category || "",
          quantity: listing.quantity ?? "",
          originalPrice: listing.originalPrice ?? "",
          rescuePrice: listing.rescuePrice ?? "",
          pickupLocation: listing.pickupLocation || "",
          expiryTime: formattedExpiry,
        });

        // Initialize images from listing
        const loaded = [];
        if (listing.mainImage) {
          loaded.push({
            id: `existing_main_${listing.mainImage}`,
            url: listing.mainImage,
            isNew: false,
          });
        }
        if (Array.isArray(listing.galleryImages)) {
          listing.galleryImages.forEach((imgUrl, i) => {
            if (
              imgUrl &&
              imgUrl !== listing.mainImage &&
              !loaded.some((item) => item.url === imgUrl)
            ) {
              loaded.push({
                id: `existing_gallery_${i}_${imgUrl}`,
                url: imgUrl,
                isNew: false,
              });
            }
          });
        }
        setImages(loaded);
        if (loaded.length > 0) {
          setMainId(loaded[0].id);
        }
      } catch (fetchError) {
        setError(
          fetchError.message || "Failed to load food listing."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchListing();
    }
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleFileSelect = (event) => {
    setImageError("");
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 5 * 1024 * 1024; // 5MB

    const remainingSlots = 5 - images.length;
    if (remainingSlots <= 0) {
      setImageError("Maximum 5 images allowed in total.");
      event.target.value = "";
      return;
    }

    const filesToAdd = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      setImageError(
        `You can only add up to ${remainingSlots} more image${
          remainingSlots === 1 ? "" : "s"
        } (maximum 5 total).`
      );
    }

    const validItems = [];
    for (const file of filesToAdd) {
      if (!allowedTypes.includes(file.type)) {
        setImageError(
          `"${file.name}" is not a supported format. Please upload JPG, PNG, or WEBP images.`
        );
        event.target.value = "";
        return;
      }
      if (file.size > maxSize) {
        setImageError(`"${file.name}" exceeds the 5MB file size limit.`);
        event.target.value = "";
        return;
      }

      validItems.push({
        id: `new_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        isNew: true,
      });
    }

    setImages((prev) => {
      const updated = [...prev, ...validItems];
      if (!mainId && updated.length > 0) {
        setMainId(updated[0].id);
      }
      return updated;
    });

    event.target.value = "";
  };

  const handleRemoveImage = (targetId) => {
    setImageError("");
    setImages((prev) => {
      const target = prev.find((item) => item.id === targetId);
      if (target && target.isNew && target.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      const filtered = prev.filter((item) => item.id !== targetId);
      if (mainId === targetId) {
        setMainId(filtered.length > 0 ? filtered[0].id : "");
      }
      return filtered;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setImageError("");

    // Basic frontend validation
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.category ||
      !formData.quantity ||
      formData.originalPrice === "" ||
      formData.rescuePrice === "" ||
      !formData.pickupLocation.trim() ||
      !formData.expiryTime
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (Number(formData.quantity) <= 0) {
      setError("Quantity must be greater than 0.");
      return;
    }

    if (Number(formData.originalPrice) < 0) {
      setError("Original price cannot be negative.");
      return;
    }

    if (Number(formData.rescuePrice) < 0) {
      setError("Rescue price cannot be negative.");
      return;
    }

    if (
      Number(formData.rescuePrice) >
      Number(formData.originalPrice)
    ) {
      setError(
        "Rescue price cannot be greater than original price."
      );
      return;
    }

    try {
      setSaving(true);
      setSavingStatus("Preparing update...");

      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error("Please log in as a provider.");
      }

      // Step 1: Upload new images if any are pending
      const newItems = images.filter((img) => img.isNew);
      const newUploadedMap = new Map();

      if (newItems.length > 0) {
        setSavingStatus("Uploading food images...");
        const uploadFormData = new FormData();
        newItems.forEach((item) => {
          uploadFormData.append("images", item.file);
        });

        const uploadResponse = await fetch(
          "http://localhost:5000/api/listings/upload-images",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: uploadFormData,
          }
        );

        const uploadData = await uploadResponse.json();

        if (!uploadResponse.ok || !uploadData.success) {
          throw new Error(
            uploadData.message || "Failed to upload food images."
          );
        }

        const uploadedUrls =
          uploadData.urls ||
          (uploadData.images
            ? uploadData.images.map((img) => (typeof img === "string" ? img : img.url))
            : []);
        newItems.forEach((item, idx) => {
          if (uploadedUrls[idx]) {
            newUploadedMap.set(item.id, uploadedUrls[idx]);
          }
        });
      }

      // Step 2: Combine existing and newly uploaded images
      const resolvedImages = images
        .map((item) => {
          if (item.isNew) {
            return { id: item.id, url: newUploadedMap.get(item.id) };
          }
          return { id: item.id, url: item.url };
        })
        .filter((item) => Boolean(item.url));

      const mainItem = resolvedImages.find((item) => item.id === mainId);
      const finalMainImage = mainItem ? mainItem.url : (resolvedImages[0]?.url || "");
      const finalGalleryImages = resolvedImages
        .map((item) => item.url)
        .filter((url) => url !== finalMainImage);

      setSavingStatus("Saving changes...");

      // Step 3: Send updated listing data
      const response = await fetch(
        `http://localhost:5000/api/listings/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: formData.title.trim(),
            description: formData.description.trim(),
            category: formData.category,
            quantity: Number(formData.quantity),
            originalPrice: Number(formData.originalPrice),
            rescuePrice: Number(formData.rescuePrice),
            pickupLocation: formData.pickupLocation.trim(),
            expiryTime: formData.expiryTime,
            mainImage: finalMainImage,
            galleryImages: finalGalleryImages,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update food listing."
        );
      }

      setSuccess(
        data.message || "Food listing updated successfully."
      );

      // Give the user a moment to see the success message, then return to listings
      setTimeout(() => {
        if (onBack) {
          onBack();
        } else {
          navigate("/provider/listings", {
            state: {
              successMessage: "Food listing updated successfully.",
            },
          });
        }
      }, 1000);
    } catch (saveError) {
      setError(
        saveError.message || "Failed to update food listing."
      );
    } finally {
      setSaving(false);
      setSavingStatus("");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#faf8ff] px-4 py-8 text-[#131b2e] md:px-8">
        <section className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-[#dae2fd] bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-[#3d4947]">
              Loading listing...
            </p>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf8ff] px-4 py-8 text-[#131b2e] md:px-8">
      <section className="mx-auto max-w-4xl">
        {/* Back button */}
        <button
          type="button"
          onClick={onBack ? onBack : () => navigate("/provider/listings")}
          className="mb-5 text-sm font-semibold text-[#00685f] hover:underline cursor-pointer"
        >
          ← Back to Listings
        </button>

        <div className="mb-7">
          <h1 className="font-headline text-2xl font-bold md:text-3xl">
            Edit Food Listing
          </h1>

          <p className="mt-2 text-sm text-[#3d4947]">
            Update the details and photos of your surplus food listing.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-[#ba1a1a]/20 bg-[#ffdad6] p-4 text-sm font-semibold text-[#ba1a1a]"
          >
            {error}
          </div>
        )}

        {/* Success */}
        {success && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-[#008378]/20 bg-[#89f5e7]/30 p-4 text-sm font-semibold text-[#005049]"
          >
            {success}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#dae2fd] bg-white p-6 shadow-sm md:p-8"
        >
          <div className="grid gap-6">
            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-bold text-[#131b2e]"
              >
                Food Title
              </label>

              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Fresh Vegetable Sandwiches"
                className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
              />
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-bold text-[#131b2e]"
              >
                Description
              </label>

              <textarea
                id="description"
                name="description"
                rows="4"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the surplus food..."
                className="w-full resize-none rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
              />
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="mb-2 block text-sm font-bold text-[#131b2e]"
              >
                Category
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
              >
                <option value="">Select category</option>
                <option value="VEGETARIAN">Vegetarian</option>
                <option value="NON_VEGETARIAN">
                  Non-Vegetarian
                </option>
                <option value="VEGAN">Vegan</option>
                <option value="BAKERY">Bakery</option>
                <option value="DAIRY">Dairy</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            {/* Food Photos Management */}
            <div className="rounded-2xl border border-[#dae2fd] bg-[#fbfbff] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-bold text-[#131b2e]">
                  Food Photos
                </label>
                <span className="text-xs text-[#6d7a77]">
                  {images.length}/5 photos
                </span>
              </div>
              <p className="text-xs text-[#6d7a77] mb-3">
                Upload photos directly from your laptop. Designate one as Main Image; others appear in the gallery.
              </p>

              {images.length < 5 && (
                <div className="mb-3">
                  <input
                    id="edit-photo-input"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    multiple
                    disabled={saving}
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <label
                    htmlFor="edit-photo-input"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-[#00685f] bg-[#f4fffc] text-xs font-bold text-[#00685f] hover:bg-[#e2f7f4] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                    <span>Choose Images from Laptop</span>
                  </label>
                </div>
              )}

              {imageError && (
                <p role="alert" className="text-xs text-red-700 bg-red-50 p-2 rounded-lg mb-3">
                  {imageError}
                </p>
              )}

              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 pt-1">
                  {images.map((item) => {
                    const isMain = item.id === mainId;
                    const displaySrc = item.isNew ? item.previewUrl : item.url;
                    return (
                      <div
                        key={item.id}
                        className={`relative group rounded-xl overflow-hidden border aspect-square bg-[#eaedff] flex flex-col justify-between ${
                          isMain ? "ring-2 ring-[#00685f] border-transparent" : "border-[#dae2fd]"
                        }`}
                      >
                        <img
                          src={displaySrc}
                          alt="Food thumbnail"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "/images/food-placeholder.svg";
                          }}
                        />

                        {/* Top action row */}
                        <div className="absolute top-1 left-1 right-1 flex items-center justify-between gap-1">
                          {isMain ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#00685f] text-white shadow-xs">
                              Main Image
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setMainId(item.id)}
                              disabled={saving}
                              className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-white/95 text-[#00685f] hover:bg-white shadow-xs cursor-pointer"
                            >
                              Set as Main
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(item.id)}
                            disabled={saving}
                            className="w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 shadow-xs cursor-pointer text-xs"
                            title="Remove photo"
                          >
                            ×
                          </button>
                        </div>

                        {/* Bottom status badge */}
                        <div className="absolute bottom-1 left-1">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold shadow-xs ${
                              item.isNew
                                ? "bg-amber-500 text-white"
                                : "bg-black/60 text-white backdrop-blur-xs"
                            }`}
                          >
                            {item.isNew ? "New Upload" : "Current"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Quantity + prices */}
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <label
                  htmlFor="quantity"
                  className="mb-2 block text-sm font-bold text-[#131b2e]"
                >
                  Quantity
                </label>

                <input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="originalPrice"
                  className="mb-2 block text-sm font-bold text-[#131b2e]"
                >
                  Original Price
                </label>

                <input
                  id="originalPrice"
                  name="originalPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.originalPrice}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="rescuePrice"
                  className="mb-2 block text-sm font-bold text-[#131b2e]"
                >
                  Rescue Price
                </label>

                <input
                  id="rescuePrice"
                  name="rescuePrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.rescuePrice}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
                />
              </div>
            </div>

            {/* Pickup location */}
            <div>
              <label
                htmlFor="pickupLocation"
                className="mb-2 block text-sm font-bold text-[#131b2e]"
              >
                Pickup Location
              </label>

              <input
                id="pickupLocation"
                name="pickupLocation"
                type="text"
                value={formData.pickupLocation}
                onChange={handleChange}
                placeholder="Enter pickup location"
                className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
              />
            </div>

            {/* Expiry */}
            <div>
              <label
                htmlFor="expiryTime"
                className="mb-2 block text-sm font-bold text-[#131b2e]"
              >
                Expiry Time
              </label>

              <input
                id="expiryTime"
                name="expiryTime"
                type="datetime-local"
                value={formData.expiryTime}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#dae2fd] bg-white px-4 py-3 text-sm text-[#131b2e] outline-none focus:border-[#00685f] focus:ring-2 focus:ring-[#00685f]/10"
              />
            </div>

            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 border-t border-[#eaedff] pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onBack ? onBack : () => navigate("/provider/listings")}
                disabled={saving}
                className="rounded-full border border-[#dae2fd] bg-white px-6 py-3 text-sm font-bold text-[#3d4947] hover:bg-[#f2f3ff] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#00685f] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#008378] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {saving ? (savingStatus || "Saving Changes...") : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
}
