import api from './axios';

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  me: () => api.get('/auth/me'),
};

export const menuApi = {
  list: (params) => api.get('/food', { params }),
  search: (q, params) => api.get('/food/search', { params: { q, ...params } }),
  getById: (id) => api.get(`/food/${id}`),
  create: (data) => api.post('/food', data),
  update: (id, data) => api.put(`/food/${id}`, data),
  setAvailability: (id, available) => api.patch(`/food/${id}/availability`, { available }),
  delete: (id) => api.delete(`/food/${id}`),
};

export const cartApi = {
  get: () => api.get('/cart'),
  addItem: (foodId, quantity) => api.post('/cart/items', { foodId, quantity }),
  updateItem: (foodId, quantity) => api.put(`/cart/items/${foodId}`, { quantity }),
  removeItem: (foodId) => api.delete(`/cart/items/${foodId}`),
  clear: () => api.delete('/cart'),
};

export const orderApi = {
  place: (data) => api.post('/orders', data),
  myOrders: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  track: (id) => api.get(`/orders/${id}/track`),
  updateStatus: (id, orderStatus) => api.patch(`/orders/${id}/status`, { orderStatus }),
  cancel: (id) => api.post(`/orders/${id}/cancel`),
  allAdmin: (params) => api.get('/orders/admin/all', { params }),
};

export const paymentApi = {
  create: (orderId, paymentMethod = 'DUMMY') => api.post('/payments', { orderId, paymentMethod }),
  confirm: (id) => api.patch(`/payments/${id}/confirm`),
  fail: (id) => api.patch(`/payments/${id}/fail`),
  refund: (id) => api.patch(`/payments/${id}/refund`),
  getByOrder: (orderId) => api.get(`/payments/order/${orderId}`),
};
