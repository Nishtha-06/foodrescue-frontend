import { Link } from "react-router-dom";

const flow = [
  ["storefront", "Provider creates a listing", "A provider adds surplus food, quantity, price, and a pickup window."],
  ["priority_high", "Rescue Priority surfaces urgency", "Urgent listings can be highlighted so nearby users can spot food that needs attention."],
  ["travel_explore", "Nearby users discover it", "People browse available listings in their area and review the details."],
  ["shopping_bag", "User reserves a quantity", "A reservation holds the selected quantity for the displayed pickup window."],
  ["key", "Pickup code is generated", "Share the reservation pickup code with the provider when collecting your food."],
  ["hail", "User collects the food", "The user visits the provider during the stated pickup window."],
  ["fact_check", "Provider verifies pickup", "The provider checks the reservation code when handing over the food."],
  ["task_alt", "Food is marked rescued", "After verification, the listing's reserved food is recorded as collected."],
];

export default function HowItWorks() {
  return <main className="min-h-screen bg-[#faf8ff] px-6 py-12 text-[#131b2e] md:px-8 md:py-16"><div className="mx-auto max-w-5xl"><Link to="/" className="font-headline text-xl font-bold text-[#00685f]">FoodRescue</Link><header className="mx-auto max-w-2xl py-12 text-center"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#008378]">How it works</p><h1 className="mt-3 font-headline text-4xl font-bold md:text-5xl">From surplus listing to pickup</h1><p className="mt-4 text-lg leading-relaxed text-[#53615e]">A clear local flow helps providers share available food and helps users reserve and collect it in person.</p></header><ol className="grid gap-4 sm:grid-cols-2">{flow.map(([icon,title,copy],i)=><li key={title} className="flex gap-4 rounded-2xl border border-[#e4e9e7] bg-white p-5 shadow-sm"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e5f6f2] text-[#00685f]"><span className="material-symbols-outlined">{icon}</span></span><div><div className="text-xs font-bold uppercase tracking-wider text-[#008378]">Step {String(i+1).padStart(2,"0")}</div><h2 className="mt-1 font-headline text-lg font-bold">{title}</h2><p className="mt-1 text-sm leading-relaxed text-[#53615e]">{copy}</p></div></li>)}</ol><div className="mt-10 rounded-2xl bg-[#e5f6f2] p-7 text-center"><h2 className="font-headline text-2xl font-bold">See what is available nearby</h2><p className="mt-2 text-[#53615e]">Browse the current marketplace listings and pickup details.</p><Link to="/discover" className="mt-5 inline-flex rounded-full bg-[#008378] px-6 py-3 font-bold text-white">Find Surplus Food</Link></div><div className="mt-8 flex justify-center gap-6 text-sm font-semibold text-[#00685f]"><Link to="/about">About FoodRescue</Link><Link to="/login">Login</Link></div></div></main>;
}
