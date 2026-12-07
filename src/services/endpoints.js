import api from './api';

export const authApi = {
  csrf: () => api.get('/auth/csrf').then((r) => r.data),
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  resendRegistrationOtp: (email) =>
    api.post('/auth/register/resend-otp', { email }).then((r) => r.data),
  verifyRegistrationOtp: (payload) =>
    api.post('/auth/register/verify-otp', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/me', payload).then((r) => r.data),
  forgotPassword: (payload) => api.post('/auth/forgot-password', payload).then((r) => r.data),
  verifyForgotPasswordOtp: (payload) =>
    api.post('/auth/forgot-password/verify-otp', payload).then((r) => r.data),
  resetPassword: (payload) => api.post('/auth/reset-password', payload).then((r) => r.data),
};

export const catalogApi = {
  getProducts: (params, config = {}) =>
    api.get('/products', { params, ...config }).then((r) => r.data),
  getProduct: (idOrSlug) => api.get(`/products/${idOrSlug}`).then((r) => r.data),
  addReview: (productId, payload) =>
    api.post(`/products/${productId}/reviews`, payload).then((r) => r.data),
  getCategories: () => api.get('/categories').then((r) => r.data),
  getCategoryBySlug: (slug, params) =>
    api.get(`/categories/${slug}`, { params }).then((r) => r.data),
  subscribeNewsletter: (email) => api.post('/newsletter', { email }).then((r) => r.data),
};

export const cartApi = {
  getCart: () => api.get('/cart').then((r) => r.data),
  addItem: (payload) => api.post('/cart', payload).then((r) => r.data),
  updateItem: (id, quantity) => api.put(`/cart/${id}`, { quantity }).then((r) => r.data),
  removeItem: (id) => api.delete(`/cart/${id}`).then((r) => r.data),
};

export const wishlistApi = {
  getWishlist: () => api.get('/wishlist').then((r) => r.data),
  addItem: (productId) => api.post('/wishlist', { productId }).then((r) => r.data),
  removeItem: (idOrProductId) => api.delete(`/wishlist/${idOrProductId}`).then((r) => r.data),
};

export const addressApi = {
  list: () => api.get('/addresses').then((r) => r.data),
  create: (payload) => api.post('/addresses', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/addresses/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/addresses/${id}`).then((r) => r.data),
};

export const orderApi = {
  create: (payload) => api.post('/orders', payload).then((r) => r.data),
  listMine: (params) => api.get('/orders/my', { params }).then((r) => r.data),
  getMineById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
  getProducts: (params) => api.get('/admin/products', { params }).then((r) => r.data),
  getProduct: (id) => api.get(`/admin/products/${id}`).then((r) => r.data),
  createProduct: (payload) => api.post('/admin/products', payload).then((r) => r.data),
  updateProduct: (id, payload) => api.put(`/admin/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`).then((r) => r.data),
  getCategories: () => api.get('/admin/categories').then((r) => r.data),
  createCategory: (payload) => api.post('/admin/categories', payload).then((r) => r.data),
  updateCategory: (id, payload) => api.put(`/admin/categories/${id}`, payload).then((r) => r.data),
  deleteCategory: (id) => api.delete(`/admin/categories/${id}`).then((r) => r.data),
  getOrders: (params) => api.get('/admin/orders', { params }).then((r) => r.data),
  getOrder: (id) => api.get(`/admin/orders/${id}`).then((r) => r.data),
  updateOrderStatus: (id, status) =>
    api.put(`/admin/orders/${id}/status`, { status }).then((r) => r.data),
  getCustomers: (params) => api.get('/admin/customers', { params }).then((r) => r.data),
  getReviews: (params) => api.get('/admin/reviews', { params }).then((r) => r.data),
  updateReviewStatus: (id, status) =>
    api.put(`/admin/reviews/${id}/status`, { status }).then((r) => r.data),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`).then((r) => r.data),
};
