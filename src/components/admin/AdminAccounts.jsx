import { useEffect, useState } from "react";
import { adminApi, queryString } from "../../services/adminApi";
import { Message, Modal, PageHeading, Pagination, Panel, primaryButton, secondaryButton, StatusPill } from "./AdminUI";

const date = (value) => value ? new Date(value).toLocaleDateString() : "—";

export default function AdminAccounts({ providers = false }) {
  const [accounts, setAccounts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [details, setDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [confirmAccount, setConfirmAccount] = useState(null);
  const [savingId, setSavingId] = useState("");

  const basePath = providers ? "/providers" : "/users";

  const loadAccounts = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await adminApi(`${basePath}${queryString({
        page,
        limit: 20,
        search,
        status: status === "ALL" ? "" : status,
        role: providers ? "" : "USER",
      })}`);
      setAccounts(providers ? result.providers : result.users);
      setPagination(result.pagination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [basePath, page, search, status]);

  const openDetails = async (account) => {
    setDetailsLoading(true);
    setDetails({ account, data: null, error: "" });
    try {
      const result = await adminApi(`${basePath}/${account._id}`);
      setDetails({ account, data: providers ? result.provider : result.user, error: "" });
    } catch (requestError) {
      setDetails({ account, data: null, error: requestError.message });
    } finally {
      setDetailsLoading(false);
    }
  };

  const updateStatus = async () => {
    if (!confirmAccount || savingId) return;
    setSavingId(confirmAccount._id);
    setError("");
    setNotice("");
    try {
      const accountStatus = confirmAccount.accountStatus === "BLOCKED" ? "ACTIVE" : "BLOCKED";
      const result = await adminApi(`/users/${confirmAccount._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ accountStatus }),
      });
      setNotice(result.message);
      setConfirmAccount(null);
      await loadAccounts();
      if (details?.account._id === confirmAccount._id && details.data) {
        setDetails({ ...details, data: { ...details.data, accountStatus } });
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSavingId("");
    }
  };

  const title = providers ? "Provider management" : "Customer management";

  return (
    <div className="flex flex-col gap-6">
      <PageHeading
        eyebrow={providers ? "Provider accounts" : "Customer accounts"}
        title={title}
        description={providers ? "Review provider profiles, their listings, and reservation activity." : "Search customer profiles and manage account access."}
      />
      <Message>{notice}</Message>
      <Message error>{error}</Message>
      <Panel>
        <div className="mb-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_200px]">
          <label className="sr-only" htmlFor={providers ? "provider-search" : "customer-search"}>Search accounts</label>
          <input id={providers ? "provider-search" : "customer-search"} value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search name, email, phone, or location" className="w-full rounded-full border border-[#dae2fd] bg-[#f2f3ff] px-4 py-2.5 text-sm outline-none focus:border-[#008378]" />
          <select aria-label="Filter by account status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="rounded-full border border-[#dae2fd] bg-white px-4 py-2.5 text-sm">
            <option value="ALL">All account statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="BLOCKED">Blocked</option>
          </select>
        </div>
        {loading ? <p className="py-8 text-center text-sm text-[#3d4947]">Loading accounts…</p> : accounts.length === 0 ? <p className="py-8 text-center text-sm text-[#6d7a77]">No accounts match those filters.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-[#eaedff] text-[10px] uppercase tracking-wider text-[#6d7a77]">
                <tr>
                  <th className="pb-3 pr-4">Account</th>
                  <th className="pb-3 pr-4">Contact</th>
                  <th className="pb-3 pr-4">{providers ? "Listings" : "Location"}</th>
                  {providers && <th className="pb-3 pr-4">Reservations</th>}
                  <th className="pb-3 pr-4">Joined</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eaedff]">
                {accounts.map((account) => (
                  <tr key={account._id}>
                    <td className="py-3 pr-4">
                      <p className="font-bold text-[#131b2e]">{account.name}</p>
                      <p className="mt-1 text-[10px] text-[#6d7a77]">{account.email}</p>
                    </td>
                    <td className="py-3 pr-4 text-[#3d4947]">{account.phone || "—"}</td>
                    <td className="py-3 pr-4 text-[#3d4947]">{providers ? account.listingCount : account.location || "—"}</td>
                    {providers && <td className="py-3 pr-4 text-[#3d4947]">{account.reservationsCount} total · {account.collectedOrders} collected</td>}
                    <td className="py-3 pr-4 text-[#3d4947]">{date(account.createdAt)}</td>
                    <td className="py-3 pr-4"><StatusPill status={account.accountStatus || "ACTIVE"} /></td>
                    <td className="py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => openDetails(account)} className={secondaryButton}>View</button>
                        <button type="button" onClick={() => setConfirmAccount(account)} className={account.accountStatus === "BLOCKED" ? secondaryButton : "rounded-full bg-[#ffdad6]/70 px-4 py-2.5 text-xs font-bold text-[#ba1a1a] hover:bg-[#ffdad6]"}>
                          {account.accountStatus === "BLOCKED" ? "Unblock" : "Block"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!loading && <div className="mt-4"><Pagination pagination={pagination} onPageChange={setPage} /></div>}
      </Panel>

      {confirmAccount && (
        <Modal title={confirmAccount.accountStatus === "BLOCKED" ? "Reactivate account?" : "Block account?"} onClose={() => setConfirmAccount(null)}>
          <p className="text-sm leading-relaxed text-[#3d4947]">
            {confirmAccount.accountStatus === "BLOCKED"
              ? `Restore sign-in and API access for ${confirmAccount.name}?`
              : `Block ${confirmAccount.name} from signing in and using authenticated FoodRescue features?`}
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setConfirmAccount(null)} className={secondaryButton}>Cancel</button>
            <button type="button" onClick={updateStatus} disabled={Boolean(savingId)} className={primaryButton}>{savingId ? "Saving…" : "Confirm"}</button>
          </div>
        </Modal>
      )}

      {details && (
        <Modal title={providers ? "Provider details" : "Customer details"} onClose={() => setDetails(null)}>
          {detailsLoading ? <p className="text-sm text-[#3d4947]">Loading account details…</p> : details.error ? <Message error>{details.error}</Message> : details.data && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {[["Name", details.data.name], ["Email", details.data.email], ["Phone", details.data.phone], ["Location", details.data.location], ["Joined", date(details.data.createdAt)]].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-[#eaedff] bg-white p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">{label}</p>
                    <p className="mt-1 break-words text-sm font-semibold text-[#131b2e]">{value || "—"}</p>
                  </div>
                ))}
                <div className="rounded-xl border border-[#eaedff] bg-white p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">Status</p><div className="mt-1"><StatusPill status={details.data.accountStatus || "ACTIVE"} /></div></div>
              </div>
              {providers && (
                <>
                  <div>
                    <h3 className="mb-2 font-headline text-sm font-bold text-[#131b2e]">Listings ({details.data.listings?.length || 0})</h3>
                    <div className="max-h-44 space-y-2 overflow-y-auto">
                      {details.data.listings?.length ? details.data.listings.map((listing) => (
                        <div key={listing._id} className="flex items-center justify-between gap-3 rounded-xl border border-[#eaedff] bg-white p-3 text-xs">
                          <span className="font-semibold text-[#131b2e]">{listing.title}</span><StatusPill status={listing.adminDeactivated ? "DEACTIVATED" : listing.status} />
                        </div>
                      )) : <p className="text-xs text-[#6d7a77]">No listings found.</p>}
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-2 font-headline text-sm font-bold text-[#131b2e]">Recent reservations</h3>
                    <div className="max-h-44 space-y-2 overflow-y-auto">
                      {details.data.reservations?.length ? details.data.reservations.map((reservation) => (
                        <div key={reservation._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#eaedff] bg-white p-3 text-xs">
                          <span>{reservation.listing?.title || "Listing"} · {reservation.user?.name || "Customer"} · Qty {reservation.quantity}</span><StatusPill status={reservation.status} />
                        </div>
                      )) : <p className="text-xs text-[#6d7a77]">No reservations found.</p>}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
