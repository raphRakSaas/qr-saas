export default function MenuClientPage() {
  return (
    <div
      className="min-h-screen bg-[var(--menu-bg)] text-[var(--menu-fg)]"
      style={{ paddingBottom: "calc(80px + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="mx-auto max-w-lg">
        {/* A. Header — bandeau minimal */}
        <header className="px-[var(--menu-page-padding)] pt-6 pb-5">
          <h1
            className="font-[family-name:var(--font-heading)] text-[22px] font-semibold leading-tight tracking-tight text-[var(--menu-fg)] sm:text-[26px]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Nom du restaurant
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
              className="rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] px-4 py-2.5 text-sm font-medium text-[var(--menu-fg)]"
            >
              Appeler
            </button>
            <button
              type="button"
              className="rounded-[var(--menu-radius)] bg-[var(--menu-accent)] px-4 py-2.5 text-sm font-medium text-white"
            >
              WhatsApp
            </button>
          </div>
        </header>

        {/* D. Zone contenu — sections produits (vide pour l'instant) */}
        <main className="px-[var(--menu-page-padding)] pb-8">
          <div className="rounded-[var(--menu-radius)] border border-dashed border-[var(--menu-border)] py-16 text-center text-sm text-[var(--menu-fg-muted)]">
            Sections catégories et produits à venir
          </div>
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
