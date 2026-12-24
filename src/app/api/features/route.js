import { getTypingUnlockStatus, getMathUnlockStatus } from "@/lib/task-gates";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

const DEFAULT_FEATURE_CFG = {
  jobPost: { serviceChargePercent: 10, minReward: 1, minQuantity: 5, paymentNumber: "01772609467" },
  leaderboard: {
    title: "সাপ্তাহিক রেফার লিডারবোর্ড",
    notice: "১ মাসের মধ্যে সর্বোচ্চ রেফার করে জিতে নিন আকর্ষণীয় মাসিক স্যালারি ও বোনাস! ১ম: ৳৫,০০০ | ২য়: ৳৩,০০০ | ৩য়: ৳১,৫০০।",
    manualRanks: [],
  },
  targetBonus: { enabled: true, goal: 20, bonus: 200, durationDays: 15 },
  mathQuiz: {
    enabled: true,
    reqPlatform: "gmail",
    reqCount: 10,
    rewardPerTask: 5,
    questions: [
      { id: "m1", question: "25 + 37 = ?", answer: "62", reward: 5 },
      { id: "m2", question: "14 × 6 = ?", answer: "84", reward: 5 },
    ],
  },
  quizJob: {
    enabled: true,
    cycleDays: 10,
    dailyLimit: 5,
    rewardPerQuiz: 0.2,
    questions: [
      {
        id: "q1",
        category: "আল-কুরআন ও তাফসীর",
        question: "নিসাব পরিমাণ সম্পদের মালিকের উপর বছরান্তে কত শতাংশ হারে যাকাত প্রদান করা ফরজ?",
        options: { A: "১০%", B: "৫%", C: "৮%", D: "২.৫% (শতকরা আড়াই টাকা)" },
        correct: "D",
      },
    ],
  },
  typingJob: {
    enabled: true,
    cycleDays: 10,
    dailyLimit: 5,
    rewardPerTask: 0.2,
  },
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function getAuthUser(db) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;
  const uid = session.user.id;
  const orFilter = [{ id: uid }, { _id: uid }];
  if (ObjectId.isValid(uid)) orFilter.push({ _id: new ObjectId(uid) });
  const userDoc = await db.collection("user").findOne({ $or: orFilter });
  if (!userDoc) return null;
  const isActivated = Boolean(
    userDoc.isActivated || userDoc.isActive || userDoc.accountStatus === "active"
  );
  return { sessionUser: session.user, userDoc, uid: String(userDoc._id), rawUid: uid, isActivated };
}

async function getFeatureConfig(db) {
  const doc = await db.collection("settings").findOne({ _id: "global" });
  const fc = doc?.featureConfigs || {};
  return {
    jobPost: { ...DEFAULT_FEATURE_CFG.jobPost, ...(fc.jobPost || {}), paymentNumber: fc.jobPost?.paymentNumber || doc?.activationBkash || DEFAULT_FEATURE_CFG.jobPost.paymentNumber },
    leaderboard: { ...DEFAULT_FEATURE_CFG.leaderboard, ...(fc.leaderboard || {}) },
    targetBonus: { ...DEFAULT_FEATURE_CFG.targetBonus, ...(fc.targetBonus || {}) },
    mathQuiz: { ...DEFAULT_FEATURE_CFG.mathQuiz, ...(fc.mathQuiz || {}) },
    quizJob: { ...DEFAULT_FEATURE_CFG.quizJob, ...(fc.quizJob || {}) },
    typingJob: { ...DEFAULT_FEATURE_CFG.typingJob, ...(fc.typingJob || {}) },
  };
}

function userIdMatches(u) {
  const arr = [u.uid, u.rawUid];
  if (ObjectId.isValid(u.uid)) arr.push(new ObjectId(u.uid));
  if (ObjectId.isValid(u.rawUid)) arr.push(new ObjectId(u.rawUid));
  return { $in: arr };
}

