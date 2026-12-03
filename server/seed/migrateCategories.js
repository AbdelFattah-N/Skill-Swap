const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Skill = require('../models/Skill');
const Category = require('../models/Category');

dotenv.config();

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const migrateCategories = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillswap';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for category migration...');

    const distinctCategories = await Skill.distinct('category');
    const cleanCategories = distinctCategories
      .map((c) => (typeof c === 'string' ? c.trim() : ''))
      .filter(Boolean);

    let createdCount = 0;
    let skippedCount = 0;

    for (const catName of cleanCategories) {
      const existing = await Category.findOne({
        name: { $regex: new RegExp(`^${escapeRegex(catName)}$`, 'i') },
      });

      if (!existing) {
        await Category.create({ name: catName, description: '' });
        createdCount += 1;
        console.log(`Created category: ${catName}`);
      } else {
        skippedCount += 1;
      }
    }

    console.log(
      `Category migration complete. Created: ${createdCount}, Already existed: ${skippedCount}.`
    );
    process.exit(0);
  } catch (err) {
    console.error('Category migration error:', err);
    process.exit(1);
  }
};

migrateCategories();
