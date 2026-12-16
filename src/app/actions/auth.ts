"use server";

import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type SignUpInput = {
  style: "name" | "instagram";
  firstName: string;
  lastName: string;
  handle: string;
  email: string;
  password: string;
  member: boolean;
  showOnBoards: boolean;
  ageConfirmed: boolean;
  newsletter: boolean;
};

export type ActionResult = { ok: false; error: string } | { ok: true; checkEmail?: boolean };

export async function signUp(input: SignUpInput): Promise<ActionResult> {
  if (!supabaseConfigured) return { ok: false, error: "Sign-up isn't connected yet. This is a preview of the screens." };
  const first = input.firstName.trim();
  const handle = input.handle.trim().replace(/^@/, "");
  const lastInitial = input.lastName.trim().charAt(0).toUpperCase();
  if (!first) return { ok: false, error: "Add your first name." };
  if (input.style === "name" && !lastInitial) return { ok: false, error: "Add your last name." };
  if (input.style === "instagram" && !/^[A-Za-z0-9._]{1,30}$/.test(handle)) return { ok: false, error: "Check your Instagram handle." };
  if (!input.showOnBoards || !input.ageConfirmed) return { ok: false, error: "Tick both required boxes to join the tour." };

  const displayName = input.style === "name" ? `${first} ${lastInitial}.` : `@${handle}`;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: {
        tour_signup: "true",
        display_style: input.style,
        first_name: first,
        last_initial: input.style === "name" ? lastInitial : "",
        instagram_handle: handle,
        display_name: displayName,
        member: String(input.member),
        show_on_boards: "true",
        age_confirmed: "true",
        newsletter: String(input.newsletter),
      },
    },
  });
  if (error) {
    const taken = /registered|exists/i.test(error.message);
    return { ok: false, error: taken ? "There's already a profile with that email. Log in instead." : error.message };
  }
  // Supabase hides whether an email is taken: a repeat sign-up comes back with no identities and no email is sent.
  if (data.user && data.user.identities?.length === 0) {
    return { ok: false, error: "There's already a profile with that email. Log in instead, or reset your password." };
  }
  if (input.newsletter) await addToNewsletterSheet(first, input.email.trim(), handle);
  return { ok: true, checkEmail: !data.session };
}

/** Adds an opt-in to the "Winter Tour" tab of Riles's newsletter Google Sheet (free Apps Script web app). */
async function addToNewsletterSheet(firstName: string, email: string, instagram: string) {
  const hook = process.env.NEWSLETTER_SHEET_WEBHOOK_URL;
  if (!hook) return; // still saved in the database; the staff CSV export covers it
  try {
    await fetch(hook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: process.env.NEWSLETTER_SHEET_SECRET, firstName, email, instagram, source: "Winter Tour sign-up" }),
    });
  } catch {
    // Never block sign-up on the sheet.
  }
}

export async function resendConfirmation(email: string): Promise<ActionResult> {
  if (!supabaseConfigured) return { ok: false, error: "Sign-up isn't connected yet." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
  return error ? { ok: false, error: error.message } : { ok: true };
}

export async function logIn(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return { ok: false, error: "Login isn't connected yet. This is a preview of the screens." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
  });
  if (error) return { ok: false, error: "That email and password don't match. Try again or reset your password." };
  const next = String(formData.get("next") || "");
  // Only follow same-site paths, never another site.
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/welcome");
}

export async function logOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestReset(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return { ok: false, error: "Password reset isn't connected yet." };
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${site}/reset/new` });
  // Same answer whether or not the email has a profile, so emails can't be fished for.
  return { ok: true, checkEmail: true };
}

export async function setNewPassword(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return { ok: false, error: "Password reset isn't connected yet." };
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { ok: false, error: "Use at least 8 characters for your password." };
  if (password !== String(formData.get("confirm") ?? "")) return { ok: false, error: "Those passwords don't match." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { ok: false, error: "That reset link has expired. Ask for a new one and open it on this phone." };
  }
  redirect("/post");
}
