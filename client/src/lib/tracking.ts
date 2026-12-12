/** Pageblitz-Ereignisse für GA4; Google Ads übernimmt die konfigurierten GA4-Conversions. */
import { GA4_MEASUREMENT_ID, hasAnalyticsConsent } from "./consent";

const PURCHASE_TRACKED_SESSION_KEY = "pageblitz_purchase_tracked";

const EVENT_VALUES: Record<string, number> = {
  form_start: 1,
  qualify_lead: 5,
  close_convert_lead: 50,
  purchase: 240,
};

type ConversionEvent =
  | "form_start"
  | "qualify_lead"
  | "close_convert_lead"
  | "purchase";

/** Öffentlicher Einstieg in den Builder, getrennt nach sichtbarem CTA-Text. */
export function trackCtaClick(ctaText: string): void {
  if (!hasAnalyticsConsent()) return;
  const g = (window as any).gtag;
  if (typeof g !== "function") return;

  g("event", "cta_clicked", {
    send_to: GA4_MEASUREMENT_ID,
    cta_text: ctaText.trim(),
    cta_location: window.location.pathname,
    transport_type: "beacon",
  });
}

/** Ein neuer Stripe-Checkout darf beim Erfolg genau ein Kaufereignis senden. */
export function resetPurchaseTracking(): void {
  try {
    sessionStorage.removeItem(PURCHASE_TRACKED_SESSION_KEY);
  } catch {
    // Tracking darf den Checkout nie blockieren.
  }
}

export function trackPurchaseOnce(): boolean {
  if (!hasAnalyticsConsent()) return false;
  const g = (window as any).gtag;
  if (typeof g !== "function") return false;
  try {
    if (sessionStorage.getItem(PURCHASE_TRACKED_SESSION_KEY) === "1") {
      return false;
    }
    sessionStorage.setItem(PURCHASE_TRACKED_SESSION_KEY, "1");
  } catch {
    // Ohne Session Storage weiterhin einmal für diesen Seitenaufruf senden.
  }
  trackConversion("purchase");
  return true;
}

/** Nur an die Pageblitz-Property senden; kein zusätzlicher direkter Ads-Ping. */
export function trackConversion(
  event: ConversionEvent,
  customValue?: number
): void {
  if (!hasAnalyticsConsent()) return;
  const g = (window as any).gtag;
  if (typeof g !== "function") return;

  const value = customValue ?? EVENT_VALUES[event] ?? 0;

  // GA4 event (matches Key Event names in GA4 property)
  g("event", event, {
    send_to: GA4_MEASUREMENT_ID,
    event_category: "conversion",
    value,
    currency: "EUR",
  });
}
