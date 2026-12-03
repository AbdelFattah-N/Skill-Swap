const Category = require('../models/Category');
const Skill = require('../models/Skill');
const { sanitizeText } = require('../utils/sanitize');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all categories (public read-only)
// @route   GET /api/categories
// @access  Public
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: {
        categories,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List all categories with skill counts (Admin)
// @route   GET /api/admin/categories
// @access  Private/Admin
const getAdminCategories = async (req, res, next) => {
  try {
    const [categories, skillCounts] = await Promise.all([
      Category.find().sort({ name: 1 }),
      Skill.aggregate([
        {
          $group: {
            _id: { $toLower: '$category' },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const countMap = {};
    skillCounts.forEach((item) => {
      if (item._id) {
        countMap[item._id] = item.count;
      }
    });

    const enrichedCategories = categories.map((cat) => ({
      ...cat.toObject(),
      skillCount: countMap[cat.name.toLowerCase()] || 0,
    }));

    res.status(200).json({
      success: true,
      count: enrichedCategories.length,
      data: enrichedCategories,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new category (Admin)
// @route   POST /api/admin/categories
// @access  Private/Admin
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const trimmedName = name ? name.trim() : '';

    if (!trimmedName) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required',
      });
    }

    const existing = await Category.findOne({
      name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `A category named '${trimmedName}' already exists`,
      });
    }

    const category = await Category.create({
      name: sanitizeText(trimmedName),
      description: description ? sanitizeText(description) : '',
    });

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: {
        ...category.toObject(),
        skillCount: 0,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists',
      });
    }
    next(error);
  }
};

// @desc    Rename or update a category (Admin)
// @route   PUT /api/admin/categories/:id
// @access  Private/Admin
const updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const oldName = category.name;
    const trimmedName = name !== undefined ? name.trim() : oldName;

    if (name !== undefined) {
      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: 'Category name cannot be empty',
        });
      }

      const duplicate = await Category.findOne({
        _id: { $ne: category._id },
        name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `Another category named '${trimmedName}' already exists`,
        });
      }

      category.name = sanitizeText(trimmedName);
    }

    if (description !== undefined) {
      category.description = sanitizeText(description);
    }

    await category.save();

    // If the category name changed, safely update all skills referencing the old name
    if (oldName !== category.name) {
      await Skill.updateMany(
        { category: { $regex: new RegExp(`^${escapeRegex(oldName)}$`, 'i') } },
        { $set: { category: category.name } }
      );
    }

    const skillCount = await Skill.countDocuments({
      category: { $regex: new RegExp(`^${escapeRegex(category.name)}$`, 'i') },
    });

    res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: {
        ...category.toObject(),
        skillCount,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A category with this name already exists',
      });
    }
    next(error);
  }
};

// @desc    Delete a category (blocked with 409 if any skill uses it)
// @route   DELETE /api/admin/categories/:id
// @access  Private/Admin
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const inUseCount = await Skill.countDocuments({
      category: { $regex: new RegExp(`^${escapeRegex(category.name)}$`, 'i') },
    });

    if (inUseCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Cannot delete category '${category.name}' because it is used by ${inUseCount} skill(s). Reassign or delete those skills first.`,
      });
    }

    await Category.findByIdAndDelete(category._id);

    res.status(200).json({
      success: true,
      message: `Category '${category.name}' deleted successfully`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
