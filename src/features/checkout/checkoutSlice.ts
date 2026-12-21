
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type PaymentMethod =
  | "upi"
  | "card"
  | "netbanking"
  | "cod";

export type AddressType = "Home" | "Work" | "Other";

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  type: AddressType;
}

export interface CheckoutState {
  addresses: Address[];
  selectedAddressId: string | null;
  lastUsedPaymentMethod: PaymentMethod | null;
  selectedDeliverySlot: string | null;
}

const initialState: CheckoutState = {
  addresses: [],
  selectedAddressId: null,
  lastUsedPaymentMethod: null,
  selectedDeliverySlot: null,
};

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    addAddress: (state, action: PayloadAction<Address>) => {
      state.addresses.push(action.payload);
      state.selectedAddressId = action.payload.id;
    },

    updateAddress: (state, action: PayloadAction<Address>) => {
      const index = state.addresses.findIndex(
        address => address.id === action.payload.id
      );

      if (index !== -1) {
        state.addresses[index] = action.payload;
      }
    },

    selectAddress: (state, action: PayloadAction<string>) => {
      const addressExists = state.addresses.some(
        address => address.id === action.payload
      );

      if (addressExists) {
        state.selectedAddressId = action.payload;
      }
    },

    removeAddress: (state, action: PayloadAction<string>) => {
      state.addresses = state.addresses.filter(
        address => address.id !== action.payload
      );

      if (state.selectedAddressId === action.payload) {
        state.selectedAddressId =
          state.addresses[0]?.id ?? null;
      }
    },

    setLastUsedPaymentMethod: (
      state,
      action: PayloadAction<PaymentMethod>
    ) => {
      state.lastUsedPaymentMethod = action.payload;
    },

    setDeliverySlot: (
      state,
      action: PayloadAction<string>
    ) => {
      state.selectedDeliverySlot = action.payload;
    },

    resetCheckout: state => {
      state.selectedDeliverySlot = null;
    },
  },
});

export const {
  addAddress,
  updateAddress,
  selectAddress,
  removeAddress,
  setLastUsedPaymentMethod,
  setDeliverySlot,
  resetCheckout,
} = checkoutSlice.actions;

export default checkoutSlice.reducer;
