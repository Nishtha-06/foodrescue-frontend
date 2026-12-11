export const Footer = ({ onNavigateToDiscover, onNavigateToProvider, onOpenHowItWorks }) => {
  return (
    <footer className="w-full bg-[#f2f3ff] py-12 border-t border-[#eaedff]">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-headline text-2xl font-bold text-[#00685f]">FoodRescue</span>
            </div>
            <p className="text-xs text-[#3d4947] leading-relaxed">
              Connecting neighborhood bakeries, cafes, and grocers to rescue quality surplus food
              before closing. Physical pickup only.
            </p>
          </div>
          <div>
            <h4 className="font-headline text-sm font-bold text-[#131b2e] mb-3">Discover</h4>
            <ul className="space-y-2 text-xs text-[#3d4947]">
              <li><button onClick={onNavigateToDiscover} className="hover:text-[#00685f] transition-colors cursor-pointer text-left">Surplus Bakeries</button></li>
              <li><button onClick={onNavigateToDiscover} className="hover:text-[#00685f] transition-colors cursor-pointer text-left">Produce Crates</button></li>
              <li><button onClick={onNavigateToDiscover} className="hover:text-[#00685f] transition-colors cursor-pointer text-left">Daily Prepared Meals</button></li>
              <li><button onClick={onNavigateToDiscover} className="hover:text-[#00685f] transition-colors cursor-pointer text-left">Pickup Map</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline text-sm font-bold text-[#131b2e] mb-3">Partners</h4>
            <ul className="space-y-2 text-xs text-[#3d4947]">
              <li><button onClick={onNavigateToProvider} className="hover:text-[#00685f] transition-colors cursor-pointer text-left">Provider Portal</button></li>
              <li><button onClick={onOpenHowItWorks} className="hover:text-[#00685f] transition-colors cursor-pointer text-left">Zero Waste Pledge</button></li>
              <li><span className="hover:text-[#00685f] transition-colors cursor-pointer">Merchant Guidelines</span></li>
              <li><span className="hover:text-[#00685f] transition-colors cursor-pointer">Pickup Code FAQ</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-headline text-sm font-bold text-[#131b2e] mb-3">Community</h4>
            <p className="text-xs text-[#3d4947] mb-3 leading-relaxed">
              Over 14,200 meals saved across Indiranagar &amp; Koramangala this month.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dae2fd] text-[#131b2e] text-[11px] font-bold tracking-wide">
              <span className="material-symbols-outlined text-[#00685f] text-[14px]">verified</span>
              COMMUNITY VERIFIED
            </div>
          </div>
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-6 border-t border-[#dae2fd] text-[#3d4947] text-xs">
          <p>© 2026 FoodRescue Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#00685f] transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-[#00685f] transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-[#00685f] transition-colors cursor-pointer">Pickup Safety</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
