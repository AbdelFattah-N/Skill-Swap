const express = require('express');
const { getCategories } = require('../controllers/categoryController');

const router = express.Router();

// Public read-only endpoint
router.get('/', getCategories);

module.exports = router;
