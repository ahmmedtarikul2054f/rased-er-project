import { getDb } from "./mongodb";

export const DEFAULT_SITE_SETTINGS = {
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
  platformConfigs: {
    facebook: {
      password: "Noman@19",
      notice: "",
      showVideo: false,
      customFields: [],
    },
    gmail: {
      password: "Noman@19",
      notice: "",
      showVideo: true,
      customFields: [],
    },
    instagram: {
      password: "Noman@19",
      notice: "",
      showVideo: true,
      customFields: [],
    },
  },
  referralBonus: 20,
  targetBonusGoal: 20,
  targetBonusAmount: 200,
  registerVideoUrl: "",
  withdrawalSettings: {
    enabled: true,
    presets: [110, 200, 300, 500, 20000],
    charge: 5,
    noticeText:
      "সর্বনিম্ন উইথড্র ৳১১০ টাকা। উইথড্র রিকোয়েস্ট দেওয়ার আগে আপনার অ্যাকাউন্টটি অবশ্যই একটিভ থাকতে হবে। পেমেন্ট সাধারণত ২৪ ঘণ্টার মধ্যে প্রদান করা হয়।",
  },
  welcomePopup: {
    enabled: true,
    title: "Welcome!",
    description:
      "প্রতিদিনের সকল কাজের আপডেট, পেমেন্ট প্রুফ এবং হেল্পলাইন সাপোর্ট পেতে আমাদের অফিসিয়াল টেলিগ্রাম চ্যানেলে জয়েন করুন।",
    telegramBtnText: "Join Telegram",
    warningText: "যেকোনো সমস্যায় সরাসরি আমাদের হেল্পলাইন অথবা এডমিনের সাথে যোগাযোগ করুন।",
    helplineBtnText: "হেল্পলাইন",
    adminBtnText: "এডমিন",
    helplineNumber: "",
    adminNumber: "",
  },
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
    whatsapp: "",
  },
  supportPage: {
    hoursText: "সকাল ৯টা থেকে রাত ১১টা পর্যন্ত প্রতিদিন সরাসরি সাপোর্ট পাবেন।",
  },
  tutorials: [],
};

export async function getSiteSettings() {
  const db = await getDb();
  const doc = await db.collection("site_settings").findOne({ _id: "global" });
  if (!doc) {
    await db.collection("site_settings").updateOne(
      { _id: "global" },
      { $setOnInsert: DEFAULT_SITE_SETTINGS },
      { upsert: true }
    );
    return DEFAULT_SITE_SETTINGS;
  }

  const fallbackPass = doc.projectPassword || DEFAULT_SITE_SETTINGS.projectPassword;
  const pc = doc.platformConfigs || {};
  const mergePlatform = (key) => ({
    ...DEFAULT_SITE_SETTINGS.platformConfigs[key],
    password: fallbackPass,
    ...(pc[key] || {}),
    customFields: Array.isArray(pc[key]?.customFields)
      ? pc[key].customFields
      : key === "facebook" && Array.isArray(doc.facebookCustomFields)
      ? doc.facebookCustomFields
      : [],
  });

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...doc,
    rates: { ...DEFAULT_SITE_SETTINGS.rates, ...(doc.rates || {}) },
    platformConfigs: {
      facebook: mergePlatform("facebook"),
      gmail: mergePlatform("gmail"),
      instagram: mergePlatform("instagram"),
    },
    withdrawalSettings: {
      ...DEFAULT_SITE_SETTINGS.withdrawalSettings,
      ...(doc.withdrawalSettings || {}),
    },
    welcomePopup: {
      ...DEFAULT_SITE_SETTINGS.welcomePopup,
      ...(doc.welcomePopup || {}),
    },
    guideLinks: { ...DEFAULT_SITE_SETTINGS.guideLinks, ...(doc.guideLinks || {}) },
    supportLinks: { ...DEFAULT_SITE_SETTINGS.supportLinks, ...(doc.supportLinks || {}) },
    supportPage: { ...DEFAULT_SITE_SETTINGS.supportPage, ...(doc.supportPage || {}) },
    tutorials: Array.isArray(doc.tutorials) ? doc.tutorials : [],
  };
}
