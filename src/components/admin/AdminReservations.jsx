import { useEffect, useState } from "react";
import { adminApi, queryString } from "../../services/adminApi";
import { inputClass, Message, Modal, PageHeading, Pagination, Panel, secondaryButton, StatusPill } from "./AdminUI";

const date = (value) => value ? new Date(value).toLocaleString() : "—";
const currency = (value) => new Intl.NumberFormat(undefined, { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value || 0);

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [providers, setProviders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [amountNote, setAmountNote] = useState("");
  const [status, setStatus] = useState("ALL");
  const [providerId, setProviderId] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadReservations = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApi(`/reservations${queryString({
        page,
        limit: 20,
        status,
        providerId,
        customerId,
        search,
        startDate,
        endDate,
        sort,
      })}`);
      setReservations(result.reservations);
      setPagination(result.pagination);
      setAmountNote(result.amountNote);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReservations(); }, [page, status, providerId, customerId, search, startDate, endDate, sort]);
  useEffect(() => {
    Promise.all([
      adminApi("/providers?limit=100"),
      adminApi("/users?role=USER&limit=100"),
    ]).then(([providerResult, customerResult]) => {
      setProviders(providerResult.providers);
      setCustomers(customerResult.users);
    }).catch((requestError) => setError(requestError.message));
  }, []);

  const openDetails = async (reservation) => {
    setDetailsLoading(true);
    setDetails({ reservation, data: null, error: "" });
    try {
      const result = await adminApi(`/reservations/${reservation._id}`);
      setDetails({ reservation, data: result.reservation, error: "" });
    } catch (requestError) {
      setDetails({ reservation, data: null, error: requestError.message });
    } finally {
      setDetailsLoading(false);
    }
  };

  const clearFilters = () => {
    setStatus("ALL");
    setProviderId("");
    setCustomerId("");
    setSearch("");
    setStartDate("");
    setEndDate("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeading eyebrow="Reservation history" title="Reservation management" description="Review order status, customer/provider relationships, quantities, and collection totals." />
      <Message error>{error}</Message>
      <Panel description={amountNote}>
        <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className={inputClass} placeholder="Search reference, customer, listing" aria-label="Search reservations" />
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className={inputClass} aria-label="Filter by reservation status">
            <option value="ALL">All statuses</option><option value="RESERVED">Reserved</option><option value="COLLECTED">Collected</option><option value="CANCELLED">Cancelled</option>
          </select>
          <select value={providerId} onChange={(event) => { setProviderId(event.target.value); setPage(1); }} className={inputClass} aria-label="Filter by provider">
            <option value="">All providers</option>{providers.map((provider) => <option key={provider._id} value={provider._id}>{provider.name}</option>)}
          </select>
          <select value={customerId} onChange={(event) => { setCustomerId(event.target.value); setPage(1); }} className={inputClass} aria-label="Filter by customer">
            <option value="">All customers</option>{customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.name} · {customer.email}</option>)}
          </select>
          <label className="text-[10px] font-bold text-[#6d7a77]">From date<input type="date" value={startDate} onChange={(event) => { setStartDate(event.target.value); setPage(1); }} className={`${inputClass} mt-1 text-sm font-normal text-[#131b2e]`} /></label>
          <label className="text-[10px] font-bold text-[#6d7a77]">To date<input type="date" value={endDate} onChange={(event) => { setEndDate(event.target.value); setPage(1); }} className={`${inputClass} mt-1 text-sm font-normal text-[#131b2e]`} /></label>
          <select value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }} className={inputClass} aria-label="Sort reservations">
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
          </select>
          <button type="button" onClick={clearFilters} className={secondaryButton}>Clear filters</button>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-[#3d4947]">Loading reservations…</p> : reservations.length === 0 ? <p className="py-8 text-center text-sm text-[#6d7a77]">No reservations match those filters.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-xs">
              <thead className="border-b border-[#eaedff] text-[10px] uppercase tracking-wider text-[#6d7a77]">
                <tr><th className="pb-3 pr-4">Reservation</th><th className="pb-3 pr-4">Customer</th><th className="pb-3 pr-4">Provider</th><th className="pb-3 pr-4">Quantity</th><th className="pb-3 pr-4">Estimated total</th><th className="pb-3 pr-4">Created</th><th className="pb-3 pr-4">Status</th><th className="pb-3 text-right">Details</th></tr>
              </thead>
              <tbody className="divide-y divide-[#eaedff]">
                {reservations.map((reservation) => (
                  <tr key={reservation._id}>
                    <td className="py-3 pr-4"><button type="button" onClick={() => openDetails(reservation)} className="font-bold text-[#00685f] hover:underline">{reservation._id.slice(-8).toUpperCase()}</button><p className="mt-1 text-[10px] text-[#6d7a77]">{reservation.listing?.title || "Listing unavailable"}</p></td>
                    <td className="py-3 pr-4 text-[#3d4947]">{reservation.user?.name || "Customer unavailable"}<p className="mt-1 text-[10px] text-[#6d7a77]">{reservation.user?.email || ""}</p></td>
                    <td className="py-3 pr-4 text-[#3d4947]">{reservation.listing?.provider?.name || "Provider unavailable"}</td>
                    <td className="py-3 pr-4 text-[#3d4947]">{reservation.quantity}</td>
                    <td className="py-3 pr-4 font-bold text-[#131b2e]">{currency(reservation.estimatedAmount)}</td>
                    <td className="py-3 pr-4 text-[#3d4947]">{date(reservation.createdAt)}</td>
                    <td className="py-3 pr-4"><StatusPill status={reservation.status} /></td>
                    <td className="py-3 text-right"><button type="button" onClick={() => openDetails(reservation)} className={secondaryButton}>View</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && <div className="mt-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>}
      </Panel>

      {details && (
        <Modal title={`Reservation ${details.reservation._id.slice(-8).toUpperCase()}`} onClose={() => setDetails(null)}>
          {detailsLoading ? <p className="text-sm text-[#3d4947]">Loading reservation details…</p> : details.error ? <Message error>{details.error}</Message> : details.data && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-white p-4"><div><p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">Status</p><div className="mt-2"><StatusPill status={details.data.status} /></div></div><div className="text-right"><p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">Verified at</p><p className="mt-2 text-sm font-semibold text-[#131b2e]">{date(details.data.pickupVerifiedAt)}</p></div></div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[["Customer", details.data.user?.name], ["Customer email", details.data.user?.email], ["Provider", details.data.listing?.provider?.name], ["Provider email", details.data.listing?.provider?.email], ["Listing", details.data.listing?.title], ["Category", details.data.listing?.category], ["Quantity", details.data.quantity], ["Current unit price", currency(details.data.unitRescuePrice)], ["Estimated total", currency(details.data.estimatedAmount)], ["Reservation date", date(details.data.createdAt)], ["Pickup location", details.data.listing?.pickupLocation], ["Pickup window expires", date(details.data.listing?.expiryTime)]].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-[#eaedff] bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">{label}</p><p className="mt-1 break-words text-sm font-semibold text-[#131b2e]">{value || "—"}</p></div>
                ))}
              </div>
              <p className="rounded-xl bg-[#eaedff] p-3 text-xs leading-relaxed text-[#3d4947]">
                Pickup codes are intentionally not exposed in administrator views. {details.data.status === "COLLECTED" ? "The collection timestamp is shown above." : "Pickup verification remains a Provider-only workflow."}
              </p>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
