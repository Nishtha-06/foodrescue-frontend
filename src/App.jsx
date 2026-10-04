/**
 * Main FoodRescue application.
 * Defines application state and client-side routes.
 */
import { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import { SURPLUS_ITEMS, INITIAL_RESERVATION } from "./data/mockData";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { DiscoverScreen } from "./components/DiscoverScreen";
import { ItemDetailScreen } from "./components/ItemDetailScreen";
import { ReservationsScreen } from "./components/ReservationsScreen";
import { ProviderHubScreen } from "./components/ProviderHubScreen";
import { InfoModal } from "./components/InfoModals";
import Home from "./pages/Home";
import HowItWorks from "./pages/HowItWorks";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProviderSignup from "./pages/ProviderSignup";

/* Existing user screens are kept intact. */
function FoodRescueApp() {
  const navigate = useNavigate();

  const [selectedItem, setSelectedItem] = useState(SURPLUS_ITEMS[0]);
  const [currentReservation, setCurrentReservation] =
    useState(INITIAL_RESERVATION);

  const [neighborhood, setNeighborhood] =
    useState("Indiranagar, Bengaluru");

  const [infoModalType, setInfoModalType] = useState(null);

  const handleSelectItem = (item) => {
    setSelectedItem(item);

    navigate(`/food/${item.id}`);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleReserveSuccess = (item, quantity) => {
    const randomCode = `FR-${Math.floor(4e3 + Math.random() * 5900)}`;
    const randomPass = `#${Math.floor(9e4 + Math.random() * 9999)}`;

    const totalP = quantity * item.rescuePrice;
    const totalOrig = quantity * item.originalPrice;
    const savings = totalOrig - totalP;

    const newReservation = {
      id: `res-${Date.now()}`,
      passId: randomPass,
      claimCode: randomCode,
      status: "active",
      itemId: item.id,
      itemTitle: item.title,
      itemImage: item.mainImage,
      providerName: item.providerName,
      providerAddress: item.providerAddress,
      providerPhone: "+91 98450 12345",
      quantity,
      unitPrice: item.rescuePrice,
      originalUnitPrice: item.originalPrice,
      totalPrice: totalP,
      totalOriginalPrice: totalOrig,
      savings,
      pickupWindow: "Closes strictly at 9:15 PM",
      deadlineMinutesLeft: 24,
      co2PreventedKg: Number((quantity * 0.9).toFixed(1)),
      distanceKm: item.distanceKm,
      walkMinutes: item.distanceWalkMin,
      reservedAt: "Just now",
    };

    setCurrentReservation(newReservation);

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

  const currentPath = window.location.pathname;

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

  if (currentScreen === "provider-hub") {
    return (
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
          }
        }}
      />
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
            }
          />

          <Route
            path="/reservations"
            element={
              <ReservationsScreen
                reservation={currentReservation}
                onCancelReservation={handleCancelReservation}
                onNavigateToDiscover={() => {
                  navigate("/discover");

                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
              />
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
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/provider/signup" element={<ProviderSignup />} />
        <Route path="/*" element={<FoodRescueApp />} />
      </Routes>
    </BrowserRouter>
  );
}
