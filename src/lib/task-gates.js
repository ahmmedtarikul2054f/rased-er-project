export async function getTypingUnlockStatus(db, user) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const userIds = [String(user.id)];
  if (user._id) userIds.push(String(user._id));

  const query = {
    $and: [
      {
        $or: [
          { userId: { $in: userIds } },
          ...(user.numericId ? [{ userNumericId: Number(user.numericId) }] : []),
        ],
      },
      { platform: { $in: ["facebook", "gmail", "instagram"] } },
      { createdAt: { $gte: since } },
    ],
  };

  let count = await db.collection("account_submissions").countDocuments(query);
  if (count === 0) {
    const cols = await db.listCollections({ name: "submissions" }).toArray();
    if (cols.length > 0) {
      count = await db.collection("submissions").countDocuments(query);
    }
  }

  return { required: 20, current: count, unlocked: count >= 20 };
}

export async function getMathUnlockStatus(db, user) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const codes = [];
  if (user.referralCode) codes.push(String(user.referralCode));
  if (user.numericId) {
    codes.push(String(user.numericId));
    codes.push(Number(user.numericId));
  }

  const count = codes.length
    ? await db.collection("user").countDocuments({
        referredBy: { $in: codes },
        createdAt: { $gte: since },
      })
    : 0;

  return { required: 5, current: count, unlocked: count >= 5 };
}