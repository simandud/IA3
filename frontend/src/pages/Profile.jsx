import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from 'react-query'
import { toast } from 'react-toastify'
import { User, Mail, Lock, Save } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/authService'

const Profile = () => {
  const { user, setAuth } = useAuthStore()
  const [activeTab, setActiveTab] = useState('details')

  const {
    register: registerDetails,
    handleSubmit: handleSubmitDetails,
    formState: { errors: errorsDetails }
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || ''
    }
  })

  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: errorsPassword },
    reset: resetPassword,
    watch
  } = useForm()

  const updateDetailsMutation = useMutation(authService.updateDetails, {
    onSuccess: (data) => {
      setAuth(data.data, useAuthStore.getState().token)
      toast.success('Profile updated successfully')
    },
    onError: () => {
      toast.error('Failed to update profile')
    }
  })

  const updatePasswordMutation = useMutation(authService.updatePassword, {
    onSuccess: () => {
      toast.success('Password updated successfully')
      resetPassword()
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update password')
    }
  })

  const onSubmitDetails = (data) => {
    updateDetailsMutation.mutate(data)
  }

  const onSubmitPassword = (data) => {
    updatePasswordMutation.mutate(data)
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-600 mt-1">Manage your account settings</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('details')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'details'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <User className="h-5 w-5 inline mr-2" />
            Account Details
          </button>
          <button
            onClick={() => setActiveTab('password')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'password'
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Lock className="h-5 w-5 inline mr-2" />
            Change Password
          </button>
        </nav>
      </div>

      {/* Account Details Tab */}
      {activeTab === 'details' && (
        <div className="card p-6">
          <form onSubmit={handleSubmitDetails(onSubmitDetails)} className="space-y-4">
            <div>
              <label className="label">Name</label>
              <input
                type="text"
                className="input"
                {...registerDetails('name', { required: 'Name is required' })}
              />
              {errorsDetails.name && (
                <p className="text-red-500 text-sm mt-1">{errorsDetails.name.message}</p>
              )}
            </div>

            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                {...registerDetails('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: 'Invalid email address'
                  }
                })}
              />
              {errorsDetails.email && (
                <p className="text-red-500 text-sm mt-1">{errorsDetails.email.message}</p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updateDetailsMutation.isLoading}
                className="btn btn-primary flex items-center"
              >
                <Save className="h-4 w-4 mr-2" />
                {updateDetailsMutation.isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Change Password Tab */}
      {activeTab === 'password' && (
        <div className="card p-6">
          <form onSubmit={handleSubmitPassword(onSubmitPassword)} className="space-y-4">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                className="input"
                {...registerPassword('currentPassword', {
                  required: 'Current password is required'
                })}
              />
              {errorsPassword.currentPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errorsPassword.currentPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                className="input"
                {...registerPassword('newPassword', {
                  required: 'New password is required',
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters'
                  }
                })}
              />
              {errorsPassword.newPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errorsPassword.newPassword.message}
                </p>
              )}
            </div>

            <div>
              <label className="label">Confirm New Password</label>
              <input
                type="password"
                className="input"
                {...registerPassword('confirmPassword', {
                  required: 'Please confirm your password',
                  validate: (value) =>
                    value === watch('newPassword') || 'Passwords do not match'
                })}
              />
              {errorsPassword.confirmPassword && (
                <p className="text-red-500 text-sm mt-1">
                  {errorsPassword.confirmPassword.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updatePasswordMutation.isLoading}
                className="btn btn-primary flex items-center"
              >
                <Lock className="h-4 w-4 mr-2" />
                {updatePasswordMutation.isLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Profile
