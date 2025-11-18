import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import {
  ArrowLeft,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  Tag,
  DollarSign,
  Package,
  TrendingDown
} from 'lucide-react'
import { itemService } from '../services/itemService'
import { categoryService } from '../services/categoryService'
import ItemFormModal from '../components/ItemFormModal'
import { format } from 'date-fns'

const ItemDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedImage, setSelectedImage] = useState(0)

  const { data: itemData, isLoading } = useQuery(['item', id], () => itemService.getItem(id))
  const { data: categoriesData } = useQuery('categories', categoryService.getCategories)

  const deleteMutation = useMutation(itemService.deleteItem, {
    onSuccess: () => {
      queryClient.invalidateQueries('items')
      queryClient.invalidateQueries('stats')
      toast.success('Item deleted successfully')
      navigate('/items')
    },
    onError: () => {
      toast.error('Failed to delete item')
    }
  })

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      deleteMutation.mutate(id)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading item...</div>
      </div>
    )
  }

  const item = itemData?.data
  const categories = categoriesData?.data || []

  if (!item) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Item not found</h2>
        <Link to="/items" className="text-primary-600 hover:text-primary-700">
          Back to items
        </Link>
      </div>
    )
  }

  const depreciation = item.purchasePrice > 0
    ? ((item.purchasePrice - item.currentValue) / item.purchasePrice * 100)
    : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/items"
          className="flex items-center text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to items
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => setShowEditModal(true)}
            className="btn btn-outline flex items-center"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="btn btn-danger flex items-center"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Images */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="h-96 bg-gray-200">
              {item.images && item.images.length > 0 ? (
                <img
                  src={item.images[selectedImage].url}
                  alt={item.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <Package className="h-32 w-32 text-gray-400" />
                </div>
              )}
            </div>
            {item.images && item.images.length > 1 && (
              <div className="p-4 flex gap-2 overflow-x-auto">
                {item.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded border-2 overflow-hidden ${
                      selectedImage === index ? 'border-primary-600' : 'border-gray-300'
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={`${item.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="card p-6 mt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">
              {item.description || 'No description provided'}
            </p>
          </div>

          {/* Notes */}
          {item.notes && (
            <div className="card p-6 mt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{item.notes}</p>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          {/* Basic Info */}
          <div className="card p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">{item.name}</h1>

            {item.category && (
              <div className="flex items-center mb-4">
                <span className="text-lg">
                  {item.category.icon} {item.category.name}
                </span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <span className="text-sm text-gray-600">Status</span>
                <p className="font-medium text-gray-900 capitalize">
                  {item.status.replace('-', ' ')}
                </p>
              </div>

              <div>
                <span className="text-sm text-gray-600">Condition</span>
                <p className="font-medium text-gray-900 capitalize">
                  {item.condition.replace('-', ' ')}
                </p>
              </div>

              {item.brand && (
                <div>
                  <span className="text-sm text-gray-600">Brand</span>
                  <p className="font-medium text-gray-900">{item.brand}</p>
                </div>
              )}

              {item.model && (
                <div>
                  <span className="text-sm text-gray-600">Model</span>
                  <p className="font-medium text-gray-900">{item.model}</p>
                </div>
              )}

              {item.serialNumber && (
                <div>
                  <span className="text-sm text-gray-600">Serial Number</span>
                  <p className="font-medium text-gray-900">{item.serialNumber}</p>
                </div>
              )}

              {item.location && (
                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                  <div>
                    <span className="text-sm text-gray-600">Location</span>
                    <p className="font-medium text-gray-900">{item.location}</p>
                  </div>
                </div>
              )}

              {item.purchaseDate && (
                <div className="flex items-start">
                  <Calendar className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                  <div>
                    <span className="text-sm text-gray-600">Purchase Date</span>
                    <p className="font-medium text-gray-900">
                      {format(new Date(item.purchaseDate), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              )}

              {item.tags && item.tags.length > 0 && (
                <div className="flex items-start">
                  <Tag className="h-5 w-5 text-gray-400 mr-2 mt-0.5" />
                  <div>
                    <span className="text-sm text-gray-600">Tags</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.tags.map((tag, index) => (
                        <span key={index} className="badge badge-gray">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pricing */}
          <div className="card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Valuation</h2>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center">
                  <DollarSign className="h-8 w-8 text-green-600 mr-3" />
                  <div>
                    <p className="text-sm text-green-700">Current Value</p>
                    <p className="text-2xl font-bold text-green-900">
                      ${item.currentValue.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {item.purchasePrice > 0 && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Purchase Price</span>
                    <span className="font-semibold text-gray-900">
                      ${item.purchasePrice.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Depreciation</span>
                    <span className="font-semibold text-red-600">
                      ${(item.purchasePrice - item.currentValue).toFixed(2)}
                      <span className="text-sm ml-1">({depreciation.toFixed(1)}%)</span>
                    </span>
                  </div>

                  {/* Depreciation Bar */}
                  <div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-red-500"
                        style={{ width: `${Math.min(depreciation, 100)}%` }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <ItemFormModal
          item={item}
          onClose={() => setShowEditModal(false)}
          categories={categories}
        />
      )}
    </div>
  )
}

export default ItemDetail
