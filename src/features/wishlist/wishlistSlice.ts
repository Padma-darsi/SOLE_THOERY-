
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface WishlistState {
  ids: number[];
}

const initialState: WishlistState = {
  ids: [],
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,

  reducers: {
    // Add a product if it is not already saved.
    addToWishlist: (state, action: PayloadAction<number>) => {
      if (!state.ids.includes(action.payload)) {
        state.ids.push(action.payload);
      }
    },

    // Add or remove a product when the heart icon is clicked.
    toggleWishlist: (state, action: PayloadAction<number>) => {
      const productId = action.payload;

      if (state.ids.includes(productId)) {
        state.ids = state.ids.filter((id) => id !== productId);
      } else {
        state.ids.push(productId);
      }
    },

    // Remove a product from the wishlist.
    removeFromWishlist: (state, action: PayloadAction<number>) => {
      state.ids = state.ids.filter((id) => id !== action.payload);
    },
  },
});

export const {
  addToWishlist,
  toggleWishlist,
  removeFromWishlist,
} = wishlistSlice.actions;

export default wishlistSlice.reducer;
