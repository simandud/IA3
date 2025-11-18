const express = require('express');
const {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  deleteItemImage,
  getStats
} = require('../controllers/item.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

// All routes are protected
router.use(protect);

// Stats route
router.get('/stats/summary', getStats);

// Main CRUD routes
router.route('/')
  .get(getItems)
  .post(upload.array('images', 5), createItem);

router.route('/:id')
  .get(getItem)
  .put(upload.array('images', 5), updateItem)
  .delete(deleteItem);

// Image management
router.delete('/:id/images/:imageId', deleteItemImage);

module.exports = router;
