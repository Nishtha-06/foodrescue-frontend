import { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";
import { Message, PageHeading, Panel, StatusPill } from "./AdminUI";

const number = (value) => new Intl.NumberFormat().format(value || 0);
const currency = (value) => new Intl.NumberFormat(undefined, {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
}).format(value || 0);

function MetricCard({ label, value, caption, icon }) {
  return (
    <article className="rounded-2xl border border-[#dae2fd] bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaedff] text-[#00685f]">
          <span className="material-symbols-outlined text-[22px]">{icon}</span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">Platform</span>
      </div>
      <p className="mt-4 font-headline text-3xl font-extrabold text-[#131b2e]">{number(value)}</p>
      <h2 className="mt-1 text-xs font-bold text-[#3d4947]">{label}</h2>
      <p className="mt-1 text-xs text-[#6d7a77]">{caption}</p>
    </article>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminApi("/dashboard")
      .then((result) => {
        if (active) setData(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const summary = data?.summary || {};
  const metrics = [
    ["Customers", summary.totalUsers, "Registered customer accounts", "group"],
    ["Active providers", summary.totalProviders, "Provider accounts not blocked", "storefront"],
    ["Active listings", summary.activeListings, "Available, visible food listings", "inventory_2"],
    ["Collected orders", summary.collectedOrders, `${number(summary.rescuedQuantity)} portions rescued`, "volunteer_activism"],
  ];
  const months = data?.monthly || [];
  const maxOrders = Math.max(1, ...months.map((month) => month.reservations));
  const maxCategory = Math.max(1, ...(data?.categories || []).map((category) => category.rescuedQuantity));

  return (
    <div className="flex flex-col gap-6">
      <PageHeading eyebrow="Platform overview" title="Administrator dashboard" description="Live operational totals and recent FoodRescue activity." />
      {error && <Message error>{error}</Message>}
      {loading ? (
        <Panel><p className="text-sm text-[#3d4947]">Loading platform dashboard…</p></Panel>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(([label, value, caption, icon]) => (
              <MetricCard key={label} label={label} value={value} caption={caption} icon={icon} />
            ))}
          </div>
          <div className="grid gap-5 xl:grid-cols-5">
            <Panel title="Reservations by month" description="Last 12 months. Bars represent reservation creation; collected count is shown below." className="xl:col-span-3">
              <div className="flex h-48 items-end gap-2 border-b border-[#eaedff] pb-2 sm:gap-3" role="img" aria-label="Monthly reservation totals for the last 12 months">
                {months.map((month) => (
                  <div key={month.month} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[9px] font-bold text-[#3d4947]">{month.reservations}</span>
                    <div className="flex w-full max-w-7 flex-1 items-end overflow-hidden rounded-t-md bg-[#eaedff]">
                      <div className="w-full rounded-t-md bg-[#008378]" style={{ height: `${Math.max(3, (month.reservations / maxOrders) * 100)}%` }} />
                    </div>
                    <span className="text-[9px] text-[#6d7a77]">{month.label}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#3d4947]">
                <span>Collected: <strong>{number(summary.collectedOrders)}</strong></span>
                <span>Waiting: <strong>{number(summary.pendingReservations)}</strong></span>
                <span>Cancelled: <strong>{number(summary.cancelledReservations)}</strong></span>
              </div>
            </Panel>
            <Panel title="Rescued food by category" description="Completed collections grouped by listing category." className="xl:col-span-2">
              {data.categories?.length ? (
                <div className="space-y-4">
                  {data.categories.slice(0, 6).map((category) => (
                    <div key={category._id}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                        <span className="font-bold text-[#131b2e]">{category._id}</span>
                        <span className="text-[#6d7a77]">{number(category.rescuedQuantity)} portions</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#eaedff]">
                        <div className="h-full rounded-full bg-[#008378]" style={{ width: `${Math.max(2, (category.rescuedQuantity / maxCategory) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-[#6d7a77]">No completed collections to chart yet.</p>}
            </Panel>
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Recent reservations" description={data.amountNote}>
              {data.recentReservations?.length ? (
                <div className="divide-y divide-[#eaedff]">
                  {data.recentReservations.map((reservation) => (
                    <div key={reservation._id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#131b2e]">{reservation.listing?.title || "Listing no longer available"}</p>
                        <p className="mt-1 text-xs text-[#6d7a77]">{reservation.user?.name || "Customer"} · Qty {reservation.quantity} · {reservation.createdAt ? new Date(reservation.createdAt).toLocaleDateString() : "—"}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#3d4947]">{currency(reservation.estimatedAmount)}</span>
                        <StatusPill status={reservation.status} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-[#6d7a77]">No reservations yet.</p>}
            </Panel>
            <Panel title="Recent listings" description={`${number(summary.totalListings)} listings in the system · ${number(summary.blockedAccounts)} blocked customer/provider accounts`}>
              {data.recentListings?.length ? (
                <div className="divide-y divide-[#eaedff]">
                  {data.recentListings.map((listing) => (
                    <div key={listing._id} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#131b2e]">{listing.title}</p>
                        <p className="mt-1 text-xs text-[#6d7a77]">{listing.provider?.name || "Provider"} · {listing.category} · {listing.remainingQuantity}/{listing.quantity} remaining</p>
                      </div>
                      <StatusPill status={listing.adminDeactivated ? "DEACTIVATED" : listing.status} />
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-[#6d7a77]">No listings yet.</p>}
            </Panel>
          </div>
        </>
      ) : (
        <Panel><p className="text-sm text-[#3d4947]">Dashboard data is unavailable.</p></Panel>
      )}
    </div>
  );
}
