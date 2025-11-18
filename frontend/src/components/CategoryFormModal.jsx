import { useForm } from 'react-hook-form'
import { useMutation, useQueryClient } from 'react-query'
import { toast } from 'react-toastify'
import { X } from 'lucide-react'
import { categoryService } from '../services/categoryService'

const EMOJI_PRESETS = ['📦', '🔧', '🔨', '⚡', '🏠', '🚗', '💻', '📱', '🎮', '🎨', '📚', '🎸', '⚽', '🏋️', '👕', '🍳']
const COLOR_PRESETS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

const CategoryFormModal = ({ category, onClose }) => {
  const queryClient = useQueryClient()
  const isEditing = !!category

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue
  } = useForm({
    defaultValues: category || {
      icon: '📦',
      color: '#3B82F6'
    }
  })

  const selectedIcon = watch('icon')
  const selectedColor = watch('color')

  const mutation = useMutation(
    (data) => isEditing
      ? categoryService.updateCategory(category._id, data)
      : categoryService.createCategory(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('categories')
        queryClient.invalidateQueries('items')
        toast.success(`Category ${isEditing ? 'updated' : 'created'} successfully`)
        onClose()
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || `Failed to ${isEditing ? 'update' : 'create'} category`)
      }
    }
  )

  const onSubmit = (data) => {
    mutation.mutate(data)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Category' : 'Add New Category'}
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
          <div>
            <label className="label">Category Name *</label>
            <input
              type="text"
              className="input"
              placeholder="e.g., Power Tools"
              {...register('name', { required: 'Name is required' })}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="label">Description</label>
            <textarea
              className="input"
              rows="3"
              placeholder="Optional description..."
              {...register('description')}
            />
          </div>

          <div>
            <label className="label">Icon</label>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-4xl">{selectedIcon || '📦'}</span>
              <input
                type="text"
                className="input flex-1"
                placeholder="Enter emoji"
                {...register('icon')}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {EMOJI_PRESETS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setValue('icon', emoji)}
                  className={`text-2xl p-2 rounded border-2 hover:bg-gray-50 ${
                    selectedIcon === emoji ? 'border-primary-600' : 'border-gray-200'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Color</label>
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-12 h-12 rounded border-2 border-gray-200"
                style={{ backgroundColor: selectedColor }}
              />
              <input
                type="color"
                className="input flex-1"
                {...register('color')}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setValue('color', color)}
                  className={`w-10 h-10 rounded border-2 ${
                    selectedColor === color ? 'border-gray-900' : 'border-gray-200'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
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
                ? 'Update Category'
                : 'Create Category'}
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

export default CategoryFormModal
