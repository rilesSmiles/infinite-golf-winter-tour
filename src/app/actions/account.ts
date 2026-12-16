"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import type { ActionResult } from "./auth";

async function signedIn() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) redirect("/login?next=/me/settings");
  return { supabase, uid };
}

const PREVIEW: ActionResult = { ok: false, error: "Accounts aren't connected yet. This is a preview of the screens." };

/** How the player's name shows on the boards. */
export async function updateBoardName(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return PREVIEW;
  const style = formData.get("style") === "instagram" ? "instagram" : "name";
  const first = String(formData.get("firstName") ?? "").trim();
  const lastInitial = String(formData.get("lastName") ?? "").trim().charAt(0).toUpperCase();
  const handle = String(formData.get("handle") ?? "").trim().replace(/^@/, "");
  if (!first) return { ok: false, error: "Add your first name." };
  if (style === "name" && !lastInitial) return { ok: false, error: "Add your last name. Only the first letter shows." };
  if (style === "instagram" && !/^[A-Za-z0-9._]{1,30}$/.test(handle)) return { ok: false, error: "Check your Instagram handle." };
  const { supabase, uid } = await signedIn();
  const { error } = await supabase
    .from("players")
    .update({
      display_style: style,
      first_name: first,
      // Keep the saved last initial when switching to a handle, so switching back needs no retyping.
      ...(style === "name" ? { last_initial: lastInitial } : {}),
      instagram_handle: style === "instagram" ? handle : null,
      display_name: style === "name" ? `${first} ${lastInitial}.` : `@${handle}`,
    })
    .eq("id", uid);
  if (error) return { ok: false, error: "That didn't save. Try again." };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Supabase emails a confirm link to the new address; the change applies once it's clicked. */
export async function changeEmail(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return PREVIEW;
  const email = String(formData.get("email") ?? "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Check your email address." };
  const { supabase } = await signedIn();
  const { error } = await supabase.auth.updateUser({ email });
  if (error) return { ok: false, error: /registered|exists/i.test(error.message) ? "There's already a profile with that email." : error.message };
  return { ok: true, checkEmail: true };
}

export async function changePassword(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return PREVIEW;
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { ok: false, error: "Use at least 8 characters for your password." };
  if (password !== String(formData.get("confirm") ?? "")) return { ok: false, error: "Those passwords don't match." };
  const { supabase } = await signedIn();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { ok: false, error: /different|same/i.test(error.message) ? "That's your current password. Pick a new one." : error.message };
  }
  return { ok: true };
}

/** Deletes the player's scorecard photos, rounds, profile and login. Can't be undone. */
export async function deleteAccount(_: unknown, formData: FormData): Promise<ActionResult> {
  if (!supabaseConfigured) return PREVIEW;
  if (String(formData.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") return { ok: false, error: "Type DELETE to confirm." };
  const { supabase, uid } = await signedIn();
  const { data: files } = await supabase.storage.from("scorecards").list(uid, { limit: 1000 });
  if (files?.length) await supabase.storage.from("scorecards").remove(files.map((f) => `${uid}/${f.name}`));
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false, error: "We couldn't delete your account. Email info@infinitegolf.ca and we'll do it for you." };
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}
