"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ReferralCaptureInner() {
  const searchParams = useSearchParams();

  useEffect(() => {
    const raw =
      searchParams.get("ref") ||
      searchParams.get("referral") ||
      searchParams.get("r") ||
      searchParams.get("code") ||
      "";
    const ref = raw.trim();
    if (ref) {
      try {
        localStorage.setItem("btw_ref_code", ref);
      } catch {}
    }
  }, [searchParams]);

  return null;
}

export default function ReferralCapture() {
  return (
    <Suspense fallback={null}>
      <ReferralCaptureInner />
    </Suspense>
  );
}