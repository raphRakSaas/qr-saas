"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IconCart, IconPhone, IconSearch, IconWhatsApp } from "./icons";

const RESTAURANT_NAME = "Nom du restaurant";
const STICKY_SCROLL_THRESHOLD = 100;

const CATEGORIES = [
  { id: "burgers", label: "Burgers" },
  { id: "tacos", label: "Tacos" },
  { id: "boissons", label: "Boissons" },
  { id: "desserts", label: "Desserts" },
] as const;

function CategoryChips({
  categories,
  activeId,
  onSelect,
  className = "",
}: {
  categories: readonly { id: string; label: string }[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      className={`menu-chips-scroll flex gap-2 overflow-x-auto py-3 ${className}`}
      style={{
        scrollbarWidth: "none",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {categories.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            activeId === id
              ? "bg-[var(--menu-accent)] text-white"
              : "bg-[var(--menu-border)] text-[var(--menu-fg)] hover:bg-[var(--menu-border)]/80"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default function MenuClientPage() {
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState(CATEGORIES[0].id);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const cartCount = 0;

  const scrollToCategory = useCallback((id: string) => {
    setActiveCategoryId(id);
    const el = sectionRefs.current[id] ?? document.getElementById(`category-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowStickyBar(window.scrollY > STICKY_SCROLL_THRESHOLD);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="min-h-screen bg-[var(--menu-bg)] text-[var(--menu-fg)]"
      style={{ paddingBottom: "calc(80px + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="mx-auto max-w-lg">
        {/* B. Barre sticky + chips — visible au scroll */}
        {showStickyBar && (
          <div
            className="fixed left-0 right-0 top-0 z-20 border-b border-[var(--menu-border)] bg-[var(--menu-surface)]/95 backdrop-blur-sm shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
            style={{
              paddingTop: "env(safe-area-inset-top, 0px)",
            }}
          >
            <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-[var(--menu-page-padding)] py-3">
              <span
                className="truncate text-base font-semibold text-[var(--menu-fg)]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                {RESTAURANT_NAME}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-[var(--menu-radius)] text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
                  aria-label="Rechercher"
                >
                  <IconSearch />
                </button>
                <button
                  type="button"
                  className="relative flex h-10 w-10 items-center justify-center rounded-[var(--menu-radius)] text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
                  aria-label={`Panier, ${cartCount} article${cartCount !== 1 ? "s" : ""}`}
                >
                  <IconCart />
                  {cartCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--menu-accent)] px-1 text-[10px] font-medium text-white">
                      {cartCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
            <div className="mx-auto max-w-lg px-[var(--menu-page-padding)]">
              <CategoryChips
                categories={CATEGORIES}
                activeId={activeCategoryId}
                onSelect={scrollToCategory}
              />
            </div>
          </div>
        )}

        {/* A. Header — bandeau minimal */}
        <header className="px-[var(--menu-page-padding)] pt-6 pb-5">
          <h1
            className="text-[22px] font-semibold leading-tight tracking-tight text-[var(--menu-fg)] sm:text-[26px]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {RESTAURANT_NAME}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
              Ouvert
            </span>
            <span className="text-xs text-[var(--menu-fg-muted)]">
              Réponse WhatsApp ~ 5 min
            </span>
          </div>
          <p className="mt-3 text-sm text-[var(--menu-fg-muted)]">
            Adresse · Horaires
          </p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              className="flex items-center gap-2 rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] px-4 py-2.5 text-sm font-medium text-[var(--menu-fg)]"
            >
              <IconPhone />
              Appeler
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-[var(--menu-radius)] bg-[var(--menu-accent)] px-4 py-2.5 text-sm font-medium text-white"
            >
              <IconWhatsApp />
              WhatsApp
            </button>
          </div>
        </header>

        {/* C. Navigation catégories — en flux sous le header (sticky = dans la barre au scroll) */}
        <div className="border-b border-[var(--menu-border)] bg-[var(--menu-surface)] px-[var(--menu-page-padding)]">
          <CategoryChips
            categories={CATEGORIES}
            activeId={activeCategoryId}
            onSelect={scrollToCategory}
          />
        </div>

        {/* D. Sections produits — une section par catégorie */}
        <main className="px-[var(--menu-page-padding)] pb-8 pt-6">
          {CATEGORIES.map((cat) => (
            <section
              key={cat.id}
              id={`category-${cat.id}`}
              className="scroll-mt-[140px] pb-10"
              ref={(el) => {
                sectionRefs.current[cat.id] = el;
              }}
            >
              <h2 className="mb-4 text-lg font-semibold text-[var(--menu-fg)]">
                {cat.label}
              </h2>
              <div className="rounded-[var(--menu-radius)] border border-dashed border-[var(--menu-border)] py-8 text-center text-sm text-[var(--menu-fg-muted)]">
                Produits à venir
              </div>
            </section>
          ))}
        </main>

        {/* E. Bottom bar — fixe en bas */}
        <footer
          className="fixed bottom-0 left-0 right-0 z-10 flex items-center justify-between gap-4 border-t border-[var(--menu-border)] bg-[var(--menu-surface)] px-[var(--menu-page-padding)] py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
          style={{
            paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
          }}
        >
          <span className="text-sm font-medium text-[var(--menu-fg)]">
            Total: 0,00 €
          </span>
          <button
            type="button"
            disabled
            className="min-h-[44px] flex-1 max-w-[240px] rounded-[var(--menu-radius)] bg-[var(--menu-border)] py-2.5 text-sm font-medium text-[var(--menu-fg-muted)] disabled:cursor-not-allowed"
          >
            Choisissez au moins 1 article
          </button>
        </footer>
      </div>
    </div>
  );
}
