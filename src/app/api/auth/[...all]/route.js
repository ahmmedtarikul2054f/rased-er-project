import { auth } from "@/lib/auth";
import { resetMongoClient, isMongoTransientError } from "@/lib/mongodb";
import { toNextJsHandler } from "better-auth/next-js";

const handler = toNextJsHandler(auth);

async function isTransient500(res) {
  if (!res || res.status < 500) return false;
  try {
    const text = await res.clone().text();
    return /Topology|Mongo|FAILED_TO_GET_SESSION|INTERNAL_SERVER_ERROR|ECONNRESET|timed out/i.test(text);
  } catch {
    return true;
  }
}

export async function GET(request) {
  try {
    const res = await handler.GET(request);
    if (await isTransient500(res)) {
      resetMongoClient();
      await new Promise((r) => setTimeout(r, 150));
      return await handler.GET(request);
    }
    return res;
  } catch (err) {
    if (isMongoTransientError(err)) {
      resetMongoClient();
      await new Promise((r) => setTimeout(r, 150));
      return await handler.GET(request);
    }
    throw err;
  }
}

export async function POST(request) {
  const cloned = request.clone();
  try {
    const res = await handler.POST(request);
    if (await isTransient500(res)) {
      resetMongoClient();
      await new Promise((r) => setTimeout(r, 150));
      return await handler.POST(cloned);
    }
    return res;
  } catch (err) {
    if (isMongoTransientError(err)) {
      resetMongoClient();
      await new Promise((r) => setTimeout(r, 150));
      return await handler.POST(cloned);
    }
    throw err;
  }
}