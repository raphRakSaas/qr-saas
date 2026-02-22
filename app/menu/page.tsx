"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fallbackContact, getMenuData } from "./data";
import type { Product } from "./data";
import {
  IconCart,
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconMinus,
  IconPhone,
  IconPlus,
  IconChevronDown,
  IconClock,
  IconMapPin,
  IconSearch,
  IconShare,
  IconWhatsApp,
} from "./icons";

const STICKY_SCROLL_THRESHOLD = 100;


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

/** Skeleton chargement (header + cartes) */
function MenuSkeleton() {
  return (
    <div className="min-h-screen bg-[var(--menu-bg)]" style={{ paddingBottom: "80px" }}>
      <div className="mx-auto max-w-lg">
        <header className="px-[var(--menu-page-padding)] pt-6 pb-5">
          <div className="h-7 w-48 animate-pulse rounded bg-[var(--menu-border)]" />
          <div className="mt-2 flex gap-2">
            <div className="h-5 w-16 animate-pulse rounded bg-[var(--menu-border)]" />
            <div className="h-5 w-32 animate-pulse rounded bg-[var(--menu-border)]" />
          </div>
          <div className="mt-3 h-4 w-64 animate-pulse rounded bg-[var(--menu-border)]" />
          <div className="mt-4 flex gap-3">
            <div className="h-10 w-24 animate-pulse rounded-[var(--menu-radius)] bg-[var(--menu-border)]" />
            <div className="h-10 w-28 animate-pulse rounded-[var(--menu-radius)] bg-[var(--menu-border)]" />
          </div>
        </header>
        <div className="border-b border-[var(--menu-border)] px-[var(--menu-page-padding)] py-3">
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-9 w-20 animate-pulse rounded-full bg-[var(--menu-border)]" />
            ))}
          </div>
        </div>
        <main className="px-[var(--menu-page-padding)] pb-8 pt-4">
          <div className="mb-6 grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex flex-col overflow-hidden rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] p-2.5">
                <div className="aspect-square w-full animate-pulse rounded bg-[var(--menu-border)]" />
                <div className="mt-2.5 h-4 w-full animate-pulse rounded bg-[var(--menu-border)]" />
                <div className="mt-1 h-3 w-3/4 animate-pulse rounded bg-[var(--menu-border)]" />
                <div className="mt-2 h-4 w-12 animate-pulse rounded bg-[var(--menu-border)]" />
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

/** Vue erreur menu indisponible */
function MenuErrorView({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--menu-bg)] px-6 py-12">
      <p className="text-center text-[var(--menu-fg)]">Menu indisponible. Demandez au restaurant.</p>
      <a
        href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-[var(--menu-radius)] bg-[var(--menu-accent)] px-5 py-2.5 text-sm font-medium text-white"
      >
        <IconWhatsApp />
        Contacter par WhatsApp
      </a>
    </div>
  );
}

