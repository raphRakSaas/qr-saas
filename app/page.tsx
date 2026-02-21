import Link from "next/link";
import { restaurant } from "./menu/data";

const accentColor = restaurant.theme?.accentColor ?? "#a16207";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-stone-50 px-4 py-12 font-sans">
      <main className="flex w-full max-w-sm flex-col items-center gap-8">
        <Link
          href="/menu"
          className="flex w-full flex-col items-center gap-4 rounded-2xl border border-stone-200 bg-white p-8 shadow-sm transition hover:border-stone-300 hover:shadow-md"
        >
          <span className="flex h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-stone-200 bg-stone-100">
            {restaurant.logo ? (
              <img
                src={restaurant.logo}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-2xl font-bold text-stone-400">
                {restaurant.name.charAt(0)}
              </span>
            )}
          </span>
          <h1 className="text-center text-xl font-semibold tracking-tight text-stone-900">
            {restaurant.name}
          </h1>
          <span className="text-sm font-medium" style={{ color: accentColor }}>
            Voir le menu →
          </span>
        </Link>
      </main>
    </div>
  );
}
