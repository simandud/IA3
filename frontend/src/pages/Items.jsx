import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  Plus,
  Search,
  Filter,
  Package,
  DollarSign,
  Eye,
  Edit,
  Trash2
} from 'lucide-react'
import { itemService } from '../services/itemService'
import { categoryService } from '../services/categoryService'
import ItemFormModal from '../components/ItemFormModal'

const STATUS_BADGES = {
  'in-use': 'badge-primary',
  'stored': 'badge-gray',
  'for-sale': 'badge-success',
  'for-pawn': 'badge-warning',
  'sold': 'badge-gray',
  'lost': 'badge-danger'
}

const Items = () => {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const { data: itemsData, isLoading } = useQuery(
    ['items', { search: searchQuery, status: statusFilter, category: categoryFilter }],
    () => itemService.getItems({ search: searchQuery, status: statusFilter, category: categoryFilter })
  )

  const { data: categoriesData } = useQuery('categories', categoryService.getCategories)

  const deleteMutation = useMutation(itemService.deleteItem, {
    onSuccess: () => {
      queryClient.invalidateQueries('items')
      queryClient.invalidateQueries('stats')
      toast.success('Item deleted successfully')
    },
    onError: () => {
      toast.error('Failed to delete item')
    }
  })

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      deleteMutation.mutate(id)
    }
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setEditingItem(null)
  }

  const items = itemsData?.data || []
  const categories = categoriesData?.data || []

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Items</h1>
          <p className="text-gray-600 mt-1">
            {itemsData?.count || 0} items in your inventory
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn btn-primary flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input"
          >
            <option value="">All Statuses</option>
            <option value="in-use">In Use</option>
            <option value="stored">Stored</option>
            <option value="for-sale">For Sale</option>
            <option value="for-pawn">For Pawn</option>
            <option value="sold">Sold</option>
            <option value="lost">Lost</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="input"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Items Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading items...</div>
        </div>
      ) : items.length === 0 ? (
        <div className="card p-12 text-center">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No items found</h3>
          <p className="text-gray-600 mb-4">
            {searchQuery || statusFilter || categoryFilter
              ? 'Try adjusting your filters'
              : 'Start by adding your first item'}
          </p>
          {!searchQuery && !statusFilter && !categoryFilter && (
            <button
              onClick={() => setShowModal(true)}
              className="btn btn-primary inline-flex items-center"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Item
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item._id} className="card overflow-hidden hover:shadow-md transition-shadow">
              {/* Image */}
              <div className="h-48 bg-gray-200 relative">
                {item.images && item.images.length > 0 ? (
                  <img
                    src={item.images[0].url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Package className="h-16 w-16 text-gray-400" />
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <span className={`badge ${STATUS_BADGES[item.status]}`}>
                    {item.status.replace('-', ' ')}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 truncate flex-1">
                    {item.name}
                  </h3>
                </div>

                {item.category && (
                  <div className="flex items-center mb-2">
                    <span className="text-sm text-gray-600">
                      {item.category.icon} {item.category.name}
                    </span>
                  </div>
                )}

                <p className="text-gray-600 text-sm line-clamp-2 mb-3">
                  {item.description || 'No description'}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Current Value</p>
                    <p className="text-xl font-bold text-gray-900">
                      ${item.currentValue.toFixed(2)}
                    </p>
                  </div>
                  {item.purchasePrice > 0 && (
                    <div className="text-right">
                      <p className="text-sm text-gray-600">Purchase</p>
                      <p className="text-sm text-gray-900">
                        ${item.purchasePrice.toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Link
                    to={`/items/${item._id}`}
                    className="btn btn-secondary flex-1 flex items-center justify-center text-sm"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Link>
                  <button
                    onClick={() => handleEdit(item)}
                    className="btn btn-outline flex items-center justify-center text-sm px-3"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="btn btn-danger flex items-center justify-center text-sm px-3"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <ItemFormModal
          item={editingItem}
          onClose={handleCloseModal}
          categories={categories}
        />
      )}
    </div>
  )
}

export default Items
