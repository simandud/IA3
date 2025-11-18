const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Category is required']
  },
  purchasePrice: {
    type: Number,
    default: 0,
    min: 0
  },
  currentValue: {
    type: Number,
    default: 0,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    enum: ['USD', 'EUR', 'GBP', 'MXN', 'COP', 'ARS', 'CLP', 'PEN', 'BRL']
  },
  condition: {
    type: String,
    enum: ['new', 'like-new', 'good', 'fair', 'poor'],
    default: 'good'
  },
  purchaseDate: {
    type: Date,
    default: null
  },
  location: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  images: [{
    url: String,
    filename: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['in-use', 'stored', 'for-sale', 'for-pawn', 'sold', 'lost'],
    default: 'in-use'
  },
  notes: {
    type: String,
    trim: true
  },
  serialNumber: {
    type: String,
    trim: true
  },
  brand: {
    type: String,
    trim: true
  },
  model: {
    type: String,
    trim: true
  },
  warrantyExpiry: {
    type: Date,
    default: null
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
itemSchema.index({ user: 1, category: 1 });
itemSchema.index({ user: 1, status: 1 });
itemSchema.index({ user: 1, tags: 1 });
itemSchema.index({ name: 'text', description: 'text', brand: 'text', model: 'text' });

// Virtual for depreciation percentage
itemSchema.virtual('depreciation').get(function() {
  if (this.purchasePrice === 0) return 0;
  return ((this.purchasePrice - this.currentValue) / this.purchasePrice * 100).toFixed(2);
});

// Include virtuals in JSON
itemSchema.set('toJSON', { virtuals: true });
itemSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Item', itemSchema);
