module.exports = {
  async up(db) {
    await db.collection('reviews').updateMany(
      { isHidden: { $exists: false } },
      { $set: { isHidden: false } }
    );

    await db.collection('users').updateMany(
      { avatarPublicId: { $exists: false } },
      { $set: { avatarPublicId: '' } }
    );
  },

  async down(db) {
    await db.collection('reviews').updateMany({}, { $unset: { isHidden: '' } });
    await db.collection('users').updateMany({}, { $unset: { avatarPublicId: '' } });
  },
};
