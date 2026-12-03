const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Skill = require('../models/Skill');
const ExchangeRequest = require('../models/ExchangeRequest');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Session = require('../models/Session');
const Review = require('../models/Review');
const Notification = require('../models/Notification');

dotenv.config();

const seedDemo = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillswap';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding demo data...');

    // 1. Fetch needed skills
    const pythonSkill = await Skill.findOne({ name: 'Python' });
    const spanishSkill = await Skill.findOne({ name: 'Spanish' });
    const guitarSkill = await Skill.findOne({ name: 'Acoustic Guitar' });
    const illustrationSkill = await Skill.findOne({ name: 'Digital Illustration' });

    if (!pythonSkill || !spanishSkill) {
      console.error('Please run "node seed/skills.js" first to populate skills taxonomy.');
      process.exit(1);
    }

    // 2. Hash passwords
    const salt = await bcrypt.genSalt(10);
    const alicePass = await bcrypt.hash('Alice@123456', salt);
    const bobPass = await bcrypt.hash('Bob@123456', salt);
    const carolPass = await bcrypt.hash('Admin@123456', salt);

    // 3. Clean up existing demo users and related docs
    const demoEmails = [
      'alice@skillswap.dev',
      'bob@skillswap.dev',
      'elena@skillswap.dev',
      'moderator@skillswap.dev',
      'admin@skillswap.dev',
      'carol@skillswap.dev',
    ];
    const existingUsers = await User.find({ email: { $in: demoEmails } });
    const existingUserIds = existingUsers.map((u) => u._id);

    if (existingUserIds.length > 0) {
      await ExchangeRequest.deleteMany({
        $or: [{ sender: { $in: existingUserIds } }, { receiver: { $in: existingUserIds } }],
      });
      await Conversation.deleteMany({
        participants: { $in: existingUserIds },
      });
      await Message.deleteMany({
        sender: { $in: existingUserIds },
      });
      await Session.deleteMany({
        $or: [{ teacher: { $in: existingUserIds } }, { learner: { $in: existingUserIds } }],
      });
      await Review.deleteMany({
        $or: [{ reviewer: { $in: existingUserIds } }, { reviewee: { $in: existingUserIds } }],
      });
      await Notification.deleteMany({
        recipient: { $in: existingUserIds },
      });
      await User.deleteMany({ email: { $in: demoEmails } });
      console.log('Cleared previous demo data.');
    }

    // 4. Create Alice
    const alice = await User.create({
      name: 'Alice Johnson',
      email: 'alice@skillswap.dev',
      passwordHash: alicePass,
      role: 'user',
      bio: 'Full stack developer passionate about teaching Python and learning languages!',
      location: 'Cairo',
      availability: ['weekends'],
      skillsOffered: [
        { skill: pythonSkill._id, level: 'intermediate' },
        ...(guitarSkill ? [{ skill: guitarSkill._id, level: 'beginner' }] : []),
      ],
      skillsWanted: [
        { skill: spanishSkill._id, level: 'beginner' },
        ...(illustrationSkill ? [{ skill: illustrationSkill._id, level: 'beginner' }] : []),
      ],
    });
    console.log('Created Demo User: Alice (alice@skillswap.dev / Alice@123456)');

    // 5. Create Bob
    const bob = await User.create({
      name: 'Bob Martinez',
      email: 'bob@skillswap.dev',
      passwordHash: bobPass,
      role: 'user',
      bio: 'Native Spanish speaker & digital illustrator eager to learn programming and music!',
      location: 'Cairo',
      availability: ['weekends'],
      skillsOffered: [
        { skill: spanishSkill._id, level: 'advanced' },
        ...(illustrationSkill ? [{ skill: illustrationSkill._id, level: 'intermediate' }] : []),
      ],
      skillsWanted: [
        { skill: pythonSkill._id, level: 'beginner' },
        ...(guitarSkill ? [{ skill: guitarSkill._id, level: 'beginner' }] : []),
      ],
    });
    console.log('Created Demo User: Bob (bob@skillswap.dev / Bob@123456)');

    // 5.b Create Elena (for browsing compatible matches and sending new exchange requests)
    const elenaPass = await bcrypt.hash('Elena@123456', salt);
    const elena = await User.create({
      name: 'Elena Rostova',
      email: 'elena@skillswap.dev',
      passwordHash: elenaPass,
      role: 'user',
      bio: 'Spanish linguist and concert pianist looking to learn backend Python and acoustic guitar!',
      location: 'Cairo',
      availability: ['weekends'],
      skillsOffered: [
        { skill: spanishSkill._id, level: 'advanced' },
      ],
      skillsWanted: [
        { skill: pythonSkill._id, level: 'beginner' },
        ...(guitarSkill ? [{ skill: guitarSkill._id, level: 'beginner' }] : []),
      ],
    });
    console.log('Created Demo User: Elena (elena@skillswap.dev / Elena@123456)');

    // 6. Create Moderator (Maya)
    const modPass = await bcrypt.hash('Moderator@123456', salt);
    await User.create({
      name: 'Maya Moderator',
      email: 'moderator@skillswap.dev',
      passwordHash: modPass,
      role: 'moderator',
      bio: 'SkillSwap Community Moderator',
      location: 'Remote',
      availability: ['weekday-evenings', 'weekends'],
      skillsOffered: [],
      skillsWanted: [],
    });
    console.log('Created Moderator User: Maya (moderator@skillswap.dev / Moderator@123456)');

    // 7. Create Carol (Admin)
    const carol = await User.create({
      name: 'Carol Danvers',
      email: 'admin@skillswap.dev',
      passwordHash: carolPass,
      role: 'admin',
      bio: 'SkillSwap Platform Administrator & Community Coordinator',
      location: 'HQ',
      availability: ['weekday-mornings', 'weekday-evenings', 'weekends'],
      skillsOffered: [],
      skillsWanted: [],
    });
    console.log('Created Admin User: Carol (admin@skillswap.dev / Admin@123456)');

    // 7. Create accepted Exchange Request between Alice and Bob
    const exchangeRequest = await ExchangeRequest.create({
      sender: alice._id,
      receiver: bob._id,
      skillOffered: pythonSkill._id,
      skillWanted: spanishSkill._id,
      message: 'Hey Bob! Want to swap Python for Spanish?',
      status: 'accepted',
    });
    console.log('Created Accepted ExchangeRequest between Alice and Bob.');

    // 8. Create Conversation and Messages
    const conversation = await Conversation.create({
      participants: [alice._id, bob._id],
      exchangeRequest: exchangeRequest._id,
      lastActivity: new Date(),
    });

    const msg1 = await Message.create({
      conversation: conversation._id,
      sender: alice._id,
      content: 'Great! When are you free this weekend?',
    });

    const msg2 = await Message.create({
      conversation: conversation._id,
      sender: bob._id,
      content: 'Saturday afternoon works for me!',
    });

    conversation.lastMessage = msg2._id;
    await conversation.save();
    console.log('Created Conversation & initial Messages between Alice and Bob.');

    // 9. Create a completed Session (Alice teaches Python to Bob)
    const scheduledPast = new Date(Date.now() - 24 * 60 * 60 * 1000); // yesterday
    const completedSession = await Session.create({
      exchangeRequest: exchangeRequest._id,
      teacher: alice._id,
      learner: bob._id,
      skill: pythonSkill._id,
      scheduledAt: scheduledPast,
      duration: 60,
      status: 'completed',
      notes: 'First Python lesson: Variables, loops, and data structures.',
      completedAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
    });
    console.log('Created Completed Session (Alice teaches Python to Bob).');

    // 10. Create an upcoming confirmed Session (Bob teaches Spanish to Alice)
    const scheduledFuture = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000); // 2 days in future
    const upcomingSession = await Session.create({
      exchangeRequest: exchangeRequest._id,
      teacher: bob._id,
      learner: alice._id,
      skill: spanishSkill._id,
      scheduledAt: scheduledFuture,
      duration: 60,
      status: 'confirmed',
      notes: 'Spanish basics: Greetings, pronunciation, and everyday phrases.',
    });
    console.log('Created Upcoming Confirmed Session (Bob teaches Spanish to Alice).');

    // 11. Create a review from Bob to Alice for the completed session
    await Review.create({
      reviewer: bob._id,
      reviewee: alice._id,
      session: completedSession._id,
      rating: 5,
      comment: 'Alice is a fantastic Python mentor! Very patient, clear explanations, and guided me through exercises step-by-step.',
    });
    await User.findByIdAndUpdate(alice._id, { avgRating: 5.0, totalReviews: 1 });
    console.log('Created Review from Bob to Alice (5 Stars).');

    // 12. Create sample Notification for Alice
    await Notification.create({
      recipient: alice._id,
      type: 'new_review',
      title: 'New Session Review',
      message: 'Bob Martinez left you a 5-star review.',
      link: `/profile/${alice._id}`,
      isRead: false,
    });

    console.log('\n=========================================');
    console.log('🎉 DEMO DATA SEEDED SUCCESSFULLY!');
    console.log('=========================================');
    console.log('Credentials:');
    console.log('• Alice (User):      alice@skillswap.dev     / Alice@123456');
    console.log('• Bob   (User):      bob@skillswap.dev       / Bob@123456');
    console.log('• Maya  (Moderator): moderator@skillswap.dev / Moderator@123456');
    console.log('• Carol (Admin):     admin@skillswap.dev     / Admin@123456');
    console.log('=========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Demo seeding failed:', err);
    process.exit(1);
  }
};

seedDemo();
