import { Link } from "react-router-dom";
import PublicPageLayout from "../components/PublicPageLayout";

const roles = [
  {
    name: "User",
    icon: "person",
    description: "Discover available surplus food, reserve food, and manage your pickups.",
    features: ["Browse Food Listings", "Reserve Food", "Track Reservations", "Manage Profile"],
    action: "Continue as User",
    path: "/login/user",
  },
  {
    name: "Provider",
    icon: "storefront",
    description: "Share surplus food, manage listings, and help reduce food waste.",
    features: ["Create Food Listings", "Manage Food Availability", "View Reservations", "Manage Pickups"],
    action: "Continue as Provider",
    path: "/login/provider",
  },
  {
    name: "Admin",
    icon: "admin_panel_settings",
    description: "Manage the FoodRescue platform and monitor its users and activities.",
    features: ["Manage Users", "Manage Providers", "Monitor Food Listings", "View Platform Statistics"],
    action: "Continue as Admin",
    path: "/admin/login",
  },
];

export default function RoleSelection() {
  return (
    <PublicPageLayout>
      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-[#008378]">Welcome to FoodRescue</p>
            <h1 className="mt-3 font-headline text-4xl font-bold tracking-tight sm:text-5xl">How would you like to continue?</h1>
            <p className="mt-4 text-base leading-relaxed text-[#53615e] sm:text-lg">
              Choose your account type to continue to the right FoodRescue sign-in.
            </p>
          </header>

          <div className="mt-10 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
            {roles.map((role) => (
              <article key={role.name} className="group flex h-full flex-col rounded-3xl border border-[#e4e9e7] bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#c9d8d4] hover:shadow-lg sm:p-7">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e5f6f2] text-[#00685f] transition-colors group-hover:bg-[#d8f2ed]">
                  <span className="material-symbols-outlined text-[30px]" aria-hidden="true">{role.icon}</span>
                </div>
                <h2 className="mt-5 font-headline text-2xl font-bold">{role.name}</h2>
                <p className="mt-2 min-h-12 leading-relaxed text-[#53615e]">{role.description}</p>
                <ul className="mt-5 space-y-3 border-t border-[#eaedff] pt-5 text-sm text-[#3d4947]">
                  {role.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-[18px] text-[#008378]" aria-hidden="true">check_circle</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  to={role.path}
                  className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#008378] px-5 py-3.5 text-center font-bold text-white shadow-sm transition-colors hover:bg-[#00685f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#008378] focus-visible:ring-offset-2"
                >
                  {role.action}
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicPageLayout>
  );
}
