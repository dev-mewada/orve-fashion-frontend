import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wishlistApi } from '../services/endpoints';

export const loadWishlist = createAsyncThunk('wishlist/loadWishlist', async (_, { getState }) => {
  const { auth } = getState();
  if (!auth.user) {
    return [];
  }
  const data = await wishlistApi.getWishlist();
  return data.items || [];
});

export const toggleWishlist = createAsyncThunk(
  'wishlist/toggleWishlist',
  async (product, { getState, rejectWithValue }) => {
    const { auth, wishlist } = getState();
    if (!auth.user) {
      return rejectWithValue('AUTH_REQUIRED');
    }

    const productId = product.productId || product.id;
    const exists = wishlist.items.some((i) => (i.productId || i.id) === productId);

    try {
      const data = exists
        ? await wishlistApi.removeItem(productId)
        : await wishlistApi.addItem(productId);
      return { items: data.items || [], added: !exists };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    loading: false,
  },
  reducers: {
    clearWishlistLocal(state) {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadWishlist.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadWishlist.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(loadWishlist.rejected, (state) => {
        state.loading = false;
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        state.items = action.payload.items;
      });
  },
});

export const { clearWishlistLocal } = wishlistSlice.actions;
export default wishlistSlice.reducer;