/** Vue menu vide */
function MenuEmptyView({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--menu-bg)] px-6 py-12">
      <p className="text-center text-[var(--menu-fg)]">Aucun produit pour le moment.</p>
      <a
        href={`https://wa.me/${whatsappNumber.replace(/\D/g, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 rounded-[var(--menu-radius)] bg-[var(--menu-accent)] px-5 py-2.5 text-sm font-medium text-white"
      >
        <IconWhatsApp />
        Contacter le restaurant
      </a>
    </div>
  );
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
  categories: readonly { id: string; label: string; image?: string }[];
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
      {categories.map(({ id, label, image }) => (
        <button
          key={id}
          type="button"
          onClick={() => onSelect(id)}
          className={`flex shrink-0 items-center gap-2.5 rounded-full pl-1 pr-4 py-1 text-sm font-medium transition-colors ${
            activeId === id
              ? "bg-[var(--menu-accent)] text-white"
              : "bg-[var(--menu-border)] text-[var(--menu-fg)] hover:bg-[var(--menu-border)]/80"
          }`}
        >
          <span
            className={`flex h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ${
              activeId === id ? "bg-white/20 ring-white/30" : "bg-[var(--menu-surface)] ring-[var(--menu-border)]"
            }`}
          >
            {image ? (
              <img src={image} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className={`flex h-full w-full items-center justify-center text-xs font-bold ${activeId === id ? "text-white/90" : "text-[var(--menu-fg-muted)]"}`}>
                {label.charAt(0)}
              </span>
            )}
          </span>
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

const LEAFLET_CSS_URL = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";

/** Modal : carte avec pin déplaçable, confirmation → adresse (géocodage inverse). */
function MapPickerModal({
  open,
  onClose,
  onSelectAddress,
}: {
  open: boolean;
  onClose: () => void;
  onSelectAddress: (address: string) => void;
}) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<{
    map: { remove: () => void };
    marker: { getLatLng: () => { lat: number; lng: number } };
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = LEAFLET_CSS_URL;
    document.head.appendChild(link);
    return () => {
      link.remove();
    };
  }, [open]);

  useEffect(() => {
    if (!open || !mapRef.current) return;
    let cancelled = false;
    const defaultCenter: [number, number] = [48.8566, 2.3522];

    const initMap = (center: [number, number]) => {
      if (!mapRef.current || cancelled) return;
      void import("leaflet").then((L) => {
        if (cancelled) return;
        if (!mapRef.current || cancelled) return;
        const leaflet = L.default;
        if (mapInstanceRef.current) {
          mapInstanceRef.current.map.remove();
          mapInstanceRef.current = null;
        }
        const map = leaflet.map(mapRef.current).setView(center, 15);
        leaflet
          .tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            attribution: "© OpenStreetMap",
          })
          .addTo(map);
        const pinIcon = leaflet.divIcon({
          className: "custom-pin",
          html: '<span style="font-size:28px;line-height:1">📍</span>',
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });
        const marker = leaflet.marker(center, { draggable: true, icon: pinIcon }).addTo(map);
        mapInstanceRef.current = { map, marker };
        requestAnimationFrame(() => {
          map.invalidateSize();
        });
      });
    };

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const scheduleInit = (center: [number, number]) => {
      timeoutId = setTimeout(() => {
        if (!cancelled && mapRef.current) initMap(center);
      }, 200);
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!cancelled) scheduleInit([pos.coords.latitude, pos.coords.longitude]);
        },
        () => {
          if (!cancelled) scheduleInit(defaultCenter);
        },
        { timeout: 3000, maximumAge: 60000 }
      );
    } else {
      scheduleInit(defaultCenter);
    }

    return () => {
      cancelled = true;
      if (timeoutId != null) clearTimeout(timeoutId);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.map.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [open]);

  const handleConfirm = useCallback(async () => {
    const inst = mapInstanceRef.current;
    if (!inst) return;
    const { lat, lng } = inst.marker.getLatLng();
    const coordsFallback = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

    const buildFromPhoton = (p: Record<string, string | undefined>) => {
      const parts = [
        p.street ?? p.name,
        p.housenumber,
        p.district,
        p.postcode,
        p.city,
        p.state,
        p.country,
      ].filter(Boolean);
      return parts.length > 0 ? parts.join(", ") : null;
    };

    let address: string | null = null;

    // Photon en premier (mieux supporté en navigateur, pas bloqué par les extensions)
    try {
      const photonRes = await fetch(
        `https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}`
      );
      if (photonRes.ok) {
        const geo = (await photonRes.json()) as {
          features?: Array<{ properties?: Record<string, string> }>;
        };
        const feat = geo.features?.[0]?.properties;
        if (feat && typeof feat === "object") {
          address = buildFromPhoton(feat as Record<string, string | undefined>);
        }
      }
    } catch {
      // ignore
    }

    // Nominatim en secours (peut être bloqué par des extensions type bloqueur de pub)
    if (!address) {
      try {
        const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`;
        const res = await fetch(nominatimUrl, {
          headers: {
            "Accept-Language": "fr",
            "User-Agent": "QrMenuSaaS/1.0 (menu client livraison; +https://github.com)",
            ...(typeof window !== "undefined" && window.location?.origin
              ? { Referer: window.location.origin + "/" }
              : {}),
          },
        });
        if (res.ok) {
          const data = (await res.json()) as {
            display_name?: string;
            address?: Record<string, string>;
          };
          address = data.display_name?.trim() || null;
          if (!address && data.address) {
            const a = data.address;
            const parts = [
              a.road,
              a.house_number,
              a.suburb || a.neighbourhood || a.quarter,
              a.postcode,
              a.city || a.town || a.village || a.municipality,
              a.country,
            ].filter(Boolean);
            address = parts.join(", ") || null;
          }
        }
      } catch {
        // ignore
      }
    }

    onSelectAddress(address || coordsFallback);
    onClose();
  }, [onSelectAddress, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--menu-surface)]"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      aria-modal="true"
      role="dialog"
      aria-label="Choisir l'adresse sur la carte"
    >
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--menu-border)] px-4 py-3">
        <h2 className="text-lg font-semibold text-[var(--menu-fg)]">Choisir sur la carte</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--menu-fg-muted)] hover:bg-[var(--menu-border)]"
          aria-label="Fermer"
        >
          <IconClose />
        </button>
      </header>
      <div ref={mapRef} className="min-h-[300px] flex-1 w-full bg-[var(--menu-border)]" style={{ minHeight: "50vh" }} />
      <div className="shrink-0 border-t border-[var(--menu-border)] p-4">
        <p className="mb-2 text-sm text-[var(--menu-fg-muted)]">
          Déplacez le pin sur l&apos;emplacement de livraison, puis confirmez.
        </p>
        <button
          type="button"
          onClick={handleConfirm}
          className="w-full rounded-[var(--menu-radius)] bg-[var(--menu-accent)] py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--menu-accent-hover)]"
        >
          Confirmer cette adresse
        </button>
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
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [locating, setLocating] = useState(false);

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      setDeliveryAddress((prev) => prev || "Géolocalisation non supportée");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { "Accept-Language": "fr", "User-Agent": "QrMenuSaaS/1.0" } }
          );
          const data = (await res.json()) as { display_name?: string };
          const address = data.display_name ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
          setDeliveryAddress(address);
        } catch {
          setDeliveryAddress(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
        } finally {
          setLocating(false);
        }
      },
      () => {
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, []);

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
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleLocateMe}
                        disabled={locating}
                        className="inline-flex items-center gap-1.5 rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] px-3 py-2 text-xs font-medium text-[var(--menu-fg)] disabled:opacity-60"
                      >
                        {locating ? (
                          "Localisation…"
                        ) : (
                          <>
                            <IconMapPin className="h-3.5 w-3.5" />
                            Me localiser
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowMapPicker(true)}
                        className="inline-flex items-center gap-1.5 rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] px-3 py-2 text-xs font-medium text-[var(--menu-fg)]"
                      >
                        Choisir sur la carte
                      </button>
                    </div>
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
              disabled={orderType === "livraison" && !deliveryAddress.trim()}
              onClick={() => setShowConfirmModal(true)}
              className="w-full min-h-[44px] rounded-[var(--menu-radius)] bg-[var(--menu-accent)] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--menu-accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {orderType === "livraison" && !deliveryAddress.trim()
                ? "Renseignez l'adresse de livraison"
                : "Commander sur WhatsApp"}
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

      <MapPickerModal
        open={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelectAddress={(address) => {
          setDeliveryAddress(address);
          setShowMapPicker(false);
        }}
      />
    </div>
  );
}

