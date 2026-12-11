import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { InfoModal } from "./InfoModals";

export default function PublicPageLayout({ children }) {
  const navigate = useNavigate();
  const [neighborhood, setNeighborhood] = useState("Indiranagar, Bengaluru");
  const [infoModalType, setInfoModalType] = useState(null);

  return (
    <div className="flex min-h-screen flex-col bg-[#faf8ff] text-[#131b2e] antialiased">
      <Header
        currentScreen="auth"
        onNavigate={(screen) => navigate(screen === "provider-hub" ? "/provider" : screen === "my-reservations" ? "/reservations" : "/discover")}
        onOpenHowItWorks={() => setInfoModalType("how-it-works")}
        onOpenImpact={() => setInfoModalType("impact")}
        currentNeighborhood={neighborhood}
        onSelectNeighborhood={setNeighborhood}
      />
      <main className="flex-1 pt-20">{children}</main>
      <Footer
        onNavigateToDiscover={() => navigate("/discover")}
        onNavigateToProvider={() => navigate("/provider")}
        onOpenHowItWorks={() => setInfoModalType("how-it-works")}
      />
      <InfoModal
        isOpen={infoModalType !== null}
        onClose={() => setInfoModalType(null)}
        title={infoModalType === "how-it-works" ? "How FoodRescue Pickup Works" : "Neighborhood Impact"}
        type={infoModalType || "how-it-works"}
      />
    </div>
  );
}
