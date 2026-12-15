import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logOut } from "@/app/actions/auth";
import { ButtonLink, Screen, ScreenHeader } from "@/components/ui";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";

export const metadata = { title: "My profile | Winter Tour 2027" };

const STATUS: Record<string, string> = { posted: "Posted", in_review: "In review", rejected: "Not posted", hidden: "Hidden" };

async function Profile() {
  await connection();
  if (!supabaseConfigured) return <p className="text-[13px] text-muted">Profiles aren&apos;t connected yet. This is a preview.</p>;
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const uid = claims?.claims?.sub;
  if (!uid) redirect("/login?next=/me");
  const [{ data: player }, { data: rounds }] = await Promise.all([
    supabase.from("players").select("display_name, member_status").eq("id", uid).maybeSingle(),
    supabase.from("rounds").select("id, score, holes, played_on, status, staff_note, courses(name)").eq("player_id", uid).order("posted_at", { ascending: false }),
  ]);
  const posted = (rounds ?? []).filter((r) => r.status === "posted");
  const best = posted.filter((r) => r.holes === 18).reduce<number | null>((b, r) => (b === null || r.score < b ? r.score : b), null);
  return (
    <>
      <div className="flex items-center gap-2">
        <h1 className="font-heading text-[30px] text-forest">{player?.display_name ?? "My profile"}</h1>
        {player?.member_status === "pending" && (
          <span className="rounded-full border border-rust px-2 py-[3px] text-[10px] tracking-[0.8px] text-rust uppercase">Member · pending</span>
        )}
        {player?.member_status === "confirmed" && (
          <span className="rounded-full border border-fairway bg-cream px-2 py-[3px] text-[10px] tracking-[0.8px] text-fairway uppercase">Member</span>
        )}
      </div>
      <div className="grid grid-cols-2 rounded-[16px] border border-line bg-paper p-4 text-center">
        <div>
          <p className="font-heading text-[24px] font-bold text-fairway">{posted.length}</p>
          <p className="text-[11px] text-muted">Rounds</p>
        </div>
        <div>
          <p className="font-heading text-[24px] font-bold text-fairway">{best ?? "–"}</p>
          <p className="text-[11px] text-muted">Best 18-hole score</p>
        </div>
      </div>
      <h2 className="text-[12px] tracking-[0.72px] text-muted uppercase">Your rounds</h2>
      <ul className="flex flex-col gap-2">
        {(rounds ?? []).map((r) => (
          <li key={r.id} className="flex items-center gap-3 rounded-[14px] border border-line px-3.5 py-3">
            <div className="flex-1 text-[13px]">
              <p className="font-medium text-forest">
                {r.played_on} · {(r.courses as unknown as { name: string } | null)?.name}
              </p>
              <p className="text-[11px] text-muted">{r.status === "rejected" && r.staff_note ? r.staff_note : `${r.holes} holes`}</p>
            </div>
            <span className="font-heading text-[18px] font-bold text-fairway">{r.score}</span>
            <span className="rounded-full bg-cream px-2 py-[3px] text-[10px] tracking-[0.8px] text-rust uppercase">{STATUS[r.status]}</span>
          </li>
        ))}
        {(rounds ?? []).length === 0 && <li className="text-[13px] text-muted">No rounds yet.</li>}
      </ul>
    </>
  );
}

export default function Me() {
  return (
    <Screen>
      <ScreenHeader />
      <Suspense fallback={<div className="flex-1" />}>
        <Profile />
      </Suspense>
      <div className="flex-1" />
      <ButtonLink href="/post">Post a round</ButtonLink>
      <form action={logOut}>
        <button className="w-full py-1.5 text-center text-[15px] font-medium text-rust underline">Log out</button>
      </form>
      <Link href="/boards/tour" className="text-center text-[13px] text-muted underline">
        See the leaderboards
      </Link>
    </Screen>
  );
}
