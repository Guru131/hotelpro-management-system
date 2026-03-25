import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

// Request interceptor — attach JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 / token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refreshToken = localStorage.getItem('refreshToken')
      if (refreshToken) {
        try {
          const { data } = await axios.post(`/api/auth/refresh?token=${refreshToken}`)
          const newToken = data.data.accessToken
          localStorage.setItem('accessToken', newToken)
          localStorage.setItem('refreshToken', data.data.refreshToken)
          original.headers.Authorization = `Bearer ${newToken}`
          return api(original)
        } catch {
          localStorage.clear()
          window.location.href = '/login'
        }
      } else {
        localStorage.clear()
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api

// Grouped API calls
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
}

export const userAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  getMe: () => api.get('/users/me'),
  updateMe: (data) => api.put('/users/me', data),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  assignRoles: (id, roles) => api.patch(`/users/${id}/roles`, roles),
  delete: (id) => api.delete(`/users/${id}`),
}

export const propertyAPI = {
  getAll: (params) => api.get('/properties', { params }),
  getById: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.put(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`),
}

export const roomAPI = {
  getAll: (params) => api.get('/rooms', { params }),
  getByProperty: (propertyId, params) => api.get(`/rooms/property/${propertyId}`, { params }),
  getById: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
}

export const bookingAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getByProperty: (id, params) => api.get(`/bookings/property/${id}`, { params }),
  getByTenant: (id, params) => api.get(`/bookings/tenant/${id}`, { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  approve: (id, remarks) => api.put(`/bookings/${id}/approve`, null, { params: { remarks } }),
  reject: (id, remarks) => api.put(`/bookings/${id}/reject`, null, { params: { remarks } }),
  checkIn: (id) => api.patch(`/bookings/${id}/check-in`),
  checkOut: (id) => api.patch(`/bookings/${id}/check-out`),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
}

export const paymentAPI = {
  getAll: (params) => api.get('/payments', { params }),
  getByTenant: (id, params) => api.get(`/payments/tenant/${id}`, { params }),
  getByProperty: (id, params) => api.get(`/payments/property/${id}`, { params }),
  getById: (id) => api.get(`/payments/${id}`),
  create: (data) => api.post('/payments', data),
  markPaid: (id, transactionId, paymentMethod) =>
    api.patch(`/payments/${id}/mark-paid`, null, { params: { transactionId, paymentMethod } }),
  updateStatus: (id, status) => api.patch(`/payments/${id}/status`, null, { params: { status } }),
  downloadReceipt: (id) => api.get(`/payments/${id}/receipt`, { responseType: 'blob' }),
}

export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getByProperty: (id, params) => api.get(`/expenses/property/${id}`, { params }),
  create: (data) => api.post('/expenses', data),
  delete: (id) => api.delete(`/expenses/${id}`),
}

export const notificationAPI = {
  getForUser: (userId, params) => api.get(`/notifications/user/${userId}`, { params }),
  getUnreadCount: (userId) => api.get(`/notifications/unread-count/${userId}`),
  markAllRead: (userId) => api.patch(`/notifications/mark-read/${userId}`),
  send: (data) => api.post('/notifications/send', data),
}

export const reportAPI = {
  getDashboard: () => api.get('/reports/dashboard'),
}

export const documentAPI = {
  upload: (userId, file, type) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);
    return api.post(`/documents/upload/${userId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getUserDocuments: (userId) => api.get(`/documents/user/${userId}`),
  download: (docId) => api.get(`/documents/download/${docId}`, { responseType: 'blob' }),
}

export const reviewAPI = {
  getForRoom: (roomId, params) => api.get(`/reviews/room/${roomId}`, { params }),
  create: (data) => api.post('/reviews', data)
}
