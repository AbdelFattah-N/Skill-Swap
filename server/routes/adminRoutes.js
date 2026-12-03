const express = require('express');
const { body, param } = require('express-validator');
const {
  getAdminStats,
  getAllUsers,
  getUserById,
  deactivateUser,
  activateUser,
  changeUserRole,
  getAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} = require('../controllers/adminController');
const {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorizeMiddleware');
const validate = require('../middleware/validateMiddleware');

const router = express.Router();

// Apply protect + authorize('admin') to all admin routes
router.use(protect, authorize('admin'));

// Stats
router.get('/stats', getAdminStats);

// User Management
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.patch('/users/:id/deactivate', deactivateUser);
router.patch('/users/:id/activate', activateUser);
router.patch(
  '/users/:id/role',
  validate([
    body('role')
      .notEmpty()
      .withMessage('Role is required')
      .isIn(['admin', 'user'])
      .withMessage("Role must be 'admin' or 'user'"),
  ]),
  changeUserRole
);

// Skill Management (CRUD)
const skillValidation = [
  body('name')
    .notEmpty()
    .withMessage('Skill name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Skill name must be between 2 and 100 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

router.get('/skills', getAdminSkills);
router.post('/skills', validate(skillValidation), createSkill);
router.put('/skills/:id', updateSkill);
router.delete('/skills/:id', deleteSkill);

// Category Management (CRUD)
const categoryCreateValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 40 })
    .withMessage('Category name must be between 2 and 40 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

const categoryUpdateValidation = [
  param('id').isMongoId().withMessage('Invalid category ID'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Category name cannot be empty')
    .isLength({ min: 2, max: 40 })
    .withMessage('Category name must be between 2 and 40 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

router.get('/categories', getAdminCategories);
router.post('/categories', validate(categoryCreateValidation), createCategory);
router.put('/categories/:id', validate(categoryUpdateValidation), updateCategory);
router.delete(
  '/categories/:id',
  validate([param('id').isMongoId().withMessage('Invalid category ID')]),
  deleteCategory
);

module.exports = router;
