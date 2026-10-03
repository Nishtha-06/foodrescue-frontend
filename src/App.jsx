/** * @license * SPDX-License-Identifier: Apache-2.0 */
import { useState } from "react";
import { SURPLUS_ITEMS, INITIAL_RESERVATION } from "./data/mockData";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { DiscoverScreen } from "./components/DiscoverScreen";
import { ItemDetailScreen } from "./components/ItemDetailScreen";
import { ReservationsScreen } from "./components/ReservationsScreen";
import { ProviderHubScreen } from "./components/ProviderHubScreen";
import { InfoModal } from "./components/InfoModals";
export default function App() {
  const [currentScreen, setCurrentScreen] = useState("discover");
  const [selectedItem, setSelectedItem] = useState(SURPLUS_ITEMS[0]);
  const [currentReservation, setCurrentReservation] = useState(INITIAL_RESERVATION);
  const [neighborhood, setNeighborhood] = useState("Indiranagar, Bengaluru");
  const [infoModalType, setInfoModalType] = useState(null);
  const handleSelectItem = (item) => {
    setSelectedItem(item);
    setCurrentScreen("item-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleReserveSuccess = (item, quantity) => {
    const randomCode = `FR-${Math.floor(4e3 + Math.random() * 5900)}`;
    const randomPass = `#${Math.floor(9e4 + Math.random() * 9999)}`;
    const totalP = quantity * item.rescuePrice;
    const totalOrig = quantity * item.originalPrice;
    const savings = totalOrig - totalP;
    const newReservation = { id: `res-${Date.now()}`, passId: randomPass, claimCode: randomCode, status: "active", itemId: item.id, itemTitle: item.title, itemImage: item.mainImage, providerName: item.providerName, providerAddress: item.providerAddress, providerPhone: "+91 98450 12345", quantity, unitPrice: item.rescuePrice, originalUnitPrice: item.originalPrice, totalPrice: totalP, totalOriginalPrice: totalOrig, savings, pickupWindow: "Closes strictly at 9:15 PM", deadlineMinutesLeft: 24, co2PreventedKg: Number((quantity * 0.9).toFixed(1)), distanceKm: item.distanceKm, walkMinutes: item.distanceWalkMin, reservedAt: "Just now" };
    setCurrentReservation(newReservation);
    setCurrentScreen("my-reservations");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleCancelReservation = () => {
    setCurrentReservation((prev) => ({ ...prev, status: "cancelled" }));
  };
  const handleQuickGrabAll = () => {
    handleSelectItem(SURPLUS_ITEMS[0]);
  };
  if (currentScreen === "provider-hub") {
    return <ProviderHubScreen onSwitchToUserView={() => {
      setCurrentScreen("discover");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }} onNavigate={(screen) => {
      setCurrentScreen(screen);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }} />;
  }
  return <div className="min-h-screen flex flex-col bg-[#faf8ff] text-[#131b2e] antialiased">      {
    /* Top Header */
  }      <Header currentScreen={currentScreen} onNavigate={(screen) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }} activeReservationCount={currentReservation.status === "active" ? 1 : 0} onOpenHowItWorks={() => setInfoModalType("how-it-works")} onOpenImpact={() => setInfoModalType("impact")} currentNeighborhood={neighborhood} onSelectNeighborhood={(loc) => setNeighborhood(loc)} />      {
    /* Main Content Area */
  }      <main className="flex-1 pt-20 w-full min-h-[calc(100vh-80px)]">        {currentScreen === "discover" && <DiscoverScreen onSelectItem={handleSelectItem} currentNeighborhood={neighborhood} onQuickGrabAll={handleQuickGrabAll} />}        {currentScreen === "item-detail" && <ItemDetailScreen item={selectedItem} onBackToDiscover={() => {
    setCurrentScreen("discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }} onReserveSuccess={handleReserveSuccess} />}        {currentScreen === "my-reservations" && <ReservationsScreen reservation={currentReservation} onCancelReservation={handleCancelReservation} onNavigateToDiscover={() => {
    setCurrentScreen("discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }} />}      </main>      {
    /* Global Footer */
  }      <Footer onNavigateToDiscover={() => {
    setCurrentScreen("discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }} onNavigateToProvider={() => {
    setCurrentScreen("provider-hub");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }} onOpenHowItWorks={() => setInfoModalType("how-it-works")} />      {
    /* Info Modals (How it works & Impact) */
  }      <InfoModal isOpen={infoModalType !== null} onClose={() => setInfoModalType(null)} title={infoModalType === "how-it-works" ? "How FoodRescue Pickup Works" : "Neighborhood Impact"} type={infoModalType || "how-it-works"} />    </div>;
}