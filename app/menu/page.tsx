"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  IconCart,
  IconMinus,
  IconPhone,
  IconPlus,
  IconSearch,
  IconWhatsApp,
} from "./icons";

const RESTAURANT_NAME = "Nom du restaurant";
const RESTAURANT_WHATSAPP_NUMBER = "262692828074"; // sans +, ex: 33612345678
const STICKY_SCROLL_THRESHOLD = 100;

const CATEGORIES = [
  { id: "burgers", label: "Burgers" },
  { id: "tacos", label: "Tacos" },
  { id: "boissons", label: "Boissons" },
  { id: "desserts", label: "Desserts" },
] as const;

type Product = {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  unavailable?: boolean;
};

const PRODUCTS: Product[] = [
  { id: "b1", categoryId: "burgers", name: "Cheeseburger", description: "Steak, cheddar, salade, tomate", price: 12, unavailable: false },
  { id: "b2", categoryId: "burgers", name: "Double Bacon", description: "Double steak, bacon, oignons frits", price: 14.5, unavailable: false },
  { id: "b3", categoryId: "burgers", name: "Veggie", description: "Galette pois chiches, avocat", price: 11, unavailable: true },
  { id: "t1", categoryId: "tacos", name: "Tacos Poulet", description: "Poulet mariné, frites, sauce au choix", price: 9.5, unavailable: false },
  { id: "t2", categoryId: "tacos", name: "Tacos Merguez", description: "Merguez, frites, fromage", price: 10, unavailable: false },
  { id: "t3", categoryId: "tacos", name: "Tacos Mixte", description: "Poulet + merguez, double frites", price: 12, unavailable: false },
  { id: "bo1", categoryId: "boissons", name: "Coca-Cola", description: "33 cl", price: 2.5, unavailable: false },
  { id: "bo2", categoryId: "boissons", name: "Orangina", description: "33 cl", price: 2.5, unavailable: false },
  { id: "bo3", categoryId: "boissons", name: "Eau minérale", description: "50 cl", price: 1.5, unavailable: false },
  { id: "d1", categoryId: "desserts", name: "Fondant chocolat", description: "Cœur coulant, boule glace", price: 6, unavailable: false },
  { id: "d2", categoryId: "desserts", name: "Tarte au citron", description: "Maison", price: 5.5, unavailable: false },
];

