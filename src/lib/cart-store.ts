"use client";

import { useSyncExternalStore } from "react";
import type { PaymentGroup, ShippingMethodId } from "@/lib/accessories";

export interface CartItem {
  sku: string;
  productId: string;
  slug: string;
  name: string;
  categoryId: string;
  deviceBrand: string;
  deviceModelId: string;
  deviceModelLabel: string;
  variantId: string;
  variantDesign: string;
  colorHex: string;
  image: string;
  unitPrice: number;
  originalPrice: number;
  weightGram: number;
  qty: number;
  isFlashSale: boolean;
  isBundle: boolean;
  bundleItemsSummary?: string[];
}

export interface SelectedDeviceState {
  brand: string;
  modelId: string;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: "MENUNGGU_PEMBAYARAN" | "DIBAYAR" | "DIPROSES" | "DIKIRIM";
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  cityLabel: string;
  zoneId: string;
  notes: string;
  shippingMethodId: ShippingMethodId;
  shippingCourier: string;
  shippingEta: string;
  shippingCost: number;
  paymentMethodId: string;
  paymentGroup: PaymentGroup;
  paymentName: string;
  paymentFee: number;
  paymentCode: string;
  voucherCode: string;
  voucherDiscount: number;
  subtotal: number;
  total: number;
  items: CartItem[];
}

export interface StoreSnapshot {
  cart: CartItem[];
  selectedDevice: SelectedDeviceState;
  claimedFlashQty: Record<string, number>;
  appliedVoucherCode: string;
  orders: OrderRecord[];
  isDrawerOpen: boolean;
}

const STORAGE_KEY_CART = "casevault_cart_v1";
const STORAGE_KEY_DEVICE = "casevault_device_v1";
const STORAGE_KEY_CLAIMED = "casevault_flash_claimed_v1";
const STORAGE_KEY_VOUCHER = "casevault_voucher_v1";
const STORAGE_KEY_ORDERS = "casevault_orders_v1";

const STORE_EVENT = "casevault:store-change";

const DEFAULT_SNAPSHOT: StoreSnapshot = {
  cart: [],
  selectedDevice: { brand: "", modelId: "" },
  claimedFlashQty: {},
  appliedVoucherCode: "",
  orders: [],
  isDrawerOpen: false,
};

let isDrawerOpenMemory = false;
let cachedSnapshot: StoreSnapshot = DEFAULT_SNAPSHOT;
let cachedSignature = "";

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function emitChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
  }
}

function computeSignature(): string {
  if (typeof window === "undefined") return "server";
  return [
    window.localStorage.getItem(STORAGE_KEY_CART) ?? "[]",
    window.localStorage.getItem(STORAGE_KEY_DEVICE) ?? "{}",
    window.localStorage.getItem(STORAGE_KEY_CLAIMED) ?? "{}",
    window.localStorage.getItem(STORAGE_KEY_VOUCHER) ?? "",
    window.localStorage.getItem(STORAGE_KEY_ORDERS) ?? "[]",
    String(isDrawerOpenMemory),
  ].join("|");
}

function getClientSnapshot(): StoreSnapshot {
  const sig = computeSignature();
  if (sig === cachedSignature) {
    return cachedSnapshot;
  }
  cachedSignature = sig;
  cachedSnapshot = {
    cart: readJson<CartItem[]>(STORAGE_KEY_CART, []),
    selectedDevice: readJson<SelectedDeviceState>(STORAGE_KEY_DEVICE, {
      brand: "",
      modelId: "",
    }),
    claimedFlashQty: readJson<Record<string, number>>(STORAGE_KEY_CLAIMED, {}),
    appliedVoucherCode:
      typeof window !== "undefined"
        ? (window.localStorage.getItem(STORAGE_KEY_VOUCHER) ?? "")
        : "",
    orders: readJson<OrderRecord[]>(STORAGE_KEY_ORDERS, []),
    isDrawerOpen: isDrawerOpenMemory,
  };
  return cachedSnapshot;
}

function getServerSnapshot(): StoreSnapshot {
  return DEFAULT_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const handle = () => callback();
  window.addEventListener(STORE_EVENT, handle);
  window.addEventListener("storage", handle);
  return () => {
    window.removeEventListener(STORE_EVENT, handle);
    window.removeEventListener("storage", handle);
  };
}

