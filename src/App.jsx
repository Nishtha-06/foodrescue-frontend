/**
 * Main FoodRescue application.
 * Defines application state and client-side routes.
 */
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";

import { SURPLUS_ITEMS, INITIAL_RESERVATION } from "./data/mockData";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { DiscoverScreen } from "./components/DiscoverScreen";
import { ItemDetailScreen } from "./components/ItemDetailScreen";
import { ReservationsScreen } from "./components/ReservationsScreen";
import { ProviderHubScreen } from "./components/ProviderHubScreen";
import ProviderListingsScreen from "./components/ProviderListingsScreen";
import EditListingScreen from "./components/EditListingScreen";
import ProtectedRoute from "./components/ProtectedRoute";
import { InfoModal } from "./components/InfoModals";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProviderSignup from "./pages/ProviderSignup";
import RoleSelection from "./pages/RoleSelection";
import AdminHubScreen from "./components/admin/AdminHubScreen";

/* Existing user screens are kept intact. */
function FoodRescueApp() {
  const navigate = useNavigate();
  const location = useLocation();

  const [selectedItem, setSelectedItem] = useState(null);
  const [currentReservation, setCurrentReservation] =
    useState(INITIAL_RESERVATION);

  const [neighborhood, setNeighborhood] =
    useState("Indiranagar, Bengaluru");

  const [infoModalType, setInfoModalType] = useState(null);

  const listingId = location.pathname.startsWith("/food/")
    ? location.pathname.split("/")[2]
    : null;

  useEffect(() => {
    if (!listingId) return;

    let isCurrentListing = true;
    setSelectedItem(null);

    const fetchListing = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/listings/${listingId}`);
        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Food listing not found.");
        }
        if (isCurrentListing) setSelectedItem(data.listing);
      } catch (error) {
        console.error("Failed to fetch food listing:", error);
        if (isCurrentListing) setSelectedItem({ loadError: error.message });
      }
    };

    fetchListing();
    return () => {
      isCurrentListing = false;
    };
  }, [listingId]);

  const handleSelectItem = (item) => {
    setSelectedItem(item);

    navigate(`/food/${item._id}`);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleReserveSuccess = () => {
    navigate("/reservations");
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleCancelReservation = () => {
    setCurrentReservation((prev) => ({
      ...prev,
      status: "cancelled",
    }));
  };

  const handleQuickGrabAll = () => {
    handleSelectItem(SURPLUS_ITEMS[0]);
  };

  const currentPath = location.pathname;

  const getCurrentScreen = () => {
    if (currentPath === "/reservations") {
      return "my-reservations";
    }

    if (currentPath.startsWith("/food/")) {
      return "item-detail";
    }

    if (currentPath === "/provider") {
      return "provider-hub";
    }

    return "discover";
  };

  const currentScreen = getCurrentScreen();

  if (currentPath.startsWith("/provider/listings/") && currentPath.endsWith("/edit")) {
    return (
      <ProtectedRoute allowedRole="PROVIDER">
        <EditListingScreen onBack={() => navigate("/provider/listings")} />
      </ProtectedRoute>
    );
  }

  if (currentPath === "/provider/listings") {
    return (
      <ProtectedRoute allowedRole="PROVIDER">
        <ProviderListingsScreen
          onNavigateToDashboard={() => navigate("/provider")}
          onNavigateToEditListing={(id) => navigate(`/provider/listings/${id}/edit`)}
        />
      </ProtectedRoute>
    );
  }

  if (currentScreen === "provider-hub") {
    return (
      <ProtectedRoute allowedRole="PROVIDER">
        <ProviderHubScreen
          onSwitchToUserView={() => {
            navigate("/discover");

            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}
          onNavigate={(screen) => {
            if (screen === "discover") {
              navigate("/discover");
            } else if (screen === "provider-hub") {
              navigate("/provider");
            } else if (screen === "provider-listings") {
              navigate("/provider/listings");
            }
          }}
          onListingCreated={(message) => navigate("/provider/listings", { state: { successMessage: message } })}
        />
      </ProtectedRoute>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8ff] text-[#131b2e] antialiased">
      <Header
        currentScreen={currentScreen}
        onNavigate={(screen) => {
          if (screen === "discover") {
            navigate("/discover");
          } else if (screen === "my-reservations") {
            navigate("/reservations");
          } else if (screen === "provider-hub") {
            navigate("/provider");
          }

          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        }}
        activeReservationCount={
          currentReservation.status === "active" ? 1 : 0
        }
        onOpenHowItWorks={() =>
          setInfoModalType("how-it-works")
        }
        onOpenImpact={() => setInfoModalType("impact")}
        currentNeighborhood={neighborhood}
        onSelectNeighborhood={(loc) =>
          setNeighborhood(loc)
        }
      />

      <main className="flex-1 pt-20 w-full min-h-[calc(100vh-80px)]">
        <Routes>
          <Route
            path="/discover"
            element={
              <DiscoverScreen
                onSelectItem={handleSelectItem}
                currentNeighborhood={neighborhood}
                onQuickGrabAll={handleQuickGrabAll}
              />
            }
          />

          <Route
            path="/food/:id"
            element={
              selectedItem?._id === listingId ? (
                <ItemDetailScreen
                  item={selectedItem}
                  onBackToDiscover={() => {
                    navigate("/discover");

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                  onReserveSuccess={handleReserveSuccess}
                />
              ) : (
                <div className="max-w-7xl mx-auto w-full px-4 md:px-8 py-12 text-center text-[#3d4947]">
                  {selectedItem?.loadError || "Loading food listing..."}
                </div>
              )
            }
          />

          <Route
            path="/reservations"
            element={
              <ProtectedRoute allowedRole="USER">
                <ReservationsScreen
                  onNavigateToDiscover={() => {
                    navigate("/discover");

                    window.scrollTo({
                      top: 0,
                      behavior: "smooth",
                    });
                  }}
                />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <Footer
        onNavigateToDiscover={() => {
          navigate("/discover");

          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        }}
        onNavigateToProvider={() => {
          navigate("/provider");

          window.scrollTo({
            top: 0,
            behavior: "smooth",
          });
        }}
        onOpenHowItWorks={() =>
          setInfoModalType("how-it-works")
        }
      />

      <InfoModal
        isOpen={infoModalType !== null}
        onClose={() => setInfoModalType(null)}
        title={
          infoModalType === "how-it-works"
            ? "How FoodRescue Pickup Works"
            : "Neighborhood Impact"
        }
        type={infoModalType || "how-it-works"}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<RoleSelection />} />
        <Route path="/login/user" element={<Login role="USER" />} />
        <Route path="/login/provider" element={<Login role="PROVIDER" />} />
        <Route path="/admin/login" element={<Login role="ADMIN" />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/provider/signup" element={<ProviderSignup />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminHubScreen />
            </ProtectedRoute>
          }
        />
        <Route path="/*" element={<FoodRescueApp />} />
      </Routes>
    </BrowserRouter>
  );
}
