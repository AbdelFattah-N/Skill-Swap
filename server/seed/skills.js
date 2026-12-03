const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Skill = require('../models/Skill');
const Category = require('../models/Category');
const User = require('../models/User');

dotenv.config();

const skillsData = [
  // Programming & Tech
  { name: 'JavaScript', category: 'Programming', description: 'Core web programming language for frontend and backend' },
  { name: 'Python', category: 'Programming', description: 'General-purpose language for scripting, data science, and backend' },
  { name: 'React.js', category: 'Programming', description: 'Component-based frontend library for modern UI development' },
  { name: 'Node.js', category: 'Programming', description: 'Server-side JavaScript runtime for scalable APIs' },
  { name: 'TypeScript', category: 'Programming', description: 'Typed superset of JavaScript providing static types' },
  { name: 'SQL & Relational Databases', category: 'Programming', description: 'Relational data modeling, querying, and optimization' },
  { name: 'Docker & DevOps', category: 'Programming', description: 'Containerization and automated continuous deployment workflows' },

  // Languages
  { name: 'English Conversation', category: 'Language', description: 'Conversational fluency, idioms, and pronunciation' },
  { name: 'Spanish', category: 'Language', description: 'Grammar, vocabulary, and speaking practice in Spanish' },
  { name: 'French', category: 'Language', description: 'Pronunciation, basic to advanced French language skills' },
  { name: 'German', category: 'Language', description: 'Standard German conversational and written training' },
  { name: 'Japanese', category: 'Language', description: 'Hiragana, Katakana, Kanji, and conversational Japanese' },
  { name: 'Arabic', category: 'Language', description: 'Modern Standard Arabic reading, writing, and speaking' },

  // Music & Audio
  { name: 'Acoustic Guitar', category: 'Music', description: 'Chords, strumming techniques, and song accompaniment' },
  { name: 'Piano & Keyboard', category: 'Music', description: 'Music theory, finger exercises, and keyboard performance' },
  { name: 'Vocal Training', category: 'Music', description: 'Pitch control, breath support, and vocal range expansion' },
  { name: 'Music Production (DAW)', category: 'Music', description: 'Beats, audio engineering, and mixing in modern DAWs' },
  { name: 'Bass Guitar', category: 'Music', description: 'Groove, rhythm fundamentals, and bass line creation' },
  { name: 'Drums & Percussion', category: 'Music', description: 'Timing, rhythm independence, and drum kit rudiments' },

  // Design & Creative
  { name: 'UI/UX Design with Figma', category: 'Design', description: 'Wireframing, prototyping, and modern design systems' },
  { name: 'Graphic Design', category: 'Design', description: 'Typography, layout composition, and visual branding' },
  { name: 'Digital Illustration', category: 'Design', description: 'Drawing techniques using digital tablets and software' },
  { name: 'Video Editing', category: 'Design', description: 'Storytelling, color grading, and video montage' },
  { name: '3D Modeling with Blender', category: 'Design', description: 'Mesh modeling, materials, and 3D rendering' },
  { name: 'Photography & Lighting', category: 'Design', description: 'Camera manual controls, composition, and studio lighting' },

  // Business & Personal Development
  { name: 'Public Speaking', category: 'Personal Development', description: 'Presentation presence, speechcraft, and overcoming anxiety' },
  { name: 'Financial Planning', category: 'Business', description: 'Budgeting, personal investing fundamentals, and saving' },
  { name: 'Copywriting & Content Strategy', category: 'Business', description: 'Persuasive writing, SEO basics, and storytelling' },
  { name: 'Project Management', category: 'Business', description: 'Agile methodologies, sprint planning, and delivery' },
  { name: 'Chess Strategy', category: 'Personal Development', description: 'Openings, tactical patterns, and endgame fundamentals' }
];

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillswap';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding...');

    // 1. Seed Categories from skillsData
    const uniqueCategories = Array.from(new Set(skillsData.map((s) => s.category)));
    await Category.deleteMany({});
    const createdCategories = await Category.insertMany(
      uniqueCategories.map((name) => ({ name, description: '' }))
    );
    console.log(`Successfully seeded ${createdCategories.length} categories.`);

    // 2. Seed Skills (clear existing & re-insert)
    await Skill.deleteMany({});
    const createdSkills = await Skill.insertMany(skillsData);
    console.log(`Successfully seeded ${createdSkills.length} skills.`);

    // 3. Ensure Admin User exists
    const adminEmail = 'admin@skillswap.dev';
    let admin = await User.findOne({ email: adminEmail });

    if (!admin) {
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash('Admin@123456', salt);

      admin = await User.create({
        name: 'System Admin',
        email: adminEmail,
        passwordHash,
        role: 'admin',
        bio: 'SkillSwap Platform Administrator',
        location: 'HQ',
        availability: ['weekday-mornings', 'weekday-evenings', 'weekends'],
        skillsOffered: [],
        skillsWanted: [],
      });
      console.log(`Created admin user: ${adminEmail} (Password: Admin@123456)`);
    } else {
      console.log(`Admin user already exists: ${adminEmail}`);
    }

    console.log('Database seeding finished successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
