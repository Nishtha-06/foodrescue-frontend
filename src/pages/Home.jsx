import { Link } from "react-router-dom";

const steps = [
  ["01", "Providers list surplus food", "Local food businesses share available items and set a pickup window."],
  ["02", "You reserve what you need", "Explore nearby listings and reserve an available quantity."],
  ["03", "Pick it up nearby", "Visit the provider during the pickup window and collect your reservation."],
];

export default function Home() {
  return <div className="min-h-screen bg-[#faf8ff] text-[#131b2e]">
    <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-8">
      <Link to="/" className="font-headline text-2xl font-bold text-[#00685f]">FoodRescue</Link>
      <nav className="hidden items-center gap-7 text-sm font-semibold text-[#3d4947] md:flex">
        <Link to="/how-it-works" className="hover:text-[#00685f]">How It Works</Link><Link to="/about" className="hover:text-[#00685f]">About</Link>
      </nav>
      <div className="flex items-center gap-3"><Link to="/login" className="px-3 py-2 text-sm font-bold text-[#00685f]">Login</Link><Link to="/signup" className="rounded-full bg-[#008378] px-5 py-2.5 text-sm font-bold text-white">Sign up</Link></div>
    </header>
    <main>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 md:grid-cols-2 md:px-8 md:py-24">
        <div><span className="inline-flex items-center gap-2 rounded-full bg-[#e5f6f2] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#00685f]"><span className="material-symbols-outlined text-base">volunteer_activism</span>Good food deserves another chance</span>
          <h1 className="mt-6 max-w-xl font-headline text-5xl font-bold leading-[1.08] tracking-tight md:text-6xl">Rescue good food. <span className="text-[#008378]">Share more value.</span></h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#53615e]">FoodRescue helps nearby people find surplus food from local providers and arrange a simple, in-person pickup.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/discover" className="rounded-full bg-[#008378] px-6 py-3.5 font-bold text-white shadow-sm hover:bg-[#00685f]">Find Surplus Food <span aria-hidden="true">→</span></Link><Link to="/provider/signup" className="rounded-full border border-[#c9d8d4] bg-white px-6 py-3.5 font-bold text-[#00685f] hover:bg-[#f2f3ff]">List Surplus Food</Link></div>
          <p className="mt-4 text-xs text-[#6d7a77]">Browse the demo marketplace or learn how local pickup works.</p>
        </div>
        <div className="relative"><div className="absolute -inset-5 rounded-[2rem] bg-[#e5f6f2]"/><div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-white p-3 shadow-xl"><img className="h-[390px] w-full rounded-[1.25rem] object-cover" src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1100&q=85" alt="Fresh bread from a neighborhood bakery"/><div className="absolute bottom-7 left-7 right-7 rounded-2xl bg-white/95 p-4 shadow-lg backdrop-blur"><div className="flex items-center justify-between"><div><p className="font-headline text-lg font-bold">A little less waste, nearby</p><p className="text-sm text-[#53615e]">Surplus from neighborhood providers</p></div><span className="material-symbols-outlined rounded-full bg-[#e5f6f2] p-3 text-[#00685f]">nutrition</span></div></div></div></div>
      </section>
      <section className="bg-white py-16 md:py-20"><div className="mx-auto max-w-7xl px-6 md:px-8"><div className="max-w-xl"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#008378]">Simple by design</p><h2 className="mt-3 font-headline text-3xl font-bold md:text-4xl">Good food finds a nearby table.</h2><p className="mt-4 leading-relaxed text-[#53615e]">FoodRescue connects providers with people who can use surplus food, with discovery, reservation, and pickup in one clear flow.</p></div><div className="mt-10 grid gap-5 md:grid-cols-3">{steps.map(([n,title,copy])=><article key={n} className="rounded-2xl border border-[#e4e9e7] bg-[#faf8ff] p-6"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e5f6f2] font-headline font-bold text-[#00685f]">{n}</span><h3 className="mt-5 font-headline text-xl font-bold">{title}</h3><p className="mt-2 leading-relaxed text-[#53615e]">{copy}</p></article>)}</div></div></section>
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-16 md:grid-cols-[1.1fr_.9fr] md:items-center md:px-8 md:py-20"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#008378]">A practical local impact</p><h2 className="mt-3 font-headline text-3xl font-bold md:text-4xl">Make surplus visible while it is still useful.</h2><p className="mt-4 max-w-xl leading-relaxed text-[#53615e]">FoodRescue gives providers a way to share available surplus and gives neighbors a way to find and collect it. Every listing and pickup starts with the people in that neighborhood.</p></div><div className="rounded-3xl bg-[#e5f6f2] p-8"><span className="material-symbols-outlined text-4xl text-[#00685f]">storefront</span><p className="mt-5 font-headline text-2xl font-bold">Built around local pickup</p><p className="mt-2 text-[#53615e]">No delivery promise: browse a listing, reserve it, then collect it from the provider.</p></div></section>
      <section className="mx-6 mb-16 rounded-3xl bg-[#00685f] px-6 py-12 text-center text-white md:mx-auto md:max-w-7xl md:px-12 md:py-16"><h2 className="font-headline text-3xl font-bold md:text-4xl">Ready to find your neighborhood’s surplus?</h2><p className="mx-auto mt-3 max-w-xl text-white/80">Explore current demo listings or join as a provider and learn how to share surplus.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><Link to="/discover" className="rounded-full bg-white px-6 py-3 font-bold text-[#00685f]">Find Surplus Food</Link><Link to="/provider/signup" className="rounded-full border border-white/50 px-6 py-3 font-bold text-white">List Surplus Food</Link></div></section>
    </main>
    <footer className="border-t border-[#eaedff] bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-7 text-sm text-[#53615e] md:flex-row md:items-center md:justify-between md:px-8"><Link to="/" className="font-headline text-lg font-bold text-[#00685f]">FoodRescue</Link><p>Local surplus food, discovered and collected in person.</p><div className="flex gap-5"><Link to="/how-it-works" className="hover:text-[#00685f]">How It Works</Link><Link to="/about" className="hover:text-[#00685f]">About</Link><Link to="/login" className="hover:text-[#00685f]">Login</Link></div></div></footer>
  </div>;
}
