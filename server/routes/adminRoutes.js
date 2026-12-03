const express = require('express');
const { body, param } = require('express-validator');
const {
  getAdminStats,
  getUsersOverTime,
  getSessionsByStatus,
  getSkillsByCategory,
  getAllUsers,
  getUserById,
  deactivateUser,
  activateUser,
  changeUserRole,
  getAdminSkills,
  createSkill,
  updateSkill,
  deleteSkill,
  getAdminReviews,
  toggleReviewVisibility,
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

// All admin portal routes require authentication + admin or moderator role
router.use(protect, authorize('admin', 'moderator'));

// Stats (read-only for both admin and moderator)
router.get('/stats', getAdminStats);
router.get('/stats/users-over-time', getUsersOverTime);
router.get('/stats/sessions-by-status', getSessionsByStatus);
router.get('/stats/skills-by-category', getSkillsByCategory);

// User Management
router.get('/users', getAllUsers);
router.get('/users/:id', validate([param('id').isMongoId().withMessage('Invalid user ID')]), getUserById);
router.patch('/users/:id/deactivate', validate([param('id').isMongoId().withMessage('Invalid user ID')]), deactivateUser);
router.patch('/users/:id/activate', validate([param('id').isMongoId().withMessage('Invalid user ID')]), activateUser);
router.patch(
  '/users/:id/role',
  authorize('admin'),
  validate([
    param('id').isMongoId().withMessage('Invalid user ID'),
    body('role')
      .notEmpty()
      .withMessage('Role is required')
      .isIn(['admin', 'moderator', 'user'])
      .withMessage("Role must be 'admin', 'moderator', or 'user'"),
  ]),
  changeUserRole
);

// Skill Management (CRUD; delete is admin-only)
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

const skillUpdateValidation = [
  param('id').isMongoId().withMessage('Invalid skill ID'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Skill name must be between 2 and 100 characters'),
  body('category')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
];

router.get('/skills', getAdminSkills);
router.post('/skills', validate(skillValidation), createSkill);
router.put('/skills/:id', validate(skillUpdateValidation), updateSkill);
router.delete('/skills/:id', authorize('admin'), validate([param('id').isMongoId().withMessage('Invalid skill ID')]), deleteSkill);

// Category Management (GET for staff; mutations admin-only)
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
router.post('/categories', authorize('admin'), validate(categoryCreateValidation), createCategory);
router.put('/categories/:id', authorize('admin'), validate(categoryUpdateValidation), updateCategory);
router.delete(
  '/categories/:id',
  authorize('admin'),
  validate([param('id').isMongoId().withMessage('Invalid category ID')]),
  deleteCategory
);

// Review Moderation (admin + moderator)
router.get('/reviews', getAdminReviews);
router.patch(
  '/reviews/:id/visibility',
  validate([
    param('id').isMongoId().withMessage('Invalid review ID'),
    body('isHidden').optional().isBoolean().withMessage('isHidden must be a boolean'),
  ]),
  toggleReviewVisibility
);

module.exports = router;
