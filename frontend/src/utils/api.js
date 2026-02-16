const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Get token from localStorage
const getToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken')
  }
  return null
}

// Set token in localStorage
const setToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', token)
    localStorage.setItem('tokenTimestamp', Date.now().toString())
  }
}

// Remove token from localStorage
const removeToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken')
    localStorage.removeItem('tokenTimestamp')
    localStorage.removeItem('user')
  }
}

// Check if token is expired (15 minutes)
const isTokenExpired = () => {
  if (typeof window !== 'undefined') {
    const timestamp = localStorage.getItem('tokenTimestamp')
    if (!timestamp) return true
    
    const now = Date.now()
    const elapsed = now - parseInt(timestamp)
    const fifteenMinutes = 15 * 60 * 1000 // 15 minutes in milliseconds
    
    return elapsed > fifteenMinutes
  }
  return true
}

// API request wrapper
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken()
  
  // Check token expiry before making request
  if (token && isTokenExpired()) {
    removeToken()
    window.location.href = '/login'
    throw new Error('Token expired')
  }
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })
  
  // Handle token expiry from server
  if (response.status === 401) {
    removeToken()
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }
  
  const data = await response.json()
  
  if (!response.ok) {
    throw new Error(data.error || 'Request failed')
  }
  
  return data
}

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    return data
  },
  
  register: async (userData) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    })
  },
  
  logout: () => {
    removeToken()
    window.location.href = '/login'
  },
}

// Contacts API
export const contactsAPI = {
  getAll: () => apiRequest('/contacts'),
  getById: (id) => apiRequest(`/contacts/${id}`),
  create: (data) => apiRequest('/contacts', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiRequest(`/contacts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiRequest(`/contacts/${id}`, {
    method: 'DELETE',
  }),
}

// Addresses API
export const addressesAPI = {
  getByContactId: (contactId) => apiRequest(`/addresses/contact/${contactId}`),
  create: (data) => apiRequest('/addresses', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiRequest(`/addresses/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiRequest(`/addresses/${id}`, {
    method: 'DELETE',
  }),
}

// Tasks API
export const tasksAPI = {
  getAll: () => apiRequest('/tasks'),
  create: (data) => apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id, data) => apiRequest(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id) => apiRequest(`/tasks/${id}`, {
    method: 'DELETE',
  }),
}

export { getToken, setToken, removeToken, isTokenExpired }