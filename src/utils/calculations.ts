
import type { CartItem } from "../features/cart/cartSlice";
import { products } from "../data/products";

import {
  getCouponByCode,
  getCouponEligibility,
  getCouponDiscount,
} from "../data/coupons";

const FREE_DELIVERY_LIMIT = 999;
const DELIVERY_FEE = 49;

export function calculateCartTotals(
  items: CartItem[],
  appliedCouponCode: string | null = null
) {
  const totalMRP = items.reduce((total, item) => {
    const product = products.find((p) => p.id === item.productId);

    return total + (product ? product.mrp * item.quantity : 0);
  }, 0);

  const subtotal = items.reduce((total, item) => {
    const product = products.find((p) => p.id === item.productId);

    return total + (product ? product.price * item.quantity : 0);
  }, 0);

  const productDiscount = totalMRP - subtotal;

  const appliedCoupon = appliedCouponCode
    ? getCouponByCode(appliedCouponCode)
    : undefined;

  const couponIsEligible =
    appliedCoupon &&
    getCouponEligibility(appliedCoupon, subtotal).eligible;

  const couponDiscount =
    appliedCoupon && couponIsEligible
      ? getCouponDiscount(appliedCoupon, subtotal)
      : 0;

  // Free delivery starts at ₹1,000.
  const deliveryFee =
    subtotal > FREE_DELIVERY_LIMIT ? 0 : DELIVERY_FEE;

  const amountPayable = Math.max(
    0,
    subtotal - couponDiscount + (subtotal === 0 ? 0 : deliveryFee)
  );

  const savings = productDiscount + couponDiscount;

  const amountForFreeDelivery = Math.max(
    0,
    FREE_DELIVERY_LIMIT + 1 - subtotal
  );

  return {
    totalMRP,
    subtotal,
    productDiscount,
    couponDiscount,
    deliveryFee: subtotal === 0 ? 0 : deliveryFee,
    amountPayable,
    savings,
    amountForFreeDelivery,
    appliedCoupon: couponIsEligible ? appliedCoupon : undefined,
  };
}
