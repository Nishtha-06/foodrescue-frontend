import { useState, useMemo, useEffect } from "react";
import { SURPLUS_ITEMS, INDIRANAGAR_MAP_URL } from "../data/mockData.js";
export const DiscoverScreen = ({
  onSelectItem,
  currentNeighborhood,
  onQuickGrabAll
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [listings,setListings] = useState([])
  const [selectedRadius, setSelectedRadius] = useState("Within 3 km");
  const [radiusDropdownOpen, setRadiusDropdownOpen] = useState(false);
  const [selectedDietaryPill, setSelectedDietaryPill] = useState("all");
  const [selectedCategories, setSelectedCategories] = useState(["All Surplus"]);
  const [maxPrice, setMaxPrice] = useState(150);
  const [pickupWindow, setPickupWindow] = useState("30-60");
  const [dietaryPrefs, setDietaryPrefs] = useState({
    pureVeg: false,
    containsEgg: true,
    halal: false
  });
  const [showMapModal, setShowMapModal] = useState(false);

  const getExpiryText = (expiryTime) => {
    if (!expiryTime) return "Ends soon";
    const diffMs = new Date(expiryTime) - new Date();
    if (diffMs <= 0) return "Expired";
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m left`;
    const diffHours = Math.floor(diffMins / 60);
    const remMins = diffMins % 60;
    return `${diffHours}h ${remMins > 0 ? remMins + "m" : ""} left`;
  };

  //fetch food from backend
  useEffect(() => {
    const fetchListings = async () => {
      try{
        const response = await fetch("http://localhost:5000/api/listings");
        const data = await response.json();

        if(data.success){
          const backendListings = data.listings || [];
          const formattedListings = backendListings.map((item) => {
            const origPrice = Number(item.originalPrice) || 0;
            const resPrice = Number(item.rescuePrice) || 0;
            const discPercent = origPrice > 0 ? Math.round(((origPrice - resPrice) / origPrice) * 100) : 0;
            const cat = item.category || "Surplus Food";

            return {
              ...item,
              providerName: item.provider?.name || item.providerName || "Local Provider",
              dietaryTags: Array.isArray(item.dietaryTags) && item.dietaryTags.length > 0
                ? item.dietaryTags
                : [cat, cat.toLowerCase().includes("veg") ? "Vegetarian" : "All Diets"],
              originalPrice: origPrice,
              rescuePrice: resPrice,
              discountPercent: discPercent,
              mainImage: item.mainImage || "/images/food-placeholder.svg",
              stockLeft: item.remainingQuantity !== undefined ? item.remainingQuantity : item.quantity,
              expiresInText: getExpiryText(item.expiryTime),
              distanceKm: item.distanceKm || 1.2,
            };
          });
          setListings(formattedListings);
        }

      }
      catch(error){
        console.error("Failed to fetch listings:",error);
      }
    }

    fetchListings()
  }, [])

  const radiusOptions = ["Within 1 km", "Within 3 km", "Within 5 km", "All Indiranagar"];
  const resetFilters = () => {
    setSearchQuery("");
    setSelectedRadius("Within 3 km");
    setSelectedDietaryPill("all");
    setSelectedCategories(["All Surplus"]);
    setMaxPrice(150);
    setPickupWindow("30-60");
    setDietaryPrefs({
      pureVeg: false,
      containsEgg: true,
      halal: false
    });
  };
  const handleCategoryToggle = (cat) => {
    if (cat === "All Surplus") {
      setSelectedCategories(["All Surplus"]);
      return;
    }
    let updated = selectedCategories.filter((c) => c !== "All Surplus");
    if (updated.includes(cat)) {
      updated = updated.filter((c) => c !== cat);
      if (updated.length === 0) updated = ["All Surplus"];
    } else {
      updated.push(cat);
    }
    setSelectedCategories(updated);
  };
  const filteredItems = useMemo(() => {
    return listings.filter((item) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.description.toLowerCase().includes(q);
        const matchProvider = item.providerName.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchProvider) return false;
      }
      if (selectedDietaryPill === "vegetarian") {
        if (!item.dietaryTags.some((t) => t.toLowerCase().includes("veg"))) return false;
      } else if (selectedDietaryPill === "vegan") {
        if (!item.dietaryTags.some((t) => t.toLowerCase().includes("vegan"))) return false;
      } else if (selectedDietaryPill === "eggless") {
        if (item.dietaryTags.some((t) => t.toLowerCase().includes("egg"))) return false;
      }
      if (!selectedCategories.includes("All Surplus")) {
        if (!selectedCategories.includes(item.category)) return false;
      }
      // if (item.rescuePrice > maxPrice) return false;
      if (dietaryPrefs.pureVeg) {
        if (!item.dietaryTags.some((t) => t.includes("Pure Veg"))) return false;
      }
      if (dietaryPrefs.halal) {
        if (!item.dietaryTags.some((t) => t.includes("Halal"))) return false;
      }
      return true;
    });
  }, [listings,searchQuery, selectedDietaryPill, selectedCategories, maxPrice, dietaryPrefs]);
  const priorityItems = filteredItems.filter((i) => i.rescuePriority === "HIGH");
  const eveningItems = filteredItems.filter((i) => i.rescuePriority !== "HIGH");
  return <div className="flex flex-col w-full pb-16">
      <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-8 flex flex-col gap-8">
        {
    /* Header & Hero Statement */
  }
        <section className="flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#89f5e7] text-[#00201d] text-[11px] font-bold tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-[#00685f] animate-ping" />
                Live Neighborhood Inventory
              </div>
              <h1 className="font-headline text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#131b2e] tracking-tight">
                Rescue Food Near You in {currentNeighborhood.split(",")[0]}
              </h1>
              <p className="text-base sm:text-lg text-[#3d4947] max-w-2xl font-normal leading-relaxed">
                Fresh, edible surplus food from top bakeries, cafes, and restaurants at 50–70% off.
                Reserve online, pick up before closing.
              </p>
            </div>

            {
    /* Quick Neighborhood Stats Counter */
  }
            <div className="flex items-center gap-3 bg-[#f2f3ff] px-5 py-3 rounded-2xl shadow-sm self-start lg:self-auto border border-[#eaedff]">
              <div className="w-10 h-10 rounded-full bg-[#00685f] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[22px]">eco</span>
              </div>
              <div>
                <span className="font-headline font-bold text-base text-[#131b2e] block leading-tight">
                  186.4 kg CO₂e
                </span>
                <span className="text-xs text-[#3d4947]">Prevented in Bengaluru today</span>
              </div>
            </div>
          </div>

          {
    /* Search & Control Toolbar */
  }
          <div className="bg-white rounded-2xl p-3 shadow-md border border-[#dae2fd]/60 flex flex-wrap lg:flex-nowrap items-center gap-3">
            {
    /* Live Search Field */
  }
            <div className="relative flex-1 min-w-[280px]">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[#6d7a77]">
                search
              </span>
              <input
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full pl-12 pr-4 py-3 bg-[#f2f3ff] rounded-xl text-sm text-[#131b2e] placeholder:text-[#6d7a77] focus:outline-none focus:bg-[#eaedff] transition-all"
    placeholder="Search sourdough, thali boxes, salads, pastries..."
    type="text"
  />
              {searchQuery && <button
    onClick={() => setSearchQuery("")}
    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#6d7a77] hover:text-[#131b2e] bg-white rounded-full p-1"
  >
                  <span className="material-symbols-outlined text-[16px]">close</span>
                </button>}
            </div>

            {
    /* Radius Dropdown Selector */
  }
            <div className="relative">
              <button
    type="button"
    onClick={() => setRadiusDropdownOpen(!radiusDropdownOpen)}
    className="flex items-center gap-2 px-4 py-3 bg-[#f2f3ff] rounded-xl cursor-pointer hover:bg-[#eaedff] transition-colors text-sm font-semibold text-[#131b2e]"
  >
                <span className="material-symbols-outlined text-[#00685f] text-[20px]">near_me</span>
                <span>{selectedRadius}</span>
                <span className="material-symbols-outlined text-[#3d4947] text-[18px]">
                  {radiusDropdownOpen ? "keyboard_arrow_up" : "keyboard_arrow_down"}
                </span>
              </button>

              {radiusDropdownOpen && <div className="absolute top-full left-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-[#dae2fd] py-1 z-30">
                  {radiusOptions.map((opt) => <button
    key={opt}
    onClick={() => {
      setSelectedRadius(opt);
      setRadiusDropdownOpen(false);
    }}
    className={`w-full text-left px-4 py-2 text-xs hover:bg-[#f2f3ff] ${selectedRadius === opt ? "text-[#00685f] font-bold bg-[#f4fffc]" : "text-[#131b2e]"}`}
  >
                      {opt}
                    </button>)}
                </div>}
            </div>

            {
    /* Dietary Pill Filters */
  }
            <div className="flex items-center gap-2 overflow-x-auto py-1 pl-1">
              <button
    onClick={() => setSelectedDietaryPill("all")}
    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${selectedDietaryPill === "all" ? "bg-[#00685f] text-white shadow-sm" : "bg-[#f2f3ff] text-[#3d4947] hover:bg-[#eaedff]"}`}
  >
                All ({filteredItems.length})
              </button>
              <button
    onClick={() => setSelectedDietaryPill("vegetarian")}
    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${selectedDietaryPill === "vegetarian" ? "bg-[#00685f] text-white shadow-sm" : "bg-[#f2f3ff] text-[#3d4947] hover:bg-[#eaedff]"}`}
  >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Vegetarian
              </button>
              <button
    onClick={() => setSelectedDietaryPill("vegan")}
    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer ${selectedDietaryPill === "vegan" ? "bg-[#00685f] text-white shadow-sm" : "bg-[#f2f3ff] text-[#3d4947] hover:bg-[#eaedff]"}`}
  >
                <span className="w-2 h-2 rounded-full bg-teal-400" />
                Vegan
              </button>
              <button
    onClick={() => setSelectedDietaryPill("eggless")}
    className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors shrink-0 cursor-pointer ${selectedDietaryPill === "eggless" ? "bg-[#00685f] text-white shadow-sm" : "bg-[#f2f3ff] text-[#3d4947] hover:bg-[#eaedff]"}`}
  >
                Eggless
              </button>
            </div>
          </div>
        </section>

        {
    /* Discovery Grid (Sticky Sidebar + Fluid Content) */
  }
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
          {
    /* LEFT SIDEBAR FILTERS */
  }
          <aside className="sticky top-28 bg-white p-6 rounded-2xl shadow-sm border border-[#dae2fd]/60 flex flex-col gap-6">
            <div className="flex items-center justify-between pb-3 bg-[#f2f3ff] -mx-6 -mt-6 p-6 rounded-t-2xl">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00685f]">tune</span>
                <span className="font-headline font-bold text-base text-[#131b2e]">Filters</span>
              </div>
              <button
    onClick={resetFilters}
    className="text-xs text-[#00685f] hover:underline font-bold cursor-pointer"
  >
                Reset
              </button>
            </div>

            {
    /* Food Categories */
  }
            <div className="flex flex-col gap-3">
              <span className="text-[11px] font-bold text-[#6d7a77] tracking-wider uppercase">
                Food Categories
              </span>
              <div className="flex flex-col gap-1.5">
                {[
    { name: "All Surplus", count: 24 },
    { name: "Bakery & Bread", count: 11 },
    { name: "Prepared Meals", count: 6 },
    { name: "Fruit & Veg", count: 4 },
    { name: "Cafeteria Boxes", count: 3 }
  ].map((cat) => {
    const isChecked = selectedCategories.includes(cat.name);
    return <label
      key={cat.name}
      className="flex items-center justify-between p-2 rounded-lg hover:bg-[#f2f3ff] cursor-pointer transition-colors"
    >
                      <span className="flex items-center gap-2 text-xs text-[#131b2e] font-medium">
                        <input
      checked={isChecked}
      onChange={() => handleCategoryToggle(cat.name)}
      className="w-4 h-4 rounded text-[#00685f] focus:ring-0 accent-[#00685f] cursor-pointer"
      type="checkbox"
    />
                        <span className={isChecked ? "font-bold text-[#00685f]" : ""}>
                          {cat.name}
                        </span>
                      </span>
                      <span className="text-xs text-[#6d7a77]">{cat.count}</span>
                    </label>;
  })}
              </div>
            </div>

            <div className="h-px bg-[#eaedff] w-full" />

            {
    /* Max Rescue Price */
  }
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-[#6d7a77] tracking-wider uppercase">
                  Max Rescue Price
                </span>
                <span className="font-headline font-bold text-sm text-[#00685f]">
                  ₹{maxPrice}
                </span>
              </div>
              <input
    className="w-full h-1.5 bg-[#dae2fd] rounded-lg appearance-none cursor-pointer accent-[#00685f]"
    max="250"
    min="20"
    type="range"
    value={maxPrice}
    onChange={(e) => setMaxPrice(Number(e.target.value))}
  />
              <div className="flex items-center gap-2 pt-1">
                <button
    type="button"
    onClick={() => setMaxPrice(30)}
    className="px-2.5 py-1 rounded-full bg-[#f2f3ff] text-[#131b2e] text-[11px] font-bold hover:bg-[#eaedff] transition-colors"
  >
                  Free
                </button>
                <button
    type="button"
    onClick={() => setMaxPrice(50)}
    className="px-2.5 py-1 rounded-full bg-[#f2f3ff] text-[#131b2e] text-[11px] font-bold hover:bg-[#eaedff] transition-colors"
  >
                  &lt; ₹50
                </button>
                <button
    type="button"
    onClick={() => setMaxPrice(100)}
    className="px-2.5 py-1 rounded-full bg-[#f2f3ff] text-[#131b2e] text-[11px] font-bold hover:bg-[#eaedff] transition-colors"
  >
                  &lt; ₹100
                </button>
              </div>
            </div>

            <div className="h-px bg-[#eaedff] w-full" />

            {
    /* Pickup Window */
  }
            <div className="flex flex-col gap-3">
              <span className="text-[11px] font-bold text-[#6d7a77] tracking-wider uppercase">
                Pickup Window
              </span>
              <div className="flex flex-col gap-2">
                {[
    { id: "under-30", label: "Pickup in < 30 mins" },
    { id: "30-60", label: "30\u201360 mins" },
    { id: "tonight", label: "Later Tonight" }
  ].map((win) => <label
    key={win.id}
    className="flex items-center gap-2.5 cursor-pointer text-xs text-[#131b2e]"
  >
                    <input
    checked={pickupWindow === win.id}
    onChange={() => setPickupWindow(win.id)}
    className="text-[#00685f] accent-[#00685f]"
    name="pickupWindow"
    type="radio"
  />
                    <span className={pickupWindow === win.id ? "font-bold text-[#00685f]" : ""}>
                      {win.label}
                    </span>
                  </label>)}
              </div>
            </div>

            <div className="h-px bg-[#eaedff] w-full" />

            {
    /* Dietary Preferences */
  }
            <div className="flex flex-col gap-3">
              <span className="text-[11px] font-bold text-[#6d7a77] tracking-wider uppercase">
                Dietary Preferences
              </span>
              <div className="flex flex-col gap-2">
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#131b2e]">
                  <input
    checked={dietaryPrefs.pureVeg}
    onChange={(e) => setDietaryPrefs((prev) => ({ ...prev, pureVeg: e.target.checked }))}
    className="rounded text-[#00685f] accent-[#00685f]"
    type="checkbox"
  />
                  <span>Pure Veg (No Onion/Garlic)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#131b2e]">
                  <input
    checked={dietaryPrefs.containsEgg}
    onChange={(e) => setDietaryPrefs((prev) => ({ ...prev, containsEgg: e.target.checked }))}
    className="rounded text-[#00685f] accent-[#00685f]"
    type="checkbox"
  />
                  <span>Contains Egg</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#131b2e]">
                  <input
    checked={dietaryPrefs.halal}
    onChange={(e) => setDietaryPrefs((prev) => ({ ...prev, halal: e.target.checked }))}
    className="rounded text-[#00685f] accent-[#00685f]"
    type="checkbox"
  />
                  <span>Halal Certified</span>
                </label>
              </div>
            </div>

            {
    /* Local Map Snapshot Preview */
  }
            <div className="mt-2 rounded-xl bg-[#eaedff] p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between text-[#131b2e]">
                <span className="font-headline font-bold text-xs">Indiranagar Map</span>
                <span className="material-symbols-outlined text-[18px] text-[#00685f]">map</span>
              </div>
              <div
    onClick={() => setShowMapModal(true)}
    className="w-full h-24 bg-cover bg-center rounded-lg shadow-inner relative flex items-center justify-center cursor-pointer group overflow-hidden"
    style={{ backgroundImage: `url('${INDIRANAGAR_MAP_URL}')` }}
  >
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
                <div className="relative px-2.5 py-1 bg-white/95 backdrop-blur rounded-full shadow-sm text-[#131b2e] text-[11px] font-bold flex items-center gap-1 group-hover:scale-105 transition-transform">
                  <span className="material-symbols-outlined text-[#00685f] text-[14px]">
                    my_location
                  </span>
                  <span>6 Spots Around You</span>
                </div>
              </div>
            </div>
          </aside>

          {
    /* MAIN RIGHT CONTENT */
  }
          <main className="flex flex-col gap-8 min-w-0">
            {
    /* Urgent Expiry Banner */
  }
            <div className="w-full bg-[#ffdbce]/60 border border-[#fd651e]/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#a73a00] text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">alarm</span>
                </div>
                <div>
                  <p className="font-headline font-bold text-sm text-[#370e00]">
                    {priorityItems.length > 0
                      ? `${priorityItems.length} Urgent Listing${priorityItems.length > 1 ? "s" : ""} Expiring Soon in ${currentNeighborhood.split(",")[0]}`
                      : `Surplus Food Marketplace in ${currentNeighborhood.split(",")[0]}`}
                  </p>
                  <p className="text-xs text-[#7f2b00]">
                    Fresh kitchen batches ready for pickup. Reserving prevents safe surplus food from going to waste.
                  </p>
                </div>
              </div>
              <button
    onClick={() => {
      if (filteredItems.length > 0) onSelectItem(filteredItems[0]);
      else if (listings.length > 0) onSelectItem(listings[0]);
    }}
    className="shrink-0 px-4 py-2 bg-[#a73a00] text-white rounded-full text-xs font-bold hover:bg-[#fd651e] transition-colors shadow-sm cursor-pointer whitespace-nowrap"
  >
                Quick Reserve First
              </button>
            </div>

            {filteredItems.length === 0 && (
              <div className="bg-white rounded-2xl p-12 text-center border border-[#dae2fd]/60 space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#f2f3ff] text-[#00685f] flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-[24px]">inventory_2</span>
                </div>
                <h3 className="font-headline text-lg font-bold text-[#131b2e]">No surplus food listings match your filters</h3>
                <p className="text-xs text-[#53615e] max-w-sm mx-auto">
                  Try adjusting your search keywords, clearing dietary filters, or checking back soon as local providers post evening batches.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-full bg-[#00685f] text-white text-xs font-bold hover:bg-[#008378] transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            )}

            {
    /* SECTION 1: High Rescue Priority */
  }
            {priorityItems.length > 0 && <section className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between">
                <div className="flex items-center gap-2">
                  <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#131b2e]">
                    High Rescue Priority
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ffdbce] text-[#370e00] text-[11px] font-bold tracking-wide">
                    CRITICAL ({priorityItems.length})
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {priorityItems.map((item) => <article
    key={item._id || item.id}
    onClick={() => onSelectItem(item)}
    className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-[#dae2fd]/60 cursor-pointer"
  >
                    <div>
                      <div className="relative w-full h-44 rounded-xl overflow-hidden mb-3 bg-[#eaedff]">
                        <img
    alt={item.title}
    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    src={item.mainImage}
    loading="lazy"
  />
                        {
    /* Urgent badge */
  }
                        <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-[#a73a00] text-white text-[11px] font-bold flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[14px]">timer</span>
                          <span>{item.expiresInText}</span>
                        </div>
                        {
    /* Distance badge */
  }
                        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur text-[11px] font-bold text-[#131b2e] flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[#00685f] text-[14px]">
                            pin_drop
                          </span>
                          <span>{item.distanceKm} km</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 mb-2">
                        <span className="text-[11px] font-bold text-[#6d7a77] uppercase tracking-wider">
                          {item.providerName}
                        </span>
                        <h3 className="font-headline text-base font-bold text-[#131b2e] group-hover:text-[#00685f] transition-colors leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#3d4947] line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                        <div>
                          Rescue Priority: {item.rescuePriority}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t-0 flex flex-col gap-3">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="font-headline text-xl font-extrabold text-[#00685f]">
                            ₹{item.rescuePrice}
                          </span>
                          <span className="text-sm text-[#6d7a77] line-through">
                            ₹{item.originalPrice}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-[#89f5e7] text-[#00201d] text-[11px] font-bold">
                          {item.discountPercent}% OFF
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[#a73a00] font-bold flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-[#a73a00]" />
                          Only {item.stockLeft} left
                        </span>
                        <button
    onClick={(e) => {
      e.stopPropagation();
      onSelectItem(item);
    }}
    className="px-5 py-2 rounded-full bg-[#00685f] text-white text-xs font-bold hover:bg-[#008378] shadow-sm transition-all cursor-pointer"
  >
                          Reserve Now
                        </button>
                      </div>
                    </div>
                  </article>)}
              </div>
            </section>}

            {
    /* SECTION 2: Available This Evening */
  }
            {eveningItems.length > 0 && <section className="flex flex-col gap-4 pt-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <h2 className="font-headline text-xl sm:text-2xl font-bold text-[#131b2e]">
                    Available This Evening
                  </h2>
                  <p className="text-xs text-[#3d4947] mt-0.5">
                    Standard closing pickups scheduled between 8:30 PM – 10:30 PM.
                  </p>
                </div>
                <span className="text-xs text-[#6d7a77]">{eveningItems.length} items listed</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {eveningItems.map((item) => <article
    key={item._id || item.id}
    onClick={() => onSelectItem(item)}
    className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group border border-[#dae2fd]/60 cursor-pointer"
  >
                    <div>
                      <div className="relative w-full h-44 rounded-xl overflow-hidden mb-3 bg-[#eaedff]">
                        <img
    alt={item.title}
    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
    src={item.mainImage}
    loading="lazy"
  />
                        <div className="absolute top-2.5 right-2.5 px-3 py-1 rounded-full bg-[#ffddb8] text-[#2a1700] text-[11px] font-bold flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[14px]">schedule</span>
                          <span>{item.expiresInText}</span>
                        </div>
                        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 backdrop-blur text-[11px] font-bold text-[#131b2e] flex items-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-[#00685f] text-[14px]">
                            pin_drop
                          </span>
                          <span>{item.distanceKm} km</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 mb-2">
                        <span className="text-[11px] font-bold text-[#6d7a77] uppercase tracking-wider">
                          {item.providerName}
                        </span>
                        <h3 className="font-headline text-base font-bold text-[#131b2e] group-hover:text-[#00685f] transition-colors leading-snug">
                          {item.title}
                        </h3>
                        <div className="text-xs font-bold text-[#00685f]">
                          Rescue Priority: {item.rescuePriority}
                        </div>
                        <p className="text-xs text-[#3d4947] line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t-0 flex flex-col gap-3">
                      <div className="flex items-baseline justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="font-headline text-xl font-extrabold text-[#00685f]">
                            ₹{item.rescuePrice}
                          </span>
                          <span className="text-sm text-[#6d7a77] line-through">
                            ₹{item.originalPrice}
                          </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-[#e2e7ff] text-[#131b2e] text-[11px] font-bold">
                          {item.discountPercent}% OFF
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[#3d4947]">
                          {item.portionNote || `${item.stockLeft} left`}
                        </span>
                        <button
    onClick={(e) => {
      e.stopPropagation();
      onSelectItem(item);
    }}
    className="px-5 py-2 rounded-full bg-[#eaedff] hover:bg-[#dae2fd] text-[#131b2e] text-xs font-semibold transition-colors cursor-pointer"
  >
                          View Details
                        </button>
                      </div>
                    </div>
                  </article>)}
              </div>
            </section>}
          </main>
        </div>

        {
    /* BOTTOM PROTOCOL: How FoodRescue Pickup Works */
  }
        <section className="mt-6 bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-[#dae2fd]/60">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold text-[#00685f] uppercase tracking-widest block mb-1">
                Neighborhood Protocol
              </span>
              <h2 className="font-headline text-2xl md:text-3xl font-bold text-[#131b2e]">
                How FoodRescue Pickup Works
              </h2>
            </div>
            <p className="text-xs md:text-sm text-[#3d4947] max-w-md leading-relaxed">
              Zero delivery bikes, zero packaging waste. Pure neighborhood direct pickup within the scheduled window.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#f2f3ff] rounded-2xl p-5 flex flex-col gap-3 relative border border-[#eaedff]">
              <div className="w-10 h-10 rounded-full bg-[#89f5e7] text-[#00201d] flex items-center justify-center font-headline font-bold text-base">
                1
              </div>
              <h3 className="font-headline font-bold text-base text-[#131b2e]">Reserve in App</h3>
              <p className="text-xs text-[#3d4947] leading-relaxed">
                Browse live surplus bundles from cafes and bakeries nearby before their kitchen closes.
              </p>
            </div>

            <div className="bg-[#f2f3ff] rounded-2xl p-5 flex flex-col gap-3 relative border border-[#eaedff]">
              <div className="w-10 h-10 rounded-full bg-[#89f5e7] text-[#00201d] flex items-center justify-center font-headline font-bold text-base">
                2
              </div>
              <h3 className="font-headline font-bold text-base text-[#131b2e]">Walk to Provider</h3>
              <p className="text-xs text-[#3d4947] leading-relaxed">
                Head to the store during their designated 30-minute pickup slot. Bring a reusable bag!
              </p>
            </div>

            <div className="bg-[#f2f3ff] rounded-2xl p-5 flex flex-col gap-3 relative border border-[#eaedff]">
              <div className="w-10 h-10 rounded-full bg-[#89f5e7] text-[#00201d] flex items-center justify-center font-headline font-bold text-base">
                3
              </div>
              <h3 className="font-headline font-bold text-base text-[#131b2e]">Show QR Pass</h3>
              <p className="text-xs text-[#3d4947] leading-relaxed">
                Quickly show your instant verification QR to the counter team. No cash exchange required.
              </p>
            </div>

            <div className="bg-[#f2f3ff] rounded-2xl p-5 flex flex-col gap-3 relative border border-[#eaedff]">
              <div className="w-10 h-10 rounded-full bg-[#00685f] text-white flex items-center justify-center font-headline font-bold text-base">
                4
              </div>
              <h3 className="font-headline font-bold text-base text-[#131b2e]">Enjoy Fresh Food</h3>
              <p className="text-xs text-[#3d4947] leading-relaxed">
                Savor first-rate food, save money, and keep edible neighborhood meals out of the waste stream.
              </p>
            </div>
          </div>
        </section>
      </div>

      {
    /* Map modal preview */
  }
      {showMapModal && <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-[#eaedff]">
              <div>
                <h3 className="font-headline font-bold text-lg text-[#131b2e]">
                  {currentNeighborhood} Live Map
                </h3>
                <p className="text-xs text-[#6d7a77]">6 surplus pickup stations currently open</p>
              </div>
              <button
    onClick={() => setShowMapModal(false)}
    className="p-1 rounded-full text-[#6d7a77] hover:bg-[#f2f3ff]"
  >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="mt-4 h-80 rounded-2xl overflow-hidden relative">
              <img
    src={INDIRANAGAR_MAP_URL}
    alt="Indiranagar Map"
    className="w-full h-full object-cover"
  />
              <div className="absolute top-4 left-4 bg-white/95 px-3 py-1.5 rounded-xl shadow-md text-xs font-bold text-[#00685f] flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00685f] animate-ping" />
                <span>Active drops on 100ft Road &amp; 12th Main</span>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
    onClick={() => setShowMapModal(false)}
    className="px-5 py-2 bg-[#00685f] text-white text-xs font-bold rounded-full hover:bg-[#008378]"
  >
                Close Map
              </button>
            </div>
          </div>
        </div>}
    </div>;
};
