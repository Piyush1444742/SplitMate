import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem('splitmate_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})
api.interceptors.response.use(response => response, error => {
  if (error?.response?.status === 401 && !error?.config?.url?.includes('/auth/')) {
    localStorage.removeItem('splitmate_token')
    window.dispatchEvent(new Event('splitmate:unauthorized'))
  }
  return Promise.reject(error)
})

export const register = body => api.post('/auth/register', body).then(r => r.data)
export const verifyOtp = body => api.post('/auth/verify-otp', body).then(r => r.data)
export const login = body => api.post('/auth/login', body).then(r => r.data)
export const getCurrentUser = () => api.get('/auth/me').then(r => r.data)
export const getHouseholds = () => api.get('/households').then(r => r.data)
export const createHousehold = body => api.post('/households', body).then(r => r.data)
export const getMembers = id => api.get(`/households/${id}/members`).then(r => r.data)
export const addMember = (id, body) => api.post(`/households/${id}/members`, body).then(r => r.data)
export const getDashboard = id => api.get(`/households/${id}/dashboard`).then(r => r.data)
export const getBalances = id => api.get(`/households/${id}/balances`).then(r => r.data)
export const getExpenses = id => api.get(`/expenses/household/${id}`).then(r => r.data)
export const createExpense = body => api.post('/expenses', body).then(r => r.data)
export const updateExpense = (id, body) => api.put(`/expenses/${id}`, body).then(r => r.data)
export const deleteExpense = id => api.delete(`/expenses/${id}`)
export const getSettlements = id => api.get(`/settlements/household/${id}`).then(r => r.data)
export const createSettlement = body => api.post('/settlements', body).then(r => r.data)

export function getApiError(error) {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.code === 'ECONNABORTED') return 'The backend took too long to respond. Is the Node.js API running?'
  if (error?.code === 'ERR_NETWORK') return 'Cannot connect to the Node.js API. Make sure it is running at http://localhost:8080 and CORS allows http://localhost:5173.'
  return error?.message || 'Something went wrong.'
}

// Stage 3: household invitations
export const inviteHouseholdMember = (householdId, email) =>
  api.post(`/invitations/households/${householdId}`, { email }).then(r => r.data)
export const getMyInvitations = () => api.get('/invitations/mine').then(r => r.data)
export const acceptInvitation = token => api.post('/invitations/accept', { token }).then(r => r.data)
export const rejectInvitation = token => api.post('/invitations/reject', { token }).then(r => r.data)

// Stage 3: in-app notifications
export const sendHouseholdNotification = (householdId, body) =>
  api.post(`/households/${householdId}/notifications`, body).then(r => r.data)

export const getMyNotifications = () =>
  api.get('/notifications').then(r => r.data)

export const getUnreadNotificationCount = () =>
  api.get('/notifications/unread-count').then(r => r.data)

export const markNotificationAsRead = notificationId =>
  api.patch(`/notifications/${notificationId}/read`).then(r => r.data)
