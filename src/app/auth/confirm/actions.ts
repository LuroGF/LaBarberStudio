"use server";

import { redirect } from "next/navigation";
import { getAuthErrorPath, getEmailOtpType, getSafeAuthNext } from "@/lib/auth-callback";
import { SITE_URL } from "@/lib/site";
import { createClient } from "@/lib/supabase/server";

const value = (formData: FormData, name: string) => {
  const item = formData.get(name);
  return typeof item === "string" ? item : null;
};

export async function confirmAuth(formData: FormData) {
  const next = getSafeAuthNext({ next: value(formData, "next"), redirectTo: null, origin: SITE_URL });
  const tokenHash = value(formData, "token_hash");
  const otpType = getEmailOtpType(value(formData, "type"));
  const code = value(formData, "code");
  const supabase = await createClient();

  if (tokenHash && otpType) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType });
    if (!error) redirect(next);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(next);
  }

  redirect(getAuthErrorPath(next));
}

