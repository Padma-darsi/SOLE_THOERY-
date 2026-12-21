
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface CouponState {
  appliedCouponCode: string | null;
}

const initialState: CouponState = {
  appliedCouponCode: null,
};

const couponSlice = createSlice({
  name: "coupon",
  initialState,

  reducers: {
    applyCoupon: (state, action: PayloadAction<string>) => {
      state.appliedCouponCode = action.payload.toUpperCase();
    },

    removeCoupon: (state) => {
      state.appliedCouponCode = null;
    },
  },
});

export const { applyCoupon, removeCoupon } = couponSlice.actions;

export default couponSlice.reducer;
