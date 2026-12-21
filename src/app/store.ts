
import { configureStore } from "@reduxjs/toolkit";

import cartReducer from "../features/cart/cartSlice";
import wishlistReducer from "../features/wishlist/wishlistSlice";
import couponReducer from "../features/coupon/couponSlice";
import checkoutReducer from "../features/checkout/checkoutSlice";

const CART_STORAGE_KEY = "quickeee-cart";
const WISHLIST_STORAGE_KEY = "quickeee-wishlist";
const COUPON_STORAGE_KEY = "quickeee-coupon";
const CHECKOUT_STORAGE_KEY = "quickeee-checkout";

function loadCart() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!savedCart) return undefined;

    const parsed = JSON.parse(savedCart);
    if (!parsed || !Array.isArray(parsed.items)) return undefined;

    return parsed;
  } catch {
    return undefined;
  }
}

function loadWishlist() {
  try {
    const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!savedWishlist) return undefined;

    const parsed = JSON.parse(savedWishlist);

    if (
      !parsed ||
      !Array.isArray(parsed.ids) ||
      !parsed.ids.every((id: unknown) => typeof id === "number")
    ) {
      return undefined;
    }

    return parsed;
  } catch {
    return undefined;
  }
}

function loadCoupon() {
  try {
    const savedCoupon = localStorage.getItem(COUPON_STORAGE_KEY);
    if (!savedCoupon) return undefined;

    const parsed = JSON.parse(savedCoupon);

    if (
      !parsed ||
      !(
        parsed.appliedCouponCode === null ||
        typeof parsed.appliedCouponCode === "string"
      )
    ) {
      return undefined;
    }

    return parsed;
  } catch {
    return undefined;
  }
}

function loadCheckout() {
  try {
    const savedCheckout = localStorage.getItem(CHECKOUT_STORAGE_KEY);
    if (!savedCheckout) return undefined;

    const parsed = JSON.parse(savedCheckout);

    const validPaymentMethods = [
      "upi",
      "card",
      "netbanking",
      "cod",
    ];

    if (
      !parsed ||
      !Array.isArray(parsed.addresses) ||
      !(
        parsed.selectedAddressId === null ||
        typeof parsed.selectedAddressId === "string"
      ) ||
      !(
        parsed.lastUsedPaymentMethod === null ||
        validPaymentMethods.includes(parsed.lastUsedPaymentMethod)
      ) ||
      !(
        parsed.selectedDeliverySlot === null ||
        typeof parsed.selectedDeliverySlot === "string"
      )
    ) {
      return undefined;
    }

    return parsed;
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    wishlist: wishlistReducer,
    coupon: couponReducer,
    checkout: checkoutReducer,
  },

  preloadedState: {
    cart: loadCart(),
    wishlist: loadWishlist(),
    coupon: loadCoupon(),
    checkout: loadCheckout(),
  },
});

store.subscribe(() => {
  try {
    const state = store.getState();

    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(state.cart)
    );

    localStorage.setItem(
      WISHLIST_STORAGE_KEY,
      JSON.stringify(state.wishlist)
    );

    localStorage.setItem(
      COUPON_STORAGE_KEY,
      JSON.stringify(state.coupon)
    );

    localStorage.setItem(
      CHECKOUT_STORAGE_KEY,
      JSON.stringify(state.checkout)
    );
  } catch (error) {
    console.error("Unable to save shopping data:", error);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
