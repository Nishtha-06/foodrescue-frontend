import { useEffect, useState } from "react";
import { adminApi, queryString } from "../../services/adminApi";
import { inputClass, Message, Modal, PageHeading, Pagination, Panel, primaryButton, secondaryButton, StatusPill } from "./AdminUI";

const date = (value) => value ? new Date(value).toLocaleString() : "—";
const currency = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value || 0);

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [providerId, setProviderId] = useState("");
  const [availability, setAvailability] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);
  const [selectedLoading, setSelectedLoading] = useState(false);
  const [moderationTarget, setModerationTarget] = useState(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const loadListings = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApi(`/listings${queryString({
        page,
        limit: 20,
        search,
        category,
        providerId,
        availability,
        sort,
      })}`);
      setListings(result.listings);
      setCategories(result.categories);
      setPagination(result.pagination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadListings(); }, [page, search, category, providerId, availability, sort]);
  useEffect(() => {
    adminApi("/providers?limit=100")
      .then((result) => setProviders(result.providers))
      .catch((requestError) => setError(requestError.message));
  }, []);

  const openDetails = async (listing) => {
    setSelectedLoading(true);
    setSelected({ listing, data: null, error: "" });
    try {
      const result = await adminApi(`/listings/${listing._id}`);
      setSelected({ listing, data: result.listing, error: "" });
    } catch (requestError) {
      setSelected({ listing, data: null, error: requestError.message });
    } finally {
      setSelectedLoading(false);
    }
  };

  const updateModeration = async () => {
    if (!moderationTarget || saving) return;
    const isActive = moderationTarget.adminDeactivated === true;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const result = await adminApi(`/listings/${moderationTarget._id}/moderation`, {
        method: "PATCH",
        body: JSON.stringify({ isActive, reason: isActive ? "" : reason }),
      });
      setNotice(result.message);
      setModerationTarget(null);
      setReason("");
      await loadListings();
      if (selected?.listing._id === moderationTarget._id) {
        setSelected({
          ...selected,
          data: {
            ...selected.data,
            adminDeactivated: result.listing.adminDeactivated,
            adminDeactivationReason: result.listing.adminDeactivationReason,
          },
        });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("");
    setProviderId("");
    setAvailability("ALL");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeading eyebrow="Content moderation" title="Food listing management" description="Review listing details and hide inappropriate listings without deleting their reservation history." />
      <Message>{notice}</Message>
      <Message error>{error}</Message>
      <Panel>
        <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className={inputClass} placeholder="Search title or description" aria-label="Search listings" />
          <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(1); }} className={inputClass} aria-label="Filter by category">
            <option value="">All categories</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <select value={availability} onChange={(event) => { setAvailability(event.target.value); setPage(1); }} className={inputClass} aria-label="Filter by availability">
            <option value="ALL">All availability</option><option value="ACTIVE">Active</option><option value="EXPIRED">Expired</option><option value="INACTIVE">Inactive / filled</option>
          </select>
          <select value={providerId} onChange={(event) => { setProviderId(event.target.value); setPage(1); }} className={inputClass} aria-label="Filter by provider">
            <option value="">All providers</option>{providers.map((provider) => <option key={provider._id} value={provider._id}>{provider.name}</option>)}
          </select>
          <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className={inputClass} aria-label="Sort listings">
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          </select>
          <button type="button" onClick={resetFilters} className={`${secondaryButton} sm:col-span-2 xl:col-span-5`}>Clear filters</button>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-[#3d4947]">Loading listings…</p> : listings.length === 0 ? <p className="py-8 text-center text-sm text-[#6d7a77]">No listings match those filters.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-xs">
              <thead className="border-b border-[#eaedff] text-[10px] uppercase tracking-wider text-[#6d7a77]">
                <tr><th className="pb-3 pr-4">Listing</th><th className="pb-3 pr-4">Provider</th><th className="pb-3 pr-4">Quantity</th><th className="pb-3 pr-4">Rescue price</th><th className="pb-3 pr-4">Expires</th><th className="pb-3 pr-4">Status</th><th className="pb-3 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-[#eaedff]">
                {listings.map((listing) => (
                  <tr key={listing._id}>
                    <td className="py-3 pr-4">
                      <button type="button" onClick={() => openDetails(listing)} className="text-left font-bold text-[#00685f] hover:underline">{listing.title}</button>
                      <p className="mt-1 text-[10px] text-[#6d7a77]">{listing.category} · Created {date(listing.createdAt)}</p>
                    </td>
                    <td className="py-3 pr-4 text-[#3d4947]">{listing.provider?.name || "Provider unavailable"}<p className="mt-1 text-[10px] text-[#6d7a77]">{listing.provider?.email || ""}</p></td>
                    <td className="py-3 pr-4 text-[#3d4947]">{listing.remainingQuantity}/{listing.quantity}</td>
                    <td className="py-3 pr-4 font-bold text-[#131b2e]">{currency(listing.rescuePrice)}</td>
                    <td className="py-3 pr-4 text-[#3d4947]">{date(listing.expiryTime)}</td>
                    <td className="py-3 pr-4"><StatusPill status={listing.adminDeactivated ? "DEACTIVATED" : listing.status} /></td>
                    <td className="py-3 text-right">
                      <button type="button" onClick={() => { setModerationTarget(listing); setReason(""); }} className={listing.adminDeactivated ? secondaryButton : "rounded-full bg-[#ffdad6]/70 px-4 py-2.5 text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6]"}>
                        {listing.adminDeactivated ? "Reactivate" : "Deactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && <div className="mt-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>}
      </Panel>

      {moderationTarget && (
        <Modal title={moderationTarget.adminDeactivated ? "Reactivate listing?" : "Deactivate listing?"} onClose={() => setModerationTarget(null)}>
          <p className="text-sm leading-relaxed text-[#3d4947]">
            {moderationTarget.adminDeactivated
              ? `Make “${moderationTarget.title}” visible and reservable again if its listing status and expiry allow it.`
              : `Hide “${moderationTarget.title}” from discovery and prevent new reservations. Existing reservations remain available for Provider pickup verification.`}
          </p>
          {!moderationTarget.adminDeactivated && (
            <label className="mt-4 block text-xs font-bold text-[#3d4947]">Moderation reason
              <textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={3} maxLength={500} required className={`${inputClass} mt-2 resize-y`} placeholder="Describe why this listing is being deactivated." />
            </label>
          )}
          <div className="mt-5 flex justify-end gap-3">
            <button type="button" onClick={() => setModerationTarget(null)} className={secondaryButton}>Cancel</button>
            <button type="button" onClick={updateModeration} disabled={saving || (!moderationTarget.adminDeactivated && !reason.trim())} className={primaryButton}>{saving ? "Saving…" : "Confirm"}</button>
          </div>
        </Modal>
      )}

      {selected && (
        <Modal title="Listing details" onClose={() => setSelected(null)}>
          {selectedLoading ? <p className="text-sm text-[#3d4947]">Loading listing details…</p> : selected.error ? <Message error>{selected.error}</Message> : selected.data && (
            <div className="space-y-4">
              {selected.data.mainImage && <img src={selected.data.mainImage} alt={selected.data.title} className="max-h-64 w-full rounded-2xl object-cover" />}
              <div className="grid gap-3 sm:grid-cols-2">
                {[["Title", selected.data.title], ["Category", selected.data.category], ["Provider", selected.data.provider?.name], ["Provider contact", selected.data.provider?.email], ["Quantity", `${selected.data.remainingQuantity}/${selected.data.quantity} remaining`], ["Rescue price", currency(selected.data.rescuePrice)], ["Pickup location", selected.data.pickupLocation], ["Expiry", date(selected.data.expiryTime)], ["Reservations", selected.data.reservationCount], ["Collected", selected.data.collectedOrders]].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-[#eaedff] bg-white p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">{label}</p>
                    <p className="mt-1 break-words text-sm font-semibold text-[#131b2e]">{value || "—"}</p>
                  </div>
                ))}
              </div>
              <p className="rounded-xl bg-white p-3 text-sm leading-relaxed text-[#3d4947]">{selected.data.description}</p>
              {selected.data.adminDeactivationReason && <Message>Moderation reason: {selected.data.adminDeactivationReason}</Message>}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