export function useCaseVaultStore(): StoreSnapshot {
  return useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
}

export function setCartDrawerOpen(open: boolean): void {
  isDrawerOpenMemory = open;
  emitChange();
}

export function setSelectedDevice(device: SelectedDeviceState): void {
  writeJson(STORAGE_KEY_DEVICE, device);
  emitChange();
}

export function addItemToCart(
  item: CartItem,
  options: { openDrawer?: boolean } = {}
): void {
  const current = readJson<CartItem[]>(STORAGE_KEY_CART, []);
  const existingIndex = current.findIndex((c) => c.sku === item.sku);
  if (existingIndex >= 0) {
    const updated = [...current];
    updated[existingIndex] = {
      ...updated[existingIndex],
      qty: updated[existingIndex].qty + item.qty,
      unitPrice: item.unitPrice,
    };
    writeJson(STORAGE_KEY_CART, updated);
  } else {
    writeJson(STORAGE_KEY_CART, [...current, item]);
  }
  if (item.isFlashSale) {
    const claimed = readJson<Record<string, number>>(STORAGE_KEY_CLAIMED, {});
    claimed[item.productId] = (claimed[item.productId] ?? 0) + item.qty;
    writeJson(STORAGE_KEY_CLAIMED, claimed);
  }
  if (options.openDrawer !== false) {
    isDrawerOpenMemory = true;
  }
  emitChange();
}

export function updateCartItemQty(sku: string, qty: number): void {
  const current = readJson<CartItem[]>(STORAGE_KEY_CART, []);
  if (qty <= 0) {
    writeJson(
      STORAGE_KEY_CART,
      current.filter((c) => c.sku !== sku)
    );
  } else {
    writeJson(
      STORAGE_KEY_CART,
      current.map((c) => (c.sku === sku ? { ...c, qty } : c))
    );
  }
  emitChange();
}

export function removeCartItem(sku: string): void {
  const current = readJson<CartItem[]>(STORAGE_KEY_CART, []);
  writeJson(
    STORAGE_KEY_CART,
    current.filter((c) => c.sku !== sku)
  );
  emitChange();
}

export function clearCart(): void {
  writeJson(STORAGE_KEY_CART, []);
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY_VOUCHER);
  }
  emitChange();
}

export function setAppliedVoucherCode(code: string): void {
  if (typeof window !== "undefined") {
    if (code.trim()) {
      window.localStorage.setItem(
        STORAGE_KEY_VOUCHER,
        code.trim().toUpperCase()
      );
    } else {
      window.localStorage.removeItem(STORAGE_KEY_VOUCHER);
    }
  }
  emitChange();
}

export function saveOrder(order: OrderRecord): void {
  const current = readJson<OrderRecord[]>(STORAGE_KEY_ORDERS, []);
  const next = [order, ...current.filter((o) => o.id !== order.id)].slice(0, 20);
  writeJson(STORAGE_KEY_ORDERS, next);
  emitChange();
}

export function updateOrderStatus(
  orderId: string,
  status: OrderRecord["status"]
): void {
  const current = readJson<OrderRecord[]>(STORAGE_KEY_ORDERS, []);
  const next = current.map((o) => (o.id === orderId ? { ...o, status } : o));
  writeJson(STORAGE_KEY_ORDERS, next);
  emitChange();
}

export function getCartTotals(cart: CartItem[]): {
  itemCount: number;
  subtotal: number;
  originalTotal: number;
  totalSavings: number;
  totalWeightGram: number;
} {
  let itemCount = 0;
  let subtotal = 0;
  let originalTotal = 0;
  let totalWeightGram = 0;

  for (const item of cart) {
    itemCount += item.qty;
    subtotal += item.unitPrice * item.qty;
    originalTotal += item.originalPrice * item.qty;
    totalWeightGram += item.weightGram * item.qty;
  }

  return {
    itemCount,
    subtotal,
    originalTotal,
    totalSavings: Math.max(0, originalTotal - subtotal),
    totalWeightGram,
  };
}
