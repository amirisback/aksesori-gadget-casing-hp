"use client";

export type PixelEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase";

export interface PixelItemPayload {
  sku: string;
  name: string;
  category?: string;
  deviceModel?: string;
  variantDesign?: string;
  price: number;
  qty: number;
}

export interface PixelEventPayload {
  currency?: string;
  value?: number;
  contentName?: string;
  contentIds?: string[];
  deviceModel?: string;
  orderId?: string;
  numItems?: number;
  items?: PixelItemPayload[];
}

interface TrackingWindow extends Window {
  fbq?: (
    command: "track",
    eventName: PixelEventName,
    params?: Record<string, unknown>
  ) => void;
  ttq?: {
    track?: (eventName: PixelEventName, params?: Record<string, unknown>) => void;
  };
  gtag?: (
    command: "event",
    eventName: string,
    params?: Record<string, unknown>
  ) => void;
}

const GA4_EVENT_MAP: Record<PixelEventName, string> = {
  PageView: "page_view",
  ViewContent: "view_item",
  AddToCart: "add_to_cart",
  InitiateCheckout: "begin_checkout",
  Purchase: "purchase",
};

/**
 * Wrapper tracking e-commerce aman (Meta Pixel, TikTok Pixel, GA4).
 * Tidak membutuhkan env var baru; di mode dev mencatat log terstruktur.
 */
export function trackPixelEvent(
  eventName: PixelEventName,
  payload: PixelEventPayload = {}
): void {
  if (typeof window === "undefined") return;

  const params: Record<string, unknown> = {
    currency: payload.currency ?? "IDR",
    value: payload.value ?? 0,
    content_name: payload.contentName,
    content_ids: payload.contentIds,
    device_model: payload.deviceModel,
    order_id: payload.orderId,
    num_items: payload.numItems,
    items: payload.items,
  };

  try {
    const trackingWindow = window as TrackingWindow;
    if (typeof trackingWindow.fbq === "function") {
      trackingWindow.fbq("track", eventName, params);
    }
    if (typeof trackingWindow.ttq?.track === "function") {
      trackingWindow.ttq.track(eventName, params);
    }
    if (typeof trackingWindow.gtag === "function") {
      trackingWindow.gtag("event", GA4_EVENT_MAP[eventName], params);
    }
  } catch {
    // Abaikan error skrip pihak ketiga agar alur belanja tidak pernah terganggu
  }

  if (process.env.NODE_ENV !== "production") {
    console.info(`[CaseVault Pixel] ${eventName}`, params);
  }
}
