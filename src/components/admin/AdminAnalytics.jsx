import { useEffect, useState } from "react";
import { adminApi } from "../../services/adminApi";
import { Message, PageHeading, Panel, StatusPill } from "./AdminUI";

const number = (value) => new Intl.NumberFormat().format(value || 0);

function AnalyticsMetric({ label, value, caption, icon }) {
  return (
    <article className="rounded-2xl border border-[#dae2fd] bg-white p-5 shadow-xs">
      <div className="flex items-center justify-between"><span className="material-symbols-outlined text-2xl text-[#00685f]">{icon}</span><span className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">Actual</span></div>
      <p className="mt-4 font-headline text-3xl font-extrabold text-[#131b2e]">{number(value)}</p>
      <h2 className="mt-1 text-xs font-bold text-[#3d4947]">{label}</h2>
      <p className="mt-1 text-xs text-[#6d7a77]">{caption}</p>
    </article>
  );
}

export default function AdminAnalytics() {
  const [overview, setOverview] = useState(null);
  const [months, setMonths] = useState([]);
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi("/analytics/overview"),
      adminApi("/analytics/monthly"),
      adminApi("/analytics/categories"),
      adminApi("/analytics/providers"),
    ]).then(([overviewResult, monthResult, categoryResult, providerResult]) => {
      if (!active) return;
      setOverview(overviewResult.summary);
      setMonths(monthResult.months);
      setCategories(categoryResult.categories);
      setProviders(providerResult.providers);
    }).catch((requestError) => {
      if (active) setError(requestError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const maxReservations = Math.max(1, ...months.map((month) => month.reservations));
  const maxRescued = Math.max(1, ...months.map((month) => month.rescuedQuantity));
  const maxCategory = Math.max(1, ...categories.map((category) => category.rescuedQuantity));

  return (
    <div className="flex flex-col gap-6">
      <PageHeading eyebrow="Platform reporting" title="Analytics and reports" description="MongoDB-derived account, reservation, collection, and category activity." />
      <Message error>{error}</Message>
      {loading ? <Panel><p className="text-sm text-[#3d4947]">Loading analytics…</p></Panel> : overview ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <AnalyticsMetric label="Total customers" value={overview.totalUsers} caption="Registered customer accounts" icon="group" />
            <AnalyticsMetric label="Active providers" value={overview.totalProviders} caption="Provider accounts not blocked" icon="storefront" />
            <AnalyticsMetric label="Collected orders" value={overview.collectedOrders} caption="Successfully completed pickups" icon="task_alt" />
            <AnalyticsMetric label="Food rescued" value={overview.rescuedQuantity} caption="Portions from collected reservations" icon="volunteer_activism" />
          </div>
          <Panel title="Monthly reservation and rescue trends" description="Last 12 calendar months. Each month shows total reservations and collected portions.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-6">
              {months.map((month) => (
                <article key={month.month} className="rounded-xl border border-[#eaedff] bg-[#f2f3ff]/70 p-3">
                  <div className="flex items-center justify-between"><h3 className="text-xs font-bold text-[#131b2e]">{month.label} {month.month.slice(0, 4)}</h3><span className="text-[9px] text-[#6d7a77]">{number(month.newUsers + month.newProviders)} new accounts</span></div>
                  <div className="mt-4 flex h-24 items-end gap-2" role="img" aria-label={`${month.label}: ${month.reservations} reservations, ${month.rescuedQuantity} portions collected`}>
                    <div className="flex h-full flex-1 items-end rounded-t bg-[#eaedff]"><div className="w-full rounded-t bg-[#008378]" style={{ height: `${Math.max(3, (month.reservations / maxReservations) * 100)}%` }} /></div>
                    <div className="flex h-full flex-1 items-end rounded-t bg-[#eaedff]"><div className="w-full rounded-t bg-[#89cfc5]" style={{ height: `${Math.max(3, (month.rescuedQuantity / maxRescued) * 100)}%` }} /></div>
                  </div>
                  <div className="mt-2 flex justify-between text-[10px] text-[#3d4947]"><span>Orders {number(month.reservations)}</span><span>Rescued {number(month.rescuedQuantity)}</span></div>
                  <p className="mt-1 text-[9px] text-[#6d7a77]">{number(month.newUsers)} customers · {number(month.newProviders)} providers joined</p>
                </article>
              ))}
            </div>
            <div className="mt-4 flex gap-4 text-xs text-[#3d4947]"><span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-[#008378]" /> Reservations</span><span className="inline-flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-[#89cfc5]" /> Rescued portions</span></div>
          </Panel>
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title="Category performance" description="Collected reservations and rescued portions by food listing category.">
              {categories.length ? (
                <div className="space-y-4">
                  {categories.map((category) => (
                    <div key={category._id}>
                      <div className="flex justify-between gap-3 text-xs"><span className="font-bold text-[#131b2e]">{category._id}</span><span className="text-[#6d7a77]">{number(category.collectedOrders)} orders · {number(category.rescuedQuantity)} portions</span></div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#eaedff]"><div className="h-full rounded-full bg-[#008378]" style={{ width: `${Math.max(2, (category.rescuedQuantity / maxCategory) * 100)}%` }} /></div>
                    </div>
                  ))}
                </div>
              ) : <p className="text-sm text-[#6d7a77]">No collected reservations to report.</p>}
            </Panel>
            <Panel title="Provider contribution" description="Top providers by rescued portions. Aggregated from collected reservations.">
              {providers.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[400px] text-left text-xs">
                    <thead className="border-b border-[#eaedff] text-[10px] uppercase tracking-wider text-[#6d7a77]"><tr><th className="pb-3 pr-3">Provider</th><th className="pb-3 pr-3">Collected orders</th><th className="pb-3">Portions</th></tr></thead>
                    <tbody className="divide-y divide-[#eaedff]">{providers.map((provider, index) => (
                      <tr key={provider.providerId}><td className="py-3 pr-3"><span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#eaedff] text-[10px] font-bold text-[#00685f]">{index + 1}</span><span className="font-bold text-[#131b2e]">{provider.name}</span><p className="ml-8 mt-1 text-[10px] text-[#6d7a77]">{provider.email || "No account email"}</p></td><td className="py-3 pr-3 text-[#3d4947]">{number(provider.collectedOrders)}</td><td className="py-3 font-bold text-[#131b2e]">{number(provider.rescuedQuantity)}</td></tr>
                    ))}</tbody>
                  </table>
                </div>
              ) : <p className="text-sm text-[#6d7a77]">No provider collection data yet.</p>}
            </Panel>
          </div>
          <Panel title="Operational snapshot" description="Current reservation and listing states.">
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3"><StatusPill status="RESERVED" /><strong className="text-sm text-[#131b2e]">{number(overview.pendingReservations)}</strong><span className="text-xs text-[#6d7a77]">pending reservations</span></div>
              <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3"><StatusPill status="CANCELLED" /><strong className="text-sm text-[#131b2e]">{number(overview.cancelledReservations)}</strong><span className="text-xs text-[#6d7a77]">cancelled reservations</span></div>
              <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3"><StatusPill status="AVAILABLE" /><strong className="text-sm text-[#131b2e]">{number(overview.activeListings)}</strong><span className="text-xs text-[#6d7a77]">active listings</span></div>
              <div className="flex items-center gap-2 rounded-xl bg-white px-4 py-3"><StatusPill status="BLOCKED" /><strong className="text-sm text-[#131b2e]">{number(overview.blockedAccounts)}</strong><span className="text-xs text-[#6d7a77]">blocked accounts</span></div>
            </div>
          </Panel>
        </>
      ) : <Panel><p className="text-sm text-[#3d4947]">Analytics are unavailable.</p></Panel>}
    </div>
  );
}
