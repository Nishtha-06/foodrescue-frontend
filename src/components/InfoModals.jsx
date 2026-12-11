export const InfoModal = ({ isOpen, onClose, title, type }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto border border-[#dae2fd]">
        <div className="flex items-center justify-between pb-4 border-b border-[#eaedff]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00685f] text-[24px]">
              {type === "how-it-works" ? "help_outline" : "eco"}
            </span>
            <h3 className="font-headline font-bold text-xl text-[#131b2e]">{title}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-[#6d7a77] hover:bg-[#f2f3ff] cursor-pointer">
            ×
          </button>
        </div>
        {type === "how-it-works" ? (
          <div className="mt-6 space-y-6 text-[#3d4947]">
            <p className="text-sm leading-relaxed">
              FoodRescue connects neighborhood bakeries, cafes, and grocers to rescue quality surplus
              food right before kitchen close. Here is how our zero-waste neighborhood model works:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#89f5e7] text-[#00201d] font-bold flex items-center justify-center text-xs">1</div>
                <h4 className="font-headline font-bold text-sm text-[#131b2e]">Real-time Inventory</h4>
                <p className="text-xs leading-relaxed">Bakeries and cafes count their end-of-day surplus batches at 4 PM &amp; 8 PM and post them at 50%–70% off.</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#89f5e7] text-[#00201d] font-bold flex items-center justify-center text-xs">2</div>
                <h4 className="font-headline font-bold text-sm text-[#131b2e]">Reserve in Seconds</h4>
                <p className="text-xs leading-relaxed">No advance online payment required. Reserve with one tap, locking in your portions before they sell out.</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#89f5e7] text-[#00201d] font-bold flex items-center justify-center text-xs">3</div>
                <h4 className="font-headline font-bold text-sm text-[#131b2e]">Walk to Provider</h4>
                <p className="text-xs leading-relaxed">All listings are within walking or biking distance in Indiranagar. Bring your own reusable bag.</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff] space-y-2">
                <div className="w-8 h-8 rounded-full bg-[#00685f] text-white font-bold flex items-center justify-center text-xs">4</div>
                <h4 className="font-headline font-bold text-sm text-[#131b2e]">Verify with Pickup Code</h4>
                <p className="text-xs leading-relaxed">Share your reservation pickup code with the provider. The provider enters it to confirm collection.</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#f4fffc] border border-[#00685f] text-xs text-[#00201d] font-semibold flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00685f]">verified_user</span>
              <span>100% Edible Quality Guaranteed. Covered by FSSAI safe surplus standards.</span>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6 text-[#3d4947]">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff]">
                <div className="font-headline font-extrabold text-2xl text-[#00685f]">14,200+</div>
                <div className="text-[11px] text-[#6d7a77] font-semibold mt-1">Meals Rescued</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff]">
                <div className="font-headline font-extrabold text-2xl text-[#00685f]">18.4 tons</div>
                <div className="text-[11px] text-[#6d7a77] font-semibold mt-1">CO2e Averted</div>
              </div>
              <div className="p-4 rounded-2xl bg-[#f2f3ff] border border-[#eaedff]">
                <div className="font-headline font-extrabold text-2xl text-[#00685f]">₹8.4 Lakh</div>
                <div className="text-[11px] text-[#6d7a77] font-semibold mt-1">Saved by Residents</div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-headline font-bold text-sm text-[#131b2e]">Active Bengaluru Neighborhoods</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#eaedff]">
                  <span className="font-bold text-[#131b2e]">Indiranagar (100ft Rd &amp; 12th Main)</span>
                  <span className="text-[#00685f] font-bold">6,840 meals</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#eaedff]">
                  <span className="font-bold text-[#131b2e]">Koramangala (4th &amp; 5th Block)</span>
                  <span className="text-[#00685f] font-bold">4,120 meals</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#eaedff]">
                  <span className="font-bold text-[#131b2e]">HSR Layout (Sector 1 &amp; 2)</span>
                  <span className="text-[#00685f] font-bold">3,240 meals</span>
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="px-6 py-2.5 bg-[#00685f] text-white text-xs font-bold rounded-full hover:bg-[#008378] transition-colors cursor-pointer">
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