/** ─── Bouton + rapide (partagé) ─── */
function AddButton({
  disabled,
  quantity,
  onAdd,
  onRemove,
  productName,
  size = "sm",
}: {
  disabled: boolean;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  productName: string;
  size?: "sm" | "md";
}) {
  const btnCls = size === "sm"
    ? "h-8 w-8 text-xs"
    : "h-10 w-10 text-sm";

  if (quantity === 0) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onAdd}
        className={`${btnCls} flex shrink-0 items-center justify-center rounded-full bg-[var(--menu-accent)] text-white shadow-sm transition-colors hover:bg-[var(--menu-accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed`}
        aria-label={`Ajouter ${productName}`}
      >
        <IconPlus />
      </button>
    );
  }
  return (
    <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={onRemove}
        className={`${btnCls} flex items-center justify-center rounded-full border border-[var(--menu-border)] bg-[var(--menu-surface)] text-[var(--menu-fg)]`}
        aria-label={`Retirer ${productName}`}
      >
        <IconMinus />
      </button>
      <span className="min-w-[1.25rem] text-center text-sm font-semibold text-[var(--menu-fg)]">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onAdd}
        className={`${btnCls} flex items-center justify-center rounded-full bg-[var(--menu-accent)] text-white`}
        aria-label={`Ajouter ${productName}`}
      >
        <IconPlus />
      </button>
    </div>
  );
}

