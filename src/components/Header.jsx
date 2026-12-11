import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export const Header = ({
  currentScreen,
  onNavigate,
  activeReservationCount = 0,
  onOpenHowItWorks,
  onOpenImpact,
  currentNeighborhood,
  onSelectNeighborhood,
}) => {
  const navigate = useNavigate();
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);

  let user = null;
  const token = localStorage.getItem("token");
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  const neighborhoods = [
    "Indiranagar, Bengaluru",
    "Koramangala, Bengaluru",
    "HSR Layout, Bengaluru",
    "Defence Colony, Bengaluru",
    "HAL 2nd Stage, Bengaluru",
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="fixed top-0 w-full z-50 bg-[#faf8ff]/85 backdrop-blur-xl border-b border-[#eaedff] shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="h-20 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        {/* Logo & Neighborhood */}
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-left focus:outline-none cursor-pointer group select-none"
            aria-label="FoodRescue Home"
          >
            <img
              src="/images/foodrescue-logo.svg"
              alt="FoodRescue Logo"
              className="h-8 w-8 sm:h-9 sm:w-9 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-headline font-bold text-xl md:text-2xl text-[#131b2e] tracking-tight">
              FoodRescue
            </span>
          </Link>

          {/* Neighborhood dropdown */}
          <div className="relative hidden xl:block">
            <button
              onClick={() => setShowLocationDropdown(!showLocationDropdown)}
              type="button"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f2f3ff] text-[#3d4947] hover:bg-[#eaedff] hover:text-[#131b2e] transition-colors cursor-pointer text-xs font-semibold"
            >
              <span className="material-symbols-outlined text-[#00685f] text-[18px]">
                location_on
              </span>
              <span>{currentNeighborhood}</span>
              <span className="material-symbols-outlined text-[16px]">
                {showLocationDropdown ? "expand_less" : "expand_more"}
              </span>
            </button>

            {showLocationDropdown && (
              <div className="absolute top-full left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#dae2fd] py-2 z-50">
                <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6d7a77]">
                  Select Zone
                </div>
                {neighborhoods.map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      onSelectNeighborhood(loc);
                      setShowLocationDropdown(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-[#f2f3ff] transition-colors ${
                      loc === currentNeighborhood
                        ? "text-[#00685f] font-bold bg-[#f4fffc]"
                        : "text-[#131b2e]"
                    }`}
                  >
                    <span>{loc}</span>
                    {loc === currentNeighborhood && (
                      <span className="material-symbols-outlined text-[16px] text-[#00685f]">
                        check
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-3">
          <button
            onClick={() => onNavigate("discover")}
            className={`transition-all text-sm font-medium ${
              currentScreen === "discover" || currentScreen === "item-detail"
                ? "bg-[#008378] text-[#f4fffc] font-bold rounded-full px-4 py-2 shadow-sm"
                : "text-[#3d4947] hover:text-[#131b2e] px-3 py-2 rounded-full hover:bg-[#f2f3ff]"
            }`}
          >
            Discover
          </button>

          <button
            onClick={() => onOpenHowItWorks?.()}
            className="text-sm font-medium text-[#3d4947] hover:text-[#131b2e] px-3 py-2 rounded-full hover:bg-[#f2f3ff] transition-colors cursor-pointer"
          >
            How It Works
          </button>

          {token && user?.role === "USER" && (
            <button
              onClick={() => onNavigate("my-reservations")}
              className={`transition-all text-sm font-medium relative ${
                currentScreen === "my-reservations"
                  ? "bg-[#008378] text-[#f4fffc] font-bold rounded-full px-4 py-2 shadow-sm"
                  : "text-[#3d4947] hover:text-[#131b2e] px-3 py-2 rounded-full hover:bg-[#f2f3ff]"
              }`}
            >
              <span>My Reservations</span>
              {activeReservationCount > 0 && currentScreen !== "my-reservations" && (
                <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-[#fd651e] text-white rounded-full">
                  {activeReservationCount}
                </span>
              )}
            </button>
          )}

          {token && user?.role === "PROVIDER" && (
            <>
              <button
                onClick={() => onNavigate("provider-hub")}
                className={`transition-all text-sm font-medium ${
                  currentScreen === "provider-hub"
                    ? "bg-[#008378] text-[#f4fffc] font-bold rounded-full px-4 py-2 shadow-sm"
                    : "text-[#3d4947] hover:text-[#131b2e] px-3 py-2 rounded-full hover:bg-[#f2f3ff]"
                }`}
              >
                Provider Hub
              </button>
              <button
                onClick={() => navigate("/provider/listings")}
                className="text-sm font-medium text-[#3d4947] hover:text-[#131b2e] px-3 py-2 rounded-full hover:bg-[#f2f3ff] transition-colors cursor-pointer"
              >
                My Listings
              </button>
            </>
          )}

          <button
            onClick={() => onOpenImpact?.()}
            className="text-sm font-medium text-[#3d4947] hover:text-[#131b2e] px-3 py-2 rounded-full hover:bg-[#f2f3ff] transition-colors cursor-pointer"
          >
            Impact
          </button>

          {!token && (
            <button
              onClick={() => navigate("/provider/signup")}
              className="text-sm font-medium text-[#00685f] hover:text-[#008378] px-3 py-2 rounded-full hover:bg-[#e5f6f2] transition-colors cursor-pointer font-semibold"
            >
              List Food as Provider
            </button>
          )}
        </nav>

        {/* Right Actions: Auth or Profile */}
        <div className="flex items-center gap-3">
          {token && user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 pl-1">
                <div className="w-8 h-8 rounded-full bg-[#00685f] text-white flex items-center justify-center font-bold text-xs ring-2 ring-[#00685f]/20">
                  {(user.name || "U").slice(0, 1).toUpperCase()}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-bold text-[#131b2e]">
                    {user.name}
                  </span>
                  <span className="text-[10px] text-[#00685f] font-semibold uppercase tracking-wider">
                    {user.role}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-full border border-[#ba1a1a]/30 bg-[#ffdad6]/40 hover:bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold transition-colors cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 text-xs font-bold text-[#00685f] hover:bg-[#f2f3ff] rounded-full transition-colors"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-full bg-[#008378] text-white text-xs font-bold hover:bg-[#00685f] transition-colors shadow-sm"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="md:hidden p-2 rounded-full text-[#3d4947] hover:bg-[#e2e7ff] transition-colors"
            aria-label="Open navigation menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {showMobileMenu ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {showMobileMenu && (
        <div className="md:hidden bg-white border-b border-[#eaedff] px-6 py-4 flex flex-col gap-2 shadow-lg">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-[#6d7a77]">Location:</span>
            <span className="text-xs font-semibold text-[#00685f]">
              {currentNeighborhood}
            </span>
          </div>

          <button
            onClick={() => {
              onNavigate("discover");
              setShowMobileMenu(false);
            }}
            className={`text-left px-3 py-2 text-sm font-semibold rounded-lg ${
              currentScreen === "discover" ? "bg-[#008378] text-white" : "text-[#131b2e]"
            }`}
          >
            Discover Food
          </button>

          <button
            onClick={() => {
              onOpenHowItWorks?.();
              setShowMobileMenu(false);
            }}
            className="text-left px-3 py-2 text-sm font-semibold text-[#131b2e]"
          >
            How It Works
          </button>

          {token && user?.role === "USER" && (
            <button
              onClick={() => {
                onNavigate("my-reservations");
                setShowMobileMenu(false);
              }}
              className={`text-left px-3 py-2 text-sm font-semibold rounded-lg ${
                currentScreen === "my-reservations"
                  ? "bg-[#008378] text-white"
                  : "text-[#131b2e]"
              }`}
            >
              My Reservations
            </button>
          )}

          {token && user?.role === "PROVIDER" && (
            <>
              <button
                onClick={() => {
                  onNavigate("provider-hub");
                  setShowMobileMenu(false);
                }}
                className={`text-left px-3 py-2 text-sm font-semibold rounded-lg ${
                  currentScreen === "provider-hub"
                    ? "bg-[#008378] text-white"
                    : "text-[#131b2e]"
                }`}
              >
                Provider Hub
              </button>
              <button
                onClick={() => {
                  navigate("/provider/listings");
                  setShowMobileMenu(false);
                }}
                className="text-left px-3 py-2 text-sm font-semibold text-[#131b2e]"
              >
                My Listings
              </button>
            </>
          )}

          <button
            onClick={() => {
              onOpenImpact?.();
              setShowMobileMenu(false);
            }}
            className="text-left px-3 py-2 text-sm font-semibold text-[#131b2e]"
          >
            Impact Tracker
          </button>

          <div className="pt-2 border-t border-slate-100">
            {token && user ? (
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-[#53615e]">
                  Logged in as <strong>{user.name}</strong> ({user.role})
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1 rounded-full bg-[#ffdad6] text-[#ba1a1a] text-xs font-bold"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link
                  to="/login"
                  className="flex-1 text-center py-2 rounded-xl bg-[#f2f3ff] text-xs font-bold text-[#00685f]"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 text-center py-2 rounded-xl bg-[#008378] text-xs font-bold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};