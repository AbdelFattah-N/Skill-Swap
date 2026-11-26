/**
 * Matching Algorithm Utility
 *
 * Evaluates compatibility between currentUser and candidateUser based on:
 * 1. Mutual skill match (up to 60 pts)
 * 2. Skill level compatibility (up to 25 pts)
 * 3. Availability overlap (up to 15 pts)
 *
 * Level matrix (teacher vs learner):
 * beginner teacher can teach: beginner learner
 * intermediate teacher can teach: beginner, intermediate learner
 * advanced teacher can teach: beginner, intermediate, advanced learner
 */

const levelRanks = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

const checkLevelCompatible = (teacherLevel, learnerWantedLevel) => {
  const tRank = levelRanks[teacherLevel] || 1;
  const lRank = levelRanks[learnerWantedLevel] || 1;

  if (tRank >= lRank) {
    return { compatible: true, quality: 'full' };
  } else if (tRank === lRank - 1) {
    return { compatible: true, quality: 'partial' };
  }
  return { compatible: false, quality: 'none' };
};

const calculateMatchScore = (currentUser, candidateUser) => {
  const myOffered = currentUser.skillsOffered || [];
  const myWanted = currentUser.skillsWanted || [];
  const theirOffered = candidateUser.skillsOffered || [];
  const theirWanted = candidateUser.skillsWanted || [];

  const sharedOffered = []; // Skills I can teach that candidate wants
  const sharedWanted = []; // Skills candidate can teach that I want
  const matchReasons = [];

  let skillPoints = 0;
  let levelPoints = 0;

  // 1. Check what I can teach them: (myOffered vs theirWanted)
  for (const myOffer of myOffered) {
    if (!myOffer.skill) continue;
    const mySkillId = (myOffer.skill._id || myOffer.skill).toString();
    const mySkillName = myOffer.skill.name || 'Skill';

    for (const theirWant of theirWanted) {
      if (!theirWant.skill) continue;
      const theirSkillId = (theirWant.skill._id || theirWant.skill).toString();

      if (mySkillId === theirSkillId) {
        const lvlCheck = checkLevelCompatible(myOffer.level, theirWant.level);
        if (lvlCheck.compatible) {
          sharedOffered.push({
            skill: {
              _id: myOffer.skill._id || myOffer.skill,
              name: mySkillName,
              category: myOffer.skill.category || '',
            },
            yourLevel: myOffer.level,
            theirWantedLevel: theirWant.level,
          });

          skillPoints += 30;
          levelPoints += lvlCheck.quality === 'full' ? 12.5 : 6;

          matchReasons.push(
            `You can teach ${mySkillName} (${myOffer.level}) — ${candidateUser.name} wants ${mySkillName} (${theirWant.level})`
          );
        }
      }
    }
  }

  // 2. Check what they can teach me: (theirOffered vs myWanted)
  for (const theirOffer of theirOffered) {
    if (!theirOffer.skill) continue;
    const theirSkillId = (theirOffer.skill._id || theirOffer.skill).toString();
    const theirSkillName = theirOffer.skill.name || 'Skill';

    for (const myWant of myWanted) {
      if (!myWant.skill) continue;
      const mySkillId = (myWant.skill._id || myWant.skill).toString();

      if (theirSkillId === mySkillId) {
        const lvlCheck = checkLevelCompatible(theirOffer.level, myWant.level);
        if (lvlCheck.compatible) {
          sharedWanted.push({
            skill: {
              _id: theirOffer.skill._id || theirOffer.skill,
              name: theirSkillName,
              category: theirOffer.skill.category || '',
            },
            theirLevel: theirOffer.level,
            yourWantedLevel: myWant.level,
          });

          skillPoints += 30;
          levelPoints += lvlCheck.quality === 'full' ? 12.5 : 6;

          matchReasons.push(
            `${candidateUser.name} can teach ${theirSkillName} (${theirOffer.level}) — you want ${theirSkillName} (${myWant.level})`
          );
        }
      }
    }
  }

  // To be considered a mutual match, both directions should ideally overlap
  // If only one direction overlaps, we still allow a partial match if desirable,
  // but mutual matches get primary score boost.
  const hasMutualInterest = sharedOffered.length > 0 && sharedWanted.length > 0;
  if (!hasMutualInterest) {
    return null; // Exclude non-mutual matches as defined in the platform rules
  }

  // 3. Availability overlap (up to 15 pts)
  let availabilityPoints = 0;
  const myAvail = new Set(currentUser.availability || []);
  const theirAvail = candidateUser.availability || [];
  const overlapSlots = theirAvail.filter((slot) => myAvail.has(slot));

  if (overlapSlots.length >= 3) {
    availabilityPoints = 15;
  } else if (overlapSlots.length === 2) {
    availabilityPoints = 10;
  } else if (overlapSlots.length === 1) {
    availabilityPoints = 5;
  }

  if (overlapSlots.length > 0) {
    const formattedSlots = overlapSlots.map((s) => s.replace('-', ' ')).join(', ');
    matchReasons.push(`Availability overlap: ${formattedSlots}`);
  }

  // Cap at 100 max
  const totalScore = Math.min(
    100,
    Math.round(skillPoints + levelPoints + availabilityPoints)
  );

  return {
    compatibilityScore: totalScore,
    matchReasons,
    sharedOffered,
    sharedWanted,
  };
};

module.exports = {
  calculateMatchScore,
};
