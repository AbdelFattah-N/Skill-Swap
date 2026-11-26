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

module.exports = router;