export async function GET(req) {
  try {
    const db = await getDb();
    const u = await getAuthUser(db);
    if (!u) return NextResponse.json({ error: "লগইন করুন" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "";
    const cfg = await getFeatureConfig(db);

    const gatedTypes = new Set(["target_bonus", "gift_code", "math_quiz", "quiz_job", "typing_job"]);
    if (gatedTypes.has(type) && !u.isActivated) {
      return NextResponse.json({ locked: true, isActivated: false, balance: Number(u.userDoc.balance || 0) });
    }

    if (type === "job_post") {
      const myJobs = await db
        .collection("micro_jobs")
        .find({ posterId: userIdMatches(u) })
        .sort({ createdAt: -1 })
        .toArray();
      return NextResponse.json({
        config: cfg.jobPost,
        myJobs: myJobs.map((j) => ({ ...j, _id: String(j._id) })),
        balance: Number(u.userDoc.balance || 0),
      });
    }

    if (type === "micro_jobs") {
      const jobs = await db
        .collection("micro_jobs")
        .find({ status: "active" })
        .sort({ createdAt: -1 })
        .toArray();
      const myProofs = await db
        .collection("micro_job_proofs")
        .find({ userId: userIdMatches(u) })
        .sort({ createdAt: -1 })
        .toArray();
      const submittedJobIds = new Set(myProofs.map((p) => String(p.jobId)));
      return NextResponse.json({
        jobs: jobs
          .filter((j) => Number(j.completedCount || 0) < Number(j.quantity || 0))
          .map((j) => ({
            ...j,
            _id: String(j._id),
            alreadySubmitted: submittedJobIds.has(String(j._id)),
          })),
        myProofs: myProofs.map((p) => ({ ...p, _id: String(p._id) })),
      });
    }

    if (type === "leaderboard") {
      const manual = Array.isArray(cfg.leaderboard.manualRanks) ? cfg.leaderboard.manualRanks : [];
      let leaders = [];
      if (manual.length > 0) {
        leaders = manual.map((m, idx) => ({
          rank: idx + 1,
          name: m.name || "ইউজার",
          referrals: Number(m.referrals || 0),
          prize: m.prize || "",
        }));
      } else {
        const users = await db.collection("user").find({}).toArray();
        const counts = {};
        for (const usr of users) {
          const refBy = usr.referredBy || usr.referrerId;
          if (refBy) {
            const k = String(refBy);
            counts[k] = (counts[k] || 0) + 1;
          }
        }
        leaders = users
          .map((usr) => {
            const refCount =
              (counts[String(usr._id)] || 0) +
              (usr.referralCode ? counts[String(usr.referralCode)] || 0 : 0) +
              (usr.numericId ? counts[String(usr.numericId)] || 0 : 0);
            return {
              name: usr.name || "ইউজার",
              numericId: usr.numericId || "",
              referrals: refCount,
            };
          })
          .filter((x) => x.referrals > 0)
          .sort((a, b) => b.referrals - a.referrals)
          .slice(0, 20)
          .map((x, idx) => ({ ...x, rank: idx + 1 }));
      }
      return NextResponse.json({
        config: cfg.leaderboard,
        leaders,
      });
    }

    if (type === "target_bonus") {
      const refCode = u.userDoc.referralCode || "";
      const numId = u.userDoc.numericId ? String(u.userDoc.numericId) : "";
      const refMatchers = [u.uid, u.rawUid, refCode, numId].filter(Boolean);
      const verifiedReferrals = await db.collection("user").countDocuments({
        $and: [
          { $or: [{ referredBy: { $in: refMatchers } }, { referrerId: { $in: refMatchers } }] },
          { $or: [{ isActivated: true }, { isActive: true }, { accountStatus: "active" }] },
        ],
      });
      const existingClaim = await db.collection("target_bonus_claims").findOne({
        userId: userIdMatches(u),
        goal: cfg.targetBonus.goal,
      });
      const createdAt = u.userDoc.activatedAt || u.userDoc.createdAt || new Date();
      const endMs =
        new Date(createdAt).getTime() + Number(cfg.targetBonus.durationDays || 15) * 86400 * 1000;

      return NextResponse.json({
        locked: false,
        config: cfg.targetBonus,
        verifiedReferrals,
        claimed: Boolean(existingClaim),
        endTime: endMs,
      });
    }

    if (type === "gift_code") {
      const history = await db
        .collection("gift_redemptions")
        .find({ userId: userIdMatches(u) })
        .sort({ createdAt: -1 })
        .toArray();
      return NextResponse.json({
        locked: false,
        history: history.map((h) => ({ ...h, _id: String(h._id) })),
      });
    }

    if (type === "math_quiz") {
      const reqPlat = String(cfg.mathQuiz.reqPlatform || "gmail").toLowerCase();
      const reqCount = Number(cfg.mathQuiz.reqCount || 0);
      let approvedCount = 0;
      if (reqCount > 0 && reqPlat !== "none") {
        approvedCount = await db.collection("submissions").countDocuments({
          userId: userIdMatches(u),
          platform: new RegExp("^" + reqPlat + "$", "i"),
          status: { $in: ["approved", "Approved"] },
        });
      }
      const solved = await db
        .collection("math_completions")
        .find({ userId: userIdMatches(u) })
        .sort({ createdAt: -1 })
        .toArray();
      const usedForMath = solved.length * reqCount;
      const unusedApproved = Math.max(0, approvedCount - usedForMath);
      const unlocked = reqCount <= 0 || reqPlat === "none" || unusedApproved >= reqCount;
      const solvedIds = new Set(solved.map((s) => String(s.questionId)));
      const availableQuestions = (cfg.mathQuiz.questions || [])
        .filter((q) => !solvedIds.has(String(q.id)))
        .map((q) => ({ id: q.id, question: q.question, reward: Number(q.reward || cfg.mathQuiz.rewardPerTask) }));

      return NextResponse.json({
        locked: false,
        config: {
          enabled: cfg.mathQuiz.enabled,
          reqPlatform: reqPlat,
          reqCount,
          rewardPerTask: cfg.mathQuiz.rewardPerTask,
        },
        unusedApproved,
        unlocked,
        nextQuestion: availableQuestions[0] || null,
        history: solved.slice(0, 20).map((s) => ({ ...s, _id: String(s._id) })),
      });
    }

    if (type === "quiz_job") {
      const today = todayKey();
      const history = await db
        .collection("quiz_completions")
        .find({ userId: userIdMatches(u) })
        .sort({ createdAt: -1 })
        .toArray();
      const todayItems = history.filter((h) => h.dayKey === today);
      const todayEarned = todayItems.reduce((sum, x) => sum + Number(x.reward || 0), 0);
      const answeredIds = new Set(todayItems.map((h) => String(h.questionId)));
      const allQs = cfg.quizJob.questions || [];
      const nextQ = allQs.find((q) => !answeredIds.has(String(q.id))) || allQs[todayItems.length % Math.max(1, allQs.length)] || null;

      const firstDate = history.length > 0 ? history[history.length - 1].createdAt : new Date();
      const daysPassed = Math.floor((Date.now() - new Date(firstDate).getTime()) / (86400 * 1000));
      const cycleDays = Number(cfg.quizJob.cycleDays || 10);
      const daysLeft = Math.max(1, cycleDays - (daysPassed % cycleDays));

      return NextResponse.json({
        locked: false,
        config: {
          enabled: cfg.quizJob.enabled,
          cycleDays,
          dailyLimit: Number(cfg.quizJob.dailyLimit || 5),
          rewardPerQuiz: Number(cfg.quizJob.rewardPerQuiz || 0.2),
        },
        todayCount: todayItems.length,
        todayEarned,
        daysLeft,
        question: nextQ
          ? { id: nextQ.id, category: nextQ.category, question: nextQ.question, options: nextQ.options }
          : null,
        history: history.slice(0, 30).map((h) => ({ ...h, _id: String(h._id) })),
      });
    }

    if (type === "typing_job") {
      const today = todayKey();
      const history = await db
        .collection("typing_completions")
        .find({ userId: userIdMatches(u) })
        .sort({ createdAt: -1 })
        .toArray();
      const todayItems = history.filter((h) => h.dayKey === today);
      const todayEarned = todayItems.reduce((sum, x) => sum + Number(x.reward || 0), 0);
      const firstDate = history.length > 0 ? history[history.length - 1].createdAt : new Date();
      const daysPassed = Math.floor((Date.now() - new Date(firstDate).getTime()) / (86400 * 1000));
      const cycleDays = Number(cfg.typingJob.cycleDays || 10);
      const daysLeft = Math.max(1, cycleDays - (daysPassed % cycleDays));

      const a = Math.floor(Math.random() * 85) + 12;
      const b = Math.floor(Math.random() * 85) + 12;

      return NextResponse.json({
        locked: false,
        config: {
          enabled: cfg.typingJob.enabled,
          cycleDays,
          dailyLimit: Number(cfg.typingJob.dailyLimit || 5),
          rewardPerTask: Number(cfg.typingJob.rewardPerTask || 0.2),
        },
        todayCount: todayItems.length,
        todayEarned,
        daysLeft,
        challenge: { a, b },
        history: history.slice(0, 30).map((h) => ({ ...h, _id: String(h._id) })),
      });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (err) {
    console.error("features GET error:", err);
    return NextResponse.json({ error: "সার্ভার সমস্যা হয়েছে।" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const db = await getDb();
    const u = await getAuthUser(db);
    if (!u) return NextResponse.json({ error: "লগইন করুন" }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const { action } = body;
    const cfg = await getFeatureConfig(db);

    const gatedActions = new Set([
      "claim_target_bonus",
      "redeem_gift_code",
      "submit_math",
      "submit_quiz",
      "submit_typing",
    ]);
    if (gatedActions.has(action) && !u.isActivated) {
      return NextResponse.json(
        { error: "এই ফিচারটি ব্যবহার করতে আগে অ্যাকাউন্ট অ্যাক্টিভেট করুন।" },
        { status: 403 }
      );
    }

    // 1. Create Job Post (goes to Admin approval after payment info)
    if (action === "create_job_post") {
      const { title, jobLink, videoLink, quantity, rewardPerTask, description, image, paymentMethod, senderNumber, trxId } = body;
      const qty = Number(quantity || 0);
      const rwd = Number(rewardPerTask || 0);
      if (!title?.trim() || !jobLink?.trim() || qty < 1 || rwd <= 0 || !senderNumber?.trim() || !trxId?.trim()) {
        return NextResponse.json({ error: "সব প্রয়োজনীয় তথ্য ও পেমেন্ট TrxID দিন।" }, { status: 400 });
      }
      const baseCost = qty * rwd;
      const chargePercent = Number(cfg.jobPost.serviceChargePercent || 10);
      const serviceCharge = Number(((baseCost * chargePercent) / 100).toFixed(2));
      const totalCost = Number((baseCost + serviceCharge).toFixed(2));

      await db.collection("micro_jobs").insertOne({
        posterId: u.uid,
        posterName: u.userDoc.name || "ইউজার",
        posterNumericId: u.userDoc.numericId || "",
        title: title.trim(),
        jobLink: jobLink.trim(),
        videoLink: (videoLink || "").trim(),
        quantity: qty,
        completedCount: 0,
        rewardPerTask: rwd,
        baseCost,
        serviceCharge,
        totalCost,
        description: (description || "").trim(),
        image: image || "",
        paymentMethod: paymentMethod || "bKash",
        senderNumber: senderNumber.trim(),
        trxId: trxId.trim(),
        status: "pending",
        createdAt: new Date(),
      });

      return NextResponse.json({ ok: true, message: "কাজটি জমা হয়েছে! অ্যাডমিন পেমেন্ট যাচাই করে অ্যাপ্রুভ করলে এটি মাইক্রোজবে লাইভ হবে।" });
    }

    // 2. Submit Micro Job Proof
    if (action === "submit_micro_job") {
      const { jobId, proofText, proofImage } = body;
      if (!jobId || !ObjectId.isValid(jobId) || !proofText?.trim()) {
        return NextResponse.json({ error: "কাজের প্রমাণ (প্রুফ) লিখুন।" }, { status: 400 });
      }
      const job = await db.collection("micro_jobs").findOne({ _id: new ObjectId(jobId), status: "active" });
      if (!job) return NextResponse.json({ error: "কাজটি এখন আর চালু নেই।" }, { status: 404 });
      if (Number(job.completedCount || 0) >= Number(job.quantity || 0)) {
        return NextResponse.json({ error: "এই কাজের লিমিট পূর্ণ হয়ে গেছে।" }, { status: 400 });
      }
      const dup = await db.collection("micro_job_proofs").findOne({
        jobId: String(job._id),
        userId: userIdMatches(u),
      });
      if (dup) return NextResponse.json({ error: "আপনি ইতিমধ্যে এই কাজটি জমা দিয়েছেন।" }, { status: 400 });

      await db.collection("micro_job_proofs").insertOne({
        jobId: String(job._id),
        jobTitle: job.title,
        reward: Number(job.rewardPerTask || 0),
        userId: u.uid,
        userName: u.userDoc.name || "ইউজার",
        userNumericId: u.userDoc.numericId || "",
        proofText: proofText.trim(),
        proofImage: proofImage || "",
        status: "pending",
        createdAt: new Date(),
      });

      return NextResponse.json({ ok: true, message: "প্রুফ জমা হয়েছে! অ্যাডমিন অ্যাপ্রুভ করলে মূল ব্যালেন্সে টাকা যোগ হবে।" });
    }

    // 3. Claim Target Bonus
    if (action === "claim_target_bonus") {
      const goal = Number(cfg.targetBonus.goal || 20);
      const bonus = Number(cfg.targetBonus.bonus || 200);
      const refCode = u.userDoc.referralCode || "";
      const numId = u.userDoc.numericId ? String(u.userDoc.numericId) : "";
      const refMatchers = [u.uid, u.rawUid, refCode, numId].filter(Boolean);
      const verifiedReferrals = await db.collection("user").countDocuments({
        $and: [
          { $or: [{ referredBy: { $in: refMatchers } }, { referrerId: { $in: refMatchers } }] },
          { $or: [{ isActivated: true }, { isActive: true }, { accountStatus: "active" }] },
        ],
      });
      if (verifiedReferrals < goal) {
        return NextResponse.json({ error: `আরও ${goal - verifiedReferrals}টি ভেরিফাইড রেফার প্রয়োজন।` }, { status: 400 });
      }
      const already = await db.collection("target_bonus_claims").findOne({ userId: userIdMatches(u), goal });
      if (already) return NextResponse.json({ error: "আপনি ইতিমধ্যে এই টার্গেট বোনাস ক্লেইম করেছেন।" }, { status: 400 });

      await db.collection("target_bonus_claims").insertOne({
        userId: u.uid,
        userName: u.userDoc.name || "ইউজার",
        goal,
        bonus,
        createdAt: new Date(),
      });
      await db.collection("user").updateOne({ _id: u.userDoc._id }, { $inc: { balance: bonus } });
      return NextResponse.json({ ok: true, message: `অভিনন্দন! ৳${bonus} টার্গেট বোনাস আপনার মূল ব্যালেন্সে যোগ হয়েছে।` });
    }

    // 4. Redeem Gift Code
    if (action === "redeem_gift_code") {
      const rawCode = String(body.code || "").trim().toUpperCase();
      if (!rawCode) return NextResponse.json({ error: "গিফট কোড লিখুন।" }, { status: 400 });
      const gift = await db.collection("gift_codes").findOne({ code: rawCode, active: true });
      if (!gift) return NextResponse.json({ error: "গিফট কোডটি সঠিক নয় বা মেয়াদ শেষ হয়ে গেছে।" }, { status: 404 });
      if (gift.maxUses > 0 && Number(gift.usedCount || 0) >= Number(gift.maxUses)) {
        return NextResponse.json({ error: "এই গিফট কোডের লিমিট শেষ হয়ে গেছে।" }, { status: 400 });
      }
      const alreadyUsed = await db.collection("gift_redemptions").findOne({
        userId: userIdMatches(u),
        code: rawCode,
      });
      if (alreadyUsed) return NextResponse.json({ error: "আপনি ইতিমধ্যে এই কোডটি ব্যবহার করেছেন।" }, { status: 400 });

      const reward = Number(gift.amount || 0);
      await db.collection("gift_codes").updateOne({ _id: gift._id }, { $inc: { usedCount: 1 } });
      await db.collection("gift_redemptions").insertOne({
        userId: u.uid,
        userName: u.userDoc.name || "ইউজার",
        code: rawCode,
        amount: reward,
        status: "Completed",
        createdAt: new Date(),
      });
      await db.collection("user").updateOne({ _id: u.userDoc._id }, { $inc: { balance: reward } });
      return NextResponse.json({ ok: true, message: `অভিনন্দন! ৳${reward} আপনার মূল ব্যালেন্সে যোগ হয়েছে।` });
    }

    // 5. Submit Math Task
    if (action === "submit_math") {
      const { questionId, answer } = body;
      const q = (cfg.mathQuiz.questions || []).find((x) => String(x.id) === String(questionId));
      if (!q) return NextResponse.json({ error: "প্রশ্নটি পাওয়া যায়নি।" }, { status: 404 });

      const reqPlat = String(cfg.mathQuiz.reqPlatform || "gmail").toLowerCase();
      const reqCount = Number(cfg.mathQuiz.reqCount || 0);
      if (reqCount > 0 && reqPlat !== "none") {
        const approvedCount = await db.collection("submissions").countDocuments({
          userId: userIdMatches(u),
          platform: new RegExp("^" + reqPlat + "$", "i"),
          status: { $in: ["approved", "Approved"] },
        });
        const solvedCount = await db.collection("math_completions").countDocuments({ userId: userIdMatches(u) });
        if (approvedCount - solvedCount * reqCount < reqCount) {
          return NextResponse.json({ error: "ম্যাথ টাস্ক আনলক করার রিকোয়ারমেন্ট পূরণ হয়নি।" }, { status: 403 });
        }
      }

      if (String(answer || "").trim().toLowerCase() !== String(q.answer).trim().toLowerCase()) {
        return NextResponse.json({ error: "উত্তরটি সঠিক হয়নি! আবার চেষ্টা করুন।" }, { status: 400 });
      }
      const dup = await db.collection("math_completions").findOne({ userId: userIdMatches(u), questionId: String(q.id) });
      if (dup) return NextResponse.json({ error: "এই অঙ্কটি আপনি আগেই সমাধান করেছেন।" }, { status: 400 });

      const reward = Number(q.reward || cfg.mathQuiz.rewardPerTask || 0);
      await db.collection("math_completions").insertOne({
        userId: u.uid,
        questionId: String(q.id),
        question: q.question,
        reward,
        createdAt: new Date(),
      });
      await db.collection("user").updateOne({ _id: u.userDoc._id }, { $inc: { balance: reward } });
      return NextResponse.json({ ok: true, message: `সঠিক উত্তর! ৳${reward} মূল ব্যালেন্সে যোগ হয়েছে।` });
    }

    // 6. Submit Quiz Job
    if (action === "submit_quiz") {
      const { questionId, selectedOption } = body;
      const today = todayKey();
      const dailyLimit = Number(cfg.quizJob.dailyLimit || 5);
      const todayCount = await db.collection("quiz_completions").countDocuments({
        userId: userIdMatches(u),
        dayKey: today,
      });
      if (todayCount >= dailyLimit) {
        return NextResponse.json({ error: "আজকের দৈনিক কুইজ লিমিট শেষ হয়ে গেছে!" }, { status: 400 });
      }
      const q = (cfg.quizJob.questions || []).find((x) => String(x.id) === String(questionId));
      if (!q) return NextResponse.json({ error: "কুইজ প্রশ্ন পাওয়া যায়নি।" }, { status: 404 });

      const isCorrect = String(selectedOption || "").toUpperCase() === String(q.correct || "").toUpperCase();
      if (!isCorrect) {
        return NextResponse.json({ error: "ভুল উত্তর! সঠিক অপশনটি বেছে নিন।" }, { status: 400 });
      }
      const reward = Number(cfg.quizJob.rewardPerQuiz || 0.2);
      await db.collection("quiz_completions").insertOne({
        userId: u.uid,
        questionId: String(q.id),
        question: q.question,
        reward,
        dayKey: today,
        createdAt: new Date(),
      });
      await db.collection("user").updateOne({ _id: u.userDoc._id }, { $inc: { balance: reward } });
      return NextResponse.json({ ok: true, message: `সঠিক উত্তর! ৳${reward.toFixed(2)} মূল ব্যালেন্সে যোগ হয়েছে।` });
    }

    // 7. Submit Typing Job (Math Sum Challenge)
    if (action === "submit_typing") {
      const { a, b, answer } = body;
      const today = todayKey();
      const dailyLimit = Number(cfg.typingJob.dailyLimit || 5);
      const todayCount = await db.collection("typing_completions").countDocuments({
        userId: userIdMatches(u),
        dayKey: today,
      });
      if (todayCount >= dailyLimit) {
        return NextResponse.json({ error: "আজকের দৈনিক টাইপিং লিমিট শেষ হয়ে গেছে!" }, { status: 400 });
      }
      if (Number(a) + Number(b) !== Number(answer)) {
        return NextResponse.json({ error: "যোগফল সঠিক হয়নি! আবার হিসাব করে লিখুন।" }, { status: 400 });
      }
      const reward = Number(cfg.typingJob.rewardPerTask || 0.2);
      await db.collection("typing_completions").insertOne({
        userId: u.uid,
        expression: `${a} + ${b} = ${answer}`,
        reward,
        dayKey: today,
        createdAt: new Date(),
      });
      await db.collection("user").updateOne({ _id: u.userDoc._id }, { $inc: { balance: reward } });
      return NextResponse.json({ ok: true, message: `সঠিক! ৳${reward.toFixed(2)} মূল ব্যালেন্সে যোগ হয়েছে।` });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("features POST error:", err);
    return NextResponse.json({ error: "প্রসেস করতে সমস্যা হয়েছে।" }, { status: 500 });
  }
}