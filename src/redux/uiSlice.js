import { createSlice } from '@reduxjs/toolkit';

let toastIdCounter = 1;

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    mobileMenuOpen: false,
    searchOpen: false,
    loaderFinished: false,
    authModal: {
      open: false,
      actionType: 'cart',
      productName: '',
      returnTo: '/shop',
    },
  },
  reducers: {
    addToast(state, action) {
      const { message, type = 'info', duration = 3800 } = action.payload;
      state.toasts.push({
        id: toastIdCounter++,
        message,
        type,
        duration,
      });
    },
    removeToast(state, action) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setMobileMenuOpen(state, action) {
      state.mobileMenuOpen = Boolean(action.payload);
    },
    setSearchOpen(state, action) {
      state.searchOpen = Boolean(action.payload);
    },
    setLoaderFinished(state, action) {
      state.loaderFinished = Boolean(action.payload);
    },
    openAuthRequiredModal(state, action) {
      const { actionType = 'cart', productName = '', returnTo = '/shop' } = action.payload || {};
      state.authModal = {
        open: true,
        actionType,
        productName,
        returnTo,
      };
    },
    closeAuthRequiredModal(state) {
      state.authModal.open = false;
    },
  },
});

export const {
  addToast,
  removeToast,
  setMobileMenuOpen,
  setSearchOpen,
  setLoaderFinished,
  openAuthRequiredModal,
  closeAuthRequiredModal,
} = uiSlice.actions;

export default uiSlice.reducer;
