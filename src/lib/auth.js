import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { getDb, getSyncDb, getNextNumericUserId, normalizeBdMobile } from "./mongodb";

const db = getSyncDb();

const trustedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3001",
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_APP_URL,
].filter(Boolean);

export const auth = betterAuth({
  database: mongodbAdapter(db),
  secret: process.env.BETTER_AUTH_SECRET || "dev-fallback-secret-change-in-production-32chars",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      numericId: { type: "number", required: false, defaultValue: 0, input: false },
      referralCode: { type: "string", required: false, defaultValue: "", input: false },
      referredBy: { type: "string", required: false, defaultValue: "", input: true },
      mobile: { type: "string", required: false, defaultValue: "", input: true },
      balance: { type: "number", required: false, defaultValue: 0, input: false },
      isActive: { type: "boolean", required: false, defaultValue: false, input: false },
      role: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;

      const body = ctx.body || {};
      const cleanMobile = normalizeBdMobile(body.mobile);

      if (!/^01[3-9]\d{8}$/.test(cleanMobile)) {
        throw new APIError("BAD_REQUEST", {
          message: "সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নাম্বার দিন (যেমন: 017XXXXXXXX)।",
        });
      }

      const activeDb = await getDb();
      const existingMobile = await activeDb.collection("user").findOne({
        $or: [
          { mobile: cleanMobile },
          { mobile: `+88${cleanMobile}` },
          { mobile: `88${cleanMobile}` },
        ],
      });

      if (existingMobile) {
        throw new APIError("BAD_REQUEST", {
          message: "এই মোবাইল নাম্বার দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। ১টি মোবাইল নাম্বার দিয়ে কেবল ১টি অ্যাকাউন্ট করা যাবে।",
        });
      }

      ctx.body.mobile = cleanMobile;
    }),
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          try {
            const dbCheck = await getDb();
            const nameLower = String(user?.name || "").trim().toLowerCase();
            const emailLower = String(user?.email || "").trim().toLowerCase();
            const mobileNorm = normalizeBdMobile(user?.mobile || "");
            const banOr = [];
            if (nameLower) banOr.push({ nameLower });
            if (emailLower) banOr.push({ emailLower });
            if (mobileNorm) banOr.push({ mobileNormalized: mobileNorm });
            if (banOr.length > 0) {
              const banned = await dbCheck.collection("banned_identities").findOne({ $or: banOr });
              if (banned) {
                throw new Error("এই নাম, মোবাইল নাম্বার বা ইমেইল স্থায়ীভাবে নিষিদ্ধ করা হয়েছে। নতুন অ্যাকাউন্ট তৈরি করা যাবে না।");
              }
            }
          } catch (banErr) {
            if (String(banErr?.message || "").includes("নিষিদ্ধ")) throw banErr;
          }
          const cleanMobile = normalizeBdMobile(user.mobile);
          if (cleanMobile) {
            const activeDb = await getDb();
            const dup = await activeDb.collection("user").findOne({ mobile: cleanMobile });
            if (dup) {
              throw new APIError("BAD_REQUEST", {
                message: "এই মোবাইল নাম্বার দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। ১টি মোবাইল নাম্বার দিয়ে কেবল ১টি অ্যাকাউন্ট করা যাবে।",
              });
            }
          }

          const nextId = await getNextNumericUserId();
          return {
            data: {
              ...user,
              mobile: cleanMobile || "",
              numericId: nextId,
              referralCode: String(nextId),
              balance: 0,
              isActive: false,
              role: "user",
            },
          };
        },
      },
    },
  },
  plugins: [nextCookies()],
});