import { useState, useEffect } from "react";
import { BRAND_LOGO_URL, INITIAL_PROVIDER_BATCHES } from "../data/mockData";
import { ProviderReservationsScreen } from "./ProviderReservationsScreen";
import ProviderListingCreateModal from "./ProviderListingCreateModal";
export const ProviderHubScreen = ({ onSwitchToUserView, onNavigate, onListingCreated }) => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [batches, setBatches] = useState(INITIAL_PROVIDER_BATCHES);
  const [providerListings, setProviderListings] = useState([]);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [providerUser, setProviderUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("user") || "null"); } catch { return null; }
  });
  const [providerReservations, setProviderReservations] = useState([]);
  const pickups = providerReservations.filter((reservation) => reservation.status === "RESERVED");
  const [reservationsLoading, setReservationsLoading] = useState(false);
  const [reservationsLoaded, setReservationsLoaded] = useState(false);
  const [reservationsError, setReservationsError] = useState(null);
  const [manualCode, setManualCode] = useState("");
  const [reservationCodes, setReservationCodes] = useState({});
  const [verifyingReservationId, setVerifyingReservationId] = useState(null);
  const [reservationVerifyMessages, setReservationVerifyMessages] = useState({});
  const [verifyMessage, setVerifyMessage] = useState(null);
  const [showScanModal, setShowScanModal] = useState(false);
  const [showCreateBatchModal, setShowCreateBatchModal] = useState(false);
  const [batchTab, setBatchTab] = useState("today");
  const [newBatchTitle, setNewBatchTitle] = useState("Whole Wheat Sourdough Boules");
  const [newBatchOriginal, setNewBatchOriginal] = useState(160);
  const [newBatchRescue, setNewBatchRescue] = useState(55);
  const [newBatchQty, setNewBatchQty] = useState(10);
  const refreshDashboardData = async () => {
    const token = localStorage.getItem("token");
    if (!token) throw new Error("Please log in as a provider to view your dashboard.");
    const headers = { Authorization: `Bearer ${token}` };
    const [listingsResponse, reservationsResponse] = await Promise.all([
      fetch("http://localhost:5000/api/listings/provider", { headers }),
      fetch("http://localhost:5000/api/reservations/provider", { headers }),
    ]);
    const [listingsData, reservationsData] = await Promise.all([
      listingsResponse.json(),
      reservationsResponse.json(),
    ]);
    if (!listingsResponse.ok || !listingsData.success) throw new Error(listingsData.message || "Failed to load provider listings.");
    if (!reservationsResponse.ok || !reservationsData.success) throw new Error(reservationsData.message || "Failed to load incoming pickups.");
    if (!Array.isArray(listingsData.listings) || !Array.isArray(reservationsData.reservations)) throw new Error("The server returned invalid dashboard data.");
    setProviderListings(listingsData.listings);
    setProviderReservations(reservationsData.reservations);
    try { setProviderUser(JSON.parse(localStorage.getItem("user") || "null")); } catch { setProviderUser(null); }
  };
  useEffect(() => {
    let isCurrent = true;
    (async () => {
      setDashboardLoading(true);
      setDashboardError("");
      try { await refreshDashboardData(); }
      catch (error) { if (isCurrent) setDashboardError(error.message || "Failed to load provider dashboard."); }
      finally { if (isCurrent) setDashboardLoading(false); }
    })();
    return () => { isCurrent = false; };
  }, []);
  useEffect(() => {
    if (activeTab !== "reservations") return;
    let isCurrent = true;
    setReservationsLoaded(false);
    const fetchProviderReservations = async () => {
      setReservationsLoading(true);
      setReservationsError(null);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Please log in as a provider to view reservations.");
        const response = await fetch("http://localhost:5000/api/reservations/provider", {
          headers: { Authorization: `Bearer ${token}` },
        });
        let data;
        try {
          data = await response.json();
        } catch {
          throw new Error("Unable to read the reservations response. Please try again.");
        }
        if (!response.ok) throw new Error(data.message || "Failed to load reservations.");
        if (!Array.isArray(data.reservations)) throw new Error("The server returned an invalid reservations response.");
        if (isCurrent) setProviderReservations(data.reservations);
      } catch (error) {
        if (isCurrent) setReservationsError(error.message || "Failed to load reservations.");
      } finally {
        if (isCurrent) {
          setReservationsLoading(false);
          setReservationsLoaded(true);
        }
      }
    };
    fetchProviderReservations();
    return () => { isCurrent = false; };
  }, [activeTab]);
  useEffect(() => {
    if (activeTab !== "listings") return;
    setActiveTab("dashboard");
    onNavigate?.("provider-listings");
  }, [activeTab, onNavigate]);
  const handleManualVerify = (codeToVerify) => handleVerifyPickupCode(codeToVerify || manualCode);
  const handleVerifyPickupCode = async (rawCode, reservationId = null) => {
    const pickupCode = (rawCode || "").trim().toUpperCase();
    if (!pickupCode) {
      if (reservationId) setReservationVerifyMessages((current) => ({ ...current, [reservationId]: { type: "error", message: "Enter the pickup code." } }));
      else setVerifyMessage("Enter a pickup code.");
      return;
    }
    setVerifyingReservationId(reservationId || "manual");
    setVerifyMessage(null);
    if (reservationId) setReservationVerifyMessages((current) => ({ ...current, [reservationId]: null }));
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please log in as a provider to verify pickups.");
      const response = await fetch("http://localhost:5000/api/reservations/verify", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ pickupCode }),
      });
      let data;
      try { data = await response.json(); }
      catch { throw new Error("Unable to read the verification response. Please try again."); }
      if (!response.ok || !data.success) throw new Error(data.message || "Pickup verification failed.");
      try {
        await refreshDashboardData();
        setDashboardError("");
      } catch (refreshError) {
        setDashboardError(`Pickup verified, but dashboard refresh failed: ${refreshError.message || "Please reload the page."}`);
      }
      setManualCode("");
      setVerifyMessage(data.message || "Pickup verified successfully.");
      if (reservationId) setReservationVerifyMessages((current) => ({ ...current, [reservationId]: { type: "success", message: data.message || "Pickup verified successfully." } }));
    } catch (error) {
      const message = error.message || "Pickup verification failed.";
      setVerifyMessage(message);
      if (reservationId) setReservationVerifyMessages((current) => ({ ...current, [reservationId]: { type: "error", message } }));
    } finally {
      setVerifyingReservationId(null);
    }
  };
  const handleVerifyReservation = async (reservation) => {
    await handleVerifyPickupCode(reservationCodes[reservation._id], reservation._id);
    setReservationCodes((current) => ({ ...current, [reservation._id]: "" }));
  };
  if (activeTab === "reservations") {
    return <ProviderReservationsScreen onBack={() => setActiveTab("dashboard")} />;
  }
  return <div className="min-h-screen bg-[#faf8ff] text-[#131b2e] flex">      {
    /* LEFT SIDEBAR (Fixed, w-60) */
  }      <aside className="fixed left-0 top-0 h-full w-60 bg-[#f2f3ff] z-50 flex flex-col justify-between py-6 shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-r border-[#eaedff]">        <div className="flex flex-col gap-6 px-4">          {
    /* Brand header */
  }          <div className="flex items-center gap-2 px-2">            <img alt="FoodRescue Logo" className="h-8 w-auto object-contain" src={BRAND_LOGO_URL} />            <span className="font-headline font-bold text-base text-[#131b2e]">              Provider Hub            </span>          </div>          {
    /* Navigation links */
  }          <nav className="flex flex-col gap-1">            <button onClick={() => setActiveTab("dashboard")} className={`flex items-center gap-3 px-4 py-2.5 rounded-full transition-all text-xs cursor-pointer ${activeTab === "dashboard" ? "bg-[#008378] text-white font-bold shadow-xs" : "text-[#3d4947] hover:bg-[#e2e7ff] hover:text-[#131b2e] font-medium"}`}>              <span className="material-symbols-outlined text-[20px]">grid_view</span>              <span>Dashboard</span>            </button>            <button onClick={() => setActiveTab("listings")} className={`flex items-center gap-3 px-4 py-2.5 rounded-full transition-all text-xs cursor-pointer ${activeTab === "listings" ? "bg-[#008378] text-white font-bold shadow-xs" : "text-[#3d4947] hover:bg-[#e2e7ff] hover:text-[#131b2e] font-medium"}`}>              <span className="material-symbols-outlined text-[20px]">inventory_2</span>              <span>Surplus Listings</span>            </button>            <button onClick={() => setActiveTab("reservations")} className={`flex items-center gap-3 px-4 py-2.5 rounded-full transition-all text-xs cursor-pointer ${activeTab === "reservations" ? "bg-[#008378] text-white font-bold shadow-xs" : "text-[#3d4947] hover:bg-[#e2e7ff] hover:text-[#131b2e] font-medium"}`}>              <span className="material-symbols-outlined text-[20px]">qr_code_scanner</span>              <span>Reservations</span>            </button>            <button onClick={() => setActiveTab("analytics")} className={`flex items-center gap-3 px-4 py-2.5 rounded-full transition-all text-xs cursor-pointer ${activeTab === "analytics" ? "bg-[#008378] text-white font-bold shadow-xs" : "text-[#3d4947] hover:bg-[#e2e7ff] hover:text-[#131b2e] font-medium"}`}>              <span className="material-symbols-outlined text-[20px]">bar_chart</span>              <span>Analytics</span>            </button>            <button onClick={() => setActiveTab("settings")} className={`flex items-center gap-3 px-4 py-2.5 rounded-full transition-all text-xs cursor-pointer ${activeTab === "settings" ? "bg-[#008378] text-white font-bold shadow-xs" : "text-[#3d4947] hover:bg-[#e2e7ff] hover:text-[#131b2e] font-medium"}`}>              <span className="material-symbols-outlined text-[20px]">store</span>              <span>Store Settings</span>            </button>          </nav>        </div>        {
    /* Bottom controls */
  }        <div className="px-4 flex flex-col gap-2">
          <button onClick={onSwitchToUserView} className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#eaedff] text-[#3d4947] hover:bg-[#dae2fd] hover:text-[#131b2e] transition-all text-xs font-semibold cursor-pointer">
            <span className="material-symbols-outlined text-[18px]">sync_alt</span>
            <span>Switch to Customer View</span>
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#ffdad6]/60 text-[#ba1a1a] hover:bg-[#ffdad6] transition-all text-xs font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>Logout</span>
          </button>
          <div className="flex items-center gap-2 px-2 pt-1">
            <div className="w-2 h-2 rounded-full bg-[#008378] animate-pulse" />
            <span className="text-[11px] font-bold text-[#6d7a77] uppercase tracking-wider">
              Kitchen Online
            </span>
          </div>
        </div>      </aside>      {
    /* MAIN CONTAINER (offset by 60 = 240px) */
  }      <div className="pl-60 w-full flex flex-col min-h-screen">        {
    /* Top Header */
  }        <header className="sticky top-0 h-16 bg-[#faf8ff]/85 backdrop-blur-xl border-b border-[#eaedff] shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between px-8"><div className="font-headline font-bold text-sm text-[#131b2e]">FoodRescue Provider Dashboard</div><div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaedff] text-xs font-bold text-[#00685f]">{(providerUser?.name || "P").slice(0, 1).toUpperCase()}</div><div className="hidden sm:flex flex-col"><span className="text-xs font-bold text-[#131b2e]">{providerUser?.name || "Provider"}</span><span className="text-[10px] text-[#6d7a77]">{providerUser?.location || ""}</span></div></div></header>        {
    /* Content Area */
  }        <main className="w-full px-8 py-8 flex flex-col gap-6">          {
    /* Verification feedback message */
  }          {verifyMessage && <div className="p-4 rounded-2xl bg-[#f4fffc] border border-[#00685f] text-[#00201d] text-xs font-bold flex items-center justify-between shadow-sm animate-fadeIn">              <div className="flex items-center gap-2">                <span className="material-symbols-outlined text-[#00685f]">check_circle</span>                <span>{verifyMessage}</span>              </div>              <button onClick={() => setVerifyMessage(null)} className="text-[#6d7a77] hover:text-[#131b2e]">                ?              </button>            </div>}          {
    /* Top Welcome & Status Banner */
  }          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pt-2"><div className="flex flex-col gap-1 max-w-2xl"><h1 className="font-headline text-2xl sm:text-3xl font-bold text-[#131b2e] tracking-tight">Welcome, {providerUser?.name || "Provider"}</h1><p className="text-xs sm:text-sm text-[#3d4947]">Here&apos;s your current inventory and incoming pickups.</p></div><div className="flex items-center gap-3 flex-wrap"><button onClick={() => setShowScanModal(true)} type="button" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#e2e7ff] hover:bg-[#dae2fd] text-[#131b2e] transition-all font-headline font-bold text-xs shadow-xs active:scale-95 cursor-pointer"><span className="material-symbols-outlined text-[#00685f] text-[20px]">qr_code_scanner</span><span>Scan Customer QR</span></button><button onClick={() => setShowCreateBatchModal(true)} type="button" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00685f] hover:bg-[#008378] text-white font-headline font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"><span className="material-symbols-outlined text-[20px]">add_circle</span><span>Create Surplus Listing</span></button></div></div>            {
  } {
    /* Provider metrics */
  }          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
      ["Listings", dashboardLoading || dashboardError ? "—" : providerListings.length, "Owned by your account", "inventory_2"],
      ["Quantity listed", dashboardLoading || dashboardError ? "—" : providerListings.reduce((total, listing) => total + listing.quantity, 0), "Across your listings", "inventory"],
      ["Remaining", dashboardLoading || dashboardError ? "—" : providerListings.reduce((total, listing) => total + listing.remainingQuantity, 0), "Available to reserve", "inventory"],
      ["Waiting pickups", dashboardLoading || dashboardError ? "—" : pickups.length, "Reservations to collect", "qr_code_scanner"],
    ].map(([label, value, caption, icon]) => <article key={label} className="rounded-2xl border border-[#dae2fd] bg-white p-5 shadow-xs"><div className="flex items-start justify-between"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaedff] text-[#00685f]"><span className="material-symbols-outlined text-[22px]">{icon}</span></div><span className="text-[10px] font-bold text-[#6d7a77]">Provider</span></div><div className="mt-4"><div className="font-headline text-3xl font-extrabold text-[#131b2e]">{value}</div><h2 className="mt-1 text-xs font-bold text-[#3d4947]">{label}</h2><p className="mt-1 text-xs text-[#6d7a77]">{caption}</p></div></article>)}</div>          {
    /* Main Workstation Layout: 65% Table / 35% Live Queue */
  }          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">            {
    /* Left: Active Surplus Batches (8 cols) */
  }            <div className="lg:col-span-8 flex flex-col gap-4">              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#dae2fd]">                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-2 border-b border-[#eaedff]">                  <div>                    <h2 className="font-headline text-lg font-bold text-[#131b2e]">                      Active Surplus Batches                    </h2>                    <p className="text-xs text-[#3d4947]">                      Inventory release status, claim velocity, and quick controls                    </p>                  </div>                  <div className="inline-flex items-center gap-1 bg-[#f2f3ff] p-1 rounded-full text-xs font-bold">                    <button onClick={() => setBatchTab("today")} className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${batchTab === "today" ? "bg-white text-[#131b2e] shadow-xs" : "text-[#6d7a77] hover:text-[#131b2e]"}`} type="button">                      Today                    </button>                    <button onClick={() => setBatchTab("past")} className={`px-3 py-1 rounded-full cursor-pointer transition-colors ${batchTab === "past" ? "bg-white text-[#131b2e] shadow-xs" : "text-[#6d7a77] hover:text-[#131b2e]"}`} type="button">                      Past Batches                    </button>                  </div>                </div>                {
    /* Batch rows */
  }                <div className="mt-4 flex flex-col gap-3">{dashboardLoading ? <p>Loading your listings...</p> : dashboardError ? <p role="alert">{dashboardError}</p> : providerListings.length === 0 ? <p>You have no listings yet.</p> : providerListings.map((listing) => <article key={listing._id} className="rounded-xl border border-[#eaedff] bg-[#f2f3ff]/70 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="font-headline text-sm font-bold text-[#131b2e]">{listing.title}</h3><p className="mt-1 text-xs text-[#3d4947]">{listing.category} · {listing.pickupLocation}</p></div><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#00685f]">{listing.status}</span></div><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#3d4947]"><span>Quantity: {listing.quantity}</span><span>Remaining: {listing.remainingQuantity}</span><span>Expires: {listing.expiryTime ? new Date(listing.expiryTime).toLocaleString() : "—"}</span>{listing.rescuePriority && <span>Rescue priority: {listing.rescuePriority}</span>}</div></article>)}</div></div>              {
    /* Live Kitchen Operations Notice */
              }            </div>            {
    /* Right: Live Pickup Queue (4 cols) */
  }            <div className="lg:col-span-4 flex flex-col gap-4">              <div className="bg-white rounded-2xl p-6 shadow-xs border border-[#dae2fd] flex flex-col gap-4">                <div className="flex items-center justify-between">                  <div className="flex items-center gap-2">                    <span className="w-2.5 h-2.5 rounded-full bg-[#00685f] animate-pulse" />                    <h2 className="font-headline text-lg font-bold text-[#131b2e]">                      Incoming Pickups                    </h2>                  </div>                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#eaedff] text-[#3d4947]">                    {pickups.length} Waiting                  </span>                </div>                {
    /* Quick Manual Code Entry */
  }                <form onSubmit={(event) => { event.preventDefault(); handleManualVerify(); }} className="bg-[#f2f3ff] p-2 rounded-xl flex items-center gap-2 border border-[#eaedff]"><span className="material-symbols-outlined text-[#6d7a77] text-[20px] pl-1">search</span><input value={manualCode} onChange={(event) => setManualCode(event.target.value)} className="w-full bg-transparent text-xs text-[#131b2e] placeholder:text-[#6d7a77] focus:outline-none font-bold uppercase tracking-wider" placeholder="Enter pickup code" type="text" /><button type="submit" disabled={verifyingReservationId === "manual"} className="px-3 py-1 bg-[#00685f] text-white rounded-full font-headline text-[11px] font-bold shrink-0 hover:bg-[#008378] transition-all cursor-pointer disabled:opacity-60">{verifyingReservationId === "manual" ? "Verifying..." : "Verify"}</button></form>                {
    /* Queue Items */
  }                {dashboardLoading ? <p className="rounded-xl border border-[#eaedff] bg-[#f2f3ff]/70 p-4 text-sm text-[#3d4947]">Loading incoming pickups...</p> : dashboardError ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{dashboardError}</p> : pickups.length === 0 ? <p className="rounded-xl border border-[#eaedff] bg-[#f2f3ff]/70 p-4 text-sm text-[#3d4947]">No incoming pickups.</p> : pickups.map((reservation) => <article key={reservation._id} className="rounded-xl border border-[#eaedff] bg-[#f2f3ff]/70 p-4"><div className="flex items-start justify-between gap-3"><div><h3 className="font-headline text-sm font-bold text-[#131b2e]">{reservation.listing?.title || "Food listing"}</h3><p className="mt-1 text-xs text-[#3d4947]">Customer: {reservation.user?.name || "User"}</p></div><span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#00685f]">{reservation.status}</span></div><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#3d4947]"><span>Quantity: {reservation.quantity}</span><span>Pickup code: <strong className="font-mono">{reservation.pickupCode}</strong></span><span>Reserved: {reservation.createdAt ? new Date(reservation.createdAt).toLocaleString() : "—"}</span></div><button onClick={() => handleVerifyPickupCode(reservation.pickupCode, reservation._id)} type="button" disabled={verifyingReservationId === reservation._id} className="mt-3 w-full rounded-full bg-[#00685f] py-2 text-xs font-bold text-white transition-all hover:bg-[#008378] disabled:cursor-not-allowed disabled:opacity-60">{verifyingReservationId === reservation._id ? "Verifying pickup..." : "Verify Pickup"}</button>{reservationVerifyMessages[reservation._id] && <p role="alert" className="mt-2 text-xs text-red-700">{reservationVerifyMessages[reservation._id].message}</p>}</article>) }                {
    /* Instructions reminder */
  }                <div className="p-3 rounded-xl bg-[#f2f3ff] text-[11px] text-[#3d4947] flex items-start gap-2 border border-[#eaedff]">                  <span className="material-symbols-outlined text-[16px] text-[#00685f] shrink-0 mt-0.5">                    info                  </span>                  <span>                    Payment collected online. Confirm verification code or scan barcode on customer&apos;s                    screen.                  </span>                </div>              </div>            </div>          </div>          {
    /* Bottom Section: Smart Surplus Forecast */
  }          <div className="relative overflow-hidden rounded-2xl bg-white p-6 sm:p-8 shadow-xs border border-[#dae2fd]">            <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-[#00685f]/5 pointer-events-none blur-3xl" />            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">              <div className="flex items-start gap-4 max-w-3xl">                <div className="w-12 h-12 rounded-full bg-[#89f5e7] text-[#00685f] flex items-center justify-center shrink-0 shadow-xs">                  <span className="material-symbols-outlined text-[24px]" style={{ fontVariationSettings: "'FILL' 1" }}>                    auto_graph                  </span>                </div>                <div className="flex flex-col gap-1">                  <div className="flex items-center gap-2">                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#eaedff] text-[#00685f] uppercase tracking-wider">                      Smart Surplus Forecast                    </span>                    <span className="text-xs text-[#6d7a77]">� AI Model v4.2</span>                  </div>                  <h3 className="font-headline text-lg sm:text-xl font-bold text-[#131b2e]">                    Surplus peak expected around 8:00 PM tomorrow.                  </h3>                  <p className="text-xs text-[#3d4947] leading-relaxed">                    Historical kitchen logs indicate ~12 pastry items and 6 specialty breads remain                    unsold on Wednesdays. Schedule tomorrow evening&apos;s rescue release in one tap to                    maximize discovery in Indiranagar.                  </p>                </div>              </div>              {
    /* Action Buttons */
  }              <div className="flex items-center gap-3 shrink-0 flex-wrap">                <button onClick={() => alert("AI Forecast parameters adjusted based on weather & holiday schedule.")} className="px-4 py-2.5 rounded-full bg-[#eaedff] hover:bg-[#dae2fd] text-[#131b2e] font-headline font-bold text-xs transition-all cursor-pointer" type="button">                  Adjust AI Parameters                </button>                <button onClick={() => {
    const scheduledBatch = { id: `batch-${Date.now()}`, title: "Tomorrow 8 PM Sourdough & Viennoiserie Batch", image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAG5P4ti92hXdN4o8yu1cvNX0DWhrPlhhyQlky1EZd8BlGXNmCWxI-QxErroTzfYr1jobLeza9fi_EIY-hNo1fbZkiA4sJnrOB9xcuQxwrcIs_ErMbofmWD8I8uF_SDF_bCqWYGu17RHyzo-mZxY0yZujIM8IubDpKHJIj7JUuA9l6qCJBYrJjROr_XPtm3HqlaQvXNDQ6tJktbT7Jk191PtgAH8fRtTv8F4mRSX3p66soEDW5Jvyd2", status: "live", statusLabel: "Scheduled 8 PM", rescuePrice: 60, originalPrice: 180, claimed: 0, total: 18, percentRescued: 0, note: "18 projected", windowInfo: "Tomorrow 8:15 PM" };
    setBatches([scheduledBatch, ...batches]);
    alert("\u2713 8 PM Rescue batch scheduled! Customers will be notified automatically.");
  }} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00685f] hover:bg-[#008378] text-white font-headline font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer" type="button">                  <span className="material-symbols-outlined text-[18px]">calendar_today</span>                  <span>Schedule 8 PM Batch</span>                </button>              </div>            </div>            {
    /* Sparkline Bar Visualization */
  }            <div className="mt-6 pt-4 border-t border-[#eaedff] bg-[#f2f3ff]/50 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">              <div className="flex items-center gap-4 text-xs text-[#3d4947] flex-wrap">                <span className="font-bold text-[#131b2e] flex items-center gap-1.5">                  <span className="w-2 h-2 rounded-full bg-[#00685f]" /> Wednesday Pattern                </span>                <span>                  Peak Rescue Window: <strong className="text-[#131b2e]">8:15 PM � 9:15 PM</strong>                </span>                <span>�</span>                <span>                  Expected Sellout Velocity: <strong className="text-[#131b2e]">22 mins</strong>                </span>              </div>              {
    /* Sparkline bars */
  }              <div className="flex items-end gap-1.5 h-8">                <div className="w-3 bg-[#dae2fd] rounded-t h-2" title="4 PM" />                <div className="w-3 bg-[#dae2fd] rounded-t h-3" title="5 PM" />                <div className="w-3 bg-[#dae2fd] rounded-t h-4" title="6 PM" />                <div className="w-3 bg-[#89f5e7] rounded-t h-6" title="7 PM" />                <div className="w-3 bg-[#00685f] rounded-t h-8" title="8 PM (Projected Peak)" />                <div className="w-3 bg-[#008378] rounded-t h-7" title="9 PM" />                <div className="w-3 bg-[#dae2fd] rounded-t h-3" title="10 PM" />              </div>            </div>          </div>        </main>      </div>      {
    /* MODAL 1: Scan Customer QR Code */
  }      {showScanModal && <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">            <div className="flex items-center justify-between pb-3 border-b border-[#eaedff]">              <div className="flex items-center gap-2">                <span className="material-symbols-outlined text-[#00685f]">qr_code_scanner</span>                <h3 className="font-headline font-bold text-base text-[#131b2e]">                  Scan Customer QR Pass                </h3>              </div>              <button onClick={() => setShowScanModal(false)} className="p-1 rounded-full text-[#6d7a77] hover:bg-[#f2f3ff]">                ?              </button>            </div>            {
    /* Simulated scanner viewfinder */
  }            <div className="relative w-full h-56 bg-[#131b2e] rounded-2xl overflow-hidden flex flex-col items-center justify-center p-4 text-center">              <div className="w-40 h-40 border-2 border-dashed border-[#89f5e7] rounded-xl relative flex items-center justify-center">                <div className="w-full h-0.5 bg-[#89f5e7] shadow-[0_0_8px_#89f5e7] animate-pulse" />              </div>              <span className="text-[11px] text-[#89f5e7] font-semibold mt-3">                Aim scanner at customer&apos;s phone screen              </span>            </div>            {
    /* Quick verify buttons for test codes */
  }            <div className="space-y-2">              <span className="text-[11px] text-[#6d7a77] font-bold uppercase tracking-wider block">                Quick pickup code shortcuts:              </span>              <div className="flex gap-2">                <button onClick={() => {
    handleManualVerify(pickups[0]?.pickupCode || "");
    setShowScanModal(false);
  }} className="flex-1 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#eaedff] text-xs font-bold text-[#00685f]">                  Scan first incoming pickup                </button>                <button onClick={() => {
    handleManualVerify(pickups[1]?.pickupCode || "");
    setShowScanModal(false);
  }} className="flex-1 py-2 rounded-xl bg-[#f2f3ff] hover:bg-[#eaedff] text-xs font-bold text-[#00685f]">                  Scan second incoming pickup                </button>              </div>            </div>          </div>        </div>}      {
    /* MODAL 2: Create Surplus Listing */
  }      {showCreateBatchModal && <ProviderListingCreateModal title={newBatchTitle} setTitle={setNewBatchTitle} originalPrice={newBatchOriginal} setOriginalPrice={setNewBatchOriginal} rescuePrice={newBatchRescue} setRescuePrice={setNewBatchRescue} quantity={newBatchQty} setQuantity={setNewBatchQty} onClose={() => setShowCreateBatchModal(false)} onCreated={(message) => { setShowCreateBatchModal(false); onListingCreated?.(message); }} />}    </div>;
};
