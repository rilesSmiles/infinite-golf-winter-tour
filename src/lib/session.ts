import { redirect } from "next/navigation";
import { SAMPLE_PLAYERS } from "@/lib/sample-data";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export type Me = {
  id: string;
  firstName: string;
  lastInitial: string;
  displayName: string;
  displayStyle: "name" | "instagram";
  instagramHandle: string;
  memberStatus: "none" | "pending" | "confirmed" | "declined";
  email: string;
};

const PREVIEW: Me = {
  id: SAMPLE_PLAYERS[0].id,
  firstName: "Jordan",
  lastInitial: "K",
  displayName: "Jordan K.",
  displayStyle: "name",
  instagramHandle: "",
  memberStatus: "none",
  email: "jordan@email.com",
};

/** The viewer's membership status without forcing a login ("none" when logged out). */
export async function viewerMemberStatus(): Promise<Me["memberStatus"]> {
  if (!supabaseConfigured) return PREVIEW.memberStatus;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) return "none";
  const { data: p } = await supabase.from("players").select("member_status").eq("id", uid).maybeSingle();
  return p?.member_status ?? "none";
}

/** The logged-in player, or a redirect to log in. Preview data when Supabase isn't connected. */
export async function requirePlayer(next: string): Promise<Me> {
  if (!supabaseConfigured) return PREVIEW;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) redirect(`/login?next=${encodeURIComponent(next)}`);
  const { data: p } = await supabase
    .from("players")
    .select("first_name, last_initial, display_name, display_style, instagram_handle, member_status")
    .eq("id", uid)
    .maybeSingle();
  return {
    id: uid,
    firstName: p?.first_name ?? "",
    lastInitial: p?.last_initial ?? "",
    displayName: p?.display_name ?? "",
    displayStyle: p?.display_style === "instagram" ? "instagram" : "name",
    instagramHandle: p?.instagram_handle ?? "",
    memberStatus: p?.member_status ?? "none",
    email: String(claims?.claims?.email ?? ""),
  };
}
