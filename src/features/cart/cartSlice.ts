

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ShoeSize } from "../../data/products";

// Structure of each item in the shopping bag
export interface CartItem {
  productId: number;
  size: ShoeSize;
  quantity: number;
}

// Cart state
interface CartState {
  items: CartItem[];
}

// Payload types
interface CartItemPayload {
  productId: number;
  size: ShoeSize;
}

interface AddToCartPayload {
  productId: number;
  size: ShoeSize;
}

interface UpdateQuantityPayload extends CartItemPayload {
  quantity: number;
}

// Payload for changing shoe size
interface UpdateItemSizePayload {
  productId: number;
  oldSize: ShoeSize;
  newSize: ShoeSize;
}

// Initial cart state
const initialState: CartState = {
  items: [],
};

const cartSlice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    // 1. Add product to bag
    addToCart: (state, action: PayloadAction<AddToCartPayload>) => {
      const { productId, size } = action.payload;

      const existingItem = state.items.find(
        (item) => item.productId === productId && item.size === size
      );

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          productId,
          size,
          quantity: 1,
        });
      }
    },

    // 2. Remove product from bag
    removeFromCart: (state, action: PayloadAction<CartItemPayload>) => {
      const { productId, size } = action.payload;

      state.items = state.items.filter(
        (item) => item.productId !== productId || item.size !== size
      );
    },

    // 3. Increase or decrease product quantity
    updateQuantity: (
      state,
      action: PayloadAction<UpdateQuantityPayload>
    ) => {
      const { productId, size, quantity } = action.payload;

      const item = state.items.find(
        (item) => item.productId === productId && item.size === size
      );

      if (!item) return;

      if (quantity <= 0) {
        state.items = state.items.filter(
          (cartItem) =>
            cartItem.productId !== productId || cartItem.size !== size
        );
      } else {
        item.quantity = quantity;
      }
    },

    // 4. Change the selected shoe size
    updateItemSize: (
      state,
      action: PayloadAction<UpdateItemSizePayload>
    ) => {
      const { productId, oldSize, newSize } = action.payload;

      const item = state.items.find(
        (cartItem) =>
          cartItem.productId === productId &&
          cartItem.size === oldSize
      );

      if (!item || oldSize === newSize) return;

      // Check whether the new size already exists in the bag
      const existingItem = state.items.find(
        (cartItem) =>
          cartItem.productId === productId &&
          cartItem.size === newSize
      );

      if (existingItem) {
        // Merge quantities when the new size already exists
        existingItem.quantity += item.quantity;

        state.items = state.items.filter(
          (cartItem) => cartItem !== item
        );
      } else {
        // Otherwise, update the existing item's size
        item.size = newSize;
      }
    },

    // 5. Restore a removed product when customer clicks Undo
    restoreCartItem: (state, action: PayloadAction<CartItem>) => {
      const { productId, size, quantity } = action.payload;

      const existingItem = state.items.find(
        (item) => item.productId === productId && item.size === size
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push(action.payload);
      }
    },

    // 6. Clear the entire shopping bag
    clearCart: (state) => {
      state.items = [];
    },
  },
});

// Export actions
export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  updateItemSize,
  restoreCartItem,
  clearCart,
} = cartSlice.actions;

// Export reducer
export default cartSlice.reducer;
