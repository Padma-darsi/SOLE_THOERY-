
export type CouponType = "flat" | "percentage";

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: CouponType;
  value: number;
  maxDiscount?: number;
  minOrder: number;
  expiry: string;
  terms: string[];
}

export const coupons: Coupon[] = [
  {
    code: "WELCOME100",
    title: "A little welcome gift",
    description: "Get ₹100 off your first sneaker order.",
    type: "flat",
    value: 100,
    minOrder: 3999,
    expiry: "2027-01-31",
    terms: [
      "Minimum order value: ₹3,999.",
      "Flat ₹100 discount on the product subtotal.",
      "Can be used on one order.",
      "Cannot be combined with another coupon.",
    ],
  },
  {
    code: "FRESH10",
    title: "Fresh kicks, extra savings",
    description: "Get 10% off your order, up to ₹250.",
    type: "percentage",
    value: 10,
    maxDiscount: 250,
    minOrder: 5999,
    expiry: "2027-01-15",
    terms: [
      "Minimum order value: ₹5,999.",
      "10% discount on the product subtotal.",
      "Maximum discount is ₹250.",
      "Cannot be combined with another coupon.",
    ],
  },
  {
    code: "STEP15",
    title: "Take the next step",
    description: "Enjoy 15% off, with savings up to ₹300.",
    type: "percentage",
    value: 15,
    maxDiscount: 300,
    minOrder: 9999,
    expiry: "2027-01-20",
    terms: [
      "Minimum order value: ₹9,999.",
      "15% discount on the product subtotal.",
      "Maximum discount is ₹300.",
      "Cannot be combined with another coupon.",
    ],
  },
  {
    code: "SOLE200",
    title: "SOLE THEORY special",
    description: "Save a flat ₹200 on your sneaker collection.",
    type: "flat",
    value: 200,
    minOrder: 14999,
    expiry: "2027-01-25",
    terms: [
      "Minimum order value: ₹14,999.",
      "Flat ₹200 discount on the product subtotal.",
      "Valid on eligible sneakers.",
      "Cannot be combined with another coupon.",
    ],
  },
  {
    code: "KICK350",
    title: "Big kicks, bigger savings",
    description: "Get ₹350 off on a bigger sneaker haul.",
    type: "flat",
    value: 350,
    minOrder: 19999,
    expiry: "2027-01-31",
    terms: [
      "Minimum order value: ₹19,999.",
      "Flat ₹350 discount on the product subtotal.",
      "Valid on eligible sneakers.",
      "Cannot be combined with another coupon.",
    ],
  },
];

export function getCouponByCode(
  code: string
): Coupon | undefined {
  return coupons.find(
    (coupon) => coupon.code === code.trim().toUpperCase()
  );
}

export function isCouponExpired(coupon: Coupon): boolean {
  const expiryDate = new Date(`${coupon.expiry}T23:59:59`);
  return new Date() > expiryDate;
}

export function getCouponDiscount(
  coupon: Coupon,
  subtotal: number
): number {
  if (subtotal < coupon.minOrder || isCouponExpired(coupon)) {
    return 0;
  }

  if (coupon.type === "flat") {
    return Math.min(coupon.value, subtotal);
  }

  const percentageDiscount = (subtotal * coupon.value) / 100;

  return Math.min(
    Math.round(percentageDiscount),
    coupon.maxDiscount ?? percentageDiscount,
    subtotal
  );
}

export function getCouponEligibility(
  coupon: Coupon,
  subtotal: number
): { eligible: boolean; reason: string } {
  if (isCouponExpired(coupon)) {
    return {
      eligible: false,
      reason: "This coupon has expired.",
    };
  }

  if (subtotal < coupon.minOrder) {
    return {
      eligible: false,
      reason: `Add ₹${(coupon.minOrder - subtotal).toLocaleString("en-IN")} more to unlock.`,
    };
  }

  return {
    eligible: true,
    reason: "You can use this coupon on your order.",
  };
}

export function getBestCoupon(
  subtotal: number
): { coupon: Coupon; discount: number } | null {
  const eligibleCoupons = coupons
    .filter(
      (coupon) => getCouponEligibility(coupon, subtotal).eligible
    )
    .map((coupon) => ({
      coupon,
      discount: getCouponDiscount(coupon, subtotal),
    }))
    .sort((a, b) => b.discount - a.discount);

  return eligibleCoupons[0] ?? null;
}

export function formatExpiryDate(expiry: string): string {
  return new Date(`${expiry}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
}
