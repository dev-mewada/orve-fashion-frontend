import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartApi } from '../services/endpoints';

export const loadCart = createAsyncThunk('cart/loadCart', async (_, { getState }) => {
  const { auth } = getState();
  if (!auth.user) {
    return { items: [], subtotal: 0, itemCount: 0 };
  }
  const data = await cartApi.getCart();
  return { items: data.items || [], subtotal: data.subtotal || 0, itemCount: data.itemCount || 0 };
});

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async ({ product, selectedSize = '', selectedColor = '', quantity = 1 }, { getState, rejectWithValue }) => {
    const { auth } = getState();
    if (!auth.user) {
      return rejectWithValue('AUTH_REQUIRED');
    }

    try {
      const data = await cartApi.addItem({
        productId: product.id,
        selectedSize,
        selectedColor,
        quantity,
      });
      return { items: data.items || [], subtotal: data.subtotal || 0, itemCount: data.itemCount || 0 };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCartQuantity = createAsyncThunk(
  'cart/updateCartQuantity',
  async ({ itemId, quantity }, { getState, rejectWithValue }) => {
    const { auth } = getState();
    if (!auth.user) {
      return rejectWithValue('AUTH_REQUIRED');
    }

    try {
      const data = await cartApi.updateItem(itemId, quantity);
      return { items: data.items || [], subtotal: data.subtotal || 0, itemCount: data.itemCount || 0 };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeCartItem',
  async (itemId, { getState, rejectWithValue }) => {
    const { auth } = getState();
    if (!auth.user) {
      return rejectWithValue('AUTH_REQUIRED');
    }

    try {
      const data = await cartApi.removeItem(itemId);
      return { items: data.items || [], subtotal: data.subtotal || 0, itemCount: data.itemCount || 0 };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    subtotal: 0,
    itemCount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearCartLocal(state) {
      state.items = [];
      state.subtotal = 0;
      state.itemCount = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const applyCartPayload = (state, action) => {
      state.items = action.payload.items || [];
      state.subtotal = action.payload.subtotal || 0;
      state.itemCount = action.payload.itemCount || 0;
      state.loading = false;
      state.error = null;
    };

    builder
      .addCase(loadCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadCart.fulfilled, applyCartPayload)
      .addCase(loadCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message || null;
      })
      .addCase(addToCart.fulfilled, applyCartPayload)
      .addCase(addToCart.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updateCartQuantity.fulfilled, applyCartPayload)
      .addCase(removeCartItem.fulfilled, applyCartPayload);
  },
});

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