function formatPrice(price: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function formatPriceForWhatsApp(price: number): string {
  return price % 1 === 0 ? `${price}€` : `${price.toFixed(2).replace(".", ",")}€`;
}

function buildWhatsAppMessage(
  restaurantName: string,
  orderTypeLabel: string,
  cartLines: { name: string; qty: number; price: number }[],
  total: number,
  deliveryAddress: string,
  note: string,
  customerName: string,
  estimatedTime: string
): string {
  const lines: string[] = [
    `Commande – ${restaurantName}`,
    `• Type : ${orderTypeLabel}`,
    `• Nom : ${customerName.trim()}`,
    "• Tel : ",
    `• Heure souhaitée : ${estimatedTime.trim() || "-"}`,
    "",
    "Articles :",
    ...cartLines.map((l) => `• ${l.qty}x ${l.name} — ${formatPriceForWhatsApp(l.price * l.qty)}`),
    "",
    `Total estimé : ${formatPriceForWhatsApp(total)}`,
  ];
  if (deliveryAddress.trim()) {
    lines.push("", "Adresse (si livraison) :", deliveryAddress.trim());
  }
  lines.push("", "Note :", note.trim() || "-");
  return lines.join("\n");
}

function getWhatsAppOrderUrl(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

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

const ORDER_TYPES = [
  { id: "sur_place", label: "Sur place" },
  { id: "emporter", label: "À emporter" },
  { id: "livraison", label: "Livraison" },
] as const;

const ESTIMATED_TIME_OPTIONS = [
  { id: "asap", label: "Dès que possible" },
  { id: "30", label: "Dans 30 min" },
  { id: "60", label: "Dans 1 h" },
  { id: "90", label: "Dans 1 h 30" },
  { id: "custom", label: "Autre (précisez)" },
] as const;

function ConfirmOrderModal({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; note: string; estimatedTime: string }) => void;
}) {
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [estimatedTimeKey, setEstimatedTimeKey] = useState<(typeof ESTIMATED_TIME_OPTIONS)[number]["id"]>("30");
  const [customTime, setCustomTime] = useState("");
  const [nameError, setNameError] = useState("");

  const estimatedTimeLabel =
    estimatedTimeKey === "custom"
      ? customTime.trim() || "—"
      : ESTIMATED_TIME_OPTIONS.find((o) => o.id === estimatedTimeKey)?.label ?? "—";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Le nom est obligatoire");
      return;
    }
    setNameError("");
    onSubmit({
      name: trimmedName,
      note: note.trim(),
      estimatedTime: estimatedTimeKey === "custom" ? customTime.trim() : estimatedTimeLabel,
    });
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4"
      aria-modal="true"
      aria-labelledby="confirm-order-title"
      role="dialog"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-label="Fermer"
      />
      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[var(--menu-surface)] p-5 shadow-xl">
        <h2 id="confirm-order-title" className="text-lg font-semibold text-[var(--menu-fg)]">
          Confirmer la commande
        </h2>
        <p className="mt-1 text-sm text-[var(--menu-fg-muted)]">
          Renseignez vos informations avant d’envoyer sur WhatsApp.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="confirm-name" className="mb-1 block text-sm font-medium text-[var(--menu-fg)]">
              Nom <span className="text-red-600">*</span>
            </label>
            <input
              id="confirm-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError("");
              }}
              placeholder="Votre nom"
              required
              className="w-full rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-bg)] px-3 py-2.5 text-sm text-[var(--menu-fg)] placeholder:text-[var(--menu-fg-muted)]"
              aria-invalid={!!nameError}
              aria-describedby={nameError ? "confirm-name-error" : undefined}
            />
            {nameError && (
              <p id="confirm-name-error" className="mt-1 text-xs text-red-600">
                {nameError}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="confirm-time" className="mb-1 block text-sm font-medium text-[var(--menu-fg)]">
              Heure estimée de prise de commande
            </label>
            <select
              id="confirm-time"
              value={estimatedTimeKey}
              onChange={(e) => setEstimatedTimeKey(e.target.value as (typeof ESTIMATED_TIME_OPTIONS)[number]["id"])}
              className="w-full rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-bg)] px-3 py-2.5 text-sm text-[var(--menu-fg)]"
            >
              {ESTIMATED_TIME_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
            {estimatedTimeKey === "custom" && (
              <input
                type="time"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="mt-2 w-full rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-bg)] px-3 py-2.5 text-sm text-[var(--menu-fg)]"
              />
            )}
          </div>

          <div>
            <label htmlFor="confirm-note" className="mb-1 block text-sm font-medium text-[var(--menu-fg)]">
              Commentaires (optionnel)
            </label>
            <textarea
              id="confirm-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Précisions, allergies, sans oignons…"
              rows={2}
              className="w-full resize-none rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-bg)] px-3 py-2.5 text-sm text-[var(--menu-fg)] placeholder:text-[var(--menu-fg-muted)]"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-[var(--menu-radius)] border border-[var(--menu-border)] py-2.5 text-sm font-medium text-[var(--menu-fg)]"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 rounded-[var(--menu-radius)] bg-[var(--menu-accent)] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--menu-accent-hover)]"
            >
              Envoyer sur WhatsApp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CartSheet({
  open,
  onClose,
  cart,
  cartTotal,
  products,
  restaurantName,
  whatsappNumber,
  onClear,
  onRemove,
  onAdd,
  formatPriceFn,
  buildWhatsAppMessageFn,
  getWhatsAppOrderUrlFn,
}: {
  open: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  cartTotal: number;
  products: Product[];
  restaurantName: string;
  whatsappNumber: string;
  onClear: () => void;
  onRemove: (id: string) => void;
  onAdd: (id: string) => void;
  formatPriceFn: (n: number) => string;
  buildWhatsAppMessageFn: (
    restaurantName: string,
    orderTypeLabel: string,
    cartLines: { name: string; qty: number; price: number }[],
    total: number,
    deliveryAddress: string,
    note: string,
    customerName: string,
    estimatedTime: string
  ) => string;
  getWhatsAppOrderUrlFn: (phone: string, message: string) => string;
}) {
  const [orderType, setOrderType] = useState<(typeof ORDER_TYPES)[number]["id"]>("sur_place");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const cartEntries = products
    .filter((p) => (cart[p.id] ?? 0) > 0)
    .map((p) => ({ product: p, qty: cart[p.id] ?? 0 }));

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-end"
      aria-modal="true"
      aria-label="Panier"
      role="dialog"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/40 transition-opacity"
        onClick={onClose}
        aria-label="Fermer le panier"
      />
      <div
        className="relative z-10 flex max-h-[85vh] flex-col rounded-t-2xl bg-[var(--menu-surface)] shadow-[0_-4px_20px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-out"
        style={{
          paddingBottom: "calc(24px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-[var(--menu-border)]" />
        <div className="flex-1 overflow-y-auto px-[var(--menu-page-padding)] pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--menu-fg)]">Panier</h2>
            {cartEntries.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="text-sm font-medium text-[var(--menu-fg-muted)] underline hover:text-[var(--menu-fg)]"
              >
                Vider
              </button>
            )}
          </div>

          {cartEntries.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--menu-fg-muted)]">
              Votre panier est vide
            </p>
          ) : (
            <>
              <ul className="mt-4 space-y-3">
                {cartEntries.map(({ product, qty }) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 border-b border-[var(--menu-border)] pb-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-[var(--menu-fg)]">
                        {qty}× {product.name}
                      </p>
                      <p className="text-sm text-[var(--menu-fg-muted)]">
                        {formatPriceFn(qty * product.price)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--menu-border)] text-[var(--menu-fg)]"
                        aria-label={`Retirer ${product.name}`}
                      >
                        <IconMinus />
                      </button>
                      <span className="min-w-[1.25rem] text-center text-sm">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onAdd(product.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--menu-border)] text-[var(--menu-fg)]"
                        aria-label={`Ajouter ${product.name}`}
                      >
                        <IconPlus />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-[var(--menu-fg)]">Type de commande</p>
                  <div className="flex gap-2">
                    {ORDER_TYPES.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setOrderType(t.id)}
                        className={`rounded-[var(--menu-radius)] px-3 py-2 text-sm font-medium ${
                          orderType === t.id
                            ? "bg-[var(--menu-accent)] text-white"
                            : "border border-[var(--menu-border)] text-[var(--menu-fg)]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {orderType === "livraison" && (
                  <div>
                    <label htmlFor="cart-address" className="mb-1 block text-sm font-medium text-[var(--menu-fg)]">
                      Adresse de livraison
                    </label>
                    <input
                      id="cart-address"
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Adresse complète"
                      className="w-full rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-bg)] px-3 py-2.5 text-sm text-[var(--menu-fg)] placeholder:text-[var(--menu-fg-muted)]"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {cartEntries.length > 0 && (
          <div className="mt-4 border-t border-[var(--menu-border)] px-[var(--menu-page-padding)] pt-4">
            <p className="mb-3 flex justify-between text-sm">
              <span className="text-[var(--menu-fg-muted)]">Total estimé</span>
              <span className="font-semibold text-[var(--menu-fg)]">{formatPriceFn(cartTotal)}</span>
            </p>
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="w-full min-h-[44px] rounded-[var(--menu-radius)] bg-[var(--menu-accent)] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--menu-accent-hover)]"
            >
              Commander sur WhatsApp
            </button>
          </div>
        )}
      </div>

      <ConfirmOrderModal
        open={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        onSubmit={({ name, note, estimatedTime }) => {
          const orderTypeLabel = ORDER_TYPES.find((t) => t.id === orderType)?.label ?? orderType;
          const cartLines = cartEntries.map(({ product, qty }) => ({
            name: product.name,
            qty,
            price: product.price,
          }));
          const message = buildWhatsAppMessageFn(
            restaurantName,
            orderTypeLabel,
            cartLines,
            cartTotal,
            deliveryAddress,
            note,
            name,
            estimatedTime
          );
          const url = getWhatsAppOrderUrlFn(whatsappNumber, message);
          setShowConfirmModal(false);
          onClose();
          window.location.href = url;
        }}
      />
    </div>
  );
}

function ProductCard({
  product,
  quantity,
  onAdd,
  onRemove,
}: {
  product: Product;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
}) {
  const isUnavailable = product.unavailable ?? false;
  return (
    <article
      className={`flex items-center gap-3 rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] px-3 py-3 transition-opacity ${
        isUnavailable ? "opacity-60" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-semibold text-[var(--menu-fg)]">{product.name}</h3>
          <span className="shrink-0 text-sm font-medium text-[var(--menu-fg)]">
            {formatPrice(product.price)}
          </span>
        </div>
        <p className="mt-0.5 truncate text-[13px] leading-snug text-[var(--menu-fg-muted)]">
          {product.description}
        </p>
        {isUnavailable && (
          <span className="mt-1 inline-block text-xs font-medium text-amber-700">
            Indisponible
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          disabled={isUnavailable || quantity === 0}
          onClick={onRemove}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--menu-border)] bg-[var(--menu-surface)] text-[var(--menu-fg)] transition-colors hover:bg-[var(--menu-border)] disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={`Retirer ${product.name}`}
        >
          <IconMinus />
        </button>
        <span className="min-w-[1.75rem] text-center text-sm font-medium text-[var(--menu-fg)]">
          {quantity}
        </span>
        <button
          type="button"
          disabled={isUnavailable}
          onClick={onAdd}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--menu-border)] bg-[var(--menu-surface)] text-[var(--menu-fg)] transition-colors hover:bg-[var(--menu-border)] disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label={`Ajouter ${product.name}`}
        >
          <IconPlus />
        </button>
      </div>
    </article>
  );
}

export default function MenuClientPage() {
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<(typeof CATEGORIES)[number]["id"]>(CATEGORIES[0].id);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = PRODUCTS.reduce(
    (sum, p) => sum + (cart[p.id] ?? 0) * p.price,
    0
  );

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const clearCart = useCallback(() => setCart({}), []);

  const addToCart = useCallback((productId: string) => {
    setCart((prev) => ({ ...prev, [productId]: (prev[productId] ?? 0) + 1 }));
  }, []);
  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => {
      const n = (prev[productId] ?? 0) - 1;
      if (n <= 0) {
        const next = { ...prev };
        delete next[productId];
        return next;
      }
      return { ...prev, [productId]: n };
    });
  }, []);

  const scrollToCategory = useCallback((id: string) => {
    setActiveCategoryId(id as (typeof CATEGORIES)[number]["id"]);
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
                  onClick={openCart}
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
          {CATEGORIES.map((cat) => {
            const products = PRODUCTS.filter((p) => p.categoryId === cat.id);
            return (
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
                <ul className="flex flex-col gap-2">
                  {products.map((product) => (
                    <li key={product.id}>
                      <ProductCard
                        product={product}
                        quantity={cart[product.id] ?? 0}
                        onAdd={() => addToCart(product.id)}
                        onRemove={() => removeFromCart(product.id)}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </main>

        {/* E. Bottom bar — fixe en bas */}
        <footer
          className="fixed bottom-0 left-0 right-0 z-10 flex items-center justify-between gap-4 border-t border-[var(--menu-border)] bg-[var(--menu-surface)] px-[var(--menu-page-padding)] py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.06)]"
          style={{
            paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
          }}
        >
          <button
            type="button"
            onClick={openCart}
            className="text-left text-sm font-medium text-[var(--menu-fg)]"
          >
            Total: {formatPrice(cartTotal)}
          </button>
          <button
            type="button"
            disabled={cartCount === 0}
            onClick={cartCount > 0 ? openCart : undefined}
            className="min-h-[44px] flex-1 max-w-[240px] rounded-[var(--menu-radius)] bg-[var(--menu-accent)] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--menu-accent-hover)] disabled:cursor-not-allowed disabled:bg-[var(--menu-border)] disabled:text-[var(--menu-fg-muted)]"
          >
            {cartCount === 0
              ? "Choisissez au moins 1 article"
              : "Commander sur WhatsApp"}
          </button>
        </footer>

        <CartSheet
          open={isCartOpen}
          onClose={closeCart}
          cart={cart}
          cartTotal={cartTotal}
          products={PRODUCTS}
          restaurantName={RESTAURANT_NAME}
          whatsappNumber={RESTAURANT_WHATSAPP_NUMBER}
          onClear={clearCart}
          onRemove={removeFromCart}
          onAdd={addToCart}
          formatPriceFn={formatPrice}
          buildWhatsAppMessageFn={buildWhatsAppMessage}
          getWhatsAppOrderUrlFn={getWhatsAppOrderUrl}
        />
      </div>
    </div>
  );
}
