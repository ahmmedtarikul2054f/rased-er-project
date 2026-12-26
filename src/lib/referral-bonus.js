import { ObjectId } from "mongodb";

/**
 * Credits referral bonus to the referrer when a referred user becomes active.
 * Safe against double-payout using atomic referralBonusPaid flag.
 */
export async function creditReferralBonusIfEligible(db, targetUser, settings = {}) {
  try {
    if (!targetUser || !targetUser._id) return { credited: false, reason: "no_target" };
    if (targetUser.referralBonusPaid) return { credited: false, reason: "already_paid" };

    const rawRef = String(targetUser.referredBy || "")
      .trim()
      .replace(/^#/, "")
      .trim();
    if (!rawRef) return { credited: false, reason: "no_referrer" };

    if (settings.referralEnabled === false) {
      return { credited: false, reason: "referral_disabled" };
    }

    const numRef = Number(rawRef);
    const orFilters = [
      { referralCode: rawRef },
      { referralCode: "#" + rawRef },
      { numericId: rawRef },
    ];
    if (!Number.isNaN(numRef) && numRef > 0) {
      orFilters.push({ numericId: numRef });
      orFilters.push({ referralCode: numRef });
    }
    if (ObjectId.isValid(rawRef)) {
      orFilters.push({ _id: new ObjectId(rawRef) });
    }

    const refUser = await db.collection("user").findOne({ $or: orFilters });
    if (!refUser) return { credited: false, reason: "referrer_not_found" };
    if (String(refUser._id) === String(targetUser._id)) {
      return { credited: false, reason: "self_referral" };
    }
    if (refUser.referralBlocked) {
      return { credited: false, reason: "referrer_blocked" };
    }

    const bonus =
      refUser.customReferralBonus !== null && refUser.customReferralBonus !== undefined
        ? Math.max(0, Number(refUser.customReferralBonus))
        : Math.max(0, Number(settings.referralBonus ?? 20));

    if (bonus <= 0) return { credited: false, reason: "zero_bonus" };

    // Atomic lock on targetUser so bonus can NEVER be credited twice
    const locked = await db.collection("user").findOneAndUpdate(
      { _id: targetUser._id, referralBonusPaid: { $ne: true } },
      {
        $set: {
          referralBonusPaid: true,
          referralBonusAmount: bonus,
          referralBonusPaidAt: new Date(),
          referralBonusCreditedTo: String(refUser._id),
        },
      },
      { returnDocument: "after" }
    );
    if (!locked) return { credited: false, reason: "already_locked" };

    // Credit referrer's balance
    await db.collection("user").updateOne(
      { _id: refUser._id },
      { $inc: { balance: bonus, referralEarnings: bonus } }
    );

    await db.collection("transactions").insertOne({
      userId: String(refUser._id),
      type: "credit",
      source: "referral_bonus",
      amount: bonus,
      note: `রেফার বোনাস (${targetUser.name || "Member"} #${targetUser.numericId || ""})`,
      createdAt: new Date(),
    });

    return { credited: true, bonus, referrerId: String(refUser._id) };
  } catch (err) {
    console.error("creditReferralBonusIfEligible error:", err);
    return { credited: false, reason: "error" };
  }
}
