module.exports = {
  async up(db) {
    const distinctCategories = await db.collection('skills').distinct('category');
    const cleanCategories = distinctCategories
      .map((c) => (typeof c === 'string' ? c.trim() : ''))
      .filter(Boolean);

    const now = new Date();
    for (const name of cleanCategories) {
      const existing = await db.collection('categories').findOne({
        name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      });

      if (!existing) {
        await db.collection('categories').insertOne({
          name,
          description: '',
          createdAt: now,
          updatedAt: now,
        });
      }
    }
  },

  async down(db) {
    // Non-destructive down migration: keep categories referenced by existing skills
    const distinctCategories = await db.collection('skills').distinct('category');
    await db.collection('categories').deleteMany({
      name: { $nin: distinctCategories },
    });
  },
};