/** ─── Carte grille (2 colonnes, style Uber Eats) ─── */
function ProductCard({
  product,
  quantity,
  onAdd,
  onRemove,
  onOpenDetail,
}: {
  product: Product;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  onOpenDetail: () => void;
}) {
  const isUnavailable = product.unavailable ?? false;
  const displayPrice = product.promoted && product.promotionPrice != null
    ? product.promotionPrice
    : product.price;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] ${isUnavailable ? "opacity-60" : ""}`}
    >
      <button
        type="button"
        onClick={onOpenDetail}
        className="relative block w-full text-left"
      >
        <div className="relative aspect-square w-full bg-[var(--menu-border)]">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[var(--menu-fg-muted)]">
              Pas de photo
            </div>
          )}
          {product.promoted && product.promotionPrice != null && (
            <span className="absolute left-0 top-2 rounded-r-full bg-red-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              Promo
            </span>
          )}
          {product.popular && (
            <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              Populaire
            </span>
          )}
        </div>
        <div className="p-2.5">
          <h3 className="line-clamp-2 text-[13px] font-semibold leading-snug text-[var(--menu-fg)]">
            {product.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--menu-fg-muted)]">
            {product.description}
          </p>
          {isUnavailable && (
            <span className="mt-1 inline-block text-[10px] font-medium text-amber-700">
              Indisponible
            </span>
          )}
          <div className="mt-2 flex items-center gap-1.5">
            <span className="text-[13px] font-bold text-[var(--menu-fg)]">
              {formatPrice(displayPrice)}
            </span>
            {product.promoted && product.promotionPrice != null && (
              <span className="text-[11px] text-[var(--menu-fg-muted)] line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>
        </div>
      </button>
      <div
        className="flex justify-end px-2.5 pb-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <AddButton
          disabled={isUnavailable}
          quantity={quantity}
          onAdd={onAdd}
          onRemove={onRemove}
          productName={product.name}
          size="sm"
        />
      </div>
    </article>
  );
}

/** ─── Carte "À la une" (scroll horizontal) ─── */
function FeaturedCard({
  product,
  quantity,
  onAdd,
  onRemove,
  onOpenDetail,
}: {
  product: Product;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  onOpenDetail: () => void;
}) {
  const isUnavailable = product.unavailable ?? false;
  return (
    <article
      className="flex w-52 shrink-0 flex-col overflow-hidden rounded-xl border border-[var(--menu-border)] bg-[var(--menu-surface)] shadow-sm"
    >
      <button type="button" onClick={onOpenDetail} className="relative block text-left">
        <div className="relative h-36 w-full bg-[var(--menu-border)]">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[var(--menu-fg-muted)]">
              Pas de photo
            </div>
          )}
          <span className="absolute left-2 top-2 rounded-full bg-[var(--menu-accent)] px-2 py-0.5 text-[10px] font-semibold text-white">
            ★ À la une
          </span>
          {product.popular && (
            <span className="absolute right-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              Populaire
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="line-clamp-1 text-sm font-semibold text-[var(--menu-fg)]">
            {product.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--menu-fg-muted)]">
            {product.description}
          </p>
        </div>
      </button>
      <div
        className="flex items-center justify-between px-3 pb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-sm font-bold text-[var(--menu-fg)]">
          {formatPrice(product.price)}
        </span>
        <AddButton
          disabled={isUnavailable}
          quantity={quantity}
          onAdd={onAdd}
          onRemove={onRemove}
          productName={product.name}
          size="sm"
        />
      </div>
    </article>
  );
}

/** ─── Carte "Promo" (scroll horizontal) ─── */
function PromoCard({
  product,
  quantity,
  onAdd,
  onRemove,
  onOpenDetail,
}: {
  product: Product;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  onOpenDetail: () => void;
}) {
  const isUnavailable = product.unavailable ?? false;
  const promoPrice = product.promotionPrice ?? product.price;
  const discount = Math.round((1 - promoPrice / product.price) * 100);

  return (
    <article className="flex w-60 shrink-0 flex-col overflow-hidden rounded-xl border border-red-100 bg-[var(--menu-surface)] shadow-sm">
      <button type="button" onClick={onOpenDetail} className="relative block w-full text-left">
        <div className="relative h-36 w-full bg-[var(--menu-border)]">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[var(--menu-fg-muted)]">
              Pas de photo
            </div>
          )}
          <span className="absolute right-2 top-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            -{discount}%
          </span>
          {product.popular && (
            <span className="absolute left-2 top-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              Populaire
            </span>
          )}
        </div>
        <div className="p-3">
          <h3 className="line-clamp-1 text-sm font-semibold text-[var(--menu-fg)]">
            {product.name}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--menu-fg-muted)]">
            {product.description}
          </p>
          <div className="mt-2 flex flex-col gap-0.5">
            <span className="text-sm font-bold text-red-600">{formatPrice(promoPrice)}</span>
            <span className="text-[11px] text-[var(--menu-fg-muted)] line-through">{formatPrice(product.price)}</span>
          </div>
        </div>
      </button>
      <div
        className="mt-auto flex justify-end px-3 pb-3"
        onClick={(e) => e.stopPropagation()}
      >
        <AddButton
          disabled={isUnavailable}
          quantity={quantity}
          onAdd={onAdd}
          onRemove={onRemove}
          productName={product.name}
          size="sm"
        />
      </div>
    </article>
  );
}

/** ─── Scroll horizontal partagé ─── */
function HorizontalScroll({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="menu-chips-scroll flex gap-3 overflow-x-auto px-[var(--menu-page-padding)] py-1"
      style={{ scrollbarWidth: "none" }}
    >
      {children}
    </div>
  );
}

function ProductDetailView({
  product,
  quantity,
  onAdd,
  onRemove,
  onClose,
}: {
  product: Product;
  quantity: number;
  onAdd: () => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const images = product.images?.length ? product.images : [null];
  const [currentIndex, setCurrentIndex] = useState(0);
  const isUnavailable = product.unavailable ?? false;

  const goPrev = () => setCurrentIndex((i) => (i <= 0 ? images.length - 1 : i - 1));
  const goNext = () => setCurrentIndex((i) => (i >= images.length - 1 ? 0 : i + 1));

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[var(--menu-bg)]"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)", paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-modal="true"
      role="dialog"
      aria-label={`Détail : ${product.name}`}
    >
      {/* Header sobre */}
      <header className="flex shrink-0 items-center gap-3 border-b border-[var(--menu-border)] bg-[var(--menu-surface)] px-4 py-3 shadow-sm">
        <button
          type="button"
          onClick={onClose}
          className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-medium text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
          aria-label="Retour au menu"
        >
          <IconChevronLeft className="h-5 w-5" />
          <span>Retour</span>
        </button>
        <h2
          className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight text-[var(--menu-fg)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          {product.name}
        </h2>
      </header>

      <div className="flex-1 overflow-y-auto">
        {/* Carrousel — coins arrondis en bas, image plus immersive */}
        <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[var(--menu-border)]">
          {images[currentIndex] ? (
            <img
              src={images[currentIndex]!}
              alt={`${product.name} - photo ${currentIndex + 1}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-[var(--menu-fg-muted)]">
              Photo non disponible
            </div>
          )}
          {/* Overlay léger en bas pour lisible les points */}
          {images.length > 1 && (
            <>
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[var(--menu-fg)] shadow-md transition-transform active:scale-95 hover:bg-white"
                aria-label="Image précédente"
              >
                <IconChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[var(--menu-fg)] shadow-md transition-transform active:scale-95 hover:bg-white"
                aria-label="Image suivante"
              >
                <IconChevronRight className="h-6 w-6" />
              </button>
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-2">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentIndex(i)}
                    className={`h-2 rounded-full transition-all duration-200 ${
                      i === currentIndex ? "w-5 bg-white shadow" : "w-2 bg-white/60 hover:bg-white/80"
                    }`}
                    aria-label={`Image ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Contenu — plus d’air, hiérarchie claire */}
        <div className="px-[var(--menu-page-padding)] pb-6 pt-6">
          {/* Prix en évidence */}
          <p className="text-2xl font-bold tracking-tight text-[var(--menu-fg)]">
            {formatPrice(product.price)}
          </p>
          <p className="mt-3 leading-relaxed text-[15px] text-[var(--menu-fg-muted)]">
            {product.description}
          </p>

          {/* Ingrédients — bloc dédié */}
          {product.ingredients && product.ingredients.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--menu-fg-muted)]">
                Ingrédients
              </h3>
              <ul className="rounded-xl border border-[var(--menu-border)] bg-[var(--menu-surface)] p-4 shadow-sm">
                {product.ingredients.map((ing, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 py-2 text-[15px] text-[var(--menu-fg)] first:pt-0 last:pb-0 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-[var(--menu-border)]"
                  >
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--menu-accent)]" />
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Allergènes — optionnel */}
          {product.allergens && product.allergens.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--menu-fg-muted)]">
                Allergènes
              </h3>
              <p className="text-sm text-[var(--menu-fg)]">
                {product.allergens.join(", ")}
              </p>
            </div>
          )}

          {isUnavailable && (
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
              <p className="text-sm font-medium text-amber-800">
                Ce produit est actuellement indisponible.
              </p>
            </div>
          )}

          {/* Quantité — bloc tactile bien visible */}
          <div className="mt-8 flex items-center justify-between gap-4 rounded-2xl border-2 border-[var(--menu-border)] bg-[var(--menu-surface)] px-5 py-4 shadow-sm">
            <span className="text-base font-semibold text-[var(--menu-fg)]">Quantité</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={isUnavailable || quantity === 0}
                onClick={onRemove}
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--menu-border)] bg-[var(--menu-bg)] text-[var(--menu-fg)] transition-colors hover:border-[var(--menu-accent)] hover:bg-[var(--menu-border)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:border-[var(--menu-border)] disabled:hover:bg-[var(--menu-bg)]"
                aria-label={`Retirer ${product.name}`}
              >
                <IconMinus className="h-5 w-5" />
              </button>
              <span className="min-w-[2.5rem] text-center text-lg font-bold text-[var(--menu-fg)]">
                {quantity}
              </span>
              <button
                type="button"
                disabled={isUnavailable}
                onClick={onAdd}
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--menu-accent)] bg-[var(--menu-accent)] text-white transition-colors hover:bg-[var(--menu-accent-hover)] hover:border-[var(--menu-accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label={`Ajouter ${product.name}`}
              >
                <IconPlus className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MenuClientPage() {
  const [menuData, setMenuData] = useState<Awaited<ReturnType<typeof getMenuData>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isOffline, setIsOffline] = useState(() => (typeof navigator !== "undefined" ? !navigator.onLine : false));

  const [showStickyBar, setShowStickyBar] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showHoursPanel, setShowHoursPanel] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const copyMenuLink = useCallback(() => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    });
  }, []);

  const products = menuData?.products ?? [];
  const CATEGORIES = menuData?.categories ?? [];
  const CART_STORAGE_KEY = menuData ? `qr-menu-cart-${menuData.restaurant.id}` : "qr-menu-cart";

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("slug") ?? undefined;

    setLoading(true);
    setError(false);
    getMenuData(slug)
      .then((data) => {
        setMenuData(data);
        setActiveCategoryId(data.categories[0]?.id ?? "");
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!menuData) return;
    try {
      const raw = typeof window !== "undefined" ? localStorage.getItem(CART_STORAGE_KEY) : null;
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const valid: Record<string, number> = {};
      const productIds = new Set(products.map((p) => p.id));
      for (const [id, qty] of Object.entries(parsed)) {
        if (productIds.has(id) && typeof qty === "number" && Number.isInteger(qty) && qty > 0) {
          valid[id] = qty;
        }
      }
      if (Object.keys(valid).length > 0) setCart(valid);
    } catch {
      // ignore invalid or missing storage
    }
  }, [CART_STORAGE_KEY, menuData]);

  useEffect(() => {
    if (!menuData || typeof window === "undefined") return;
    if (Object.keys(cart).length === 0) {
      localStorage.removeItem(CART_STORAGE_KEY);
      return;
    }
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota or disabled storage
    }
  }, [cart, CART_STORAGE_KEY, menuData]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  const categoriesWithProducts = useMemo(
    () => CATEGORIES.filter((cat) => filteredProducts.some((p) => p.categoryId === cat.id)),
    [filteredProducts, CATEGORIES]
  );

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = products.reduce(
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

  useEffect(() => {
    if (isSearchOpen) searchInputRef.current?.focus();
  }, [isSearchOpen]);

  const closeProductDetail = useCallback(() => {
    if (typeof window !== "undefined" && window.history.state?.productDetail) {
      window.history.back();
    } else {
      setSelectedProductId(null);
    }
  }, []);

  useEffect(() => {
    if (!selectedProductId) return;
    window.history.pushState(
      { productDetail: selectedProductId },
      "",
      window.location.href
    );
  }, [selectedProductId]);

  useEffect(() => {
    const handlePopState = () => setSelectedProductId(null);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const categoryIds = searchQuery.trim() ? categoriesWithProducts.map((c) => c.id) : CATEGORIES.map((c) => c.id);

  useEffect(() => {
    const list = categoryIds;
    if (list.length === 0) return;
    const check = () => {
      const threshold = 120;
      let active = list[0];
      for (const id of list) {
        const el = sectionRefs.current[id] ?? document.getElementById(`category-${id}`);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= threshold) active = id;
      }
      setActiveCategoryId((prev) => (prev === active ? prev : active));
    };
    window.addEventListener("scroll", check, { passive: true });
    check();
    return () => window.removeEventListener("scroll", check);
  }, [categoryIds.join(",")]);

  if (loading) return <MenuSkeleton />;
  if (error) return <MenuErrorView whatsappNumber={fallbackContact.whatsappNumber} />;
  if (menuData && menuData.products.length === 0) {
    return <MenuEmptyView whatsappNumber={menuData.restaurant.whatsappNumber} />;
  }
  if (!menuData) return null;
  const restaurant = menuData.restaurant;

  return (
    <div
      className="min-h-screen bg-[var(--menu-bg)] text-[var(--menu-fg)]"
      style={{
        paddingBottom: "calc(80px + env(safe-area-inset-bottom, 0px))",
        ...(restaurant.theme?.accentColor && { ["--menu-accent" as string]: restaurant.theme.accentColor }),
        ...(restaurant.theme?.accentColorHover && { ["--menu-accent-hover" as string]: restaurant.theme.accentColorHover }),
      }}
    >
      {isOffline && (
        <div className="sticky top-0 z-30 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-sm text-amber-900">
          Connexion faible, essayez de recharger.
        </div>
      )}
      <div className="mx-auto max-w-lg">
        {/* B. Barre sticky + chips — visible au scroll */}
        {(showStickyBar || isSearchOpen) && (
          <div
            className="fixed left-0 right-0 top-0 z-20 border-b border-[var(--menu-border)] bg-[var(--menu-surface)]/95 backdrop-blur-sm shadow-[0_1px_3px_rgba(0,0,0,0.06)]"
            style={{
              paddingTop: "env(safe-area-inset-top, 0px)",
            }}
          >
            <div className="mx-auto flex max-w-lg items-center justify-between gap-3 px-[var(--menu-page-padding)] py-3">
              {isSearchOpen ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--menu-radius)] text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
                    aria-label="Fermer la recherche"
                  >
                    <IconClose />
                  </button>
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un plat..."
                    className="min-w-0 flex-1 rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-bg)] px-3 py-2 text-sm text-[var(--menu-fg)] placeholder:text-[var(--menu-fg-muted)] focus:border-[var(--menu-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--menu-accent)]"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={openCart}
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--menu-radius)] text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
                    aria-label={`Panier, ${cartCount} article${cartCount !== 1 ? "s" : ""}`}
                  >
                    <IconCart />
                    {cartCount > 0 && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--menu-accent)] px-1 text-[10px] font-medium text-white">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <span
                    className="truncate text-base font-semibold text-[var(--menu-fg)]"
                    style={{ fontFamily: "var(--font-heading)" }}
                  >
                    {restaurant.name}
                  </span>
                  <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setIsSearchOpen(true)}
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
                </>
              )}
            </div>
            <div className="mx-auto max-w-lg px-[var(--menu-page-padding)]">
              <CategoryChips
                categories={searchQuery.trim() ? categoriesWithProducts : CATEGORIES}
                activeId={activeCategoryId}
                onSelect={scrollToCategory}
              />
            </div>
          </div>
        )}

        {/* A. Header */}
        <header className="px-[var(--menu-page-padding)] pb-5 pt-6">

          {/* Ligne 1 : nom du resto + icônes loupe & partage */}
          <div className="flex items-start justify-between gap-3">
            <h1
              className="text-[22px] font-semibold leading-tight tracking-tight text-[var(--menu-fg)] sm:text-[26px]"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {restaurant.name}
            </h1>
            <div className="flex shrink-0 items-center gap-1 pt-0.5">
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Rechercher dans le menu"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
              >
                <IconSearch />
              </button>
              <button
                type="button"
                onClick={copyMenuLink}
                aria-label={linkCopied ? "Lien copié" : "Copier le lien du menu"}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--menu-fg-muted)] transition-colors hover:bg-[var(--menu-border)] hover:text-[var(--menu-fg)]"
              >
                {linkCopied ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <IconShare />
                )}
              </button>
            </div>
          </div>

          {/* Ligne 2 : badge ouvert + délai réponse */}
          <div className="mt-2 flex items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                restaurant.isOpen
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {restaurant.isOpen ? "Ouvert" : "Fermé"}
            </span>
            <span className="text-xs text-[var(--menu-fg-muted)]">
              · Répond en ~{restaurant.responseTimeMinutes} min sur WhatsApp
            </span>
          </div>

          {/* Ligne 3 : adresse cliquable + bouton Horaires */}
          <div className="mt-3 flex items-start justify-between gap-3">
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-start gap-2 text-sm text-[var(--menu-fg-muted)] transition-colors hover:text-[var(--menu-accent)]"
              aria-label={`Ouvrir dans Maps : ${restaurant.address}`}
            >
              <IconMapPin className="mt-0.5 shrink-0 transition-colors group-hover:text-[var(--menu-accent)]" />
              <span className="leading-snug underline-offset-2 group-hover:underline">
                {restaurant.address}
              </span>
            </a>

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowHoursPanel((v) => !v)}
                aria-expanded={showHoursPanel}
                className="flex items-center gap-1.5 rounded-full border border-[var(--menu-border)] bg-[var(--menu-surface)] px-3 py-1.5 text-xs font-medium text-[var(--menu-fg)] shadow-sm transition hover:border-[var(--menu-accent)]/40 hover:bg-amber-50 hover:text-[var(--menu-accent)]"
              >
                <IconClock />
                Horaires
                <IconChevronDown
                  className={`transition-transform duration-200 ${showHoursPanel ? "rotate-180" : ""}`}
                />
              </button>

              {showHoursPanel && restaurant.schedule && (
                <div className="absolute right-0 top-full z-10 mt-2 w-64 rounded-xl border border-[var(--menu-border)] bg-[var(--menu-surface)] p-3 shadow-lg">
                  <ul className="space-y-1.5">
                    {restaurant.schedule.map(({ day, hours: h }) => {
                      const isToday = new Date().toLocaleDateString("fr-FR", { weekday: "long" }).replace(/^\w/, (c) => c.toUpperCase()) === day;
                      return (
                        <li
                          key={day}
                          className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] ${
                            isToday
                              ? "bg-amber-50 font-semibold text-[var(--menu-accent)]"
                              : "text-[var(--menu-fg)]"
                          }`}
                        >
                          <span>{day}</span>
                          <span className={h ? "" : "text-[var(--menu-fg-muted)]"}>
                            {h ?? "Fermé"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Ligne 4 : CTA Appeler + WhatsApp */}
          <div className="mt-4 flex gap-3">
            <a
              href={`tel:${restaurant.phone}`}
              className="flex flex-1 items-center justify-center gap-2 rounded-[var(--menu-radius)] border border-[var(--menu-border)] bg-[var(--menu-surface)] py-2.5 text-sm font-medium text-[var(--menu-fg)] shadow-sm transition hover:border-stone-300 hover:bg-stone-50"
            >
              <IconPhone />
              Appeler
            </a>
            <a
              href={`https://wa.me/${restaurant.whatsappNumber.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-[var(--menu-radius)] bg-[var(--menu-accent)] py-2.5 text-sm font-medium text-white shadow-md transition hover:bg-[var(--menu-accent-hover)]"
            >
              <IconWhatsApp />
              WhatsApp
            </a>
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

        {/* D. Sections produits */}
        <main className="pb-8 pt-4">
          {searchQuery.trim() ? (
            /* ── Résultats de recherche ── */
            <div className="px-[var(--menu-page-padding)]">
              <h2 className="mb-4 text-base font-semibold text-[var(--menu-fg)]">
                Résultats pour « {searchQuery.trim()} »
              </h2>
              {filteredProducts.length === 0 ? (
                <p className="py-6 text-center text-sm text-[var(--menu-fg-muted)]">
                  Aucun produit ne correspond à votre recherche.
                </p>
              ) : (
                <ul className="grid grid-cols-2 gap-3">
                  {filteredProducts.map((product) => (
                    <li key={product.id}>
                      <ProductCard
                        product={product}
                        quantity={cart[product.id] ?? 0}
                        onAdd={() => addToCart(product.id)}
                        onRemove={() => removeFromCart(product.id)}
                        onOpenDetail={() => setSelectedProductId(product.id)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <>
              {/* ── À la une ── */}
              {(() => {
                const featured = filteredProducts.filter((p) => p.featured && !p.unavailable);
                if (!featured.length) return null;
                return (
                  <section className="mb-6">
                    <h2 className="mb-3 px-[var(--menu-page-padding)] text-base font-semibold text-[var(--menu-fg)]">
                      ★ À la une
                    </h2>
                    <HorizontalScroll>
                      {featured.map((product) => (
                        <FeaturedCard
                          key={product.id}
                          product={product}
                          quantity={cart[product.id] ?? 0}
                          onAdd={() => addToCart(product.id)}
                          onRemove={() => removeFromCart(product.id)}
                          onOpenDetail={() => setSelectedProductId(product.id)}
                        />
                      ))}
                    </HorizontalScroll>
                  </section>
                );
              })()}

              {/* ── Offres du moment ── */}
              {(() => {
                const promoted = filteredProducts.filter((p) => p.promoted && !p.unavailable);
                if (!promoted.length) return null;
                return (
                  <section className="mb-6">
                    <h2 className="mb-3 px-[var(--menu-page-padding)] text-base font-semibold text-[var(--menu-fg)]">
                      🏷 Offres du moment
                    </h2>
                    <HorizontalScroll>
                      {promoted.map((product) => (
                        <PromoCard
                          key={product.id}
                          product={product}
                          quantity={cart[product.id] ?? 0}
                          onAdd={() => addToCart(product.id)}
                          onRemove={() => removeFromCart(product.id)}
                          onOpenDetail={() => setSelectedProductId(product.id)}
                        />
                      ))}
                    </HorizontalScroll>
                  </section>
                );
              })()}

              {/* ── Catégories en grille 2 colonnes ── */}
              <div className="px-[var(--menu-page-padding)]">
                {CATEGORIES.map((cat) => {
                  const categoryProducts = filteredProducts.filter((p) => p.categoryId === cat.id);
                  return (
                    <section
                      key={cat.id}
                      id={`category-${cat.id}`}
                      className="scroll-mt-[140px] pb-10"
                      ref={(el) => { sectionRefs.current[cat.id] = el; }}
                    >
                      <h2 className="mb-3 text-base font-semibold text-[var(--menu-fg)]">
                        {cat.label}
                      </h2>
                      <ul className="grid grid-cols-2 gap-3">
                        {categoryProducts.map((product) => (
                          <li key={product.id}>
                            <ProductCard
                              product={product}
                              quantity={cart[product.id] ?? 0}
                              onAdd={() => addToCart(product.id)}
                              onRemove={() => removeFromCart(product.id)}
                              onOpenDetail={() => setSelectedProductId(product.id)}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </>
          )}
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
              : restaurant.isOpen
                ? "Commander sur WhatsApp"
                : "Le restaurant est fermé, vous pouvez quand même envoyer une demande."}
          </button>
        </footer>

        <CartSheet
          open={isCartOpen}
          onClose={closeCart}
          cart={cart}
          cartTotal={cartTotal}
          products={products}
          restaurantName={restaurant.name}
          whatsappNumber={restaurant.whatsappNumber}
          onClear={clearCart}
          onRemove={removeFromCart}
          onAdd={addToCart}
          formatPriceFn={formatPrice}
          buildWhatsAppMessageFn={buildWhatsAppMessage}
          getWhatsAppOrderUrlFn={getWhatsAppOrderUrl}
        />

        {selectedProductId && (() => {
          const product = products.find((p) => p.id === selectedProductId);
          if (!product) return null;
          return (
            <ProductDetailView
              product={product}
              quantity={cart[product.id] ?? 0}
              onAdd={() => addToCart(product.id)}
              onRemove={() => removeFromCart(product.id)}
              onClose={closeProductDetail}
            />
          );
        })()}
      </div>
    </div>
  );
}
