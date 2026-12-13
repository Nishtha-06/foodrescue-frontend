import { useState } from "react";
import AdminAccounts from "./AdminAccounts";
import AdminAnalytics from "./AdminAnalytics";
import AdminDashboard from "./AdminDashboard";
import AdminListings from "./AdminListings";
import AdminProfile from "./AdminProfile";
import AdminReservations from "./AdminReservations";
import AdminReviews from "./AdminReviews";
import NotificationCenter from "../NotificationCenter";

const navItems = [
  ["dashboard", "Dashboard", "grid_view"],
  ["customers", "Customers", "group"],
  ["providers", "Providers", "storefront"],
  ["listings", "Listings", "inventory_2"],
  ["reservations", "Reservations", "receipt_long"],
  ["reviews", "Reviews", "rate_review"],
  ["analytics", "Analytics", "bar_chart"],
  ["profile", "Profile & Security", "manage_accounts"],
];

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

export default function AdminHubScreen() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [adminUser, setAdminUser] = useState(readStoredUser);

  const updateStoredProfile = (profile) => {
    const updatedUser = { ...adminUser, ...profile };
    setAdminUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const renderSection = () => {
    if (activeSection === "customers") return <AdminAccounts />;
    if (activeSection === "providers") return <AdminAccounts providers />;
    if (activeSection === "listings") return <AdminListings />;
    if (activeSection === "reservations") return <AdminReservations />;
    if (activeSection === "reviews") return <AdminReviews />;
    if (activeSection === "analytics") return <AdminAnalytics />;
    if (activeSection === "profile") return <AdminProfile onProfileChange={updateStoredProfile} />;
    return <AdminDashboard />;
  };

  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#131b2e]">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col justify-between border-r border-[#eaedff] bg-[#faf8ff] py-5 lg:flex">
        <div className="px-4">
          <a href="/" className="mb-8 flex items-center gap-2 px-2">
            <span className="material-symbols-outlined text-3xl text-[#00685f]">volunteer_activism</span>
            <span className="font-headline text-lg font-bold text-[#131b2e]">FoodRescue</span>
          </a>
          <p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[.16em] text-[#6d7a77]">Administration</p>
          <nav className="flex flex-col gap-1">
            {navItems.map(([id, label, icon]) => (
              <button key={id} type="button" onClick={() => setActiveSection(id)} className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-xs transition-all ${activeSection === id ? "bg-[#008378] font-bold text-white shadow-xs" : "font-medium text-[#3d4947] hover:bg-[#e2e7ff] hover:text-[#131b2e]"}`}>
                <span className="material-symbols-outlined text-[20px]">{icon}</span><span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="px-4">
          <div className="mb-4 rounded-2xl border border-[#dae2fd] bg-white p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6d7a77]">Signed in as</p>
            <p className="mt-1 truncate text-xs font-bold text-[#131b2e]">{adminUser?.name || "Administrator"}</p>
            <p className="mt-0.5 truncate text-[10px] text-[#6d7a77]">{adminUser?.email || ""}</p>
          </div>
          <button type="button" onClick={logout} className="flex w-full items-center gap-2.5 rounded-full bg-[#ffdad6]/60 px-4 py-2.5 text-xs font-semibold text-[#ba1a1a] transition-colors hover:bg-[#ffdad6]">
            <span className="material-symbols-outlined text-[18px]">logout</span>Logout
          </button>
        </div>
      </aside>

      <div className="flex min-h-screen w-full flex-col lg:pl-60">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#eaedff] bg-[#faf8ff]/90 px-4 shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:px-8">
          <div className="font-headline text-sm font-bold text-[#131b2e]">FoodRescue Admin Console</div>
          <div className="flex items-center gap-3">
            <NotificationCenter />
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaedff] text-xs font-bold text-[#00685f]">{(adminUser?.name || "A").slice(0, 1).toUpperCase()}</div>
            <div className="hidden sm:flex sm:flex-col"><span className="text-xs font-bold text-[#131b2e]">{adminUser?.name || "Administrator"}</span><span className="text-[10px] text-[#6d7a77]">ADMIN</span></div>
          </div>
        </header>
        <nav aria-label="Administrator sections" className="sticky top-16 z-30 flex gap-1 overflow-x-auto border-b border-[#eaedff] bg-[#faf8ff] px-3 py-2 lg:hidden">
          {navItems.map(([id, label, icon]) => (
            <button key={id} type="button" onClick={() => setActiveSection(id)} className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-2 text-[11px] font-bold ${activeSection === id ? "bg-[#008378] text-white" : "bg-[#eaedff] text-[#3d4947]"}`}>
              <span className="material-symbols-outlined text-[16px]">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <main className="w-full px-4 py-6 sm:px-8 sm:py-8">{renderSection()}</main>
      </div>
    </div>
  );
}
