import api from './api'

export const authService = {
  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData)
    return data
  },

  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    return data
  },

  getMe: async () => {
    const { data } = await api.get('/auth/me')
    return data
  },

  updateDetails: async (userData) => {
    const { data } = await api.put('/auth/updatedetails', userData)
    return data
  },

  updatePassword: async (passwords) => {
    const { data } = await api.put('/auth/updatepassword', passwords)
    return data
  },
}
