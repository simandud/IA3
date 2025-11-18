import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import {
  DollarSign,
  Package,
  TrendingDown,
  ShoppingCart,
  ArrowRight,
  PieChart
} from 'lucide-react'
import { itemService } from '../services/itemService'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RePieChart, Pie, Cell } from 'recharts'

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899']

const Dashboard = () => {
  const { data: stats, isLoading } = useQuery('stats', itemService.getStats)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading statistics...</div>
      </div>
    )
  }

  const statsData = stats?.data || {}

  const statusData = statsData.itemsByStatus?.map(item => ({
    name: item._id.replace('-', ' ').toUpperCase(),
    value: item.count,
    total: `$${item.totalValue.toFixed(2)}`
  })) || []

  const categoryData = statsData.itemsByCategory?.map((item, index) => ({
    name: item.name,
    items: item.count,
    value: item.totalValue,
    color: COLORS[index % COLORS.length]
  })) || []

  const conditionData = statsData.itemsByCondition?.map(item => ({
    name: item._id.toUpperCase(),
    count: item.count
  })) || []

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your inventory</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Items</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                {statsData.totalItems || 0}
              </p>
            </div>
            <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Current Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${(statsData.totalCurrentValue || 0).toFixed(2)}
              </p>
            </div>
            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Purchase Value</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${(statsData.totalPurchasePrice || 0).toFixed(2)}
              </p>
            </div>
            <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Depreciation</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">
                ${(statsData.totalDepreciation || 0).toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {statsData.totalPurchasePrice > 0
                  ? ((statsData.totalDepreciation / statsData.totalPurchasePrice) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
            <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Items by Category</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <RePieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, items }) => `${name}: ${items}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="items"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </RePieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No categories yet
            </div>
          )}
        </div>

        {/* Status Distribution */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Items by Status</h3>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#3B82F6" name="Items" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No items yet
            </div>
          )}
        </div>
      </div>

      {/* Category Value Breakdown */}
      {categoryData.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Value Breakdown</h3>
          <div className="space-y-4">
            {categoryData.map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div
                    className="h-4 w-4 rounded"
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="font-medium text-gray-900">{category.name}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-gray-600">{category.items} items</span>
                  <span className="font-semibold text-gray-900">
                    ${category.value.toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/items"
          className="card p-6 hover:shadow-md transition-shadow cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">View All Items</h3>
              <p className="text-gray-600 mt-1">Browse and manage your inventory</p>
            </div>
            <ArrowRight className="h-6 w-6 text-primary-600 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          to="/categories"
          className="card p-6 hover:shadow-md transition-shadow cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Manage Categories</h3>
              <p className="text-gray-600 mt-1">Organize your items efficiently</p>
            </div>
            <ArrowRight className="h-6 w-6 text-primary-600 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </div>
    </div>
  )
}

export default Dashboard
