import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentAdmin, hashAdminPassword } from "@/lib/admin-auth";
import { getDb } from "@/lib/mongodb";
import { getSiteSettings } from "@/lib/settings";
export async function GET() {
    try {
        const admin = await getCurrentAdmin();
    if (!admin) {
            return NextResponse.json({ error: "এডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 403 });
        }
        const db = await getDb();
        const [activations, submissions, microjobs, microjobSubs, withdrawals, users, leaderboard, settings] = await Promise.all([
            db.collection("activations").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
            db.collection("account_submissions").find({}).sort({ createdAt: -1 }).limit(500).toArray(),
            db.collection("microjobs").find({}).sort({ createdAt: -1 }).toArray(),
            db.collection("microjob_submissions").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
            db.collection("withdrawals").find({}).sort({ createdAt: -1 }).limit(100).toArray(),
            db.collection("user").find({}).sort({ createdAt: -1 }).limit(200).toArray(),
            db.collection("leaderboard_entries").find({}).sort({ rank: 1 }).toArray(),
            getSiteSettings(),
        ]);
        const adminsList = await db.collection("admins").find({}).sort({ createdAt: -1 }).toArray();
    return NextResponse.json({
      admins: adminsList.map((a) => ({
        id: String(a._id),
        name: String(a.name || "Admin"),
        email: String(a.email || ""),
        createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : "",
      })),
      stats: {
                totalUsers: users.length,
                activeUsers: users.filter((u) => Boolean(u.isActive)).length,
                pendingActivations: activations.filter((a) => a.status === "pending").length,
                pendingSubmissions: submissions.filter((s) => s.status === "pending").length,
                pendingWithdrawals: withdrawals.filter((w) => w.status === "pending").length,
            },
            settings,
            activations: activations.map((a) => ({ ...a, id: String(a._id) })),
            submissions: submissions.map((s) => ({
                id: String(s._id),
                userId: String(s.userId),
                userName: String(s.userName || "Unknown"),
                userNumericId: Number(s.userNumericId || 0),
                platform: String(s.platform),
                identifier: String(s.identifier || ""),
                password: String(s.password || ""),
                extraData: String(s.extraData || ""),
        customFields: s.customFields || {},
                rate: Number(s.rate || 0),
                approvedAmount: s.approvedAmount !== undefined ? Number(s.approvedAmount) : Number(s.rate || 0),
                status: String(s.status || "pending"),
                createdAt: s.createdAt,
            })),
            microjobs: microjobs.map((j) => ({ ...j, id: String(j._id) })),
            microjobSubs: microjobSubs.map((m) => ({ ...m, id: String(m._id) })),
            withdrawals: withdrawals.map((w) => ({ ...w, id: String(w._id) })),
            users: users.map((u) => ({
                id: String(u._id),
                name: String(u.name || ""),
                email: String(u.email || ""),
                mobile: String(u.mobile || ""),
                numericId: Number(u.numericId || 0),
                balance: Number(u.balance || 0),
                isActive: Boolean(u.isActive),
                role: String(u.role || "user"),
                referredBy: String(u.referredBy || ""),
            })),
            leaderboard: leaderboard.map((l) => ({ ...l, id: String(l._id) })),
        });
    }
    catch (err) {
        console.error("GET /api/admin error:", err);
        return NextResponse.json({ error: "এডমিন ডাটা লোড করা যায়নি।" }, { status: 500 });
    }
}
export async function POST(req) {
    try {
        const admin = await getCurrentAdmin();
    if (!admin) {
            return NextResponse.json({ error: "এডমিন অ্যাক্সেস প্রয়োজন।" }, { status: 403 });
        }
        const body = await req.json();
        const action = String(body.action || "");

    if (action === "create_admin") {
      const aName = String(body.name || "Admin").trim();
      const aEmail = String(body.email || "").trim().toLowerCase();
      const aPass = String(body.password || "");
      if (!aEmail || !aEmail.includes("@")) {
        return NextResponse.json({ error: "সঠিক ইমেইল দিন।" }, { status: 400 });
      }
      if (aPass.length < 6) {
        return NextResponse.json({ error: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।" }, { status: 400 });
      }
      const exists = await db.collection("admins").findOne({ email: aEmail });
      if (exists) {
        return NextResponse.json({ error: "এই ইমেইল দিয়ে ইতিমধ্যে অ্যাডমিন তৈরি আছে।" }, { status: 409 });
      }
      await db.collection("admins").insertOne({
        name: aName || "Admin",
        email: aEmail,
        passwordHash: hashAdminPassword(aPass),
        createdAt: new Date(),
      });
      return NextResponse.json({ success: true });
    }

    if (action === "delete_admin") {
      const targetId = String(body.id || "");
      if (!ObjectId.isValid(targetId)) {
        return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
      }
      const totalAdmins = await db.collection("admins").countDocuments();
      if (totalAdmins <= 1) {
        return NextResponse.json({ error: "সর্বশেষ অ্যাডমিন অ্যাকাউন্ট ডিলিট করা যাবে না।" }, { status: 400 });
      }
      await db.collection("admins").deleteOne({ _id: new ObjectId(targetId) });
      return NextResponse.json({ success: true });
    }
        const db = await getDb();
        const settings = await getSiteSettings();
        // 1. Approve / Reject Single Social Submission WITH Optional Custom Rate (e.g. ৳10 or ৳5)
        if (action === "review_submission") {
            const id = String(body.id || "");
            const decision = body.decision === "approved" ? "approved" : "rejected";
            const hasCustom = body.customAmount !== undefined && body.customAmount !== "" && !Number.isNaN(Number(body.customAmount));
      const customAmount = hasCustom ? Number(body.customAmount) : undefined;
      if (!ObjectId.isValid(id)) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

      const existing = await db.collection("account_submissions").findOne({ _id: new ObjectId(id), status: "pending" });
      if (!existing) return NextResponse.json({ error: "পেন্ডিং সাবমিশন পাওয়া যায়নি।" }, { status: 404 });

      const livePlatformRate = Number(settings.rates?.[existing.platform] ?? existing.rate ?? 0);
      const finalAmount =
        decision === "approved"
          ? Math.max(0, customAmount !== undefined ? customAmount : livePlatformRate)
          : 0;

      await db.collection("account_submissions").updateOne(
        { _id: new ObjectId(id), status: "pending" },
        { $set: { status: decision, approvedAmount: finalAmount, appliedRate: livePlatformRate, reviewedAt: new Date() } }
      );

      if (decision === "approved" && finalAmount > 0) {
        const uid = String(existing.userId || "");
        const userOr = [];
        if (ObjectId.isValid(uid)) userOr.push({ _id: new ObjectId(uid) });
        if (uid) userOr.push({ id: uid });
        if (existing.userNumericId) userOr.push({ numericId: Number(existing.userNumericId) });

        if (userOr.length > 0) {
          await db.collection("user").updateOne(
            { $or: userOr },
            { $inc: { balance: finalAmount } }
          );
        }
        await db.collection("transactions").insertOne({
          userId: uid,
          type: "credit",
          source: `${existing.platform}_sell`,
          amount: finalAmount,
          note: `${String(existing.platform).toUpperCase()} সেল অনুমোদিত (${existing.identifier}) — ৳${finalAmount}`,
          createdAt: new Date(),
        });
      }
      return NextResponse.json({ success: true });
    }
        // 2. Bulk Approve / Reject All Pending Submissions for a Specific User + Platform
        if (action === "bulk_review_user_submissions") {
            const targetUserId = String(body.userId || "");
            const platform = String(body.platform || "");
            const decision = body.decision === "approved" ? "approved" : "rejected";
            const overrideRate = body.overrideRate !== undefined && body.overrideRate !== "" ? Number(body.overrideRate) : undefined;
            if (!targetUserId || !["facebook", "gmail", "instagram"].includes(platform)) {
                return NextResponse.json({ error: "Invalid bulk target" }, { status: 400 });
            }
            const pendingDocs = await db
                .collection("account_submissions")
                .find({ userId: targetUserId, platform, status: "pending" })
                .toArray();
            if (pendingDocs.length === 0) {
                return NextResponse.json({ error: "কোনো পেন্ডিং সাবমিশন নেই।" }, { status: 400 });
            }
            const livePlatformRate = Number(settings.rates?.[platform] ?? 0);
      let totalCredit = 0;
      for (const doc of pendingDocs) {
        const amt =
          decision === "approved"
            ? Math.max(0, overrideRate !== undefined && !Number.isNaN(overrideRate) ? overrideRate : livePlatformRate)
            : 0;
        await db.collection("account_submissions").updateOne(
          { _id: doc._id, status: "pending" },
          { $set: { status: decision, approvedAmount: amt, appliedRate: livePlatformRate, reviewedAt: new Date() } }
        );
        totalCredit += amt;
      }
            if (decision === "approved" && totalCredit > 0 && ObjectId.isValid(targetUserId)) {
                await db.collection("user").updateOne({ _id: new ObjectId(targetUserId) }, { $inc: { balance: totalCredit } });
                await db.collection("transactions").insertOne({
                    userId: targetUserId,
                    type: "credit",
                    source: `${platform}_sell_bulk`,
                    amount: totalCredit,
                    note: `${pendingDocs.length}টি ${platform.toUpperCase()} সাবমিশন অনুমোদিত — মোট ৳${totalCredit}`,
                    createdAt: new Date(),
                });
            }
            return NextResponse.json({ success: true, count: pendingDocs.length, totalCredit });
        }
        // 3. Approve / Reject Activation
        if (action === "review_activation") {
            const id = String(body.id || "");
            const decision = body.decision === "approved" ? "approved" : "rejected";
            if (!ObjectId.isValid(id))
                return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
            const act = await db.collection("activations").findOneAndUpdate({ _id: new ObjectId(id), status: "pending" }, { $set: { status: decision, adminNote: String(body.adminNote || "").trim(), reviewedAt: new Date() } }, { returnDocument: "after" });
            if (!act)
                return NextResponse.json({ error: "পেন্ডিং রিকোয়েস্ট পাওয়া যায়নি।" }, { status: 404 });
            if (decision === "approved") {
                const targetFilter = ObjectId.isValid(String(act.userId))
                    ? { _id: new ObjectId(String(act.userId)) }
                    : { numericId: Number(act.userNumericId) };
                const targetUser = await db.collection("user").findOneAndUpdate(targetFilter, { $set: { isActive: true } }, { returnDocument: "after" });
                if (targetUser?.referredBy) {
                    const refUser = await db.collection("user").findOne({
                        $or: [{ referralCode: String(targetUser.referredBy) }, { numericId: Number(targetUser.referredBy) || -1 }],
                    });
                    if (refUser) {
                        await db.collection("user").updateOne({ _id: refUser._id }, { $inc: { balance: (settings.referralEnabled === false || refUser?.referralBlocked ? 0 : (refUser?.customReferralBonus != null ? Number(refUser.customReferralBonus) : Number(settings.referralBonus ?? 20))) } });
                        await db.collection("transactions").insertOne({
                            userId: String(refUser._id),
                            type: "credit",
                            source: "referral_bonus",
                            amount: settings.referralBonus,
                            note: `রেফারেল বোনাস (${targetUser.name} #${targetUser.numericId})`,
                            createdAt: new Date(),
                        });
                    }
                }
            }
            return NextResponse.json({ success: true });
        }
        // 4. Approve / Reject Microjob Submission
        if (action === "review_microjob") {
            const id = String(body.id || "");
            const decision = body.decision === "approved" ? "approved" : "rejected";
            if (!ObjectId.isValid(id))
                return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
            const sub = await db.collection("microjob_submissions").findOneAndUpdate({ _id: new ObjectId(id), status: "pending" }, { $set: { status: decision, reviewedAt: new Date() } }, { returnDocument: "after" });
            if (!sub)
                return NextResponse.json({ error: "পেন্ডিং মাইক্রোজব পাওয়া যায়নি।" }, { status: 404 });
            if (decision === "approved" && ObjectId.isValid(String(sub.userId))) {
                await db.collection("user").updateOne({ _id: new ObjectId(String(sub.userId)) }, { $inc: { balance: Number(sub.reward) } });
                await db.collection("transactions").insertOne({
                    userId: String(sub.userId),
                    type: "credit",
                    source: "microjob",
                    amount: Number(sub.reward),
                    note: `মাইক্রোজব অনুমোদিত (${sub.jobTitle})`,
                    createdAt: new Date(),
                });
            }
            return NextResponse.json({ success: true });
        }
        // 5. Approve / Reject Withdrawal (Auto-refund full deducted amount on reject)
        if (action === "review_withdrawal") {
            const id = String(body.id || "");
            const decision = body.decision === "approved" ? "approved" : "rejected";
            if (!ObjectId.isValid(id))
                return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
            const wd = await db.collection("withdrawals").findOneAndUpdate({ _id: new ObjectId(id), status: "pending" }, { $set: { status: decision, reviewedAt: new Date() } }, { returnDocument: "after" });
            if (!wd)
                return NextResponse.json({ error: "পেন্ডিং উইথড্র পাওয়া যায়নি।" }, { status: 404 });
            if (decision === "rejected" && ObjectId.isValid(String(wd.userId))) {
                const refundAmt = Number(wd.amount || 0);
                await db.collection("user").updateOne({ _id: new ObjectId(String(wd.userId)) }, { $inc: { balance: refundAmt } });
                await db.collection("transactions").insertOne({
                    userId: String(wd.userId),
                    type: "credit",
                    source: "withdrawal_refund",
                    amount: refundAmt,
                    note: `উইথড্র বাতিল — ব্যালেন্স রিফান্ড (${wd.method})`,
                    createdAt: new Date(),
                });
            }
            return NextResponse.json({ success: true });
        }
        // 6. User Management (Toggle Active / Adjust Balance / Toggle Role)
        if (action === "update_user") {
            const id = String(body.id || "");
            if (!ObjectId.isValid(id))
                return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
            const updates = {};
            if (typeof body.isActive === "boolean")
                updates.isActive = body.isActive;
            if (body.role === "admin" || body.role === "user")
                updates.role = body.role;
            if (Object.keys(updates).length > 0) {
                await db.collection("user").updateOne({ _id: new ObjectId(id) }, { $set: updates });
            }
            if (body.balanceDelta !== undefined && Number(body.balanceDelta) !== 0) {
                const delta = Number(body.balanceDelta);
                await db.collection("user").updateOne({ _id: new ObjectId(id) }, { $inc: { balance: delta } });
                await db.collection("transactions").insertOne({
                    userId: id,
                    type: delta > 0 ? "credit" : "debit",
                    source: "admin_adjustment",
                    amount: Math.abs(delta),
                    note: String(body.note || (delta > 0 ? "এডমিন ব্যালেন্স যুক্ত করেছেন" : "এডমিন ব্যালেন্স কেটে নিয়েছেন")),
                    createdAt: new Date(),
                });
            }
            return NextResponse.json({ success: true });
        }
        // 7. Create / Delete Microjob
        if (action === "create_microjob") {
            const title = String(body.title || "").trim();
            if (!title)
                return NextResponse.json({ error: "কাজের শিরোনাম দিন।" }, { status: 400 });
            await db.collection("microjobs").insertOne({
                title,
                description: String(body.description || "").trim(),
                reward: Number(body.reward || 1),
                targetUrl: String(body.targetUrl || "").trim(),
                category: String(body.category || "Task"),
                isAvailable: true,
                createdAt: new Date(),
            });
            return NextResponse.json({ success: true });
        }
        if (action === "delete_microjob") {
            const id = String(body.id || "");
            if (ObjectId.isValid(id)) {
                await db.collection("microjobs").deleteOne({ _id: new ObjectId(id) });
            }
            return NextResponse.json({ success: true });
        }
        // 8. Full Site Settings Update (Rates, Withdrawals, Links, Notices, Fees)
        if (action === "update_settings") {
            const s = body.settings || {};
            const parsedPresets = Array.isArray(s.withdrawalSettings?.presets)
                ? s.withdrawalSettings.presets.map((n) => Number(n)).filter((n) => n > 0)
                : settings.withdrawalSettings.presets;
            await db.collection("site_settings").updateOne({ _id: "global" }, {
                $set: {
                    noticeText: String(s.noticeText ?? settings.noticeText),
                    bkashNumber: String(s.bkashNumber ?? settings.bkashNumber),
                    projectPassword: String(s.projectPassword ?? settings.projectPassword),
            facebookShowVideo: s.facebookShowVideo !== undefined ? Boolean(s.facebookShowVideo) : Boolean(settings.facebookShowVideo),
            facebookCustomFields: Array.isArray(s.facebookCustomFields)
              ? s.facebookCustomFields.map((x) => String(x || "").trim()).filter(Boolean)
              : (settings.facebookCustomFields || []),
                    activationFee: Number(s.activationFee ?? settings.activationFee),
                    referralBonus: Number(s.referralBonus ?? settings.referralBonus),
                    targetBonusGoal: Number(s.targetBonusGoal ?? settings.targetBonusGoal),
                    targetBonusAmount: Number(s.targetBonusAmount ?? settings.targetBonusAmount),
                    rates: {
                        facebook: Number(s.rates?.facebook ?? settings.rates.facebook),
                        gmail: Number(s.rates?.gmail ?? settings.rates.gmail),
                        instagram: Number(s.rates?.instagram ?? settings.rates.instagram),
                    },
            platformConfigs: {
              facebook: {
                password: String(s.platformConfigs?.facebook?.password ?? settings.platformConfigs.facebook.password),
                notice: String(s.platformConfigs?.facebook?.notice ?? settings.platformConfigs.facebook.notice),
                showVideo: s.platformConfigs?.facebook?.showVideo !== undefined ? Boolean(s.platformConfigs.facebook.showVideo) : settings.platformConfigs.facebook.showVideo,
                customFields: Array.isArray(s.platformConfigs?.facebook?.customFields)
                  ? s.platformConfigs.facebook.customFields.map((x) => String(x || "").trim()).filter(Boolean)
                  : settings.platformConfigs.facebook.customFields,
              },
              gmail: {
                password: String(s.platformConfigs?.gmail?.password ?? settings.platformConfigs.gmail.password),
                notice: String(s.platformConfigs?.gmail?.notice ?? settings.platformConfigs.gmail.notice),
                showVideo: s.platformConfigs?.gmail?.showVideo !== undefined ? Boolean(s.platformConfigs.gmail.showVideo) : settings.platformConfigs.gmail.showVideo,
                customFields: Array.isArray(s.platformConfigs?.gmail?.customFields)
                  ? s.platformConfigs.gmail.customFields.map((x) => String(x || "").trim()).filter(Boolean)
                  : settings.platformConfigs.gmail.customFields,
              },
              instagram: {
                password: String(s.platformConfigs?.instagram?.password ?? settings.platformConfigs.instagram.password),
                notice: String(s.platformConfigs?.instagram?.notice ?? settings.platformConfigs.instagram.notice),
                showVideo: s.platformConfigs?.instagram?.showVideo !== undefined ? Boolean(s.platformConfigs.instagram.showVideo) : settings.platformConfigs.instagram.showVideo,
                customFields: Array.isArray(s.platformConfigs?.instagram?.customFields)
                  ? s.platformConfigs.instagram.customFields.map((x) => String(x || "").trim()).filter(Boolean)
                  : settings.platformConfigs.instagram.customFields,
              },
            },
                    withdrawalSettings: {
                        enabled: Boolean(s.withdrawalSettings?.enabled ?? settings.withdrawalSettings.enabled),
                        presets: parsedPresets.length > 0 ? parsedPresets : [110, 200, 300, 500, 20000],
                        charge: Number(s.withdrawalSettings?.charge ?? settings.withdrawalSettings.charge),
                        noticeText: String(s.withdrawalSettings?.noticeText ?? settings.withdrawalSettings.noticeText),
                    },
                    welcomePopup: {
              enabled: s.welcomePopup?.enabled !== undefined ? Boolean(s.welcomePopup.enabled) : settings.welcomePopup.enabled,
              title: String(s.welcomePopup?.title ?? settings.welcomePopup.title),
              description: String(s.welcomePopup?.description ?? settings.welcomePopup.description),
              telegramBtnText: String(s.welcomePopup?.telegramBtnText ?? settings.welcomePopup.telegramBtnText),
              warningText: String(s.welcomePopup?.warningText ?? settings.welcomePopup.warningText),
              helplineBtnText: String(s.welcomePopup?.helplineBtnText ?? settings.welcomePopup.helplineBtnText),
              adminBtnText: String(s.welcomePopup?.adminBtnText ?? settings.welcomePopup.adminBtnText),
              helplineNumber: String(s.welcomePopup?.helplineNumber ?? settings.welcomePopup.helplineNumber),
              adminNumber: String(s.welcomePopup?.adminNumber ?? settings.welcomePopup.adminNumber),
            },
            supportLinks: {
                        facebook: String(s.supportLinks?.facebook ?? settings.supportLinks.facebook),
                        telegram: String(s.supportLinks?.telegram ?? settings.supportLinks.telegram),
                        admin: String(s.supportLinks?.admin ?? settings.supportLinks.admin),
                        youtube: String(s.supportLinks?.youtube ?? settings.supportLinks.youtube),
                        helpline: String(s.supportLinks?.helpline ?? settings.supportLinks.helpline),
              whatsapp: String(s.supportLinks?.whatsapp ?? settings.supportLinks?.whatsapp ?? ""),
                    },
                    guideLinks: {
                        facebook: String(s.guideLinks?.facebook ?? settings.guideLinks.facebook),
                        gmail: String(s.guideLinks?.gmail ?? settings.guideLinks.gmail),
                        instagram: String(s.guideLinks?.instagram ?? settings.guideLinks.instagram),
                        activation: String(s.guideLinks?.activation ?? settings.guideLinks.activation),
                    },
                    supportPage: {
              hoursText: String(s.supportPage?.hoursText ?? settings.supportPage?.hoursText ?? ""),
            },
            tutorials: Array.isArray(s.tutorials)
              ? s.tutorials
                  .map((t) => ({
                    title: String(t?.title || "").trim(),
                    url: String(t?.url || "").trim(),
                  }))
                  .filter((t) => t.title && t.url)
              : (settings.tutorials || []),
            updatedAt: new Date(),
                },
            }, { upsert: true });
            return NextResponse.json({ success: true });
        }
        return NextResponse.json({ error: "অজানা অ্যাকশন।" }, { status: 400 });
    }
    catch (err) {
        console.error("POST /api/admin error:", err);
        return NextResponse.json({ error: "এডমিন অ্যাকশন ব্যর্থ হয়েছে।" }, { status: 500 });
    }
}
