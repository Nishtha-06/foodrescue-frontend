export default function ProviderReservationsView({ reservations, loading, error, onBack }) {
  return (
    <div className="min-h-screen bg-[#faf8ff] text-[#131b2e] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <button onClick={onBack} className="mb-5 text-sm font-semibold text-[#00685f]" type="button">
          ← Back to Dashboard
        </button>
        <h1 className="font-headline text-2xl md:text-3xl font-bold mb-6">Provider Reservations</h1>
        {loading ? (
          <div className="bg-white rounded-2xl p-8 border border-[#dae2fd] text-sm text-[#3d4947]">
            Loading reservations...
          </div>
        ) : error ? (
          <div role="alert" className="bg-white rounded-2xl p-8 border border-[#dae2fd] text-sm text-red-700">
            {error}
          </div>
        ) : reservations.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-[#dae2fd] text-sm text-[#3d4947]">
            No reservations for your listings yet.
          </div>
        ) : (
          <div className="grid gap-4">
            {reservations.map((reservation) => (
              <article
                key={reservation._id}
                className="bg-white rounded-2xl p-5 md:p-6 border border-[#dae2fd] shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                  <div>
                    <h2 className="font-headline text-lg font-bold">
                      {reservation.listing?.title || "Food listing"}
                    </h2>
                    <p className="text-sm text-[#3d4947] mt-1">
                      Reserved by {reservation.user?.name || "User"}
                      {reservation.user?.email ? ` · ${reservation.user.email}` : ""}
                    </p>
                    <p className="text-sm text-[#3d4947] mt-1">Quantity: {reservation.quantity}</p>
                    {reservation.createdAt && (
                      <p className="text-xs text-[#6d7a77] mt-2">
                        {new Date(reservation.createdAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <span className="self-start px-3 py-1 rounded-full bg-[#008378]/15 text-[#00685f] text-xs font-bold">
                    {reservation.status}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
