const Skill = require('../models/Skill');
const { parsePagination, buildPaginationMeta } = require('../utils/pagination');

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Get all skills (public read-only, paginated)
// @route   GET /api/v1/skills
// @access  Public
const getSkills = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    const { page, limit, skip, sort } = parsePagination(req.query, {
      defaultLimit: 100,
      defaultSort: { category: 1, name: 1 },
      allowedSortFields: ['name', 'category', 'createdAt'],
    });
    const query = {};

    if (category) {
      query.category = new RegExp(`^${escapeRegex(category)}$`, 'i');
    }

    if (search) {
      const safeSearch = escapeRegex(search);
      query.$or = [
        { name: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } },
      ];
    }

    const [total, skills] = await Promise.all([
      Skill.countDocuments(query),
      Skill.find(query).sort(sort).skip(skip).limit(limit),
    ]);

    const pagination = buildPaginationMeta(page, limit, total);

    res.status(200).json({
      success: true,
      count: skills.length,
      data: {
        skills,
      },
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single skill by ID
// @route   GET /api/v1/skills/:id
// @access  Public
const getSkillById = async (req, res, next) => {
  try {
    const skill = await Skill.findById(req.params.id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    res.status(200).json({
      success: true,
      data: {
        skill,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSkills,
  getSkillById,
};
