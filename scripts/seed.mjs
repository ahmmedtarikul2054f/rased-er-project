import { MongoClient } from "mongodb";
import fs from "fs";
import path from "path";

// Load .env.local if present
const envPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx > 0) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim();
      if (!process.env[key]) process.env[key] = val;
    }
  }
}

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/bangladesh_top_work";
const dbName = process.env.MONGODB_DB_NAME || "bangladesh_top_work";

async function seed() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  console.log("Connected to MongoDB:", dbName);

  // 1. Site Settings
  await db.collection("site_settings").updateOne(
    { _id: "global" },
    {
      $setOnInsert: {
        _id: "global",
        siteName: "Bangladesh Top Work",
        shortName: "BD TOP WORK",
        launchDate: new Date(Date.now() - 234 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(),
        noticeText:
          "প্রতিটি ভেরিফাইড রেফারে ২০ টাকা বোনাস! অ্যাকাউন্ট একটিভ করে আজই আয় শুরু করুন এবং টেলিগ্রাম চ্যানেলে জয়েন থাকুন।",
        activationFee: 50,
        bkashNumber: "01772609467",
        projectPassword: "Noman@19",
        rates: {
          facebook: 6,
          gmail: 10,
          instagram: 4,
        },
        referralBonus: 20,
        targetBonusGoal: 20,
        targetBonusAmount: 200,
        registerVideoUrl: "",
        guideLinks: {
          facebook: "https://youtube.com",
          gmail: "https://youtube.com",
          instagram: "https://youtube.com",
          activation: "https://youtube.com",
        },
        supportLinks: {
          facebook: "https://facebook.com",
          telegram: "https://t.me",
          admin: "https://t.me",
          youtube: "https://youtube.com",
          helpline: "https://t.me",
        },
        tutorials: [],
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );

  // 2. Leaderboard Seed Entries
  const leaderboardCount = await db.collection("leaderboard_entries").countDocuments();
  if (leaderboardCount === 0) {
    await db.collection("leaderboard_entries").insertMany([
      {
        rank: 1,
        name: "Nirob Hassan",
        referrals: 5000,
        salary: 20000,
        address: "Dhaka",
        mobileMasked: "0172******89",
        avatar: "",
        createdAt: new Date(),
      },
      {
        rank: 2,
        name: "Sadiya Islam",
        referrals: 4586,
        salary: 15000,
        address: "Chittagong",
        mobileMasked: "0181******27",
        avatar: "",
        createdAt: new Date(),
      },
      {
        rank: 3,
        name: "Rakibul Islam",
        referrals: 2135,
        salary: 8000,
        address: "Rajshahi",
        mobileMasked: "0192******44",
        avatar: "",
        createdAt: new Date(),
      },
      {
        rank: 4,
        name: "Hafizur Rahman",
        referrals: 1427,
        salary: 3000,
        address: "Sylhet",
        mobileMasked: "0162******11",
        avatar: "",
        createdAt: new Date(),
      },
    ]);
    console.log("Seeded 4 leaderboard entries.");
  }

  // 3. Microjobs Seed Entries
  const microjobsCount = await db.collection("microjobs").countDocuments();
  if (microjobsCount === 0) {
    await db.collection("microjobs").insertMany([
      {
        title: "ইউটিউব চ্যানেল সাবস্ক্রাইব করুন",
        description: "আমাদের অফিসিয়াল ইউটিউব চ্যানেল সাবস্ক্রাইব করে বেল আইকন অন করুন এবং স্ক্রিনশট জমা দিন।",
        reward: 1.0,
        targetUrl: "https://youtube.com",
        thumbnail: "",
        category: "YouTube",
        isAvailable: true,
        createdAt: new Date(),
      },
      {
        title: "টেলিগ্রাম চ্যানেল জয়েন করুন",
        description: "অফিসিয়াল টেলিগ্রাম চ্যানেলে জয়েন করে আপনার টেলিগ্রাম ইউজারনেম প্রুফ হিসেবে জমা দিন।",
        reward: 2.0,
        targetUrl: "https://t.me",
        thumbnail: "",
        category: "Telegram",
        isAvailable: true,
        createdAt: new Date(),
      },
      {
        title: "ফেসবুক পেজ ফলো ও লাইক করুন",
        description: "ফেসবুক পেজটি ফলো করে সর্বশেষ পোস্টে লাইক দিন এবং প্রোফাইল নাম জমা দিন।",
        reward: 1.0,
        targetUrl: "https://facebook.com",
        thumbnail: "",
        category: "Facebook",
        isAvailable: true,
        createdAt: new Date(),
      },
      {
        title: "ইউটিউব ভিডিওতে লাইক ও কমেন্ট করুন",
        description: "ভিডিওটি ২ মিনিট দেখে একটি সুন্দর কমেন্ট করুন ও লাইক দিন।",
        reward: 1.0,
        targetUrl: "https://youtube.com",
        thumbnail: "",
        category: "YouTube",
        isAvailable: true,
        createdAt: new Date(),
      },
      {
        title: "ফেসবুক গ্রুপে জয়েন করুন",
        description: "আমাদের কমিউনিটি ফেসবুক গ্রুপে জয়েন করে স্ক্রিনশট লিঙ্ক বা নাম দিন।",
        reward: 1.0,
        targetUrl: "https://facebook.com",
        thumbnail: "",
        category: "Facebook",
        isAvailable: true,
        createdAt: new Date(),
      },
      {
        title: "টেলিগ্রাম সাপোর্ট গ্রুপে জয়েন করুন",
        description: "সাপোর্ট গ্রুপে জয়েন হয়ে একটি হ্যালো মেসেজ দিন এবং ইউজারনেম সাবমিট করুন।",
        reward: 1.0,
        targetUrl: "https://t.me",
        thumbnail: "",
        category: "Telegram",
        isAvailable: true,
        createdAt: new Date(),
      },
    ]);
    console.log("Seeded 6 microjobs.");
  }

  // 4. Counters for sequential numeric user IDs (starts around 34408)
  await db.collection("counters").updateOne(
    { _id: "user_numeric_id" },
    { $setOnInsert: { _id: "user_numeric_id", seq: 34407 } },
    { upsert: true }
  );

  // 5. Useful Indexes
  await db.collection("activations").createIndex({ userId: 1, createdAt: -1 });
  await db.collection("account_submissions").createIndex({ userId: 1, platform: 1, createdAt: -1 });
  await db.collection("microjob_submissions").createIndex({ userId: 1, jobId: 1 });
  await db.collection("withdrawals").createIndex({ userId: 1, createdAt: -1 });
  await db.collection("transactions").createIndex({ userId: 1, createdAt: -1 });
  await db.collection("bonus_claims").createIndex({ userId: 1, targetCount: 1 }, { unique: true });

  console.log("Seeding complete!");
  await client.close();
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
