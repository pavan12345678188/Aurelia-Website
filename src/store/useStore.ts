'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  DiamondShapeId,
  GemstoneId,
  LightingPresetId,
  MetalId,
  SettingId,
} from '@/lib/3d/asset-manifest';

export interface CartConfiguration {
  metal: MetalId;
  gemstone: GemstoneId;
  shape?: DiamondShapeId;
  setting?: SettingId;
  size: string;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  slug: string;
  name: string;
  collectionName: string;
  unitPriceINR: number;
  quantity: number;
  isDemoInventory: boolean;
  isCustomConfigured: boolean;
  configuration: CartConfiguration;
}

export interface DemoOrderRecord {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  shippingCity: string;
  totalINR: number;
  paymentProvider: 'razorpay';
  paymentStatus: 'pending_verification' | 'paid' | 'unconfigured_demo';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  items: CartItem[];
}

interface AureliaStore {
  cart: CartItem[];
  wishlist: string[]; // productIds
  isCartOpen: boolean;
  isAssistantOpen: boolean;
  lightingPreset: LightingPresetId;
  configurator: {
    metal: MetalId;
    gemstone: GemstoneId;
    shape: DiamondShapeId;
    setting: SettingId;
    size: string;
  };
  localOrders: DemoOrderRecord[];
  
  // Wallet State Slices
  walletAddress: string | null;
  isWalletConnecting: boolean;
  
  setCartOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
  setLightingPreset: (preset: LightingPresetId) => void;
  updateConfigurator: (patch: Partial<AureliaStore['configurator']>) => void;
  addToCart: (item: Omit<CartItem, 'cartKey' | 'quantity'>, quantity?: number) => void;
  updateCartQuantity: (cartKey: string, quantity: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  addLocalOrder: (order: DemoOrderRecord) => void;
  removeLocalOrder: (orderId: string) => void;
  
  // Wallet Client Guard Actions
  connectWallet: () => Promise<{ success: boolean; account?: string; error?: string }>;
  disconnectWallet: () => void;
}

export function buildCartKey(productId: string, config: CartConfiguration): string {
  return [
    productId,
    config.metal,
    config.gemstone,
    config.shape ?? 'na',
    config.setting ?? 'na',
    config.size,
  ].join('::');
}

export const useAureliaStore = create<AureliaStore>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      isCartOpen: false,
      isAssistantOpen: false,
      lightingPreset: 'luxury-dark',
      configurator: {
        metal: 'yellow-gold',
        gemstone: 'diamond',
        shape: 'round',
        setting: 'solitaire',
        size: 'IN-14',
      },
      localOrders: [],
      
      // Default Wallet State Initializations
      walletAddress: null,
      isWalletConnecting: false,

      setCartOpen: (open) => set({ isCartOpen: open }),
      setAssistantOpen: (open) => set({ isAssistantOpen: open }),
      setLightingPreset: (preset) => set({ lightingPreset: preset }),

      updateConfigurator: (patch) =>
        set((state) => ({
          configurator: { ...state.configurator, ...patch },
        })),

      addToCart: (item, quantity = 1) => {
        const cartKey = buildCartKey(item.productId, item.configuration);
        const existing = get().cart.find((c) => c.cartKey === cartKey);
        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.cartKey === cartKey ? { ...c, quantity: c.quantity + quantity } : c
            ),
            isCartOpen: true,
          });
        } else {
          set({
            cart: [...get().cart, { ...item, cartKey, quantity }],
            isCartOpen: true,
          });
        }
      },

      updateCartQuantity: (cartKey, quantity) => {
        if (quantity <= 0) {
          set({ cart: get().cart.filter((c) => c.cartKey !== cartKey) });
          return;
        }
        set({
          cart: get().cart.map((c) =>
            c.cartKey === cartKey ? { ...c, quantity } : c
          ),
        });
      },

      removeFromCart: (cartKey) =>
        set({ cart: get().cart.filter((c) => c.cartKey !== cartKey) }),

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set({
          wishlist: exists
            ? get().wishlist.filter((id) => id !== productId)
            : [...get().wishlist, productId],
        });
      },

     addLocalOrder: (order) =>
  set((state) => ({
    localOrders: [order, ...state.localOrders],
  })),

removeLocalOrder: (orderId) =>
  set((state) => ({
    localOrders: state.localOrders.filter(
      (order) => order.id !== orderId
    ),
  })),
      // 🔐 FIX: Asynchronous user-only connection route actions
      connectWallet: async () => {
        if (typeof window === 'undefined') {
          return { success: false, error: 'Runtime error: Window unavailable.' };
        }

        const ethereum = (window as Window & {
          ethereum?: { request: (args: { method: string }) => Promise<string[]> };
        }).ethereum;

        if (!ethereum) {
          return { success: false, error: 'MetaMask connection target not detected.' };
        }

        try {
          set({ isWalletConnecting: true });
          const accounts = await ethereum.request({
            method: 'eth_requestAccounts',
          });

          if (accounts && accounts.length > 0) {
            set({ walletAddress: accounts[0] });
            return { success: true, account: accounts[0] };
          }
          return { success: false, error: 'No wallets returned.' };
        } catch (error: any) {
          console.error('Wallet connection rejected:', error);
          return { success: false, error: error?.message || 'Connection request aborted.' };
        } finally {
          set({ isWalletConnecting: false });
        }
      },

      disconnectWallet: () => set({ walletAddress: null }),
    }),
    {
      name: 'aurelia-commerce-store-v1',
      partialize: (state) => ({
        cart: state.cart,
        wishlist: state.wishlist,
        lightingPreset: state.lightingPreset,
        configurator: state.configurator,
        localOrders: state.localOrders,
        // CRITICAL: Exclude wallet variables from local-storage tracking to completely prevent hydration loops
      }),
    }
  )
);
