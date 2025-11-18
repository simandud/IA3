const Item = require('../models/Item.model');
const fs = require('fs').promises;
const path = require('path');

// @desc    Get all items for logged in user
// @route   GET /api/items
// @access  Private
exports.getItems = async (req, res, next) => {
  try {
    // Build query
    let query = { user: req.user.id };

    // Filter by category
    if (req.query.category) {
      query.category = req.query.category;
    }

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by tags
    if (req.query.tags) {
      query.tags = { $in: req.query.tags.split(',') };
    }

    // Search
    if (req.query.search) {
      query.$text = { $search: req.query.search };
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 25;
    const startIndex = (page - 1) * limit;

    // Sorting
    let sort = '-createdAt';
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    // Execute query
    const items = await Item.find(query)
      .populate('category', 'name icon color')
      .sort(sort)
      .skip(startIndex)
      .limit(limit);

    // Get total count
    const total = await Item.countDocuments(query);

    // Pagination result
    const pagination = {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    };

    res.status(200).json({
      success: true,
      count: items.length,
      pagination,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single item
// @route   GET /api/items/:id
// @access  Private
exports.getItem = async (req, res, next) => {
  try {
    const item = await Item.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('category', 'name icon color');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create item
// @route   POST /api/items
// @access  Private
exports.createItem = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;

    // Handle file uploads
    if (req.files && req.files.length > 0) {
      req.body.images = req.files.map(file => ({
        url: `/uploads/${file.filename}`,
        filename: file.filename
      }));
    }

    const item = await Item.create(req.body);

    // Populate category before sending response
    await item.populate('category', 'name icon color');

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update item
// @route   PUT /api/items/:id
// @access  Private
exports.updateItem = async (req, res, next) => {
  try {
    let item = await Item.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Handle new file uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => ({
        url: `/uploads/${file.filename}`,
        filename: file.filename
      }));

      // Append new images to existing ones
      req.body.images = [...(item.images || []), ...newImages];
    }

    item = await Item.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('category', 'name icon color');

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete item
// @route   DELETE /api/items/:id
// @access  Private
exports.deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    // Delete associated images
    if (item.images && item.images.length > 0) {
      for (const image of item.images) {
        try {
          const imagePath = path.join(__dirname, '../../', image.url);
          await fs.unlink(imagePath);
        } catch (err) {
          console.error('Error deleting image:', err);
        }
      }
    }

    await item.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete item image
// @route   DELETE /api/items/:id/images/:imageId
// @access  Private
exports.deleteItemImage = async (req, res, next) => {
  try {
    const item = await Item.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found'
      });
    }

    const image = item.images.id(req.params.imageId);
    if (!image) {
      return res.status(404).json({
        success: false,
        message: 'Image not found'
      });
    }

    // Delete file from filesystem
    try {
      const imagePath = path.join(__dirname, '../../', image.url);
      await fs.unlink(imagePath);
    } catch (err) {
      console.error('Error deleting image file:', err);
    }

    // Remove image from array
    item.images.pull(req.params.imageId);
    await item.save();

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get inventory statistics
// @route   GET /api/items/stats/summary
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Total items
    const totalItems = await Item.countDocuments({ user: userId });

    // Total value (current)
    const valueAggregation = await Item.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalCurrentValue: { $sum: '$currentValue' },
          totalPurchasePrice: { $sum: '$purchasePrice' }
        }
      }
    ]);

    const totalCurrentValue = valueAggregation[0]?.totalCurrentValue || 0;
    const totalPurchasePrice = valueAggregation[0]?.totalPurchasePrice || 0;

    // Items by status
    const itemsByStatus = await Item.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalValue: { $sum: '$currentValue' }
        }
      }
    ]);

    // Items by category
    const itemsByCategory = await Item.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalValue: { $sum: '$currentValue' }
        }
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      { $unwind: '$category' },
      {
        $project: {
          name: '$category.name',
          icon: '$category.icon',
          color: '$category.color',
          count: 1,
          totalValue: 1
        }
      }
    ]);

    // Items by condition
    const itemsByCondition = await Item.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$condition',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalItems,
        totalCurrentValue,
        totalPurchasePrice,
        totalDepreciation: totalPurchasePrice - totalCurrentValue,
        itemsByStatus,
        itemsByCategory,
        itemsByCondition
      }
    });
  } catch (error) {
    next(error);
  }
};
