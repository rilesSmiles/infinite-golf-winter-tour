import { connection } from "next/server";
import { Suspense } from "react";
import { AppScreen, PageTitle, PillLink, RoundRow, SectionLabel, StatCard } from "@/components/app";
import { getPlayerOverview } from "@/lib/player-data";
import { requirePlayer } from "@/lib/session";

export const metadata = { title: "My profile | Winter Tour 2027" };

const ordinal = (n: number) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`;
};

/** Account page (Figma 17:1056). */
async function Profile() {
  await connection();
  const me = await requirePlayer("/me");
  const o = await getPlayerOverview(me);
  const placed = o.boards.filter((b) => b.myRank !== null);
  // Profile always leads with the player's name; a handle sits underneath.
  const fullName = me.firstName ? `${me.firstName}${me.lastInitial ? ` ${me.lastInitial}.` : ""}` : me.displayName;

  return (
    <AppScreen active="me">
      <div className="mt-9 flex flex-col gap-[34px]">
        <div className="flex flex-col gap-2">
          <PageTitle>{fullName || "My profile"}</PageTitle>
          {me.displayStyle === "instagram" && me.instagramHandle && (
            <p className="font-sans text-[16px] leading-none font-medium tracking-[0.04em] text-fairway/70 uppercase">@{me.instagramHandle}</p>
          )}
          {me.memberStatus === "pending" && <p className="text-[14px] text-muted">Membership waiting on a staff check.</p>}
          {me.memberStatus === "confirmed" && <p className="text-[14px] font-medium text-teal uppercase">Infinite Golf member</p>}
        </div>

        <div className="flex gap-4">
          <StatCard value={o.roundsSubmitted} label="Rounds submitted" />
          <StatCard
            value={o.lowest18 ?? "–"}
            label={
              <>
                Lowest
                <br />
                score
              </>
            }
          />
        </div>

        <section className="flex flex-col gap-4">
          <SectionLabel>Leaderboards</SectionLabel>
          {placed.length === 0 ? (
            <p className="text-[18px] leading-snug text-forest">Not on a board yet. Post a round to get on one.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-[24px] leading-none text-forest">
              {placed.map((b) => (
                <li key={b.id}>
                  {b.title}, {ordinal(b.myRank!)}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="flex flex-col gap-[14px]">
          <SectionLabel>Your rounds</SectionLabel>
          {o.rounds.length === 0 ? (
            <p className="text-[15px] text-muted">No rounds yet.</p>
          ) : (
            <ul className="flex flex-col gap-[21px]">
              {o.rounds.map((r) => (
                <RoundRow key={r.id} tone="white" title={r.title} sub={r.sub} score={r.score} href={`/post/${r.id}`} />
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <PillLink href="/me/settings" variant="teal">
            Account settings
          </PillLink>
          <PillLink href="/me/delete" variant="maroon">
            Delete your account
          </PillLink>
        </div>
      </div>
    </AppScreen>
  );
}

export default function Me() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-cream" />}>
      <Profile />
    </Suspense>
  );
}
