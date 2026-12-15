"use server";

import { createHash, randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { todayInRegina } from "@/lib/data";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type RoundResult = { ok: false; error: string };

export async function submitRound(formData: FormData): Promise<RoundResult> {
  if (!supabaseConfigured) return { ok: false, error: "Posting isn't connected yet. This is a preview of the screens." };
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) redirect("/login?next=/post");

  const photo = formData.get("photo");
  const courseId = Number(formData.get("courseId"));
  const score = Number(formData.get("score"));
  const holes = Number(formData.get("holes"));
  const playedOn = String(formData.get("playedOn"));
  const startHour = Number(formData.get("startHour"));

  if (!(photo instanceof File) || photo.size === 0) return { ok: false, error: "Add a photo of your scorecard." };
  if (photo.size > 10 * 1024 * 1024) return { ok: false, error: "That photo is too big. Try a screenshot or a smaller photo." };
  if (holes !== 9 && holes !== 18) return { ok: false, error: "Pick 9 or 18 holes." };
  const [lo, hi] = holes === 18 ? [50, 150] : [25, 75];
  if (!Number.isInteger(score) || score < lo || score > hi) return { ok: false, error: `Enter your total score for ${holes} holes.` };
  if (!Number.isInteger(startHour) || startHour < 0 || startHour > 23) return { ok: false, error: "Pick the time you booked." };
  const today = todayInRegina();
  const yesterday = todayInRegina(new Date(Date.now() - 864e5));
  if (playedOn !== today && playedOn !== yesterday) return { ok: false, error: "Rounds must be posted within 24 hours." };

  const bytes = Buffer.from(await photo.arrayBuffer());
  const photoHash = createHash("sha256").update(bytes).digest("hex");
  const path = `${uid}/${randomUUID()}.jpg`;
  const upload = await supabase.storage.from("scorecards").upload(path, bytes, { contentType: photo.type || "image/jpeg" });
  if (upload.error) return { ok: false, error: "The photo didn't upload. Check your connection and try again." };

  const { data, error } = await supabase
    .from("rounds")
    .insert({
      player_id: uid,
      course_id: courseId,
      score,
      holes,
      played_on: playedOn,
      start_hour: startHour,
      photo_path: path,
      photo_hash: photoHash,
      status: "in_review",
    })
    .select("id")
    .single();
  if (error) {
    await supabase.storage.from("scorecards").remove([path]);
    if (error.code === "23505") return { ok: false, error: "This scorecard photo has already been posted." };
    return { ok: false, error: "Something went wrong saving your round. Try again." };
  }
  // Build 2: the scorecard agent checks the photo here and posts it or flags it.
  redirect(`/post/${data.id}`);
}
