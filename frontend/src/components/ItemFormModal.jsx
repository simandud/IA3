import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { X, Upload } from 'lucide-react'
import { itemService } from '../services/itemService'

const ItemFormModal = ({ item, onClose, categories }) => {
  const queryClient = useQueryClient()
  const [previewImages, setPreviewImages] = useState([])
  const isEditing = !!item

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm({
    defaultValues: item || {
      condition: 'good',
      status: 'in-use',
      currency: 'USD'
    }
  })

  const imageFiles = watch('images')

  useEffect(() => {
    if (imageFiles && imageFiles.length > 0) {
      const newPreviews = Array.from(imageFiles).map(file => URL.createObjectURL(file))
      setPreviewImages(newPreviews)
      return () => newPreviews.forEach(url => URL.revokeObjectURL(url))
    }
  }, [imageFiles])

  const mutation = useMutation(
    (data) => isEditing ? itemService.updateItem(item._id, data) : itemService.createItem(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('items')
        queryClient.invalidateQueries('stats')
        toast.success(`Item ${isEditing ? 'updated' : 'created'} successfully`)
        onClose()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} item`)
      }
    }
  )

  const onSubmit = (data) => {
    // Parse tags
    if (typeof data.tags === 'string') {
      data.tags = data.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    }

    mutation.mutate(data)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Item' : 'Add New Item'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label">Item Name *</label>
              <input
                type="text"
                className="input"
                {...register('name', { required: 'Name is required' })}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="label">Description</label>
              <textarea
                className="input"
                rows="3"
                {...register('description')}
              />
            </div>

            <div>
              <label className="label">Category *</label>
              <select className="input" {...register('category', { required: 'Category is required' })}>
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>}
            </div>

            <div>
              <label className="label">Status</label>
              <select className="input" {...register('status')}>
                <option value="in-use">In Use</option>
                <option value="stored">Stored</option>
                <option value="for-sale">For Sale</option>
                <option value="for-pawn">For Pawn</option>
                <option value="sold">Sold</option>
                <option value="lost">Lost</option>
              </select>
            </div>
          </div>

          {/* Pricing */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Purchase Price</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                {...register('purchasePrice')}
              />
            </div>

            <div>
              <label className="label">Current Value</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                {...register('currentValue')}
              />
            </div>

            <div>
              <label className="label">Currency</label>
              <select className="input" {...register('currency')}>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="MXN">MXN</option>
                <option value="COP">COP</option>
                <option value="ARS">ARS</option>
                <option value="CLP">CLP</option>
                <option value="PEN">PEN</option>
                <option value="BRL">BRL</option>
              </select>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Condition</label>
              <select className="input" {...register('condition')}>
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>

            <div>
              <label className="label">Purchase Date</label>
              <input
                type="date"
                className="input"
                {...register('purchaseDate')}
              />
            </div>

            <div>
              <label className="label">Brand</label>
              <input
                type="text"
                className="input"
                {...register('brand')}
              />
            </div>

            <div>
              <label className="label">Model</label>
              <input
                type="text"
                className="input"
                {...register('model')}
              />
            </div>

            <div>
              <label className="label">Serial Number</label>
              <input
                type="text"
                className="input"
                {...register('serialNumber')}
              />
            </div>

            <div>
              <label className="label">Location</label>
              <input
                type="text"
                className="input"
                placeholder="e.g., Garage, Workshop"
                {...register('location')}
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="label">Tags (comma-separated)</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., power tools, electric, outdoor"
              {...register('tags')}
            />
          </div>

          {/* Images */}
          <div>
            <label className="label">Images</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 mb-2">Upload images (max 5)</p>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                id="image-upload"
                {...register('images')}
              />
              <label
                htmlFor="image-upload"
                className="btn btn-secondary cursor-pointer inline-block"
              >
                Choose Files
              </label>
            </div>
            {previewImages.length > 0 && (
              <div className="grid grid-cols-5 gap-2 mt-4">
                {previewImages.map((url, index) => (
                  <img
                    key={index}
                    src={url}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-20 object-cover rounded"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="label">Notes</label>
            <textarea
              className="input"
              rows="3"
              placeholder="Additional information..."
              {...register('notes')}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={mutation.isLoading}
              className="btn btn-primary flex-1"
            >
              {mutation.isLoading
                ? `${isEditing ? 'Updating' : 'Creating'}...`
                : isEditing
                ? 'Update Item'
                : 'Create Item'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ItemFormModal
