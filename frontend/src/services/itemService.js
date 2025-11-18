import api from './api'

export const itemService = {
  getItems: async (params = {}) => {
    const { data } = await api.get('/items', { params })
    return data
  },

  getItem: async (id) => {
    const { data } = await api.get(`/items/${id}`)
    return data
  },

  createItem: async (itemData) => {
    const formData = new FormData()

    // Append all fields
    Object.keys(itemData).forEach(key => {
      if (key === 'images' && itemData[key]) {
        // Handle file uploads
        Array.from(itemData[key]).forEach(file => {
          formData.append('images', file)
        })
      } else if (key === 'tags' && Array.isArray(itemData[key])) {
        // Handle tags array
        formData.append(key, JSON.stringify(itemData[key]))
      } else if (itemData[key] !== null && itemData[key] !== undefined && itemData[key] !== '') {
        formData.append(key, itemData[key])
      }
    })

    const { data } = await api.post('/items', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },

  updateItem: async (id, itemData) => {
    const formData = new FormData()

    Object.keys(itemData).forEach(key => {
      if (key === 'images' && itemData[key]) {
        Array.from(itemData[key]).forEach(file => {
          formData.append('images', file)
        })
      } else if (key === 'tags' && Array.isArray(itemData[key])) {
        formData.append(key, JSON.stringify(itemData[key]))
      } else if (itemData[key] !== null && itemData[key] !== undefined && itemData[key] !== '') {
        formData.append(key, itemData[key])
      }
    })

    const { data } = await api.put(`/items/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },

  deleteItem: async (id) => {
    const { data } = await api.delete(`/items/${id}`)
    return data
  },

  deleteImage: async (itemId, imageId) => {
    const { data } = await api.delete(`/items/${itemId}/images/${imageId}`)
    return data
  },

  getStats: async () => {
    const { data } = await api.get('/items/stats/summary')
    return data
  },
}
